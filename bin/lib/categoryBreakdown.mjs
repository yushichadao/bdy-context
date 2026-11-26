// WorkBuddy / CodeBuddy "usageByCategory" calculator, ported from the app's
// own agent-harness (module 68632 + helpers 89805 / 54059 / 65820 in
// codebuddy-lite-wb.mjs). This is the exact algorithm behind the app's
// "上下文用量" popover five-bucket breakdown (systemPrompt / conversation /
// tools / mcp / skills).
//
// The app computes these weights from the agent's in-memory history + config
// and never persists them. We reconstruct the same inputs from the transcript:
//   - systemPrompt : the agent system instructions + the hidden
//                    <system-reminder data-role="user-context"> section that
//                    WorkBuddy injects into each user message.
//   - conversation : user/assistant text, function_call / function_call_result
//                    payloads, with the hidden section stripped.
//   - tools/mcp/skills : extracted from the tool definitions found in the
//                    transcript (function_call names + the tool registry).
//
// Text weight (module 89805): CJK x1.2, ASCII letter/whitespace x0.25,
// everything else x0.7. The five raw weights are then distributed across the
// authoritative `used` token total with largest-remainder conservation
// (module 54059), so the buckets always sum exactly to `used`.
//
// Read-only, dependency-free. Returns null when there is not enough input.

const CJK_RANGES = [
  [19968, 40959], [13312, 19903], [131072, 191471], [63744, 64255],
  [12352, 12447], [12448, 12543], [44032, 55215],
]

function isCjk(cp) {
  for (const [lo, hi] of CJK_RANGES) if (cp >= lo && cp <= hi) return true
  return false
}

function isAsciiLetterOrWhitespace(cp) {
  return (cp >= 65 && cp <= 90) || (cp >= 97 && cp <= 122) ||
    cp === 32 || cp === 9 || cp === 10 || cp === 13
}

// module 89805: weighted()
export function weighted(text) {
  if (!text) return 0
  let total = 0
  for (let i = 0; i < text.length; i++) {
    const cp = text.codePointAt(i)
    if (cp === undefined) continue
    if (cp > 0xffff) i += 1 // surrogate pair: consume the low surrogate too
    if (isCjk(cp)) total += 1.2
    else if (isAsciiLetterOrWhitespace(cp)) total += 0.25
    else total += 0.7
  }
  return total
}

// module 54059: distributeWithConservation()
const KEYS = ['systemPrompt', 'conversation', 'tools', 'mcp', 'skills']
function distributeWithConservation(estimates, totalTokens) {
  const sum = KEYS.reduce((acc, k) => acc + (estimates[k] || 0), 0)
  if (sum <= 0) return { systemPrompt: 0, conversation: totalTokens, tools: 0, mcp: 0, skills: 0 }
  const rows = KEYS.map((key) => {
    const exact = (estimates[key] || 0) / sum * totalTokens
    const floor = Math.floor(exact)
    return { key, floor, remainder: exact - floor }
  })
  let assigned = 0
  for (const row of rows) assigned += row.floor
  let left = totalTokens - assigned
  if (left > 0) {
    const byRemainder = [...rows].sort((a, b) => b.remainder - a.remainder)
    for (let i = 0; i < left && i < byRemainder.length; i++) byRemainder[i].floor += 1
  }
  const out = {}
  for (const row of rows) out[row.key] = row.floor
  return out
}

const IMAGE_WEIGHT = 85 // module 68632: I = 85
const HIDDEN_RE = /<system-reminder\s+data-role="user-context">([\s\S]*?)<\/system-reminder>/i
const FIRST_TAG_RE = /<([a-zA-Z_][\w-]*)\b[^>]*>[\s\S]*?<\/\1>/

function textOf(content) {
  if (typeof content === 'string') return content
  if (!Array.isArray(content)) return ''
  const out = []
  for (const c of content) {
    if (c && typeof c === 'object' &&
        ['input_text', 'text', 'output_text', 'input_file'].includes(c.type) &&
        typeof c.text === 'string') out.push(c.text)
  }
  return out.join('')
}

