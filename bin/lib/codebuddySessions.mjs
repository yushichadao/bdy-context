// CodeBuddy IDE (CodeBuddy CN) stores its conversations in a private format,
// not in the ~/.workbuddy/projects/*.jsonl transcripts the main collector reads.
//
//   metadata : %APPDATA%/CodeBuddy CN/codebuddy-sessions.vscdb   (ItemTable, key session:<cid>)
//   body     : %LOCALAPPDATA%/CodeBuddyExtension/Data/<uid>/CodeBuddyIDE/<uid>/history/<projectHash>/<cid>/
//                index.json          -> { messages:[{id,type,role}], requests:[{id,messages:[ids]}] }
//                messages/<id>.json  -> { role, message: JSON_STRING, extra: JSON_STRING, createdAt }
//
// This module discovers those sessions and converts each one into the same
// compact event objects that transcript.readEvents() produces, so analyzeSession
// can be reused unchanged. Read-only, local machine, no network.

import fs from "node:fs";
import fsp from "node:fs/promises";
import path from "node:path";
import os from "node:os";

function firstExisting(paths) {
  for (const p of paths) {
    try { if (fs.existsSync(p)) return p; } catch { /* ignore */ }
  }
  return null;
}

export function codeBuddyRoots() {
  const appdata = process.env.APPDATA || path.join(os.homedir(), "AppData", "Roaming");
  const local = process.env.LOCALAPPDATA || path.join(os.homedir(), "AppData", "Local");
  const metaDb = path.join(appdata, "CodeBuddy CN", "codebuddy-sessions.vscdb");
  const dataRoot = path.join(local, "CodeBuddyExtension", "Data");
  // Several user-id directories can exist under Data (switched/signed-out
  // accounts). Each has its own CodeBuddyIDE/<uid>/history tree. Collect the
  // union so sessions from every account on this machine are found, not just
  // whichever directory happens to sort first.
  const historyRoots = [];
  try {
    for (const entry of fs.readdirSync(dataRoot, { withFileTypes: true })) {
      if (!entry.isDirectory() || !/^[0-9a-f-]{36}$/i.test(entry.name)) continue;
      const ide = path.join(dataRoot, entry.name, "CodeBuddyIDE", entry.name, "history");
      if (fs.existsSync(ide)) historyRoots.push(ide);
    }
  } catch { /* ignore */ }
  return { metaDb, historyRoots, historyRoot: historyRoots[0] || null, dataRoot };
}

// ItemTable is a plain key/value SQLite table. We avoid pulling in a sqlite
// dependency by shelling out to the bundled node's built-in node:sqlite when
// available, with a pure-JS fallback that reads the raw file for session rows.
async function readSessionIndex(metaDb) {
  if (!metaDb || !fs.existsSync(metaDb)) return [];
  let DatabaseSync;
  try { ({ DatabaseSync } = await import("node:sqlite")); } catch { return []; }
  let con;
  try {
    con = new DatabaseSync(metaDb, { readOnly: true });
    const rows = con.prepare("SELECT value FROM ItemTable WHERE key LIKE 'session:%'").all();
    const out = [];
    for (const row of rows) {
      try {
        const s = typeof row.value === "string" ? JSON.parse(row.value) : row.value;
        if (s && typeof s.conversationId === "string") out.push(s);
      } catch { /* ignore malformed row */ }
    }
    return out;
  } catch {
    return [];
  } finally {
    try { con?.close(); } catch { /* ignore */ }
  }
}

function parseJsonLoose(value) {
  if (value == null) return null;
  if (typeof value === "object") return value;
  if (typeof value !== "string") return null;
  try { return JSON.parse(value); } catch { return null; }
}

function textFromBlocks(blocks) {
  if (typeof blocks === "string") return blocks;
  if (!Array.isArray(blocks)) return "";
  return blocks
    .map((b) => (b && typeof b === "object" && typeof b.text === "string") ? b.text : "")
    .join("\n");
}

function firstText(blocks) {
  if (typeof blocks === "string") return blocks;
  if (!Array.isArray(blocks)) return "";
  for (const b of blocks) {
    if (b && typeof b === "object" && typeof b.text === "string" && b.text) return b.text;
  }
  return "";
}

