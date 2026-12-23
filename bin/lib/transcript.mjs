// 会话分组与署名概念移植自 dsh-context 项目
// https://github.com/bowenliang123/dsh-context
// Copyright 2025 bowenliang123. Licensed under Apache-2.0.
// Reworked for WorkBuddy / CodeBuddy JSONL by agent-context-bridge contributors, 2026.

import fs from "node:fs";
import fsp from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import readline from "node:readline";
import { fileURLToPath } from "node:url";
import { emptyBreakdown } from "./categories.mjs";
import { commandOfCall, opOfCall } from "./fileOps.mjs";
import { estimateJsonTokens, estimateTextTokens, usageOf } from "./tokens.mjs";

const HOME = os.homedir();
const SKILL_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const ROOTS_FILE = path.join(SKILL_ROOT, 'session-roots.txt');
const ROOTS_HISTORY_FILE = path.join(SKILL_ROOT, '.bdy-roots.json');
const ROOTS_HISTORY_LIMIT = 400;

// ── 会话根目录发现 ──────────────────────────────────────────────
// 这一块只回答一个问题：去哪些目录找 transcript。
// 来源固定五类，全部在本机解析，不上传、不猜、不全盘扫描：
//   1. 产品当前配置目录（环境变量优先，回退到默认目录）
//   2. 产品配置里显式写下的默认工作空间
//   3. WorkBuddy / CodeBuddy 会话库记录的 cwd
//   4. 本机历史记忆（改过配置后仍保留旧目录）
//   5. 用户显式配置（session-roots.txt / 环境变量 / --roots）
// 同步入口给 watcher 用，异步入口给采集用；两者共用下面的规范化和去重。

export function expandHome(input) {
  if (typeof input !== "string" || input === "") return input;
  if (input === "~") return HOME;
  if (input.startsWith("~/") || input.startsWith("~\\")) return path.join(HOME, input.slice(2));
  return input;
}

function normalizeRoot(value, base = SKILL_ROOT) {
  if (typeof value !== "string") return null;
  const expanded = expandHome(value.trim());
  if (!expanded) return null;
  return path.resolve(base, expanded);
}

function uniqueRoots(values) {
  const seen = new Set();
  const roots = [];
  for (const value of values) {
    const root = normalizeRoot(value);
    if (!root) continue;
    const key = process.platform === "win32" ? root.toLowerCase() : root;
    if (seen.has(key)) continue;
    seen.add(key);
    roots.push(root);
  }
  return roots;
}

// 宿主在启动时把自己的缓存目录导出给子进程。读环境变量而不是写死
// ~/.workbuddy，才能跟上用户在设置里改过“系统缓存目录”的情况。
function envDir(...names) {
  for (const name of names) {
    const value = normalizeRoot(process.env[name]);
    if (value) return value;
  }
  return null;
}

const WB_HOME = envDir("WORKBUDDY_CONFIG_DIR") || path.join(HOME, ".workbuddy");
const CB_HOME = envDir("CODEBUDDY_CONFIG_DIR") || path.join(HOME, ".codebuddy");
const APPDATA = process.env.APPDATA || path.join(HOME, "AppData", "Roaming");

function readJsonObject(file) {
  try {
    const value = JSON.parse(fs.readFileSync(file, "utf8"));
    return value && typeof value === "object" && !Array.isArray(value) ? value : {};
  } catch {
    return {};
  }
}

// 来源 1：产品当前配置目录，加上启动目录下的两个常见隐藏目录。
export function defaultRoots(cwd = process.cwd()) {
  return [
    path.join(WB_HOME, "projects"),
    path.join(WB_HOME, "sessions"),
    path.join(CB_HOME, "projects"),
    path.join(CB_HOME, "sessions"),
    path.join(cwd, ".workbuddy", "sessions"),
    path.join(cwd, ".codebuddy", "logs"),
    ...productWorkspaceRoots(),
  ];
}

// 来源 2：用户在产品设置里写下的“默认工作空间存储路径”。
// 键名是 defaultWorkspacePath，位置是各自的 userDataDir/app-config.json。
// 没写这个键表示用产品默认值，不需要额外扫描。
export function productWorkspaceRoots() {
  const files = [
    path.join(WB_HOME, "app", "app-config.json"),
    path.join(WB_HOME, "app-config.json"),
    path.join(CB_HOME, "app", "app-config.json"),
    path.join(CB_HOME, "app-config.json"),
    path.join(APPDATA, "CodeBuddy CN", "app-config.json"),
  ];
  const roots = [];
  for (const file of files) {
    const configured = readJsonObject(file).defaultWorkspacePath;
    if (typeof configured === "string" && configured.trim()) roots.push(configured);
  }
  return uniqueRoots(roots);
}

// 只读执行一段 SQLite 查询；产品版本不同缺表时返回空，不让采集中断。
async function withReadOnlyDb(file, query) {
  let DatabaseSync;
  try {
    ({ DatabaseSync } = await import("node:sqlite"));
  } catch {
    return [];
  }
  if (!fs.existsSync(file)) return [];
  let db;
  try {
    db = new DatabaseSync(file, { readOnly: true });
  } catch {
    return [];
  }
  try {
    return query(db);
  } catch {
    return [];
  } finally {
    try { db.close(); } catch { /* 句柄已关闭 */ }
  }
}

// 来源 3：会话库里记录的工作目录。只取 cwd，再补入这些目录下的隐藏
// session 文件夹；不扫描工作目录里的普通文件，也不复制会话正文。
export async function appSessionWorkspaceRoots(limit = 160) {
  const wbCwds = await withReadOnlyDb(path.join(WB_HOME, "workbuddy.db"), (db) => {
    const out = [];
    for (const sql of ["SELECT cwd FROM sessions", "SELECT path AS cwd FROM workspaces"]) {
      try {
        for (const row of db.prepare(sql).all()) out.push(row.cwd);
      } catch { /* 旧版会话库可能没有 workspaces 表 */ }
    }
    return out;
  });
  const cbCwds = await withReadOnlyDb(
    path.join(APPDATA, "CodeBuddy CN", "codebuddy-sessions.vscdb"),
    (db) => {
      const out = [];
      for (const row of db.prepare("SELECT value FROM ItemTable WHERE key LIKE 'session:%'").all()) {
        try {
          const value = typeof row.value === "string" ? JSON.parse(row.value) : row.value;
          out.push(value?.cwd);
        } catch { /* 跳过坏行 */ }
      }
      return out;
    }
  );
  const cwds = uniqueRoots([...wbCwds, ...cbCwds]).slice(0, limit);
  return uniqueRoots(cwds.flatMap((cwd) => [
    path.join(cwd, ".workbuddy", "sessions"),
    path.join(cwd, ".codebuddy", "sessions"),
    path.join(cwd, ".codebuddy", "logs"),
  ]));
}

// 来源 4：用户显式配置。环境变量用于一次性覆盖，文件用于长期配置，
// extra 是 --roots 传入的目录。相对路径按技能根目录解析。
function explicitRoots(extra = []) {
  const values = (process.env.BDY_CONTEXT_ROOTS || "").split(path.delimiter);
  try {
    for (const line of fs.readFileSync(ROOTS_FILE, "utf8").split(/\r?\n/)) {
      const value = line.trim();
      if (value && !value.startsWith("#")) values.push(value);
    }
  } catch { /* 没有配置文件：只用其他来源 */ }
  values.push(...extra);
  return uniqueRoots(values);
}

export function configuredRoots() {
  return explicitRoots();
}

// 来源 5：本机历史记忆。产品不保存“旧缓存目录”，改过配置后旧 transcript
// 会变成孤儿。每次采集把实际解析出的根目录写回这里，只读、只存路径。
function readRootHistory() {
  try {
    const doc = JSON.parse(fs.readFileSync(ROOTS_HISTORY_FILE, "utf8"));
    const list = Array.isArray(doc?.roots) ? doc.roots : [];
    return uniqueRoots(list.slice(-ROOTS_HISTORY_LIMIT));
  } catch {
    return [];
  }
}

export function rememberRoots(roots) {
  const output = uniqueRoots([...readRootHistory(), ...roots]).slice(-ROOTS_HISTORY_LIMIT);
  try {
    fs.writeFileSync(ROOTS_HISTORY_FILE, JSON.stringify({ roots: output }, null, 2), "utf8");
  } catch { /* 只读安装：历史记忆尽力而为 */ }
  return output;
}

