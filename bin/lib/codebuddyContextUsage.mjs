// CodeBuddy 原生上下文用量适配器（只读）。
//
// CodeBuddy 新版会话记录 ~/.codebuddy/projects/**/<sid>.jsonl 会落
// `context-usage` 行，直接给出 `contextTokens` 与五类占比
// `usageByCategory`（systemPrompt / conversation / tools / mcp / skills）。
// 这是 CodeBuddy 自己显示的真实用量，其中 skills 就是新版技能占用的 token。
// 本模块只取每个会话最后一条，不改写 CodeBuddy 的任何文件。
//
// 返回 Map<sessionId, { used, size, categoryWeights, updatedAt, source }>。
// size 不由该记录给出，留 0 让调用方沿用会话自己的窗口档位；缺失或解析失败
// 都返回空 Map，调用方照常退回日志用量或文本长度估算。

import fs from 'node:fs'
import path from 'node:path'
import os from 'node:os'

function finite(value) {
  const n = typeof value === 'string' && value.trim() !== '' ? Number(value) : value
  return typeof n === 'number' && Number.isFinite(n) ? n : 0
}

function sessionIdOf(row, file) {
  const direct = String(row.sessionId || '')
  if (direct) return direct
  const meta = String(row._meta?.baggage || '')
  const match = /codebuddy\.session_id=([^,;\s]+)/i.exec(meta)
  if (match) return match[1]
  return path.basename(file, '.jsonl')
}

function weightsOf(raw) {
  if (!raw || typeof raw !== 'object') return null
  const weights = {
    systemPrompt: finite(raw.systemPrompt),
    conversation: finite(raw.conversation),
    tools: finite(raw.tools),
    mcp: finite(raw.mcp),
    skills: finite(raw.skills),
    version: 1,
  }
  const total = weights.systemPrompt + weights.conversation + weights.tools + weights.mcp + weights.skills
  return total > 0 ? weights : null
}

function jsonlFiles(dir, cutoff, out = []) {
  let entries
  try { entries = fs.readdirSync(dir, { withFileTypes: true }) } catch { return out }
  for (const entry of entries) {
    const full = path.join(dir, entry.name)
    if (entry.isDirectory()) {
      jsonlFiles(full, cutoff, out)
      continue
    }
    if (!entry.isFile() || !/\.jsonl$/i.test(entry.name)) continue
    try {
      if (cutoff && fs.statSync(full).mtimeMs < cutoff) continue
    } catch { continue }
    out.push(full)
  }
  return out
}

export function readCodeBuddyContextUsage(options = {}) {
  const home = options.home || os.homedir()
  const root = options.root || path.join(home, '.codebuddy', 'projects')
  const days = finite(options.days)
  const cutoff = days > 0 ? Date.now() - days * 86400000 : 0
  const out = new Map()

  for (const file of jsonlFiles(root, cutoff)) {
    let text
    try { text = fs.readFileSync(file, 'utf8') } catch { continue }
    for (const line of text.split(/\r?\n/)) {
      if (!line.includes('"context-usage"')) continue
      let row
      try { row = JSON.parse(line) } catch { continue }
      if (row?.type !== 'context-usage') continue
      const used = finite(row.contextTokens)
      const categoryWeights = weightsOf(row.usageByCategory)
      if (used <= 0 || !categoryWeights) continue
      const sid = sessionIdOf(row, file)
      if (!sid) continue
      const updatedAt = finite(row.timestamp)
      const prior = out.get(sid)
      if (prior && prior.updatedAt > updatedAt) continue
      out.set(sid, {
        used,
        size: 0,
        model: String(row.model || ''),
        updatedAt,
        source: 'codebuddy-context-usage',
        categoryWeights,
      })
    }
  }
  return out
}

export default readCodeBuddyContextUsage
