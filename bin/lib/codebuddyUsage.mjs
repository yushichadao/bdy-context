// CodeBuddy IDE 真实上下文用量适配器。
//
// CodeBuddy 的会话正文（history/<project>/<cid>/messages/*.json）里没有任何
// token 字段，只能靠文本长度估算，看板因此会把"当前上下文"显示成几十 token。
// 真实用量其实写在 IDE 自己的日志里，每一步模型调用都会落一行 notifyStepEnd，
// 带完整的 usage（inputTokens / outputTokens / totalTokens / cacheTokens /
// credit）。本模块只读地把这些值按会话 ID 提取出来。
//
// 日志路径：
//   %LOCALAPPDATA%/CodeBuddyExtension/Logs/CodeBuddyIDE/<日期>/<工作区>__<hash>.log
//
// 关联链路（三行日志拼起来）：
//   1) conversationId: <sid>, requestId: <rid>, traceId: <tid>   ← 把会话和请求绑定
//   2) notifyStepEnd ... requestId: <rid> ... usage: {...}        ← 每一步的真实用量
//   3) Agent execution successful with usage: {...}               ← 整个请求的汇总
//
// 返回 Map<sessionId, { used, size, rawSize, model, credit, requestCount,
// updatedAt, source: 'cb-log' }>，字段与 contextUsage.mjs 对齐，可直接作为
// collect.mjs 里 toTimeline 的 dbContextUsage 使用。任何路径缺失或解析失败
// 都返回空 Map，调用方照常退回估算值。不修改 CodeBuddy 的任何文件。

import fs from 'node:fs'
import path from 'node:path'
import os from 'node:os'

function finite(value) {
  const n = Number(value)
  return Number.isFinite(n) ? n : 0
}

function logRoot(options = {}) {
  if (options.logRoot) return options.logRoot
  const local = process.env.LOCALAPPDATA || path.join(os.homedir(), 'AppData', 'Local')
  return path.join(local, 'CodeBuddyExtension', 'Logs', 'CodeBuddyIDE')
}

// Date directories sort lexicographically (YYYY-MM-DD), which is also
// chronological. Reading in that order lets the last matching step win when
// a conversation spans several days / several log files.
function logFiles(root, days) {
  let dates
  try { dates = fs.readdirSync(root, { withFileTypes: true }) } catch { return [] }
  const cutoff = days > 0 ? Date.now() - days * 86400000 : 0
  const out = []
  for (const d of dates) {
    if (!d.isDirectory()) continue
    // Directory names are YYYY-MM-DD; skip obviously unrelated folders.
    if (!/^\d{4}-\d{2}-\d{2}$/.test(d.name)) continue
    if (cutoff) {
      const t = Date.parse(d.name + 'T00:00:00Z')
      if (Number.isFinite(t) && t < cutoff) continue
    }
    const dir = path.join(root, d.name)
    let entries
    try { entries = fs.readdirSync(dir, { withFileTypes: true }) } catch { continue }
    for (const e of entries) {
      if (!e.isFile() || !/\.log$/i.test(e.name)) continue
      const file = path.join(dir, e.name)
      try {
        const st = fs.statSync(file)
        if (cutoff && st.mtimeMs < cutoff) continue
        out.push({ file, mtime: st.mtimeMs })
      } catch { /* unreadable log -> skip */ }
    }
  }
  out.sort((a, b) => a.mtime - b.mtime)
  return out
}

// Model window tiers advertised by the IDE itself, keyed by model id. The
// native context-usage rows do not carry a window tier, so we join each
// session's model id (from providerData) against this table. This mirrors how
// WorkBuddy reads sessions.context_window per session instead of hardcoding a
// single global size. Also returns an `any` tier as a coarse fallback.
export function readCodeBuddyModelWindows(options = {}) {
  const root = logRoot(options)
  const files = logFiles(root, Number(options.days) || 365)
  const byId = new Map()
  let any = 0
  for (const { file } of files) {
    let text
    try { text = fs.readFileSync(file, 'utf8') } catch { continue }
    for (const line of text.split(/\r?\n/)) {
      const i = line.indexOf('model: {')
      if (i < 0 || !line.includes('contextWindow')) continue
      const j = line.indexOf('{', i)
      let depth = 0
      let end = -1
      for (let k = j; k < line.length; k += 1) {
        if (line[k] === '{') depth += 1
        else if (line[k] === '}') {
          depth -= 1
          if (depth === 0) { end = k + 1; break }
        }
      }
      if (end < 0) continue
      let model
      try { model = JSON.parse(line.slice(j, end)) } catch { continue }
      const cw = model?.contextWindow
      const size = finite(cw?.defaultLength)
      if (size <= 0) continue
      if (size > any) any = size
      const id = String(model.id || model.name || '')
      if (id && size > (byId.get(id) || 0)) byId.set(id, size)
    }
  }
  return { byId, any }
}