// watcher 用的同步出口：产品目录 + 显式配置 + 历史记忆。
// 不读 SQLite，避免每次重启都查会话库。
export function allTranscriptRoots(cwd = process.cwd(), extra = []) {
  return uniqueRoots([
    ...defaultRoots(cwd),
    ...explicitRoots(extra),
    ...readRootHistory(),
  ]);
}

// 采集用的完整出口：在上面基础上补入会话库 cwd 推导的隐藏目录。
export async function allTranscriptRootsDetailed(cwd = process.cwd(), extra = []) {
  return uniqueRoots([
    ...defaultRoots(cwd),
    ...explicitRoots(extra),
    ...readRootHistory(),
    ...await appSessionWorkspaceRoots(),
  ]);
}

async function walk(root, files, depth = 0) {
  if (depth > 8) return;
  let entries;
  try {
    entries = await fsp.readdir(root, { withFileTypes: true });
  } catch {
    return;
  }
  for (const entry of entries) {
    if (entry.name === ".git" || entry.name === "node_modules") continue;
    const full = path.join(root, entry.name);
    if (entry.isDirectory()) {
      await walk(full, files, depth + 1);
    } else if (entry.isFile() && entry.name.endsWith(".jsonl")) {
      files.push(full);
    }
  }
}

export async function discoverTranscripts(options = {}) {
  const cwd = options.cwd || process.cwd();
  const roots = (options.roots || await allTranscriptRootsDetailed(cwd)).map(expandHome);
  const cutoff = options.days ? Date.now() - Number(options.days) * 86400000 : 0;
  const found = [];
  for (const root of roots) await walk(root, found);
  const sessions = [];
  for (const file of found) {
    try {
      const stat = await fsp.stat(file);
      if (cutoff && stat.mtimeMs < cutoff) continue;
      if (options.project && !file.includes(options.project)) continue;
      sessions.push({ file, size: stat.size, mtime: stat.mtimeMs });
    } catch {
      // A file may disappear while a host is writing it. Skip it.
    }
  }
  sessions.sort((a, b) => b.mtime - a.mtime);
  if (options.session) {
    const needle = String(options.session).toLowerCase();
    return sessions.filter((item) => item.file.toLowerCase().includes(needle));
  }
  return sessions.slice(0, options.maxFiles || 200);
}

// WorkBuddy 把归档会话留在会话库里（status='archived'），正文 JSONL 仍在
// ~/.workbuddy/projects 下，采集照常能读到；但看板需要知道哪些是归档的，
// 才能点亮概览卡片的“已归档”标记与“仅看归档”筛选。这里只读地取回 id 集合。
export async function archivedSessionIds(options = {}) {
  const dbPath = path.join(options.home || HOME, ".workbuddy", "workbuddy.db");
  const ids = new Set();
  if (!fs.existsSync(dbPath)) return ids;
  let DatabaseSync;
  try { ({ DatabaseSync } = await import("node:sqlite")); } catch { return ids; }
  let db;
  try { db = new DatabaseSync(dbPath, { readOnly: true }); } catch { return ids; }
  try {
    for (const row of db.prepare("SELECT id FROM sessions WHERE status = 'archived'").all()) {
      const id = String(row.id || "");
      if (id) ids.add(id);
    }
  } catch { /* 旧版会话库可能没有 status 列 */ }
  finally {
    try { db.close(); } catch { /* 句柄已关闭 */ }
  }
  return ids;
}

// WorkBuddy also runs conversations whose transcript never lands in a local
// JSONL (mobile / playground / cloud threads). Their metadata still lives in
// ~/.workbuddy/workbuddy.db. Expose those rows as metadata-only sessions so the
// session list stops silently dropping them. No token, message or context is
// fabricated: the wire record has zero requests and is explicitly labelled.
export async function discoverCloudSessions(options = {}) {
  let DatabaseSync;
  try {
    ({ DatabaseSync } = await import("node:sqlite"));
  } catch {
    return [];
  }
  const dbPath = path.join(options.home || HOME, ".workbuddy", "workbuddy.db");
  if (!fs.existsSync(dbPath)) return [];
  let db;
  try {
    db = new DatabaseSync(dbPath, { readOnly: true });
  } catch {
    return [];
  }
  let rows;
  try {
    rows = db.prepare(
      "SELECT id, title, custom_title, created_at, updated_at, last_activity_at, transport, conversation_origin, cwd " +
      "FROM sessions WHERE deleted_at = -1 AND transport = 'cloud' ORDER BY updated_at DESC"
    ).all();
  } catch {
    return [];
  } finally {
    try { db.close(); } catch { /* read-only handle already closed */ }
  }
  const localIds = new Set((options.localIds || []).map((id) => String(id)));
  const cutoff = options.days ? Date.now() - Number(options.days) * 86400000 : 0;
  const needle = options.session ? String(options.session).toLowerCase() : "";
  const projectNeedle = options.project ? String(options.project).toLowerCase() : "";
  const items = [];
  for (const row of rows) {
    const id = String(row.id || "");
    if (!id || localIds.has(id)) continue;
    const time = numOf(row.last_activity_at) || numOf(row.updated_at) || numOf(row.created_at);
    if (cutoff && time < cutoff) continue;
    if (needle && !id.toLowerCase().includes(needle) && !String(row.title || "").toLowerCase().includes(needle)) continue;
    const origin = String(row.conversation_origin || "workbuddy-app");
    const project = /codebuddy/i.test(origin) ? "WorkBuddy Code" : "WorkBuddy";
    if (projectNeedle && !project.toLowerCase().includes(projectNeedle)) continue;
    const title = String(row.custom_title || row.title || id);
    items.push({
      file: "cloud://" + id,
      cloud: true,
      sessionId: id,
      title,
      project,
      cwd: String(row.cwd || ""),
      time,
      createdAt: numOf(row.created_at),
      updatedAt: numOf(row.updated_at),
      host: /codebuddy/i.test(origin) ? "codebuddy" : "workbuddy",
      transport: "cloud",
      origin,
      source: "cloud",
      sourceLabel: "云端记录",
    });
  }
  return items.slice(0, options.maxFiles || 200);
}

function compactPd(value) {
  const pd = value && typeof value === "object" ? value : {};
  return {
    conversationRequestId: pd.conversationRequestId || pd.generation_id || null,
    messageId: pd.messageId || null,
    model: pd.model || pd.requestModelName || pd.requestModelId || null,
    agent: typeof pd.agent === "string" ? pd.agent : null,
    usage: pd.usage && typeof pd.usage === "object" ? pd.usage : null,
    rawUsage: pd.rawUsage && typeof pd.rawUsage === "object" ? pd.rawUsage : null,
    compactionId: pd.compactionId || null,
    compactType: pd.compactType || pd.compactionKind || null,
    isCompacted: pd.isCompacted === true,
    // WorkBuddy records oversized tool-output pruning as dropped byte counts
    // inside providerData.toolResult.rawResponse. Keep them so the step loop
    // can emit `prune` events (the original project's prune == tool output trimmed).
    truncatedBytes: (() => {
      const rr = pd.toolResult && pd.toolResult.rawResponse;
      if (!rr || typeof rr !== "object") return 0;
      const so = Number(rr.stdoutBytesTruncated) || 0;
      const se = Number(rr.stderrBytesTruncated) || 0;
      return so + se;
    })(),
    isMeta: pd.isMeta === true,
    isSummary: pd.isSummary === true,
    startsNewUserRequest: pd.startsNewUserRequest === true,
    credit: typeof pd.credit === "number" ? pd.credit : null,
    source: pd.source || null,
    stageId: pd.stageId || null,
  };
}