// Map one CB message file into zero or more compact events.
function eventsOfMessage(msg, index) {
  const inner = parseJsonLoose(msg.message) || {};
  const extra = parseJsonLoose(msg.extra) || {};
  const createdMs = Date.parse(msg.createdAt) || 0;
  const requestId = extra.requestId || null;
  const model = extra.modelName || extra.modelId || null;
  const pd = { conversationRequestId: requestId, model };
  const content = Array.isArray(inner.content) ? inner.content : [];
  const events = [];
  const base = {
    id: msg.id || null,
    parentId: null,
    timestamp: createdMs,
    callId: null,
    status: null,
    sessionId: null,
    cwd: null,
    reasoning: null,
    reasoningText: null,
    argumentsRaw: null,
    output: null,
    outputLength: 0,
    pd,
    meta: null,
  };

  if (msg.role === "user") {
    // The real user question is in extra.sourceContentBlocks; inner.content also
    // carries injected <user_info>/<rules> context. Keep the whole inner content
    // as the message body (analyzeSession splits user_query from injected text),
    // and store the clean blocks on meta for tools that want them.
    const clean = textFromBlocks(extra.sourceContentBlocks) || firstText(content);
    // CB keeps injected context (<user_info>/<rules>) in inner.content and the
    // real question in extra.sourceContentBlocks. Wrap the question in the
    // <user_query> envelope the shared splitUserMessage() recognises, so the
    // question is counted as a query and the injected context stays as inject.
    let blocks = Array.isArray(inner.content) ? inner.content.slice() : [];
    if (clean) {
      const already = blocks.some((b) => b && typeof b.text === "string" && b.text.includes("<user_query>"));
      if (!already) blocks = blocks.concat([{ type: "text", text: "<user_query>\n" + clean + "\n</user_query>" }]);
    }
    // CodeBuddy IDE logs no provider token usage. Downstream (analyzeSession
    // and toTimeline) keeps only steps with usage.totalTokens > 0, so supply a
    // transparent text-length estimate here. Sessions from this source are
    // labelled as IDE sessions with estimated tokens in the UI.
    const estInput = Math.max(1, Math.round(textFromBlocks(blocks).length / 4));
    events.push({
      ...base,
      type: "message",
      role: "user",
      content: blocks,
      pd: {
        ...pd,
        usage: { inputTokens: estInput, outputTokens: 0, totalTokens: estInput, requests: 1, estimated: true },
        sourceContentBlocks: extra.sourceContentBlocks || null,
        inputPhrase: extra.inputPhrase || null,
      },
      meta: clean ? { cleanQuery: clean.slice(0, 12000) } : null,
    });
    return events;
  }

  let textParts = [];
  let reasoningParts = [];
  for (const block of content) {
    if (!block || typeof block !== "object") continue;
    const t = String(block.type || "");
    if (t === "text" && typeof block.text === "string" && block.text) {
      textParts.push(block.text);
    } else if ((t === "reasoning" || t === "thinking") && typeof block.text === "string" && block.text) {
      reasoningParts.push(block.text);
    } else if (t === "tool-call" || t === "tool_call") {
      const args = typeof block.args === "string" ? block.args
        : (block.args && typeof block.args === "object" ? JSON.stringify(block.args) : "");
      events.push({
        ...base,
        id: block.toolCallId || msg.id || null,
        type: "function_call",
        name: block.toolName || block.name || "tool",
        callId: block.toolCallId || block.id || null,
        argumentsRaw: args.slice(0, 20000),
      });
    } else if (t === "tool-result" || t === "tool_result") {
      const result = block.result;
      let output = "";
      if (typeof result === "string") output = result;
      else if (result && typeof result === "object") {
        const innerResult = result.result && typeof result.result === "object" ? result.result : result;
        output = typeof innerResult.stdout === "string" ? innerResult.stdout
          : typeof innerResult.listing === "string" ? innerResult.listing
          : typeof innerResult.text === "string" ? innerResult.text
          : typeof result.errorMessage === "string" ? result.errorMessage
          : JSON.stringify(innerResult);
      }
      output = String(output || "");
      events.push({
        ...base,
        id: block.toolCallId || msg.id || null,
        type: "function_call_result",
        name: block.toolName || block.name || null,
        callId: block.toolCallId || block.id || null,
        output: output.slice(0, 4000),
        outputLength: output.length,
        status: block.isError === true ? "error" : (result && result.success === false ? "error" : null),
      });
    }
  }
  if (reasoningParts.length) {
    const text = reasoningParts.join("\n");
    events.push({
      ...base,
      type: "reasoning",
      role: "assistant",
      content: [{ type: "text", text }],
      reasoning: text.slice(0, 6000),
      reasoningText: text.slice(0, 12000),
    });
  }
  if (textParts.length) {
    events.push({
      ...base,
      type: "message",
      role: "assistant",
      content: textParts.map((text) => ({ type: "text", text })),
    });
  }
  return events;
}

