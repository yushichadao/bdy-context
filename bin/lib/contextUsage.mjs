// WorkBuddy / CodeBuddy context-usage adapter.
//
// Source of truth: the desktop app's own local DB (~/.workbuddy/workbuddy.db).
// The "上下文用量" pill in the WB/CB UI is backed by two things:
//   - session_usage.used  -> live context occupancy in tokens (tracks a real
//     request's usage.input_tokens, updated as the session runs)
//   - sessions.context_window -> the window TIER the user is on. We read this
//     value straight from the DB on every call and never hardcode a tier list,
//     so whatever the app currently reports is what the dashboard shows.
//     This is what the UI uses as the denominator.
//
// Note: session_usage.size is NOT the authoritative tier. It can hold legacy
// or derived values that never appear in the tier list, so we prefer
// sessions.context_window live and only fall back to session_usage.size.
//
// Returns a Map<sessionId, { used, size, model, rawSize, updatedAt }>.
// Read-only and fully optional: if the DB is unavailable or tables are
// missing, callers fall back to the transcript-derived estimate. No upstream
// dsh-context file is modified.

import fs from 'node:fs'
import path from 'node:path'
import os from 'node:os'
import { createRequire } from 'node:module'

const require = createRequire(import.meta.url)

function finite(value) {
  return typeof value === 'number' && Number.isFinite(value) ? value
    : (typeof value === 'string' && value.trim() !== '' && Number.isFinite(Number(value)) ? Number(value) : 0)
}

// WB/CB persist the exact five-bucket breakdown shown in the "上下文用量"
// popover to a small JSON file under ~/.workbuddy/storage/user-*/scoped/*/.
// This is the same object the renderer receives as e.byCategory and is the
// authoritative per-category split (the five buckets sum to the recorded
// `used`). Unlike the reconstruction in categoryBreakdown.mjs these numbers
// come straight from the app, so we prefer them whenever present.
// Returns Map<sessionId, { systemPrompt, conversation, tools, mcp, skills, version }>.
export function readOfficialCategoryUsage(options = {}) {
  const home = options.home || os.homedir()
  const storage = path.join(home, '.workbuddy', 'storage')
  const out = new Map()
  let users
  try { users = fs.readdirSync(storage, { withFileTypes: true }) } catch { return out }
  for (const u of users) {
    if (!u.isDirectory()) continue
    const scoped = path.join(storage, u.name, 'scoped')
    let scopes
    try { scopes = fs.readdirSync(scoped, { withFileTypes: true }) } catch { continue }
    for (const sc of scopes) {
      if (!sc.isDirectory()) continue
      const file = path.join(scoped, sc.name, 'conversationContextUsage.json')
      let data
      try { data = JSON.parse(fs.readFileSync(file, 'utf8')) } catch { continue }
      for (const [sid, entry] of Object.entries(data || {})) {
        const c = entry && entry.usageByCategory
        if (!sid || !c) continue
        const weights = {
          systemPrompt: finite(c.systemPrompt),
          conversation: finite(c.conversation),
          tools: finite(c.tools),
          mcp: finite(c.mcp),
          skills: finite(c.skills),
          version: 1,
        }
        if (weights.systemPrompt + weights.conversation + weights.tools + weights.mcp + weights.skills <= 0) continue
        out.set(String(sid), weights)
      }
    }
  }
  return out
}

export function readContextUsage(options = {}) {
  const home = options.home || os.homedir()
  const dbPath = path.join(home, '.workbuddy', 'workbuddy.db')
  const out = new Map()
  // Attach the app's own persisted five-bucket split when available. This is
  // the exact number behind the WB/CB popover; the reconstruction algorithm is
  // only a fallback for sessions the app never reported.
  const official = readOfficialCategoryUsage({ home })
  if (!fs.existsSync(dbPath)) return out

  let DatabaseSync
  try {
    ({ DatabaseSync } = require('node:sqlite'))
  } catch {
    return out
  }
  let db
  try {
    db = new DatabaseSync(dbPath, { readOnly: true })
  } catch {
    return out
  }
  try {
    // Window tier + model live on sessions; live occupancy lives on
    // session_usage. Read both and join on session id.
    let usageRows = []
    let sessionRows = []
    try {
      usageRows = db.prepare('SELECT session_id, used, size, updated_at FROM session_usage').all()
    } catch { /* table missing -> no authoritative data */ }
    try {
      sessionRows = db.prepare('SELECT id, context_window, model FROM sessions').all()
    } catch { /* table missing -> fall back to usage.size */ }

    const sessionMeta = new Map()
    for (const row of sessionRows) {
      sessionMeta.set(String(row.id || ''), {
        contextWindow: finite(row.context_window),
        model: String(row.model || ''),
      })
    }

    for (const row of usageRows) {
      const id = String(row.session_id || '')
      const used = finite(row.used)
      const rawSize = finite(row.size)
      if (!id || used <= 0 || rawSize <= 0) continue
      const meta = sessionMeta.get(id) || {}
      // Real tier from sessions.context_window; degrade to session_usage.size.
      const size = meta.contextWindow > 0 ? meta.contextWindow : rawSize
      const officialWeights = official.get(id)
      out.set(id, {
        used,
        size,
        rawSize,
        model: meta.model || '',
        updatedAt: finite(row.updated_at),
        ...(officialWeights ? { categoryWeights: officialWeights } : {}),
      })
    }
  } finally {
    try { db.close() } catch { /* read-only handle already closed */ }
  }
  return out
}