function compactEvent(value) {
  const outputLength = typeof value.output === "string"
    ? value.output.length
    : estimateJsonTokens(value.output);
  return {
    type: typeof value.type === "string" ? value.type : "unknown",
    id: value.id || null,
    parentId: value.parentId || null,
    timestamp: Number(value.timestamp) || 0,
    role: value.role || null,
    name: typeof value.name === "string" ? value.name : null,
    aiTitle: typeof value.aiTitle === "string" ? value.aiTitle : null,
    callId: value.callId || null,
    status: value.status || null,
    sessionId: value.sessionId || null,
    cwd: value.cwd || null,
    content: typeof value.content === "string" ? value.content.slice(0, 12000) : value.content,
    reasoning: typeof value.reasoning === "string" ? value.reasoning.slice(0, 6000) : null,
    // WorkBuddy logs reasoning text in rawContent[].text (type reasoning_text),
    // while `content` is an empty array on these events. Keep the real text so
    // downstream token accounting can see the model's thinking.
    reasoningText: (() => {
      const fromRaw = textOfContent(value.rawContent);
      if (fromRaw) return fromRaw.slice(0, 12000);
      const fromContent = textOfContent(value.content);
      return fromContent ? fromContent.slice(0, 12000) : null;
    })(),
    argumentsRaw: typeof value.arguments === "string" ? value.arguments.slice(0, 20000) : null,
    output: (() => {
      if (typeof value.output === "string") return value.output.slice(0, 4000);
      if (value.output && typeof value.output === "object" && typeof value.output.text === "string") {
        return value.output.text.slice(0, 4000);
      }
      return null;
    })(),
    outputLength,
    pd: compactPd(value.providerData || value.provider_data),
    meta: value._meta && typeof value._meta === "object" ? value._meta : null,
  };
}

export async function readEvents(file, options = {}) {
  const maxEvents = options.maxEvents || 30000;
  const events = [];
  const stream = fs.createReadStream(file, { encoding: "utf8" });
  const rl = readline.createInterface({ input: stream, crlfDelay: Infinity });
  for await (const line of rl) {
    if (line.length < 2) continue;
    try {
      const parsed = JSON.parse(line);
      if (parsed && typeof parsed === "object") events.push(compactEvent(parsed));
    } catch {
      // Malformed partial line; transcript writers append atomically but be defensive.
    }
    if (events.length >= maxEvents) break;
  }
  rl.close();
  stream.destroy();
  return events;
}

// Incrementally read an append-only JSONL from a byte offset. Returns the same
// compacted event objects readEvents() would produce for those lines, plus the
// exact byte offset just past the last *complete* line consumed. A trailing
// partial line (writer mid-append) is left for the next call, so an increment
// cache assembled over time is byte-for-byte identical to a full re-read.
export async function readEventsFrom(file, startByte, options = {}) {
  const maxEvents = options.maxEvents || 30000;
  const size = (await fsp.stat(file)).size;
  const events = [];
  let byteOffset = startByte;
  if (size <= startByte) return { events, byteOffset, size };

  const handle = await fsp.open(file, "r");
  try {
    const CHUNK = 256 * 1024;
    let pending = Buffer.alloc(0);
    let position = startByte;
    while (position < size && events.length < maxEvents) {
      const want = Math.min(CHUNK, size - position);
      const chunk = Buffer.alloc(want);
      const { bytesRead } = await handle.read(chunk, 0, want, position);
      if (!bytesRead) break;
      position += bytesRead;
      pending = pending.length
        ? Buffer.concat([pending, chunk.subarray(0, bytesRead)])
        : chunk.subarray(0, bytesRead);
      let nl = pending.indexOf(0x0a);
      while (nl >= 0 && events.length < maxEvents) {
        const line = pending.subarray(0, nl).toString("utf8");
        pending = pending.subarray(nl + 1);
        byteOffset += nl + 1;
        if (line.length >= 2) {
          try {
            const parsed = JSON.parse(line);
            if (parsed && typeof parsed === "object") events.push(compactEvent(parsed));
          } catch {
            // Malformed partial line; skip but still advance past it.
          }
        }
        nl = pending.indexOf(0x0a);
      }
    }
  } finally {
    await handle.close();
  }
  return { events, byteOffset, size };
}

export function textOfContent(content) {
  if (typeof content === "string") return content;
  if (Array.isArray(content)) {
    return content
      .map((part) => {
        if (!part || typeof part !== "object") return "";
        if (typeof part.text === "string") return part.text;
        if (typeof part.content === "string") return part.content;
        return "";
      })
      .join("\n");
  }
  return "";
}

function preview(text, length = 180) {
  if (typeof text !== "string") return "";
  const clean = text.replace(/\s+/g, " ").trim();
  return clean.length > length ? `${clean.slice(0, length)}…` : clean;
}

// Keep the short preview for the list row, but retain the full text separately
// so the expanded context-browser row can show everything instead of a 180
// character ellipsis. The cap matches the raw argument/output cap above.
function previewItem(text, category, length = 180) {
  const raw = typeof text === "string" ? text : "";
  const item = {
    category,
    tokens: estimateTextTokens(raw),
    preview: preview(raw, length),
  };
  if (raw.length > length) item.full = raw.slice(0, 1200);
  return item;
}

const MEDIA_EXT = new Set([".png", ".jpg", ".jpeg", ".gif", ".webp", ".bmp", ".svg", ".mp4", ".webm", ".mov", ".pdf"]);

// WorkBuddy stores generated images/videos either as blob refs in a message or
// as escaped local paths inside a tool result string. Walk both shapes and keep
// only files that still exist, so the dashboard can show the real output.
function mediaRefsOf(value, depth = 0) {
  const out = [];
  const seen = new Set();
  const addPath = (raw) => {
    if (typeof raw !== "string" || raw.length < 4 || raw.length > 1200) return;
    let file = raw;
    if (/\\u[0-9a-f]{4}|\\{2}/i.test(raw)) {
      try { file = JSON.parse(`"${raw.replace(/"/g, '\\"')}"`) } catch {}
    }
    file = file.replace(/^file:\/\//i, "").replace(/^[A-Za-z]:/, (m) => m.toUpperCase());
    if (!MEDIA_EXT.has(path.extname(file).toLowerCase())) return;
    if (!path.isAbsolute(file)) return;
    if (seen.has(file)) return;
    try {
      if (!fs.statSync(file).isFile()) return;
    } catch { return }
    seen.add(file);
    out.push({ path: file, name: path.basename(file), kind: /\.(mp4|webm|mov)$/i.test(file) ? "file" : "image" });
  };
  function walk(v, d) {
    if (d > 6 || v === null || v === undefined) return;
    if (typeof v === "string") { scanString(v); return }
    if (Array.isArray(v)) { for (const item of v) walk(item, d + 1); return }
    if (typeof v !== "object") return;
    for (const item of Object.values(v)) walk(item, d + 1);
  }
  function scanString(text) {
    if (!/blob_path|localPath|copied_assets|\.(png|jpe?g|gif|webp|bmp|svg|mp4|webm|mov|pdf)/i.test(text)) return;
    // Tool results are often a JSON string wrapped in another JSON string.
    // Parse one layer so the escaped paths below become ordinary strings.
    const trimmed = text.trim();
    if (trimmed.startsWith('[') || trimmed.startsWith('{')) {
      try {
        const parsed = JSON.parse(trimmed);
        if (parsed !== text) { walk(parsed, depth + 1); return }
      } catch {}
    }
    const quoted = /"(?:blob_path|localPath|path)"\s*:\s*"((?:\\.|[^"\\])*)"/g;
    let m;
    while ((m = quoted.exec(text))) addPath(m[1]);
    const list = /"copied_assets"\s*:\s*\[([^\]]*)\]/g;
    while ((m = list.exec(text))) {
      const item = /"((?:\\.|[^"\\])*)"/g;
      let p;
      while ((p = item.exec(m[1]))) addPath(p[1]);
    }
    if (path.isAbsolute(text)) addPath(text);
  }
  walk(value, depth);
  return out;
}

function isInjectedText(text) {
  const raw = typeof text === "string" ? text : "";
  const { query, skill } = splitUserMessage(raw);
  if (query || skill) return false;
  return /<system-reminder|<identity_context|<project_context|<connector-status|<wecom_|<user_memory|<memory>/i.test(raw);
}

