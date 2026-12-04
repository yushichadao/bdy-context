// CodeBuddy 原生上下文用量适配器（只读）。
//
// CodeBuddy 新版会话记录 ~/.codebuddy/projects/**/<sid>.jsonl 会落
// `context-usage` 行，直接给出 `contextTokens` 与五类占比
// `usageByCategory`（systemPrompt / conversation / tools / mcp / skills）。
// 这是 CodeBuddy 自己显示的真实用量，其中 skills 就是新版技能占用的 token。
// 本模块只取每个会话最后一条，不改写 CodeBuddy 的任何文件。
//
// 返回 Map<sessionId, { used, size, model, categoryWeights, updatedAt, source }>。
// 该记录本身不带窗口上限。为与 WorkBuddy 按会话读 sessions.context_window
// 的能力对称，这里从会话自身 providerData.requestModelId 取该会话实际使用的
// 模型，再查 IDE 日志里该模型的 contextWindow.defaultLength 作为上限。
// 会话没有模型标记或日志缺失时退回日志里任意模型的最大档位，仍缺失留 0，
// 让调用方沿用会话自己的窗口档位。解析失败返回空 Map，调用方照常退回估算。

import fs from 'node:fs'
import path from 'node:path'
import os from 'node:os'
import { readCodeBuddyModelWindows } from './codebuddyUsage.mjs'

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
  const { byId, any: fallbackWindow } = readCodeBuddyModelWindows(options)

  // Track the latest model id per session so the window tier matches the
  // model that produced the newest usage, mirroring WB's per-session tier.
  const modelsBySession = new Map()
  const latestBySession = new Map()

  for (const file of jsonlFiles(root, cutoff)) {
    let text
    try { text = fs.readFileSync(file, 'utf8') } catch { continue }
    for (const line of text.split(/\r?\n/)) {
      const hasUsage = line.includes('"context-usage"')
      const hasModel = line.includes('requestModelId')
      if (!hasUsage && !hasModel) continue
      let row
      try { row = JSON.parse(line) } catch { continue }

      if (hasModel) {
        const pd = row?.providerData
        const id = String(pd?.requestModelId || '')
        const sid = String(row?.sessionId || sessionIdOf(row, file))
        if (id && sid) {
          const t = finite(row.timestamp)
          const prev = modelsBySession.get(sid)
          if (!prev || t >= prev.t) {
            modelsBySession.set(sid, { t, id, name: String(pd?.requestModelName || id) })
          }
        }
      }

      if (hasUsage && row?.type === 'context-usage') {
        const used = finite(row.contextTokens)
        const categoryWeights = weightsOf(row.usageByCategory)
        if (used <= 0 || !categoryWeights) continue
        const sid = sessionIdOf(row, file)
        if (!sid) continue
        const t = finite(row.timestamp)
        const prev = latestBySession.get(sid)
        if (!prev || t > prev.updatedAt) {
          latestBySession.set(sid, { used, categoryWeights, updatedAt: t })
        }
      }
    }
  }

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
      const t = finite(row.timestamp)
      const prev = latestBySession.get(sid)
      if (!prev || t > prev.updatedAt) {
        latestBySession.set(sid, { used, categoryWeights, updatedAt: t })
      }
    }
  }

  for (const [sid, info] of latestBySession) {
    const model = modelsBySession.get(sid)
    const modelId = model?.id || ''
    const size = (modelId && byId.get(modelId)) || fallbackWindow
    out.set(sid, {
      used: info.used,
      size,
      model: model?.name || '',
      updatedAt: info.updatedAt,
      source: 'codebuddy-context-usage',
      categoryWeights: info.categoryWeights,
    })
  }
  return out
}

export default readCodeBuddyContextUsage