// Read one CB conversation directory into compact events.
export async function readCodeBuddyEvents(dir, options = {}) {
  const maxEvents = options.maxEvents || 40000;
  const indexFile = path.join(dir, "index.json");
  let index;
  try { index = JSON.parse(await fsp.readFile(indexFile, "utf8")); } catch { return []; }
  const order = Array.isArray(index.messages) ? index.messages.map((m) => m.id) : [];
  const msgDir = path.join(dir, "messages");
  const byId = new Map();
  let files;
  try { files = await fsp.readdir(msgDir); } catch { return []; }
  for (const file of files) {
    if (!file.endsWith(".json")) continue;
    try {
      const msg = JSON.parse(await fsp.readFile(path.join(msgDir, file), "utf8"));
      if (msg && msg.id) byId.set(msg.id, msg);
    } catch { /* ignore one bad message */ }
  }
  // Keep only the most recent requests when asked. IDE conversations can hold
  // 200+ turns / 4000+ events; embedding all of them for 900 sessions blows up
  // the bundle. The latest turns carry the current context the board cares
  // about, and trimming whole turns keeps request/seq anchors contiguous.
  let ids = order.slice();
  for (const id of byId.keys()) if (!ids.includes(id)) ids.push(id);
  if (options.maxRequests && Array.isArray(index.requests)) {
    const keep = new Set();
    for (const req of index.requests.slice(-options.maxRequests)) {
      for (const id of (req.messages || [])) keep.add(id);
    }
    ids = ids.filter((id) => keep.has(id));
  }
  const events = [];
  for (const id of ids) {
    const msg = byId.get(id);
    if (!msg) continue;
    events.push(...eventsOfMessage(msg, index));
    if (events.length >= maxEvents) break;
  }
  return events;
}

// Find all CB conversation directories with a body on disk. Returns metadata
// enriched with the on-disk path, newest first, filtered by age and limit.
export async function discoverCodeBuddySessions(options = {}) {
  const { historyRoots, metaDb } = codeBuddyRoots();
  if (!historyRoots.length) return [];
  const meta = await readSessionIndex(metaDb);
  const metaByCid = new Map(meta.map((s) => [s.conversationId, s]));
  const cutoff = options.days ? Date.now() - Number(options.days) * 86400000 : 0;
  const out = [];
  const seen = new Set();
  for (const historyRoot of historyRoots) {
    let hashes;
    try { hashes = await fsp.readdir(historyRoot, { withFileTypes: true }); } catch { continue; }
    for (const h of hashes) {
      if (!h.isDirectory()) continue;
      const hashDir = path.join(historyRoot, h.name);
      let cids;
      try { cids = await fsp.readdir(hashDir, { withFileTypes: true }); } catch { continue; }
      for (const c of cids) {
        if (!c.isDirectory()) continue;
        const cid = c.name;
        if (!/^[0-9a-f]{32}$/i.test(cid) || seen.has(cid)) continue;
        const dir = path.join(hashDir, cid);
        // Must have a messages body; index-only shells are skipped.
        let hasBody = false;
        try {
          const entries = await fsp.readdir(path.join(dir, "messages"));
          hasBody = entries.some((f) => f.endsWith(".json"));
        } catch { /* no body */ }
        if (!hasBody) continue;
        seen.add(cid);
        const m = metaByCid.get(cid) || {};
        const updated = Number(m.updatedAt) || 0;
        if (cutoff && updated && updated < cutoff) continue;
        out.push({
          sessionId: cid,
          cid,
          dir,
          cwd: m.cwd || "",
          title: m.title || "",
          status: m.status || "",
          createdAt: Number(m.createdAt) || 0,
          updatedAt: updated,
          projectHash: h.name,
        });
      }
    }
  }
  out.sort((a, b) => b.updatedAt - a.updatedAt);
  return out.slice(0, options.limit || 600);
}

export function codeBuddyVirtualFile(session) {
  // A synthetic path so analyzeSession sees a stable basename/project. It is
  // never opened as JSONL; events are supplied directly by readCodeBuddyEvents.
  const project = (session.cwd || "CodeBuddy").replace(/[\\/]+/g, "_");
  return path.join("codebuddy", project, session.sessionId + ".jsonl");
}