// WorkBuddy / CodeBuddy put the real user prompt inside a system-reminder
// envelope. Upstream dsh-context reads the two as separate composition
// categories, so split the envelope instead of labelling the whole message as
// "inject" (which was making user tokens disappear).
function splitUserMessage(text) {
  const raw = typeof text === "string" ? text : "";
  const queryMatch = /<user_query>([\s\S]*?)<\/user_query>/i.exec(raw);
  let query = queryMatch ? queryMatch[1].trim() : "";
  let rest = queryMatch ? raw.replace(queryMatch[0], " ") : raw;
  const systemParts = [];
  rest = rest.replace(/<system-reminder\b[^>]*>([\s\S]*?)<\/system-reminder>/gi, (_, inner) => {
    systemParts.push(String(inner).trim());
    return " ";
  });
  const system = systemParts.filter(Boolean).join("\n\n");
  // WorkBuddy attaches skills inside a dedicated envelope. Upstream counts
  // these as a separate composition category; without splitting them out they
  // were silently lumped into "inject" and the skill token count stayed 0.
  const skillMatch = /<manually_attached_skills>([\s\S]*?)<\/manually_attached_skills>/i.exec(rest);
  const skill = skillMatch ? skillMatch[1].trim() : "";
  if (skillMatch) rest = rest.replace(skillMatch[0], " ");
  // CodeBuddy keeps the real prompt after the closing system-reminder tag
  // instead of wrapping it in <user_query>. Everything left after the
  // envelope belongs to the user, not to injected context.
  if (!query) {
    query = rest.replace(/\s+/g, " ").trim();
    rest = "";
  }
  const inject = rest.replace(/<system-reminder[^>]*>|<\/system-reminder>/gi, " ").replace(/\s+/g, " ").trim();
  return { query, system, skill, inject };
}

// The harness logs tool calls but not the tool registry. Reconstruct a
// source-shaped schema from the first real call so the upstream tool card has
// a body to render and a stable, evidence-based token estimate.
function schemaFromCall(name, argsRaw) {
  let parsed = null;
  try { parsed = JSON.parse(argsRaw || "{}"); } catch { parsed = null; }
  const properties = {};
  if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
    for (const [key, value] of Object.entries(parsed)) {
      if (Array.isArray(value)) properties[key] = { type: "array", items: { type: "string" } };
      else if (value !== null && typeof value === "object") properties[key] = { type: "object", properties: {} };
      else if (typeof value === "number") properties[key] = { type: "number" };
      else if (typeof value === "boolean") properties[key] = { type: "boolean" };
      else properties[key] = { type: "string" };
    }
  }
  return {
    name,
    description: "WorkBuddy / WorkBuddy Code 工具：" + name + "。参数结构由实际调用记录重建。",
    parameters: {
      type: "object",
      properties,
      required: Object.keys(properties),
      additionalProperties: true,
    },
  };
}

function estimateToolSchema(schema) {
  return Math.ceil(JSON.stringify(schema).length / 4) + 4;
}

function numOf(value) {
  return typeof value === "number" && Number.isFinite(value) ? value : 0;
}

function chooseUsage(events) {
  let best = null;
  for (const event of events) {
    if (!event.pd?.usage) continue;
    const usage = usageOf(event.pd);
    if (!best || usage.totalTokens > best.totalTokens) best = usage;
  }
  return best || usageOf(null);
}

// The upstream events card reads ev.from / ev.to for model switches and
// renders inject events with a short name plus their token delta. Pull a short
// human label out of the injected system text so the card has real content.
function injectLabelOf(text) {
  const value = String(text || "");
  const match = value.match(/<([a-z_-]+)[\s>]/i);
  if (match) return match[1].replace(/_/g, " ");
  return "系统注入";
}

const SUBAGENT_TOOL = /^(agent|spawn[_ -]?agent|delegate|task[_ -]?agent|codeagent)$/i;
const TODO_TOOL = /^(taskcreate|taskupdate|taskget|tasklist|todo)/i;