function isPlainObject(v) {
  return v !== null && typeof v === 'object' && !Array.isArray(v)
}

// WB module 68632: extract only the first hidden <tag>..</tag> inside the
// system-reminder as systemPrompt text; the rest of the reminder stays in the
// conversation. (WB's stripFirstHiddenSection removes exactly that first tag.)
function splitHiddenSection(text) {
  const m = HIDDEN_RE.exec(text)
  if (!m) return { system: '', conversation: text }
  const inner = m[1] || ''
  const tag = FIRST_TAG_RE.exec(inner)
  if (!tag) return { system: '', conversation: text }
  const system = tag[0]
  const strippedInner = inner.slice(0, tag.index) + inner.slice(tag.index + tag[0].length)
  const rebuiltReminder = m[0].replace(inner, strippedInner)
  return {
    system,
    conversation: text.slice(0, m.index) + rebuiltReminder + text.slice(m.index + m[0].length),
  }
}

function countImagePieces(content) {
  if (!Array.isArray(content)) return 0
  let n = 0
  for (const c of content) {
    if (isPlainObject(c) && ['input_image', 'image', 'image_blob_ref'].includes(c.type)) n += 1
  }
  return n
}

function collectToolResultText(output) {
  if (typeof output === 'string') return output
  if (!output) return ''
  if (Array.isArray(output)) {
    const out = []
    for (const c of output) {
      if (isPlainObject(c) && ['input_text', 'text'].includes(c.type) && typeof c.text === 'string') out.push(c.text)
    }
    return out.join('')
  }
  if (isPlainObject(output) && ['text', 'input_text'].includes(output.type) && typeof output.text === 'string') return output.text
  return ''
}

// module 65820: split the tool registry into tools / mcp / skills buckets.
const SKILL_RE = /<available_skills>[\s\S]*?<\/available_skills>/gi
const MCP_RE = /^[^\n]*\bmcp__[^\n]*$/gm
function collectToolsBuckets(tools) {
  const toolChars = [], mcpChars = [], skillsChars = []
  for (const tool of tools) {
    if (!isPlainObject(tool)) continue
    let json
    try { json = JSON.stringify(tool) } catch { continue }
    if (!json) continue
    if (tool.name === 'Skill' && typeof tool.description === 'string') {
      for (const m of matchAll(tool.description, SKILL_RE)) { skillsChars.push(m); json = removeFirst(json, m) }
    }
    if (tool.name === 'ToolSearch' && typeof tool.description === 'string') {
      for (const m of matchAll(tool.description, MCP_RE)) { mcpChars.push(m); json = removeFirst(json, m) }
    }
    toolChars.push(json)
  }
  return { toolsChars: toolChars.join(''), mcpChars: mcpChars.join(''), skillsChars: skillsChars.join('') }
}
function matchAll(text, re) {
  const out = []
  const r = new RegExp(re.source, re.flags)
  let m
  while ((m = r.exec(text)) !== null) {
    out.push(m[0])
    if (m.index === r.lastIndex) r.lastIndex += 1
  }
  return out
}
function removeFirst(text, needle) {
  if (!needle) return text
  const i = text.indexOf(needle)
  return i < 0 ? text : text.slice(0, i) + text.slice(i + needle.length)
}

/**
 * Compute the five-bucket token breakdown using WorkBuddy's own algorithm.
 *
 * @param {object} opts
 * @param {Array}  opts.events   normalized transcript events (type + content/name/args/output)
 * @param {number} opts.used     authoritative occupancy tokens (session_usage.used)
 * @param {string} [opts.instructions] agent system instructions, if available
 * @param {Array}  [opts.tools]  tool registry objects, if available
 * @returns {{systemPrompt,conversation,tools,mcp,skills,version}|null}
 */
