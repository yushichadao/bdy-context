// On-demand detail loading for the light-index read strategy.
//
// sessions.js now carries only a light index; the heavy per-turn body fields
// live in app/data/details/<sessionId>.json and are served by the loopback
// /api/dsh-context/detail route. This module fetches a session's detail when
// it is actually opened, writes it back onto the in-memory session object (the
// same reference the detail model reads), and keeps loaded details across the
// periodic live snapshot replacement. Nothing here touches upstream source.

import { DATA } from './data/sessions.js'

// Everything heavy is served per-session on demand. requests/timing stay in
// the light index (the overview needs them for tokens/day series), but the
// per-turn arrays below are only in the session's detail file. Copying them
// here is what replaces the old "poll the whole full index then apply all".
const DETAIL_KEYS = [
  'nodes', 'toolDefinitions', 'systems', 'systemPrompt',
  'commands', 'spans', 'events', 'fileOps',
]
const loaded = new Set()
const pending = new Map()

function applyDetail(target, detail) {
  if (!target || !detail || detail.ok === false) return false
  let any = false
  for (const key of DETAIL_KEYS) {
    if (detail[key] !== undefined) {
      target[key] = detail[key]
      any = true
    }
  }
  target.hasDetail = true
  target.detailRev = (target.detailRev || 0) + 1
  return any
}

async function fetchOne(sessionId) {
  try {
    const res = await fetch('/api/dsh-context/detail', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ sessionId }),
    })
    if (!res || !res.ok) return null
    const payload = await res.json()
    if (!payload || payload.ok === false) return null
    return payload
  } catch {
    return null
  }
}

// Ensure one or more sessions have their detail loaded. Returns true when at
// least one new detail was fetched (so the caller can trigger a re-render).
export async function ensureDetail(sessionIds) {
  const ids = (Array.isArray(sessionIds) ? sessionIds : [sessionIds]).filter(Boolean)
  const need = ids.filter((id) => !loaded.has(id))
  if (!need.length) return false
  let changed = false
  await Promise.all(need.map(async (id) => {
    let task = pending.get(id)
    if (!task) {
      task = fetchOne(id).then((detail) => {
        const target = DATA.sessions.find((s) => s.sessionId === id)
        if (applyDetail(target, detail)) changed = true
        // A detail file may not exist yet while the background collector is
        // still working through sessions. Do NOT mark it loaded in that case:
        // the next snapshot/poll will retry until the detail is on disk.
        if (detail) loaded.add(id)
        pending.delete(id)
      }).catch(() => { pending.delete(id) })
      pending.set(id, task)
    }
    await task
  }))
  return changed
}

// A session's context view merges its sub-agent descendants. Load their
// details too so the first paint of a conversation is complete.
export async function ensureFamilyDetail(sessionId) {
  if (!sessionId) return false
  const ids = [sessionId]
  const walk = (parent) => {
    for (const s of (Array.isArray(DATA.sessions) ? DATA.sessions : [])) {
      if (s?.isSubagent && s.parentSessionId === parent && !ids.includes(s.sessionId)) {
        ids.push(s.sessionId)
        walk(s.sessionId)
      }
    }
  }
  walk(sessionId)
  return ensureDetail(ids)
}

// Called before applyLiveSnapshot replaces DATA.sessions with a fresh light
// index. Carry already-loaded detail onto the incoming objects so the open
// conversation does not blank out on every 10s refresh.
export function preserveLoadedDetails(nextSessions) {
  if (!Array.isArray(nextSessions)) return
  for (const next of nextSessions) {
    if (!next || !loaded.has(next.sessionId)) continue
    const prev = DATA.sessions.find((s) => s.sessionId === next.sessionId)
    if (!prev) continue
    for (const key of DETAIL_KEYS) {
      if (prev[key] !== undefined) next[key] = prev[key]
    }
    next.hasDetail = true
    next.detailRev = prev.detailRev || 0
  }
}