// Reconstruct a real delegation from an Agent tool call. WorkBuddy/CodeBuddy
// store the task description in the call arguments and the spawned agent's
// name/id in the matching function_call_result text. Both are needed so the
// upstream fleet view can show the actual sub-agent instead of a fallback.
function delegationOfCall(event, resultText) {
  let description = "";
  let prompt = "";
  if (event.argumentsRaw) {
    try {
      const args = JSON.parse(event.argumentsRaw);
      description = typeof args.description === "string" ? args.description : "";
      prompt = typeof args.prompt === "string" ? args.prompt : "";
    } catch {
      description = event.argumentsRaw.slice(0, 120);
    }
  }
  let name = "";
  let handle = "";
  let agentId = "";
  let taskId = "";
  if (resultText) {
    const nameMatch = /(?:^|\n)\s*name:\s*(.+)$/im.exec(resultText);
    const agentMatch = /(?:^|\n)\s*agent_id:\s*(.+)$/im.exec(resultText);
    const taskMatch = /(?:^|\n)\s*task_id:\s*(.+)$/im.exec(resultText);
    if (nameMatch) name = nameMatch[1].trim();
    if (agentMatch) handle = agentMatch[1].trim();
    if (taskMatch) taskId = taskMatch[1].trim();
  }
  const uuidPattern = /[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/i;
  // WorkBuddy prints "agent_id: Explore-1@_auto_<session>" while task_id is
  // the real sub-agent session. The task id is the only stable identity.
  const taskUuid = taskId.match(uuidPattern)?.[0] || "";
  const handleUuid = handle.slice(handle.lastIndexOf("@") + 1).match(uuidPattern)?.[0] || "";
  agentId = taskUuid || handleUuid || "";
  if (!name && handle !== "") name = handle.split("@")[0].trim();
  return {
    description: description || (prompt ? prompt.slice(0, 80) : ""),
    name,
    handle,
    agentId,
    taskId: taskId || (agentId ? "agent-" + agentId : ""),
  };
}

// Transcripts do not carry explicit timing spans. Derive a realistic timing
// contract from event timestamps: tool calls pair with their results by callId,
// time-to-first-token runs from the user message to the first model output, and
// generation spans the model outputs. This feeds the upstream StatsTiming card.
// The upstream client computes `active = wallMs - min(idleMs, wallMs)` and paints
// the residual as "other". Idle gaps must therefore be carved here, mirroring
// dsh-context host/foldMetering.ts (IDLE_MIN_MS = 120s), otherwise every quiet
// gap between step events is misread as active "other" overhead.
const IDLE_MIN_MS = 120_000;

function emptyTiming() {
  return {
    wallMs: 0, ttftMs: 0, genMs: 0,
    reasoningMs: 0, reasoningBlocks: 0,
    textMs: 0, textBlocks: 0,
    toolArgMs: 0, toolArgBlocks: 0,
    calls: 0, toolsMs: 0, toolBusyMs: 0,
    toolCalls: 0, tools: {},
    speedTokens: 0, speedMs: 0,
    idleMs: 0,
    eventSpans: [],
  };
}

// Eventless residue gaps of at least two minutes are idle, not overhead. A
// running tool stays busy, so the call..result span is removed before a gap is
// measured. The previous zoneStart rule hid every pre-output quiet interval;
// with 70/128 sessions reporting idle=0 that pushed real waiting time into the
// upstream "other" residual.
function idleGapMsOf(ordered, toolSpans = []) {
  if (ordered.length < 2) return 0;
  let prev = ordered[0].timestamp;
  let idle = 0;
  for (let i = 1; i < ordered.length; i += 1) {
    const at = ordered[i].timestamp;
    if (at > prev) {
      let covered = 0;
      for (const [start, end] of toolSpans) {
        const lo = Math.max(prev, start);
        const hi = Math.min(at, end);
        if (hi > lo) covered += hi - lo;
      }
      const open = at - prev - covered;
      if (open >= IDLE_MIN_MS) idle += open;
    }
    prev = at;
  }
  return idle;
}

function timingOfStep(stepEvents, timing, callTimeByCallId) {
  const ordered = stepEvents.filter((e) => e.timestamp > 0).slice().sort((a, b) => a.timestamp - b.timestamp);
  if (ordered.length === 0) return 0;
  const start = ordered[0].timestamp;
  const end = ordered[ordered.length - 1].timestamp;
  timing.wallMs += Math.max(0, end - start);
  timing.calls += 1;

  const userEvent = ordered.find((e) => e.type === "message" && e.role === "user");
  const outputs = ordered.filter((e) => (
    e.type === "reasoning"
    || (e.type === "message" && e.role === "assistant")
    || e.type === "function_call"
  ));
  const firstOutput = outputs[0];
  if (userEvent && firstOutput) timing.ttftMs += Math.max(0, firstOutput.timestamp - userEvent.timestamp);

  // genMs must be NET model-generation time, not the first..last output span.
  // That span swallows tool execution and idle gaps; the upstream timing card
  // caps toolRing at (active - ttft - genRing), so an inflated genMs starves
  // tools to 0% and dumps the rest into "other overhead". Accumulate the
  // mutually-exclusive model-side spans instead (reasoning/text/tool-args).
  const genBefore = { r: timing.reasoningMs, t: timing.textMs, a: timing.toolArgMs };

  // Tool calls and their results can land in different request groups. Pair
  // them from the session-wide map so the busy span is credited to "tools"
  // instead of falling into the upstream "other" residual.
  const spans = [];
  for (const event of ordered) {
    if (event.type !== "function_call_result" || !event.callId) continue;
    const callAt = callTimeByCallId?.get(event.callId);
    if (typeof callAt === "number" && event.timestamp > callAt) {
      spans.push([callAt, event.timestamp]);
    }
  }
  spans.sort((a, b) => a[0] - b[0]);
  const toolSpans = [];
  for (const span of spans) {
    const last = toolSpans[toolSpans.length - 1];
    if (last && span[0] <= last[1]) last[1] = Math.max(last[1], span[1]);
    else toolSpans.push([span[0], span[1]]);
  }

  // Keep the REAL event intervals. The timing strip must follow the order and
  // duration of the evidence in the transcript, not an evenly spaced layout
  // invented from per-kind totals. Clamp every interval to this step so
  // parallel tool calls never paint outside the request they belong to.
  const eventSpans = [];
  const pushSpan = (kind, from, to) => {
    const s = Math.max(start, Math.min(from, end));
    const e = Math.max(s, Math.min(to, end));
    if (e > s) eventSpans.push({ kind, start: s, end: e });
  };
  if (userEvent && firstOutput) pushSpan("ttft", userEvent.timestamp, firstOutput.timestamp);

  // Carve quiet gaps out of active time, excluding time when a tool was busy.
  // dsh's host/fold.ts writes this same wall-minus-idle value onto every
  // request as activeMs; upstream's duration curve and its right-hand axis
  // read that field. Without it the axis renders dashes and the curve never
  // appears, no matter what the session-level timing totals say.
  const idleInStep = idleGapMsOf(ordered, toolSpans);
  timing.idleMs += idleInStep;
  const stepActiveMs = Math.max(0, end - start - idleInStep);
  for (let i = 0; i < ordered.length; i += 1) {
    const event = ordered[i];
    const prev = ordered[i - 1];
    const next = ordered[i + 1];
    const spanToNext = next ? Math.max(0, Math.min(next.timestamp - event.timestamp, 120000)) : 0;
    // After a tool result the model resumes generating before the next visible
    // reasoning/text/call event. That waiting time belongs to generation, not
    // to the upstream "other" residual.
    const afterTool = prev && prev.type === "function_call_result"
      ? Math.max(0, Math.min(event.timestamp - prev.timestamp, 120000))
      : 0;
    const spanFrom = afterTool > 0 ? prev.timestamp : event.timestamp;
    const spanDur = spanToNext + afterTool;
    if (event.type === "reasoning") {
      timing.reasoningMs += spanDur;
      timing.reasoningBlocks += 1;
      pushSpan("reasoning", spanFrom, spanFrom + spanDur);
    } else if (event.type === "message" && event.role === "assistant") {
      const text = textOfContent(event.content);
      if (text) {
        timing.textMs += spanDur;
        timing.textBlocks += 1;
        pushSpan("text", spanFrom, spanFrom + spanDur);
      }
    } else if (event.type === "function_call" && event.callId) {
      timing.toolArgBlocks += 1;
      const argMs = Math.min(spanDur, 8000);
      timing.toolArgMs += argMs;
      // Tool arguments are emitted just before the call; painting them after
      // the call would overlap the real call..result tool span.
      const argStart = prev ? Math.max(start, prev.timestamp) : event.timestamp;
      const argEnd = Math.min(event.timestamp, argStart + 8000);
      pushSpan("toolarg", argStart, argEnd);
    } else if (event.type === "function_call_result" && event.callId) {
      const callAt = callTimeByCallId?.get(event.callId);
      if (typeof callAt === "number" && event.timestamp > callAt) {
        // Upstream fold.ts tallies every call into toolsMs; parallel calls can
        // make that sum larger than active time. The ring uses the union below.
        timing.toolsMs += event.timestamp - callAt;
        timing.toolCalls += 1;
      }
    }
  }
  // Upstream fold.ts derives toolBusyMs from the union of painted tool spans,
  // clamped to this step. Parallel calls must not double-count the ring.
  for (const [s, e] of toolSpans) pushSpan("tools", s, e);
  eventSpans.sort((a, b) => a.start - b.start || a.end - b.end);
  timing.eventSpans.push(...eventSpans);
  let toolCursor = start;
  for (const [spanStart, spanEnd] of toolSpans) {
    const from = Math.max(toolCursor, spanStart, start);
    const to = Math.min(spanEnd, end);
    if (to > from) {
      timing.toolBusyMs += to - from;
      toolCursor = to;
    }
  }
  // Net generation = reasoning + text + tool-argument spans only. These are
  // mutually exclusive with tool execution, so the upstream card can carve a
  // real toolRing instead of starving it and inflating "other".
  timing.genMs += (timing.reasoningMs - genBefore.r)
    + (timing.textMs - genBefore.t)
    + (timing.toolArgMs - genBefore.a);
  if (globalThis.__DIAG__) {
    const span = end - start;
    const covered = timing.ttftMs + timing.genMs + timing.toolBusyMs;
    globalThis.__DIAG__.push({span, covered, n: ordered.length, kinds: ordered.reduce((m,e)=>{m[e.type]=(m[e.type]||0)+1;return m},{})});
  }
  return stepActiveMs;
}

function parentOfSubagent(file) {
  const normalized = file.replace(/\\/g, "/");
  const marker = "/subagents/";
  const at = normalized.lastIndexOf(marker);
  if (at === -1) return null;
  const rootDir = path.dirname(normalized.slice(0, at));
  return path.basename(rootDir);
}

function parentSessionIdOfSubagent(file) {
  const normalized = file.replace(/\\/g, "/");
  const marker = "/subagents/";
  const at = normalized.lastIndexOf(marker);
  if (at === -1) return null;
  return path.basename(normalized.slice(0, at));
}

function shortIdOf(value) {
  const text = String(value || "");
  return text.length > 8 ? text.slice(0, 8) : text;
}

function friendlyTitleOf(project, basename, cwd) {
  const raw = String(project || "");
  // Project dirs look like "c-Users-<user>-<workspace>-<slug>". Strip only the
  // "c-Users-<user>-" prefix, never the meaningful tail. The previous pattern
  // /^c-Users-[^\\/]+-/ was greedy across the whole name and reduced every
  // project to its last hyphen segment ("39", "cub", "brower"), which is why
  // sessions showed meaningless numbers instead of a readable title/group.
  // Prefer the stable product directory one level above the workspace:
  // c:\Users\<user>\WorkBuddy\<workspace> -> WorkBuddy (not the timestamped
  // workspace leaf). This is the grouping users recognise from the desktop
  // app, e.g. CodeBuddy / WorkBuddy.
  if (cwd) {
    const parts = String(cwd).replace(/\\/g, "/").split("/").filter(Boolean);
    if (parts.length >= 2) {
      const parent = parts[parts.length - 2];
      if (/^[0-9a-f-]{8,}$/i.test(parent) === false && !/^\d{1,4}$/.test(parent)) {
        if (/^codebuddy$/i.test(parent)) return "WorkBuddy Code";
        if (/^workbuddy$/i.test(parent)) return "WorkBuddy";
      }
    }
  }
  const name = raw.replace(/^c-Users-[^\\/]*?-(?=.+-)/, "");
  // Product directories may also arrive already flattened as
  // "WorkBuddy-2026-11-17-00-34-07" when cwd is absent. Reduce them to the
  // stable product prefix so grouping never shows a timestamped workspace.
  const product = name.match(/^(workbuddy|codebuddy)(?:-\d{4}-\d{2}-\d{2}-\d{2}-\d{2}-\d{2})?$/i);
  if (product) return product[1].toLowerCase() === "codebuddy" ? "WorkBuddy Code" : "WorkBuddy";
  if (name && !/^[0-9a-f-]{8,}$/i.test(name) && name !== "subagents") return name;
  if (cwd) {
    const leaf = String(cwd).replace(/\\/g, "/").split("/").filter(Boolean).at(-1);
    if (leaf && !/^[0-9a-f-]{8,}$/i.test(leaf) && !/^\d{1,4}$/.test(leaf)) return leaf;
  }
  return shortIdOf(basename);
}

export function analyzeSession(file, events, options = {}) {
  const basename = path.basename(file, ".jsonl");
  const first = events.find((event) => event.sessionId) || events[0] || {};
  const normalized = file.replace(/\\/g, "/");
  const isSubagent = normalized.includes("/subagents/");
  const agentMatch = basename.match(/^agent-(.+)$/);
  const parentSessionId = isSubagent ? parentSessionIdOfSubagent(file) : null;
  // A subagent transcript belongs to its own agent id, not to the parent
  // workspace directory. Using the parent directory as sessionId collapsed
  // every subagent into one fake session and lost their individual records.
  const sessionId = isSubagent
    ? (agentMatch ? "agent-" + shortIdOf(agentMatch[1]) : basename + "-" + shortIdOf(basename))
    : basename;
  const project = path.basename(path.dirname(file));
  const cwd = typeof first.cwd === "string" && first.cwd !== ""
    ? first.cwd
    : events.find((event) => event.cwd)?.cwd || "";

  // Agent tool calls and their results can land in different request groups,
  // so pair delegation results across the whole session up front. The same
  // map also restores tool names / call arguments on tool-result nodes, which
  // is what the upstream context browser needs to render a real call card.
  const resultByCallAll = new Map();
  const resultAtCall = new Map();
  const callByCallId = new Map();
  const callTimeByCallId = new Map();
  const toolSchemas = new Map();
  let systemPrompt = "";
  for (const event of events) {
    if (event.type === "function_call" && event.callId) {
      callByCallId.set(event.callId, {
        name: String(event.name || "tool"),
        argsRaw: typeof event.argumentsRaw === "string" ? event.argumentsRaw : "",
        time: Number(event.timestamp) || 0,
      });
      callTimeByCallId.set(event.callId, Number(event.timestamp) || 0);
    }
    if (event.type === "function_call_result" && event.callId) {
      resultAtCall.set(event.callId, event.timestamp);
      const out = event.output;
      const text = typeof out === "string"
        ? out
        : (out && typeof out === "object" && typeof out.text === "string" ? out.text : "");
      if (text) resultByCallAll.set(event.callId, text);
    }
  }

  const groups = new Map();
  events.forEach((event, index) => {
    const key = event.pd.conversationRequestId || event.pd.messageId || `auto-${Math.floor(index / 8)}`;
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(event);
  });

  const steps = [];
  const timeline = [];
  const tools = new Map();
  const files = new Map();
  const commands = new Map();
  const agents = new Map();
  let retained = [];
  let previousModel = null;
  // The very first step group can be a trailing user message with no model
  // metadata. Falling back to the literal "unknown" made the next real step
  // emit a bogus "unknown → hy4-flash" switch. Seed from the first real model
  // anywhere in the session so early groups inherit the session's actual model.
  const firstRealModel = events.find((event) => event.pd?.model)?.pd.model || null;
  const creditEvents = [];
  for (const event of events) {
    if (event.type !== "credit-usage") continue;
    const value = Number(event.pd?.credit) || 0;
    creditEvents.push({
      time: event.timestamp,
      credit: value,
      source: event.pd?.source || "unknown",
      stageId: event.pd?.stageId || "",
      conversationRequestId: event.pd?.conversationRequestId || "",
      messageId: event.pd?.messageId || "",
    });
  }
  let totalCredit = creditEvents.reduce((sum, item) => sum + item.credit, 0);
  // CodeBuddy writes the actual charge into providerData.rawUsage.credit on
  // every model call, including retries and extra calls inside one turn.
  // chooseUsage() keeps only the largest usage per step, so summing
  // step.usage.credit understates the session badly. original_credit is the
  // pre-discount/reference amount for free-quota models: the official
  // plans-usage detail records those requests as 0, so it must NOT be added.
  let rawCreditTotal = 0;
  for (const event of events) {
    const raw = event.pd?.rawUsage;
    if (!raw || typeof raw !== "object") continue;
    const value = Number(raw.credit);
    if (Number.isFinite(value) && value > 0) rawCreditTotal += value;
  }

  const groupsOrdered = [...groups.entries()].sort((a, b) => {
    const at = Math.min(...a[1].map((item) => item.timestamp || Number.MAX_SAFE_INTEGER));
    const bt = Math.min(...b[1].map((item) => item.timestamp || Number.MAX_SAFE_INTEGER));
    return at - bt;
  });

  const timing = emptyTiming();
  let turnCounter = 0;
  let lastUserText = "";

  groupsOrdered.forEach(([requestId, stepEvents], index) => {
    // A genuine user message opens a new conversational turn. Injected
    // system-reminder messages are role=user too but must not split a turn.
    // Count the turn only for groups that actually become a step: a trailing
    // user message with no model usage used to consume a turn number and then
    // be dropped, leaving gaps (8, 13, …) in the timeline's horizontal axis.
    const opensTurn = stepEvents.some((event) => {
      if (event.type !== "message" || event.role !== "user") return false;
      const text = textOfContent(event.content);
      return Boolean(text) && !isInjectedText(text);
    });
    const stepActiveMs = timingOfStep(stepEvents, timing, callTimeByCallId);
    if (options.maxSteps && steps.length >= options.maxSteps) return;
    const usage = chooseUsage(stepEvents);
    // A trailing user message may create a group before the host has issued a
    // model request. Keep it out of the trend until usage is reported.
    if (usage.totalTokens === 0 && steps.length > 0) return;
    if (opensTurn) turnCounter += 1;
    const model = stepEvents.find((event) => event.pd.model)?.pd.model
      || previousModel || firstRealModel || "unknown";
    const promptItems = [];
    const outputItems = [];
    const stepTools = [];
    const stepFiles = [];
    const stepCommands = [];
    for (const event of stepEvents) {
      // WorkBuddy marks compaction as a user-role message carrying isCompacted,
      // so it must be recognised before the generic user-message branch below
      // swallows it. Otherwise the compaction counter stays at 0 forever.
      if (event.type === "message" && event.pd.isCompacted) {
        timeline.push({
          type: "compaction",
          step: index + 1,
          time: event.timestamp,
          detail: event.pd.compactionTrigger || event.pd.compactType || "compaction",
        });
        continue;
      }
      if (event.type === "message" && event.role === "user") {
        const text = textOfContent(event.content);
        const media = mediaRefsOf(event.content);
        if (!text && media.length === 0) continue;
        const parts = splitUserMessage(text);
        if (parts.query && !/^Please continue with the conversation based on the summarized context above/i.test(parts.query)) {
          lastUserText = parts.query.replace(/\s+/g, " ").trim().slice(0, 200);
        }
        if (parts.system) {
          if (systemPrompt === "") systemPrompt = parts.system;
        }
        if (parts.query) {
          const tokens = estimateTextTokens(parts.query);
          const item = previewItem(parts.query, "user");
          item.tokens = tokens;
          if (media.length > 0) item.attachments = media;
          promptItems.push(item);
        } else if (media.length > 0) {
          const item = previewItem("图片 / 视频输出", "inject");
          item.attachments = media;
          promptItems.push(item);
        }
        if (parts.skill) {
          const item = previewItem(parts.skill, "skill");
          item.tokens = estimateTextTokens(parts.skill);
          promptItems.push(item);
        }
        const injectText = parts.inject || (parts.query || parts.system || parts.skill ? "" : text);
        if (injectText) {
          const tokens = estimateTextTokens(injectText);
          const item = previewItem(injectText, "inject");
          item.tokens = tokens;
          promptItems.push(item);
          timeline.push({
            type: "inject",
            step: index + 1,
            time: event.timestamp,
            tokens,
            detail: injectLabelOf(injectText),
          });
        }
      } else if (event.type === "message" && event.role === "assistant") {
        const text = textOfContent(event.content);
        if (!text || event.pd.isMeta) continue;
        outputItems.push(previewItem(text, "assistant"));
      } else if (event.type === "reasoning") {
        const text = event.reasoningText || (typeof event.content === "string" ? event.content : "");
        if (!text) continue;
        outputItems.push(previewItem(text, "reasoning"));
      } else if (event.type === "function_call" && event.name) {
        const tool = event.name;
        const existing = toolSchemas.get(tool);
        const argsRaw = typeof event.argumentsRaw === "string" ? event.argumentsRaw : "";
        if (!existing || argsRaw.length > existing.argsRaw.length) {
          const schema = schemaFromCall(tool, argsRaw);
          toolSchemas.set(tool, { name: tool, argsRaw, schema, tokens: estimateToolSchema(schema) });
        }
        const argsTokens = estimateJsonTokens(event.argumentsRaw);
        const callItem = previewItem(event.argumentsRaw, "toolCalls");
        callItem.tool = tool;
        callItem.callId = event.callId || "";
        callItem.argsRaw = typeof event.argumentsRaw === "string" ? event.argumentsRaw : "";
        stepTools.push({
          name: tool,
          preview: callItem.preview,
          step: index + 1,
          callId: event.callId || "",
          argsRaw: callItem.argsRaw,
          ...(callItem.full ? { full: callItem.full } : {}),
        });
        callItem.tokens = estimateTextTokens(tool) + argsTokens;
        outputItems.push(callItem);
        const op = opOfCall({ tool, argsRaw: event.argumentsRaw, step: index + 1, time: event.timestamp, error: false });
        if (op) stepFiles.push(op);
        const command = commandOfCall({ tool, argsRaw: event.argumentsRaw });
        if (command) {
          const start = event.timestamp;
          const end = resultAtCall.get(event.callId) || start;
          // Derive failure from the command's real result, not from a keyword
          // scan of the first 400 chars: shells report status as `Exit Code: N`.
          // A missing marker is NOT a failure — most older records have none.
          const resultText = resultByCallAll.get(event.callId) || "";
          const exitMatch = /Exit Code:\s*(-?\d+)/.exec(resultText);
          const error = exitMatch ? Number(exitMatch[1]) !== 0 : false;
          // Background commands never surface as a separate status in the
          // transcript. Prefer the runner's own flag (parsed from the tool
          // args by commandOfCall); only fall back to a text scan for shells
          // that express it inside the command itself (nohup / & / Start-Process).
          const bg = command.background === true
            || /\bnohup\b|\bdisown\b|\bStart-Process\b|&\s*$/i.test(command.cmd || "");
          stepCommands.push({
            ...command,
            callId: event.callId || "",
            start,
            end,
            error,
            status: error ? "failed" : "completed",
            err: error,
            bg,
          });
        }
        if (SUBAGENT_TOOL.test(tool)) {
          const delegation = delegationOfCall(event, resultByCallAll.get(event.callId) || "");
          timeline.push({
            type: "subagent",
            step: index + 1,
            time: event.timestamp,
            detail: delegation.description || tool,
            label: delegation.name || delegation.description || tool,
            description: delegation.description,
            to: delegation.taskId || (delegation.agentId ? "agent-" + delegation.agentId : delegation.name) || "",
            name: delegation.name,
            handle: delegation.handle,
            agentId: delegation.agentId,
            taskId: delegation.taskId,
            mode: "continuable",
          });
        } else if (TODO_TOOL.test(tool)) {
          timeline.push({ type: "todo", step: index + 1, time: event.timestamp, detail: preview(event.argumentsRaw, 60) });
        }
      } else if (event.type === "function_call_result") {
        // WorkBuddy prunes oversized tool output and records the dropped byte
        // count in pd.truncatedBytes. Emit a prune milestone for each result
        // that actually lost bytes (0 means no pruning happened).
        if ((event.pd && event.pd.truncatedBytes) > 0) {
          const call = event.callId ? callByCallId.get(event.callId) : null;
          timeline.push({
            type: "prune",
            step: index + 1,
            time: event.timestamp,
            detail: (call && call.name) || event.name || "tool output",
            tokens: Math.ceil(event.pd.truncatedBytes / 4),
          });
        }
        const text = typeof event.output === "string" ? event.output : JSON.stringify(event.output ?? "");
        const media = mediaRefsOf(event.output);
        if (text !== "" || media.length > 0) {
          const call = event.callId ? callByCallId.get(event.callId) : null;
          const resultItem = previewItem(text, "toolResults");
          if (media.length > 0) resultItem.attachments = media;
          resultItem.tokens = event.outputLength > 0
            ? Math.ceil(event.outputLength / 4) + 4
            : Math.max(1, estimateTextTokens(text));
          resultItem.callId = event.callId || "";
          resultItem.tool = call?.name || "tool";
          resultItem.argsRaw = call?.argsRaw || "";
          resultItem.err = /error|failed|non-zero exit/i.test(text.slice(0, 400));
          outputItems.push(resultItem);
        }
      } else if (event.type === "credit-usage") {
        // Already collected from the full event stream before step grouping.
      }
    }

    // Tool results produced earlier in this step are already in the model's
    // prompt when the assistant replies, so include them in this request's
    // composition even though they were not present at the previous step.
    const currentInputs = outputItems.filter((item) => (
      item.category === "toolResults" || item.category === "toolCalls"
    ));
    const context = [...retained, ...promptItems, ...currentInputs];
    const visible = { user: 0, inject: 0, skill: 0, assistant: 0, tool: 0 };
    const visibleKeyOf = (category) => {
      if (category === "toolCalls" || category === "reasoning") return "assistant";
      if (category === "toolResults") return "tool";
      return category;
    };
    for (const item of context) {
      const key = visibleKeyOf(item.category);
      if (key in visible) visible[key] = (visible[key] || 0) + item.tokens;
    }
    // Upstream gets systemTokens and toolsTokens from explicit request headers.
    // WorkBuddy / CodeBuddy do not log those headers, so rebuild them from the
    // platform system-reminder and the tool calls actually observed so far.
    // They stay stable across steps instead of swinging as a residual.
    let system = systemPrompt === "" ? 0 : Math.ceil(systemPrompt.length / 4) + 4;
    let toolsTokens = [...toolSchemas.values()].reduce((sum, item) => sum + item.tokens, 0);
    const input = Math.max(0, numOf(usage.inputTokens));
    if (input > 0 && system + toolsTokens > input) {
      const ratio = input / (system + toolsTokens);
      system = Math.max(0, Math.round(system * ratio));
      toolsTokens = Math.max(0, Math.round(toolsTokens * ratio));
    }
    const budget = Math.max(0, input - system - toolsTokens);
    const visibleTotal = ["user", "inject", "skill", "assistant", "tool"]
      .reduce((sum, key) => sum + numOf(visible[key]), 0);
    const scale = visibleTotal > budget && visibleTotal > 0 ? budget / visibleTotal : 1;
    const composition = emptyBreakdown();
    composition.system = system;
    composition.tools = toolsTokens;
    for (const key of ["user", "inject", "skill", "assistant", "tool"]) {
      composition[key] = Math.round(numOf(visible[key]) * scale);
    }
    composition.total = composition.system + composition.tools
      + composition.user + composition.inject + composition.skill
      + composition.assistant + composition.tool;
    const outputAnchored = {
      assistant: outputItems.filter((item) => item.category === "assistant").reduce((sum, item) => sum + item.tokens, 0),
      reasoning: outputItems.filter((item) => item.category === "reasoning").reduce((sum, item) => sum + item.tokens, 0),
      toolCalls: outputItems.filter((item) => item.category === "toolCalls").reduce((sum, item) => sum + item.tokens, 0),
    };
    const outputRatio = usage.outputTokens > 0 && Object.values(outputAnchored).some((value) => value > 0)
      ? usage.outputTokens / Object.values(outputAnchored).reduce((sum, value) => sum + value, 0)
      : 0;

    steps.push({
      index: index + 1,
      turn: turnCounter || 1,
      requestId,
      activeMs: stepActiveMs,
      time: (() => {
        const stamps = stepEvents.map((event) => numOf(event.timestamp)).filter((t) => t > 0)
        return stamps.length > 0 ? Math.min(...stamps) : null
      })(),
      model,
      usage,
      composition,
      outputComposition: {
        assistant: Math.round(outputAnchored.assistant * outputRatio),
        reasoning: Math.round(outputAnchored.reasoning * outputRatio),
        toolCalls: Math.round(outputAnchored.toolCalls * outputRatio),
      },
      previews: (() => {
        // Pass the whole item so collect.mjs can keep `full` alongside the
        // short preview for the expanded context-browser body. Media-bearing
        // items win the slot: a generated video late in a long step must not
        // be dropped by the first-eight preview cap.
        const top = (items, limit) => {
          const withMedia = items.filter((item) => item.attachments?.length);
          return [...new Set([...withMedia, ...items])].slice(0, limit);
        };
        const inOutput = (category) => outputItems.filter((item) => item.category === category);
        const inPrompt = (category) => promptItems.filter((item) => item.category === category);
        return {
          user: top(inPrompt("user"), 8),
          inject: top(inPrompt("inject"), 8),
          skill: top(inPrompt("skill"), 8),
          assistant: inOutput("assistant").slice(0, 8),
          reasoning: inOutput("reasoning").slice(0, 8),
          toolCalls: stepTools.slice(0, 20),
          toolResults: top(inOutput("toolResults"), 8),
        };
      })(),
      fileOps: stepFiles,
      commands: stepCommands,
    });

    for (const tool of stepTools) {
      const record = tools.get(tool.name) || { name: tool.name, count: 0, steps: new Set() };
      record.count += 1;
      record.steps.add(tool.step);
      tools.set(tool.name, record);
    }
    for (const op of stepFiles) {
      const record = files.get(op.path) || { path: op.path, read: 0, write: 0, search: 0, added: 0, removed: 0, image: false };
      record[op.kind] = (record[op.kind] || 0) + 1;
      record.added += op.added;
      record.removed += op.removed;
      record.image = record.image || op.image;
      files.set(op.path, record);
    }
    for (const command of stepCommands) {
      // Mirror upstream programsOf(): a compound command contributes every
      // program it runs (upstream's `n`), not just the first token.
      const names = command.programs && command.programs.length > 0
        ? command.programs
        : [command.program];
      for (const program of names) {
        commands.set(program, (commands.get(program) || 0) + 1);
      }
    }
    const agentName = stepEvents.find((event) => event.pd.agent)?.pd.agent;
    if (agentName) {
      const record = agents.get(agentName) || { name: agentName, tokens: 0, steps: 0 };
      record.tokens += usage.totalTokens;
      record.steps += 1;
      agents.set(agentName, record);
    }

    if (previousModel && previousModel !== model && previousModel !== "unknown" && model !== "unknown") {
      timeline.push({
        type: "model",
        step: index + 1,
        time: steps.at(-1).time,
        from: previousModel,
        to: model,
        detail: `${previousModel} → ${model}`,
      });
    }
    previousModel = model;

    const compacted = stepEvents.some((event) => event.pd.isCompacted || event.pd.compactionId);
    retained = compacted ? [] : retained.concat(promptItems, outputItems);
    if (retained.length > 4000) retained = retained.slice(-4000);
  });

  const totals = steps.reduce(
    (acc, step) => {
      acc.inputTokens += step.usage.inputTokens;
      acc.outputTokens += step.usage.outputTokens;
      acc.totalTokens += step.usage.totalTokens;
      acc.cachedTokens += step.usage.cachedTokens;
      acc.reasoningTokens += step.usage.reasoningTokens;
      return acc;
    },
    { inputTokens: 0, outputTokens: 0, totalTokens: 0, cachedTokens: 0, reasoningTokens: 0 },
  );

  const allCommands = steps.flatMap((step) => step.commands || []);
  const commandStats = {
    runs: allCommands.length,
    failed: allCommands.filter((c) => c.error).length,
    ms: timing.toolsMs,
    bg: allCommands.filter((c) => c.bg).length,
  };
  const toolTally = {};
  for (const [name, record] of tools) toolTally[name] = record.count;
  const programTally = {};
  for (const [program, count] of commands) programTally[program] = count;
  for (const [name, record] of tools) {
    timing.tools[name] = {
      calls: record.count,
      ms: Math.round(timing.toolCalls > 0 ? timing.toolsMs * record.count / timing.toolCalls : 0),
    };
  }
  const outputTokens = totals.outputTokens || 0;
  if (timing.genMs > 0 && outputTokens > 0) {
    timing.speedTokens = outputTokens;
    timing.speedMs = timing.genMs;
  }

  return {
    id: basename,
    sessionId,
    file,
    project: isSubagent ? friendlyTitleOf(parentSessionId, basename, cwd) : friendlyTitleOf(project, basename, cwd),
    cwd,
    isSubagent,
    parentSessionId,
    agentId: isSubagent ? agentMatch?.[1] || basename : null,
    title: (() => {
      const aiTitle = events.find((event) => event.type === "ai-title")?.aiTitle;
      if (isSubagent) {
        const agent = agentMatch ? shortIdOf(agentMatch[1]) : shortIdOf(basename);
        return "子 Agent " + agent;
      }
      return aiTitle || friendlyTitleOf(project, basename, cwd);
    })(),
    firstTime: events.find((event) => event.timestamp)?.timestamp || null,
    lastTime: events.filter((event) => event.timestamp).at(-1)?.timestamp || null,
    ...(lastUserText ? { lastUser: lastUserText } : {}),
    steps,
    timeline,
    systemPrompt,
    systemTokens: systemPrompt === "" ? 0 : Math.ceil(systemPrompt.length / 4) + 4,
    toolDefinitions: [...toolSchemas.values()].sort((a, b) => b.tokens - a.tokens),
    totals,
    timing,
    toolTally,
    programTally,
    commandStats,
    credit: totalCredit || rawCreditTotal || steps.reduce((sum, step) => sum + (step.usage.credit || 0), 0),
    creditEvents,
    tools: [...tools.values()].map((item) => ({ ...item, steps: [...item.steps] })).sort((a, b) => b.count - a.count),
    files: [...files.values()].sort((a, b) => (b.write + b.read + b.search) - (a.write + a.read + a.search)),
    commands: [...commands.entries()].map(([program, count]) => ({ program, count })).sort((a, b) => b.count - a.count),
    agents: [...agents.values()],
  };
}

export function analyzeAll(options = {}) {
  const sessions = options.sessions || [];
  const analyzed = [];
  for (const item of sessions) {
    try {
      const events = readEventsSync(item.file, options);
      analyzed.push(analyzeSession(item.file, events, options));
    } catch (error) {
      analyzed.push({
        id: path.basename(item.file),
        file: item.file,
        error: String(error?.message || error),
        steps: [],
        totals: { inputTokens: 0, outputTokens: 0, totalTokens: 0, cachedTokens: 0, reasoningTokens: 0 },
      });
    }
  }
  analyzed.sort((a, b) => (b.lastTime || 0) - (a.lastTime || 0));

  const fleet = new Map();
  for (const session of analyzed) {
    if (!session.isSubagent) continue;
    const parent = session.sessionId;
    if (!fleet.has(parent)) fleet.set(parent, []);
    fleet.get(parent).push({
      name: session.agentId || session.id,
      sessionId: session.sessionId,
      tokens: session.totals.totalTokens,
      steps: session.steps.length,
      model: session.steps.at(-1)?.model || "unknown",
    });
  }

  const aggregate = analyzed.reduce(
    (acc, session) => {
      acc.sessions += 1;
      acc.steps += session.steps.length;
      acc.inputTokens += session.totals.inputTokens;
      acc.outputTokens += session.totals.outputTokens;
      acc.totalTokens += session.totals.totalTokens;
      acc.cachedTokens += session.totals.cachedTokens;
      acc.credit += session.credit || 0;
      return acc;
    },
    { sessions: 0, steps: 0, inputTokens: 0, outputTokens: 0, totalTokens: 0, cachedTokens: 0, credit: 0 },
  );

  return {
    meta: {
      generatedAt: new Date().toISOString(),
      cwd: options.cwd || process.cwd(),
      days: options.days || null,
      sourceCount: analyzed.length,
      version: "0.1.0",
      attribution: "Follows the dsh-context project (Apache-2.0). See NOTICE.md.",
    },
    aggregate,
    sessions: analyzed,
    fleet: Object.fromEntries(fleet),
  };
}

// Synchronous variant keeps the CLI simple while still streaming line by line.
function readEventsSync(file, options = {}) {
  const maxEvents = options.maxEvents || 30000;
  const events = [];
  const content = fs.readFileSync(file, "utf8");
  let start = 0;
  while (start < content.length && events.length < maxEvents) {
    let end = content.indexOf("\n", start);
    if (end === -1) end = content.length;
    const line = content.slice(start, end);
    start = end + 1;
    if (line.length < 2) continue;
    try {
      const parsed = JSON.parse(line);
      if (parsed && typeof parsed === "object") events.push(compactEvent(parsed));
    } catch {
      // Ignore incomplete line.
    }
  }
  return events;
}