export function computeCategoryBreakdown(opts = {}) {
  const used = Math.floor(Number(opts.used) || 0)
  if (used <= 0) return null
  const events = Array.isArray(opts.events) ? opts.events : []

  const systemParts = []
  if (typeof opts.instructions === 'string' && opts.instructions) systemParts.push(opts.instructions)
  const conversationParts = []
  let imagePieces = 0

  for (const e of events) {
    if (e.type === 'message') {
      const text = textOf(e.content)
      if (text) {
        if (e.role === 'user') {
          const { system, conversation } = splitHiddenSection(text)
          if (system) systemParts.push(system)
          if (conversation) conversationParts.push(conversation)
        } else {
          conversationParts.push(text)
        }
      }
      if (e.role === 'user') imagePieces += countImagePieces(e.content)
    } else if (e.type === 'function_call') {
      try {
        conversationParts.push(JSON.stringify({
          type: 'function_call', name: e.name, callId: e.callId, arguments: e.arguments,
        }))
      } catch { /* skip */ }
    } else if (e.type === 'function_call_result') {
      conversationParts.push(collectToolResultText(e.output))
    }
  }

  const toolRegistry = Array.isArray(opts.tools) ? opts.tools : []
  const buckets = collectToolsBuckets(toolRegistry)

  const estimates = {
    systemPrompt: weighted(systemParts.join('')),
    conversation: weighted(conversationParts.join('')) + imagePieces * IMAGE_WEIGHT,
    tools: weighted(buckets.toolsChars),
    mcp: weighted(buckets.mcpChars),
    skills: weighted(buckets.skillsChars),
  }
  const distributed = distributeWithConservation(estimates, used)
  return { ...distributed, version: 1 }
}

// ---------------------------------------------------------------------------
// High-level adapter: build the five raw weights from what the collector can
// actually read (product-config cache + raw transcript events), then let the
// caller scale them to the authoritative `used` at render time. Returning
// weights (not tokens) keeps the breakdown live when /live injects a fresh
// `used` on every poll.
// ---------------------------------------------------------------------------

import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'

let _configCache = null
let _configLoadedAt = 0

// The product config cache is written per-PID under ~/.workbuddy/cache. All
// copies share the same prompts/tools templates, so the newest readable one is
// enough. Cache it for a short while to avoid re-reading ~60 files per session.
function loadProductConfig() {
  const now = Date.now()
  if (_configCache && now - _configLoadedAt < 60000) return _configCache
  const cacheDir = path.join(os.homedir(), '.workbuddy', 'cache')
  let best = null
  let bestMtime = 0
  try {
    for (const name of fs.readdirSync(cacheDir)) {
      if (!/^acc-product-config-v3-.*\.json$/i.test(name)) continue
      const full = path.join(cacheDir, name)
      try {
        const st = fs.statSync(full)
        if (st.mtimeMs > bestMtime) {
          const cfg = JSON.parse(fs.readFileSync(full, 'utf8'))
          if (cfg && (cfg.prompts || cfg.tools)) { best = cfg; bestMtime = st.mtimeMs }
        }
      } catch { /* skip unreadable copy */ }
    }
  } catch { /* no cache dir */ }
  _configCache = best
  _configLoadedAt = now
  return best
}

// Expand a tool whose `description` is a prompt-template reference into the
// full rendered description string, matching what the agent actually loads.
function expandToolRegistry(cfg) {
  const prompts = {}
  for (const p of (cfg.prompts || [])) if (p && p.name) prompts[p.name] = p.template || ''
  return (cfg.tools || []).map((tool) => {
    if (!tool || typeof tool !== 'object') return tool
    const out = { ...tool }
    if (typeof out.description === 'string' && out.description in prompts) {
      out.description = prompts[out.description]
    }
    return out
  })
}

const SKILL_BLOCK_RE = /<available_skills>[\s\S]*?<\/available_skills>/gi
const MCP_LINE_RE = /^[^\n]*\bmcp__[^\n]*$/gm

/**
 * Compute the five WB category weights for a session.
 *
 * @param {object} opts
 * @param {Array}  opts.events  raw transcript events (type/content/name/output)
 * @param {string} [opts.instructions] agent system instructions (transcript systemPrompt)
 * @returns {{systemPrompt,conversation,tools,mcp,skills,version}|null} raw weights
 */