// Backwards-compatible helper used elsewhere: largest advertised tier.
export function readCodeBuddyWindowSize(options = {}) {
  return readCodeBuddyModelWindows(options).any
}

export function readCodeBuddyUsage(options = {}) {
  const root = logRoot(options)
  const out = new Map()
  const files = logFiles(root, Number(options.days) || 365)
  if (!files.length) return out

  // conversationId -> Set<requestId>.  One IDE log file holds many conversations.
  const convReq = new Map()
  // requestId -> ordered step usages (oldest first).
  const reqSteps = new Map()
  // requestId -> last step timestamp (ms) for ordering across requests.
  const reqTime = new Map()
  // requestId -> model id taken from the model/endpoint line when available.
  const reqModel = new Map()
  const windowSize = readCodeBuddyWindowSize(options)

  const lineTime = (line) => {
    const m = line.match(/^\[(\d{4})\/(\d{2})\/(\d{2}) (\d{2}):(\d{2}):(\d{2})\.(\d{3})\]/)
    if (!m) return 0
    return Date.parse(m[1] + '-' + m[2] + '-' + m[3] + 'T' + m[4] + ':' + m[5] + ':' + m[6] + '.' + m[7])
  }

  for (const { file } of files) {
    let text
    try { text = fs.readFileSync(file, 'utf8') } catch { continue }

    for (const line of text.split(/\r?\n/)) {
      // 1) conversation <-> request binding
      const bind = line.match(/conversationId:\s*([a-f0-9]{32}),\s*requestId:\s*([a-f0-9]{32}),\s*traceId:/i)
      if (bind) {
        const sid = bind[1]; const rid = bind[2]
        if (!convReq.has(sid)) convReq.set(sid, new Set())
        convReq.get(sid).add(rid)
      }

      // 2) per-step real usage
      const step = line.match(/notifyStepEnd,\s*step:\s*(\d+),\s*requestId:\s*([a-f0-9]+),\s*messageId:\s*([a-f0-9]+),\s*usage:\s*(\{[^}]*\})/i)
      if (step) {
        const rid = step[2]
        let usage
        try { usage = JSON.parse(step[4]) } catch { continue }
        const t = lineTime(line)
        if (!reqSteps.has(rid)) reqSteps.set(rid, [])
        reqSteps.get(rid).push({ step: finite(step[1]), usage, time: t })
        if (t > (reqTime.get(rid) || 0)) reqTime.set(rid, t)
        continue
      }

      // 3) model id, when the agent logs its resolved model for a request
      const mm = line.match(/requestId:\s*([a-f0-9]{32})[^\n]{0,400}?modelId=([a-z0-9_.-]+)/i)
      if (mm && mm[2] !== 'unknown') reqModel.set(mm[1], mm[2])
    }
  }

  for (const [sid, rids] of convReq) {
    let best = null
    for (const rid of rids) {
      const steps = reqSteps.get(rid)
      if (!steps || !steps.length) continue
      const last = steps[steps.length - 1].usage
      const used = finite(last.inputTokens) || finite(last.lastTokens) || finite(last.totalTokens)
      if (used <= 0) continue
      const t = reqTime.get(rid) || 0
      if (!best || t >= best.time) {
        best = {
          used,
          size: windowSize,
          rawSize: finite(last.totalTokens),
          model: String(reqModel.get(rid) || ''),
          credit: steps.reduce((n, s) => n + finite(s.usage.credit), 0),
          requestCount: rids.size,
          stepCount: steps.length,
          updatedAt: t,
          source: 'cb-log',
          time: t,
        }
      }
    }
    if (best) out.set(sid, best)
  }
  return out
}

export default readCodeBuddyUsage