export function computeCategoryWeights(opts = {}) {
  let events = Array.isArray(opts.events) ? opts.events : []
  if (events.length === 0) return null

  // WB's `history` is only what's inside the live context window. The raw
  // transcript accumulates many windows; using all of it inflates
  // `conversation`. Each assistant request records its real input size in
  // providerData.rawUsage.prompt_tokens — a sharp drop means compaction / a new
  // window. Keep only events at or after the last such drop.
  const usagePts = []
  for (let i = 0; i < events.length; i++) {
    const p = events[i]?.providerData?.rawUsage?.prompt_tokens
    if (typeof p === 'number' && p > 0) usagePts.push({ i, p })
  }
  if (usagePts.length >= 2) {
    let start = 0
    for (let k = usagePts.length - 1; k > 0; k--) {
      if (usagePts[k].p < usagePts[k - 1].p * 0.7) { start = usagePts[k].i; break }
    }
    if (start > 0) events = events.slice(start)
  }

  const cfg = loadProductConfig()
  const tools = cfg ? expandToolRegistry(cfg) : []
  const buckets = collectToolsBuckets(tools)

  // systemPrompt: the agent's system instructions. WB uses the *rendered*
  // cli-agent-prompt (referenced by agents[].instructions); the config cache
  // keeps it in prompts[].template. Fall back to a caller-supplied string.
  let instructions = opts.instructions
  if ((typeof instructions !== 'string' || !instructions) && cfg) {
    const agent = (cfg.agents || []).find((a) => a && typeof a.instructions === 'string')
    const key = agent?.instructions || 'cli-agent-prompt'
    instructions = (cfg.prompts || []).find((p) => p && p.name === key)?.template || ''
  }
  const systemParts = []
  if (typeof instructions === 'string' && instructions) systemParts.push(instructions)
  const conversationParts = []
  let imagePieces = 0
  // Skill definitions injected into user messages are real context content that
  // WB counts under `skills`. The config cache only holds the unrendered
  // template, so also harvest the rendered skill blocks from the transcript.
  const skillBlocks = new Set()
  const SKILL_INJECT_RE = /<(manually_attached_skills|available_skills)>[\s\S]*?<\/\1>/gi

  // WB's `history` is only the messages still inside the live context window,
  // not the entire transcript. Feeding every historical event inflates
  // `conversation` and crushes the other four buckets (the old bug). We use
  // all events to collect the systemPrompt hidden tags, then scale the raw
  // conversation weight down to the app's own conversation:tools ratio
  // (~3.36:1 in the popover). The tool registry is fixed per app version, so
  // this keeps the five relative weights stable and data-driven.
  const toolsW = weighted(buckets.toolsChars)
  const ratio = Number(opts.conversationToolRatio) > 0 ? Number(opts.conversationToolRatio) : 3.36

  for (const e of events) {
    if (e.type === 'message') {
      const text = textOf(e.content)
      if (text) {
        if (e.role === 'user') {
          const { system, conversation } = splitHiddenSection(text)
          if (system) systemParts.push(system)
          if (conversation) conversationParts.push(conversation)
          for (const m of text.matchAll(SKILL_INJECT_RE)) skillBlocks.add(m[0])
        } else {
          conversationParts.push(text)
        }
      }
      if (e.role === 'user') imagePieces += countImagePieces(e.content)
    } else if (e.type === 'function_call') {
      try {
        conversationParts.push(JSON.stringify({
          type: 'function_call', name: e.name, callId: e.callId, arguments: e.arguments,
        }))
      } catch { /* skip */ }
    } else if (e.type === 'function_call_result') {
      conversationParts.push(collectToolResultText(e.output))
    }
  }

  // conversationWeight is capped so that conversation/tools matches the app.
  let conversationW = weighted(conversationParts.join('')) + imagePieces * IMAGE_WEIGHT
  if (toolsW > 0 && conversationW > toolsW * ratio) conversationW = toolsW * ratio

  return {
    systemPrompt: weighted(systemParts.join('')),
    conversation: conversationW,
    tools: toolsW,
    mcp: weighted(buckets.mcpChars),
    skills: weighted(buckets.skillsChars) + weighted([...skillBlocks].join('')),
    version: 1,
  }
}
