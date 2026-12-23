// 在页面内应答上游 dsh-context 的 HTTP 路由，并补充 live / collect / detail
// 等本地路由。upstream/ 源码不改动，数据来自 WorkBuddy / WorkBuddy Code 的会话。
import { DATA } from './data/sessions.js'
import { LIST_PAGE_SIZE, setListPage } from './list-pager.js'
import { filterByProduct } from './productFilter.js'
import { preserveLoadedDetails } from './detailLoader.js'

const FACT_KEYS = ['system', 'tools', 'user', 'inject', 'skill', 'assistant', 'tool']
const HISTORY_PARTS = ['requests', 'events', 'milestones', 'nodes', 'archive', 'files', 'spans']

// Full datasets stay in the API responses. The native row-window shim applies
// the active page only after upstream has filtered and sorted the rows.
// The *_floor fields stay 0 so upstream never starts an older-page fill.
export const COMMAND_PAGE_SIZE = LIST_PAGE_SIZE

export function setCommandPage(page) {
  setListPage('commands', page)
}
export function commandPageCount(session) {
  return Math.max(1, Math.ceil((session?.commands || []).length / LIST_PAGE_SIZE))
}
function pagedCommands(session) {
  return Array.isArray(session?.commands) ? session.commands : []
}

export function revisionOfData() {
  return 'native-' + String(DATA.meta?.generatedAt || 'local')
}

// The light index carries COMPACT PROJECTIONS of fileOps/commands (only the
// tally fields: tool/skill/program/time) to keep first paint small. The real
// arrays live in per-session detail files and are fetched when a session is
// opened. But React's first render of a session happens BEFORE that detail
// fetch lands, so the bare projection is rendered once — and upstream's file
// renderer calls path.endsWith('/') on each op, which throws when `path` is
// missing. That exception is caught by the global error boundary, replacing
// the whole context view with the "重试" card (looks like all UI is gone).
// Fill safe placeholder fields on the projection so the first frame renders;
// ensureDetail() overwrites the whole array with real data moments later.
// Only touch entries that lack a field — a real loaded detail is left intact.
function normalizeProjection(session) {
  if (!session || typeof session !== 'object') return
  if (Array.isArray(session.fileOps)) {
    for (const op of session.fileOps) {
      if (!op || typeof op !== 'object') continue
      if (op.path === undefined) op.path = ''
      if (op.kind === undefined) op.kind = 'text'
      if (op.seq === undefined) op.seq = 0
      if (op.added === undefined) op.added = 0
      if (op.removed === undefined) op.removed = 0
      if (op.err === undefined) op.err = false
      if (op.reads === undefined) op.reads = 0
      if (op.writes === undefined) op.writes = 0
      if (op.searches === undefined) op.searches = 0
      // Do NOT invent hits: only search ops carry a hit count upstream.
      // Giving read/write ops hits=0 makes every expanded row claim "0 处命中".
    }
  }
  if (Array.isArray(session.commands)) {
    for (const rec of session.commands) {
      if (!rec || typeof rec !== 'object') continue
      if (rec.cmd === undefined) rec.cmd = ''
      if (rec.seq === undefined) rec.seq = 0
      if (rec.status === undefined) rec.status = 'completed'
      if (rec.resultSeq === undefined) rec.resultSeq = 0
    }
  }
}

export function applyLiveSnapshot(payload) {
  const snapshot = payload && typeof payload === 'object' ? payload : null
  if (snapshot === null || !Array.isArray(snapshot.sessions)) return false
  // Credit balance is refreshed independently of sessions. Accept it even when
  // the session list itself is rejected (empty mid-collect snapshot), or the
  // pill would keep showing a stale number while everything else updates.
  if (snapshot.credits && typeof snapshot.credits === 'object') {
    const changed = JSON.stringify(snapshot.credits) !== JSON.stringify(DATA.credits)
    DATA.credits = snapshot.credits
    if (changed && typeof window !== 'undefined') {
      window.dispatchEvent(new Event('bdy-credits-updated'))
    }
  }
  // Never wipe a populated dashboard with an empty snapshot. A collect that is
  // mid-rebuild (or a first boot before any data exists on this machine) can
  // legitimately yield zero sessions; applying that over live data is what
  // made lists go blank while the pager still showed the old total. An empty
  // snapshot is only accepted when we have nothing to lose.
  if (snapshot.sessions.length === 0 && Array.isArray(DATA.sessions) && DATA.sessions.length > 0) return false
  DATA.meta = snapshot.meta && typeof snapshot.meta === 'object' ? snapshot.meta : DATA.meta
  // The live poll carries a light index only; keep any details already loaded
  // so the open conversation does not blank out between refreshes.
  preserveLoadedDetails(snapshot.sessions)
  // Guard the bare projections used on the first frame (see normalizeProjection).
  for (const s of snapshot.sessions) normalizeProjection(s)
  DATA.sessions.splice(0, DATA.sessions.length, ...snapshot.sessions)
  return true
}

function jsonResponse(value, status = 200) {
  return { ok: status < 400, status, json: async () => value }
}

function envelope(value) {
  return jsonResponse({ ok: true, value, revision: revisionOfData() })
}

// Route calls stay honest: an empty result is recorded as an environment
// state, never replaced with synthetic data. The settings panel reads this log
// so "点了没反应" can be told apart from "这个环境本来就没有该资源".
const ROUTE_LOG_LIMIT = 160
if (typeof window !== 'undefined' && !Array.isArray(window.__bdyRouteLog)) {
  window.__bdyRouteLog = []
}

export function routeNameOf(url) {
  const clean = String(url || '').split('?')[0]
  return clean.slice(clean.lastIndexOf('/') + 1) || 'unknown'
}

function emptyValueOf(value) {
  if (value === null || value === undefined) return true
  if (Array.isArray(value)) return value.length === 0
  if (typeof value !== 'object') return false
  return Object.keys(value).length === 0
}

export function classifyRoute(route, payload, ms = 0) {
  const name = routeNameOf(route)
  const base = {
    route: name,
    ms: Math.max(0, Math.round(Number(ms) || 0)),
    at: Date.now(),
  }
  if (payload === undefined || payload === null) {
    return { ...base, state: 'empty', note: name === 'live' ? '静态快照模式：本地实时服务未启动' : '离线环境未返回内容' }
  }
  if (payload.ok === false) return { ...base, state: 'error', note: '接口返回失败' }
  const value = payload.value !== undefined ? payload.value : payload
  if (name === 'delta' && value === null) {
    return { ...base, state: 'fallback', note: '无服务端增量；上游按本地快照自行差分' }
  }
  if (name === 'version') {
    return { ...base, state: 'empty', note: '离线快照无可用更新（不是更新失败）' }
  }
  if (name === 'attachment') {
    return typeof value?.path === 'string' && value.path !== ''
      ? { ...base, state: 'ok', note: '已定位本地路径' }
      : { ...base, state: 'empty', note: '快照未记录该附件的本地路径' }
  }
  if (name === 'live') {
    return payload.ok === true
      ? { ...base, state: 'ok', note: '本地实时服务已连接' }
      : { ...base, state: 'empty', note: '静态快照模式：本地实时服务未启动' }
  }
  return emptyValueOf(value)
    ? { ...base, state: 'empty', note: '当前快照没有对应记录' }
    : { ...base, state: 'ok', note: '返回真实快照数据' }
}

function recordRoute(route, body, payload, ms = 0) {
  if (typeof window === 'undefined') return
  const entry = classifyRoute(route, payload, ms)
  entry.sessionId = body?.sessionId || ''
  window.__bdyRouteLog.unshift(entry)
  if (window.__bdyRouteLog.length > ROUTE_LOG_LIMIT) window.__bdyRouteLog.length = ROUTE_LOG_LIMIT
}

function attachmentPathOf(body) {
  const s = byId(body?.sessionId)
  const id = String(body?.attachmentId || '')
  if (id === '') return ''
  if (id.startsWith('file:')) {
    try { return decodeURIComponent(id.slice(5)) } catch { return '' }
  }
  const ops = Array.isArray(s?.fileOps) ? s.fileOps : []
  const hit = ops.find((op) => op.path === id || op.attachmentId === id
    || (typeof op.full === 'string' && op.full.includes(id)))
  return typeof hit?.path === 'string' ? hit.path : ''
}

function sessions() {
  // Cloud-only records have no local transcript and no context trace. They are
  // excluded at collection time; filter stale snapshots here as well so the UI
  // never shows an empty "暂无上下文数据" card.
  const base = Array.isArray(DATA.sessions)
    ? DATA.sessions.filter((s) => s?.source !== 'cloud' && s?.transport !== 'cloud')
    : []
  return filterByProduct(base)
}

function credits() {
  return DATA.credits || null
}

function visibleSessions() {
  return sessions().filter((s) => !s.isSubagent)
}

function byId(id) {
  return sessions().find((s) => s.sessionId === id || s.id === id) || null
}

function childrenOf(id) {
  return sessions().filter((s) => s.isSubagent && s.parentSessionId === id)
}

function descendantsOf(id, seen = new Set()) {
  const out = []
  const walk = (parent) => {
    for (const child of childrenOf(parent)) {
      if (seen.has(child.sessionId)) continue
      seen.add(child.sessionId)
      out.push(child)
      walk(child.sessionId)
    }
  }
  walk(id)
  return out
}

function requestsOf(s) {
  const rows = Array.isArray(s?.requests) ? s.requests : []
  // Upstream's timelineChart treats any request carrying stepCount as one
  // aggregated turn bar. Legacy sessions store stepCount:1 on every request,
  // which collapses the turn-label row to one bar per turn and leaves the
  // labels misaligned with (and eventually scrolled off) the step bars.
  // Only a genuine aggregate (>1) may keep the field; nothing is recollected.
  if (!rows.some((r) => num(r?.stepCount) <= 1)) return rows
  return rows.map((r) => {
    if (num(r?.stepCount) > 1) return r
    const { stepCount: _drop, ...rest } = r
    return rest
  })
}

function num(v) {
  return typeof v === 'number' && Number.isFinite(v) ? v : 0
}

function creditOf(s) {
  return num(s?.credit)
}

function tokensOf(s) {
  return requestsOf(s).reduce((n, r) => n + num(r.total), 0)
}

function familyOf(s) {
  return [s, ...descendantsOf(s.sessionId)]
}

function familyTokensOf(s) {
  return familyOf(s).reduce((n, item) => n + tokensOf(item), 0)
}

function familyCreditOf(s) {
  return familyOf(s).reduce((n, item) => n + creditOf(item), 0)
}

function familyRequestsOf(s) {
  return familyOf(s).flatMap(requestsOf)
}

// Parts must cover the same family scope as summary.tokens. Otherwise a parent
// with subagents shows a lower breakdown total than its own KPI.
function partsOf(list) {
  const totals = {}
  for (const s of list) {
    for (const r of familyRequestsOf(s)) {
      for (const key of FACT_KEYS) totals[key] = (totals[key] || 0) + num(r[key])
    }
  }
  return Object.entries(totals).map(([key, value]) => ({ key, value }))
}

function dayKey(time) {
  if (!time) return null
  const d = new Date(time)
  if (Number.isNaN(d.getTime())) return null
  const p = (n) => String(n).padStart(2, '0')
  return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate())
}

function lastTimeOf(s) {
  const explicit = num(s?.lastTime)
  if (explicit) return explicit
  const rows = requestsOf(s)
  return rows.length ? num(rows[rows.length - 1].time) : 0
}

// Project labels came from the collector's friendlyTitleOf, which used to
// reduce every workspace dir to a bare tail ("39", "cub", "brower"). Fall back
// to the cwd leaf so filtering chips and cards always show a readable name,
// even against an older snapshot that still carries the broken value.
// Project grouping should reflect the stable product directory one level above
// the session workspace (WorkBuddy Code / WorkBuddy), not the timestamped workspace
// folder itself (e.g. WorkBuddy-2026-11-17-00-54-39). cwd looks like
// c:\Users\<user>\WorkBuddy\<workspace>; the parent of the leaf is the product.
function projectParentOf(cwd) {
  const parts = String(cwd || '').replace(/\\/g, '/').split('/').filter(Boolean)
  if (parts.length < 2) return undefined
  const parent = parts[parts.length - 2]
  if (/^\d{1,4}$/.test(parent) || /^[0-9a-f-]{8,}$/i.test(parent)) return undefined
  return /^(workbuddy|codebuddy)$/i.test(parent)
    ? (parent.toLowerCase() === 'codebuddy' ? 'WorkBuddy Code' : 'WorkBuddy')
    : parent
}

function projectLabelOf(s) {
  const parent = projectParentOf(s?.cwd)
  if (parent) return parent
  const raw = String(s?.project || '')
  if (raw && !/^\d{1,4}$/.test(raw) && !/^[0-9a-f-]{8,}$/i.test(raw) && raw !== 'subagents') return raw
  const cwd = String(s?.cwd || '')
  if (cwd) {
    const leaf = cwd.replace(/\\/g, '/').split('/').filter(Boolean).at(-1)
    if (leaf && !/^\d{1,4}$/.test(leaf) && !/^[0-9a-f-]{8,}$/i.test(leaf)) return leaf
  }
  return raw && !/^\d{1,4}$/.test(raw) && !/^[0-9a-f-]{8,}$/i.test(raw) ? raw : undefined
}

// Upstream sends either a preset string ('today' | '7d' | '30d') or an
// explicit { start, end } window. The shim used to read .start from the string
// and silently skipped every preset, so switching ranges changed the highlight
// but never changed any data. Mirror upstream overviewQuery.rangeWindowOf().
function rangeWindowOf(range) {
  if (!range) return null
  if (typeof range === 'object') {
    const start = range.start
    if (typeof start !== 'number' || !Number.isFinite(start)) return null
    const end = range.end === null || range.end === undefined
      ? null
      : (Number.isFinite(range.end) ? range.end : null)
    return { start, end }
  }
  if (typeof range !== 'string') return null
  const now = Date.now()
  if (range === 'today') {
    const midnight = new Date(now)
    midnight.setHours(0, 0, 0, 0)
    return { start: midnight.getTime(), end: null }
  }
  if (range === '7d' || range === '30d') {
    return { start: now - (range === '7d' ? 7 : 30) * 86_400_000, end: null }
  }
  return null
}

function rowMatchesScope(s, scope, tallyField) {
  if (!scope || typeof scope !== 'object') return true
  if (scope.group) {
    const group = scope.group === '__ungrouped__' ? '' : scope.group
    if ((projectLabelOf(s) || '') !== group) return false
  }
  if (scope.day) {
    const hit = requestsOf(s).some((r) => dayKey(r.time) === scope.day)
    if (!hit) return false
  }
  if (scope.query) {
    const q = String(scope.query).toLowerCase()
    if (!(String(s.title || '') + ' ' + String(s.project || '')).toLowerCase().includes(q)) return false
  }
  if (scope.coverage === 'archived' && s.archived !== true) return false
  if (scope.coverage === 'active' && s.archived === true) return false
  // “归档”筛选表示所有已归档会话。默认 30 天窗口只是概览的时间范围，
  // 不该把更早归档的会话从归档列表里抹掉；显式选的某一天/日历仍然生效。
  const rangeApplies = !(scope.coverage === 'archived' && !scope.calendar)
  if (rangeApplies && scope.range) {
    const window = rangeWindowOf(scope.range)
    if (window) {
      const time = lastTimeOf(s)
      if (window.start && time < window.start) return false
      if (window.end !== null && time > window.end) return false
    }
  }
  if (scope.calendar) {
    const from = dayKey(scope.calendar.start)
    const to = dayKey(scope.calendar.end)
    const hit = requestsOf(s).some((r) => {
      const key = dayKey(r.time)
      return key !== null && (from === null || key >= from) && (to === null || key <= to)
    })
    if (!hit) return false
  }
  if (scope.pick && tallyField !== false) {
    const pick = scope.pick
    const names = new Set()
    for (const op of s.fileOps || []) if (pick.field === 'skills') names.add(op.skill || op.tool)
    if (pick.field === 'tools') for (const op of s.fileOps || []) names.add(op.tool)
    if (pick.field === 'cmds') for (const c of s.commands || []) names.add(c.program || c.tool)
    if (!names.has(pick.name)) return false
  }
  return true
}

function scopedSessions(scope, tallyField = false) {
  return visibleSessions().filter((s) => rowMatchesScope(s, scope, tallyField))
}

function coverageOf() {
  const all = visibleSessions()
  return {
    complete: true, running: false, remaining: 0, failed: 0,
    total: all.length, covered: all.length, unsupported: 0, unreadable: 0,
  }
}

function timingOf(list) {
  const calls = list.reduce((n, s) => n + requestsOf(s).length, 0)
  const toolCalls = list.reduce((n, s) => n + num(s.timing?.toolCalls), 0)
  const toolsMs = list.reduce((n, s) => n + num(s.timing?.toolsMs), 0)
  const toolBusyMs = list.reduce((n, s) => n + num(s.timing?.toolBusyMs), 0)
  // Every component of the active-time equation must use the same set of
  // sessions. Taking wall from all sessions but ttft/gen from only the first
  // inflates the "other" residual slice in the upstream timing card.
  const wallMs = list.reduce((n, s) => n + num(s.timing?.wallMs), 0)
  const ttftMs = list.reduce((n, s) => n + num(s.timing?.ttftMs), 0)
  const genMs = list.reduce((n, s) => n + num(s.timing?.genMs), 0)
  const reasoningMs = list.reduce((n, s) => n + num(s.timing?.reasoningMs), 0)
  const reasoningBlocks = list.reduce((n, s) => n + num(s.timing?.reasoningBlocks), 0)
  const textMs = list.reduce((n, s) => n + num(s.timing?.textMs), 0)
  const textBlocks = list.reduce((n, s) => n + num(s.timing?.textBlocks), 0)
  const toolArgMs = list.reduce((n, s) => n + num(s.timing?.toolArgMs), 0)
  const toolArgBlocks = list.reduce((n, s) => n + num(s.timing?.toolArgBlocks), 0)
  const idleMs = list.reduce((n, s) => n + num(s.timing?.idleMs), 0)
  const speedTokens = list.reduce((n, s) => n + num(s.timing?.speedTokens), 0)
  const speedMs = list.reduce((n, s) => n + num(s.timing?.speedMs), 0)
  const tools = {}
  for (const s of list) {
    for (const [name, rec] of Object.entries(s.timing?.tools || {})) {
      const cur = tools[name] || { calls: 0, ms: 0 }
      cur.calls += num(rec.calls)
      cur.ms += num(rec.ms)
      tools[name] = cur
    }
  }
  const windowTiming = { calls, toolCalls, toolsMs, wallMs }
  return {
    wallMs, ttftMs, genMs, calls, toolsMs, toolBusyMs, toolCalls, tools,
    reasoningMs, reasoningBlocks, textMs, textBlocks, toolArgMs, toolArgBlocks,
    idleMs, speedTokens, speedMs,
    windowTiming,
  }
}

function windowOf(scope) {
  const window = rangeWindowOf(scope?.range)
  if (!window || !window.start) return undefined
  const end = window.end === null ? Date.now() : window.end
  return {
    start: window.start,
    end,
    from: dayKey(window.start),
    to: dayKey(end),
  }
}

function summaryValue(body) {
  const list = scopedSessions(body?.scope)
  const archivedAll = visibleSessions().filter((s) => s.archived === true)
  // Upstream's cache-hit KPI is cumulative cache reads over billed input for
  // the same session family. RequestRecord.total is assembled context size and
  // deliberately excludes cached tokens, so dividing by it produced 226%%.
  const rows = list.flatMap(familyRequestsOf)
  const turns = list.reduce((n, s) => n + new Set(familyRequestsOf(s).map((r) => num(r.turn) || 1)).size, 0)
  const tokens = rows.reduce((n, r) => n + num(r.total), 0)
  const prompt = rows.reduce((n, r) => n + num(r.prompt), 0)
  const cached = rows.reduce((n, r) => n + num(r.cacheRead), 0)
  const timing = timingOf(list)
  const cost = list.reduce((n, s) => n + familyCreditOf(s), 0)
  const window = windowOf(body?.scope)
  return {
    revision: revisionOfData(), pricingReady: true,
    ...(window ? { window } : {}),
    summary: {
      sessions: list.length,
      sessionsTotal: visibleSessions().length,
      sessionsArchived: archivedAll.length,
      // 上游把该字段当作“含归档 N”副标题。归档是会话状态，不是时间窗属性：
      // 报当前窗口的值会把 6 个归档在默认 30 天视图里说成 2 个，所以报全量。
      archivedScoped: archivedAll.length,
      archivedInRange: list.filter((s) => s.archived === true).length,
      tokens,
      turns,
      costUsd: cost,
      costSessions: list.filter((s) => familyCreditOf(s) > 0).length,
      usageSessions: list.length,
      // The upstream renderer appends '%' itself; returning a string with a
      // trailing '%' here produced "226.6%%".
      cacheHit: prompt > 0 ? (cached / prompt * 100).toFixed(1) : null,
      tokenParts: partsOf(list),
      timing: {
        wallMs: timing.wallMs, ttftMs: timing.ttftMs,
        genMs: timing.genMs, calls: timing.calls,
        toolsMs: timing.toolsMs, toolBusyMs: timing.toolBusyMs,
        toolCalls: timing.toolCalls, tools: timing.tools,
        reasoningMs: timing.reasoningMs, reasoningBlocks: timing.reasoningBlocks,
        textMs: timing.textMs, textBlocks: timing.textBlocks,
        toolArgMs: timing.toolArgMs, toolArgBlocks: timing.toolArgBlocks,
        idleMs: timing.idleMs, speedTokens: timing.speedTokens, speedMs: timing.speedMs,
      },
      windowTiming: timing.windowTiming,
      coverage: coverageOf(),
    },
  }
}

function daysValue(body) {
  const byDay = new Map()
  for (const s of scopedSessions(body?.scope?.coverage ? { coverage: body.scope.coverage } : {})) {
    for (const r of requestsOf(s)) {
      const key = dayKey(r.time)
      if (!key) continue
      const row = byDay.get(key) || { key, tokens: 0, sessions: 0, costUsd: 0 }
      row.tokens += num(r.total)
      row.sessions += 1
      row.costUsd += num(r.credit)
      byDay.set(key, row)
    }
  }
  return {
    revision: revisionOfData(), pricingReady: true,
    days: [...byDay.values()].sort((a, b) => a.key.localeCompare(b.key)),
  }
}

// Upstream renders the optional "最后消息" row only when this field is present.
// The light index carries a short preview; fall back to loaded detail nodes so
// an already-opened session shows it even before the next collect lands.
function lastUserOf(session) {
  if (typeof session?.lastUser === 'string' && session.lastUser !== '') return session.lastUser
  const nodes = Array.isArray(session?.nodes) ? session.nodes : []
  for (let i = nodes.length - 1; i >= 0; i--) {
    const n = nodes[i]
    if (!n || n.cat !== 'user') continue
    const text = String(n.full || n.text || '').replace(/\s+/g, ' ').trim()
    if (text !== '') return text.slice(0, 200)
  }
  return undefined
}

function pageValue(body) {
  const page = Math.max(0, Number(body?.page) || 0)
  const size = 30
  const list = scopedSessions(body?.scope, true)
  const sort = body?.sort || 'recent'
  if (sort === 'tokens') list.sort((a, b) => familyTokensOf(b) - familyTokensOf(a))
  else if (sort === 'context') list.sort((a, b) => num(b.current?.total) - num(a.current?.total))
  else list.sort((a, b) => lastTimeOf(b) - lastTimeOf(a))

  const items = list.slice(page * size, page * size + size).map((s) => {
    const rows = requestsOf(s)
    const first = rows[0]
    const last = rows[rows.length - 1]
    const children = childrenOf(s.sessionId)
    const lastUser = lastUserOf(s)
    return {
      id: s.sessionId || s.title,
      title: s.title || s.sessionId,
      ...(lastUser ? { lastUser } : {}),
      cwd: s.cwd || s.project || undefined,
      updatedAt: lastTimeOf(s) || Date.now(),
      running: false, archived: s.archived === true,
      group: projectLabelOf(s),
      tokens: familyTokensOf(s),
      turns: new Set(rows.map((r) => num(r.turn) || 1)).size,
      steps: rows.length,
      parts: partsOf([s]),
      // Prefer the app's own context occupancy (session_usage.used) so the
      // session list matches WorkBuddy / WorkBuddy Code; fall back to the estimate.
      total: (num(s.contextUsage?.used) > 0 ? num(s.contextUsage.used) : (last?.total || 0)),
      contextWindow: (num(s.contextUsage?.size) > 0 ? num(s.contextUsage.size) : s.contextWindow),
      maxOutputTokens: s.maxOutputTokens,
      model: s.model,
      costUsd: familyCreditOf(s),
      credit: familyCreditOf(s),
      subagents: children.length,
      createdDay: (first?.time || num(s.createdTime)) ? dayKey(first?.time || num(s.createdTime)) : undefined,
    }
  })
  const all = visibleSessions()
  // `count` is the total page count consumed by upstream's pager
  // (overviewPanel.tsx: pageCount = pageValue.count). Using items.length here
  // made a 66-session list show "第 2 / 30 页" instead of "第 2 / 3 页".
  const count = Math.max(1, Math.ceil(list.length / size))
  const labeled = all.map((s) => projectLabelOf(s)).filter(Boolean)
  return {
    revision: revisionOfData(), pricingReady: true,
    page: {
      items, index: Math.min(page, count - 1), count,
      total: list.length, scopeTotal: all.length,
      groups: [...new Set(labeled)].map((key) => ({
        key, count: labeled.filter((label) => label === key).length,
      })),
    },
  }
}

function tallyValue(body) {
  const field = body?.tally || 'tools'
  const list = scopedSessions(body?.scope)
  const buckets = new Map()
  const add = (name, s, time) => {
    const key = String(name || '').trim()
    if (!key) return
    const row = buckets.get(key) || { name: key, n: 0, sessions: 0, last: 0 }
    row.n += 1
    row.last = Math.max(row.last, num(time))
    buckets.set(key, row)
  }
  for (const s of list) {
    const names = new Set()
    if (field === 'cmds') {
      for (const c of s.commands || []) {
        const name = c.program || c.tool || 'shell'
        add(name, s, c.time)
        names.add(name)
      }
    } else {
      for (const op of s.fileOps || []) {
        const name = field === 'skills' ? (op.skill || op.tool) : op.tool
        add(name, s, op.time)
        if (name) names.add(name)
      }
    }
    for (const name of names) {
      const row = buckets.get(name)
      if (row) row.sessions += 1
    }
  }
  const stats = [...buckets.values()].sort((a, b) => b.n - a.n)
  return { revision: revisionOfData(), pricingReady: true, tally: { field, stats } }
}

function projectsValue(body) {
  const map = new Map()
  for (const s of scopedSessions(body?.scope)) {
    const key = projectLabelOf(s) || '__ungrouped__'
    const row = map.get(key) || { key, tokens: 0, sessions: 0 }
    row.tokens += familyTokensOf(s)
    row.sessions += 1
    map.set(key, row)
  }
  return { revision: revisionOfData(), pricingReady: true, projects: [...map.values()] }
}

function timelineValue(s) {
  if (!s) return null
  return { ...s, detailRev: 1 }
}

// The timing strip draws its axis from the sum of these spans while the donut
// uses active time (wall - idle). Older collected sessions only scaled the
// spans when their raw total was larger than active, so a 2m36s donut could sit
// above a 1m14s strip. Normalise on read as well: already-normalised data is
// unchanged (scale 1), stale data starts matching the donut immediately.
function spansOf(s) {
  const rows = Array.isArray(s?.spans) ? s.spans : []
  if (rows.length === 0) return rows
  const timing = s.timing || {}
  const wall = num(timing.wallMs)
  const idle = Math.min(num(timing.idleMs), wall)
  const active = Math.max(0, wall - idle)
  if (!(active > 0)) return rows
  let raw = 0
  for (const row of rows) {
    const start = num(row?.start)
    const end = num(row?.end)
    if (end > start) raw += end - start
  }
  if (!(raw > 0)) return rows
  const scale = active / raw
  return rows.map((row) => {
    const start = num(row?.start)
    const end = num(row?.end)
    if (!(end > start)) return row
    return { ...row, start: Math.round(start), end: Math.round(start + Math.max(1, (end - start) * scale)) }
  })
}

function detailValue(s, headOnly = false) {
  if (!s) return null
  const head = timelineValue(s)
  if (headOnly) return head
  return {
    rev: 1,
    head,
    requests: requestsOf(s),
    nodes: {
      nodes: s.nodes || [],
      archive: s.archive || [],
      droppedNodes: num(s.droppedNodes),
    },
    events: Array.isArray(s.events) ? s.events : [],
    files: { fileOps: Array.isArray(s.fileOps) ? s.fileOps : [], fileOpsFloor: 0 },
    commands: {
      commands: pagedCommands(s),
      commandsFloor: 0,
      commandStats: s.commandStats || { runs: 0, failed: 0, ms: 0, bg: 0 },
    },
    spans: spansOf(s),
  }
}

function factsValue(body) {
  const s = byId(body?.sessionId)
  if (!s) return null
  const parts = Array.isArray(body?.parts) ? body.parts : ['head', 'series']
  const out = { rev: 1, live: false, parts: {} }
  if (parts.includes('head')) out.parts.head = timelineValue(s)
  if (parts.includes('series')) out.parts.series = requestsOf(s)
  if (parts.includes('requests')) out.parts.requests = requestsOf(s)
  if (parts.includes('events')) out.parts.events = Array.isArray(s.events) ? s.events : []
  if (parts.includes('nodes')) {
    out.parts.nodes = { nodes: s.nodes || [], archive: s.archive || [], droppedNodes: num(s.droppedNodes) }
  }
  if (parts.includes('files')) out.parts.files = { fileOps: Array.isArray(s.fileOps) ? s.fileOps : [], fileOpsFloor: 0 }
  if (parts.includes('commands')) {
    out.parts.commands = { commands: pagedCommands(s), commandsFloor: 0, commandStats: s.commandStats }
  }
  if (parts.includes('spans')) out.parts.spans = spansOf(s)
  return out
}

function historyRows(s, part) {
  if (!s) return []
  if (part === 'requests') return requestsOf(s)
  if (part === 'events') return s.events || []
  if (part === 'nodes') return s.nodes || []
  if (part === 'archive') return s.archive || []
  if (part === 'files') return s.fileOps || []
  if (part === 'spans') return spansOf(s)
  if (part === 'milestones') return (s.events || []).filter((e) => ['model', 'compaction', 'prune'].includes(e.kind))
  return []
}

function historyValue(body) {
  const part = HISTORY_PARTS.includes(body?.part) ? body.part : 'requests'
  const rows = historyRows(byId(body?.sessionId), part)
  const limit = Math.max(1, Number(body?.limit) || 50)
  const before = body?.beforeIndex !== undefined
    ? Math.min(rows.length, Math.max(0, Number(body.beforeIndex) || 0))
    : body?.beforeSeq !== undefined
      ? rows.findIndex((r, i) => i > 0 && num(r.seq) >= num(body.beforeSeq)) === -1
        ? rows.length
        : rows.findIndex((r, i) => i > 0 && num(r.seq) >= num(body.beforeSeq))
      : rows.length
  const to = before
  const from = Math.max(0, to - limit)
  const page = rows.slice(from, to)
  return {
    rev: 1,
    live: false,
    part,
    rows: page,
    first: 0,
    last: rows.length - 1,
    total: rows.length,
    atStart: from <= 0,
    atEnd: to >= rows.length,
    // Upstream loadAllHistory() advances only when the page reports a cursor
    // pointing at the NEXT older page (page.beforeIndex = this page's `from`).
    // Spans carry no seq; echoing the request cursor made next===cursor and
    // upstream bailed after one page, so a 27h session's strip drew only ~1h.
    // Keep other parts on their existing behaviour.
    ...(part === 'spans'
      ? (from > 0 ? { beforeIndex: from } : {})
      : (body?.beforeIndex !== undefined ? { beforeIndex: body.beforeIndex } : {})),
    ...(body?.beforeSeq !== undefined ? { beforeSeq: body.beforeSeq } : {}),
  }
}

function zeroCounts() {
  return Object.fromEntries(FACT_KEYS.map((key) => [key, 0]))
}

function deltaValue() {
  return {
    added: [], viewNodes: [], viewHeader: null, viewSystem: null, system: null,
    tools: [], header: null,
    counts: zeroCounts(), tokens: zeroCounts(), removedCounts: zeroCounts(),
    tokenUp: zeroCounts(), tokenDown: zeroCounts(),
    items: 0, total: 0,
  }
}

function agentEventsOf(s) {
  return (s?.events || []).filter((e) => e.kind === 'agent')
}

function matchesChild(child, key) {
  if (!key) return false
  return child.sessionId === key
    || child.agentId === key
    || (child.agentId && 'agent-' + child.agentId === key)
}

// Pair each spawn event with exactly one sub-agent session. The collector now
// writes a stable identity onto every matched spawn event (task_id = child
// session id), using the child transcript's first-request timestamp when the
// tool result has no name:/agent_id:/task_id: lines.
function pairSpawns(parent, spawns = agentEventsOf(parent), children = childrenOf(parent.sessionId)) {
  const used = new Set()
  return spawns.map((ev, index) => {
    const keys = [ev.taskId, ev.agentId ? 'agent-' + ev.agentId : '', ev.to,
      ev.name ? 'agent-' + ev.name : ''].filter(Boolean)
    let child = null
    for (const key of keys) {
      child = children.find((item) => !used.has(item.sessionId) && matchesChild(item, key))
      if (child) break
    }
    // No sequential fallback: an unmatched spawn must stay unmatched rather
    // than steal an unrelated child and draw a misleading collaboration line.
    if (child) used.add(child.sessionId)
    return {
      ev,
      index,
      child,
      key: ev.taskId || ev.to || child?.sessionId || 'spawn-' + num(ev.seq, index + 1),
    }
  })
}

function spawnNameOf(ev, child) {
  // Prefer the unique name written back to the sub-agent session. A raw spawn
  // name like "Explore-1" can be shared by several different sessions.
  return child?.agentName || child?.title || ev.name || ev.to || 'Agent'
}

function modeOf(ev, fallback = 'continuable') {
  return ev?.mode === 'one-shot' || ev?.mode === 'unknown' || ev?.mode === 'external'
    ? ev.mode : fallback
}

function nodeText(node) {
  if (!node) return ''
  const full = typeof node.full === 'string' && node.full !== '' ? node.full : ''
  if (full) return full
  return typeof node.text === 'string' ? node.text : ''
}

// WorkBuddy wraps every teammate message in an inject node shaped like
// <teammate-message teammate_id="..." summary="...">body</teammate-message>.
// Upstream's fleet detail renders one FleetMessage per received message, so
// expose the real transcript content instead of a single hardcoded relay line.
function teammateMessagesOf(s) {
  const nodes = Array.isArray(s?.nodes) ? s.nodes : []
  const rows = []
  for (const n of nodes) {
    if (n.cat !== 'inject') continue
    const raw = nodeText(n)
    const m = /<teammate-message\s+teammate_id="([^"]*)"[^>]*summary="([^"]*)"\s*>([\s\S]*?)<\/teammate-message>/i.exec(raw)
      || /<teammate-message\s+teammate_id="([^"]*)"\s*>([\s\S]*?)<\/teammate-message>/i.exec(raw)
    if (!m) continue
    const from = m[1] || ''
    const summary = (m[2] || '').trim()
    const body = (m[3] || '').trim()
    const text = body || summary
    if (!text) continue
    rows.push({
      seq: num(n.seq, rows.length + 1),
      time: num(n.time, lastTimeOf(s)),
      kind: 'mailbox',
      from,
      fromName: from,
      text,
      ...(summary && summary !== body ? { summary } : {}),
    })
  }
  return rows
}

function detailTextsOf(s) {
  const nodes = s?.nodes || []
  const firstUser = nodes.find((n) => (n.cat === 'user' || (n.cat === 'inject' && /<teammate-message/i.test(nodeText(n)))) && nodeText(n))
  const lastAssistant = [...nodes].reverse().find((n) => n.cat === 'assistant' && nodeText(n))
  return {
    initialPrompt: nodeText(firstUser).slice(0, 2400) || undefined,
    lastReply: nodeText(lastAssistant)
      ? { time: lastTimeOf(s), text: nodeText(lastAssistant).slice(0, 1200) }
      : undefined,
  }
}

function fleetDetailOf(s) {
  if (!s) return null
  const parent = s.isSubagent ? (byId(s.parentSessionId) || s) : s
  const children = childrenOf(parent.sessionId)
  const spawns = agentEventsOf(parent)
  const pairs = pairSpawns(parent, spawns, children)
  const pairedChildren = new Set(pairs.map((p) => p.child?.sessionId).filter(Boolean))

  // Only the root emits delegations. A sub-agent detail carries its own
  // identity through messages instead of creating a self-referential edge.
  const delegations = []
  if (!s.isSubagent) {
    for (const { ev, child, key, index } of pairs) {
      delegations.push({
        seq: num(ev.seq, index + 1),
        time: num(ev.time),
        to: child ? child.sessionId : key,
        mode: modeOf(ev),
        label: ev.description || ev.label || spawnNameOf(ev, child),
      })
    }
    for (const child of children) {
      if (pairedChildren.has(child.sessionId)) continue
      delegations.push({
        seq: num((parent.events || []).at(-1)?.seq) + delegations.length + 1,
        time: lastTimeOf(child),
        to: child.sessionId,
        mode: 'continuable',
        label: child.agentDescription || child.agentName || child.title || child.sessionId,
      })
    }
  }

  const roster = children.map((c) => {
    const pair = pairs.find((p) => p.child?.sessionId === c.sessionId)
    const ev = pair?.ev || {}
    return {
      name: spawnNameOf(ev, c),
      description: ev.description || ev.label || c.agentDescription || c.title || '',
      provider: c.provider || 'hy',
      context: 'fresh',
    }
  })

  // Upstream mergeComms() rewrites every message's `to` to the id of the
  // detail being read. A detail therefore holds messages RECEIVED by that
  // agent: the parent's detail holds child reports, the child's detail holds
  // the parent's assignment. Swapping these directions avoids self-links.
  //
  // The real teammate messages live in the transcript as `<teammate-message>`
  // inject nodes. Use every one of them; upstream's own host folds one
  // FleetMessage per received message. Only fall back to a single synthetic
  // relay row when a session genuinely has no teammate messages (e.g. a bare
  // Agent-tool delegation with no captured content).
  const texts = detailTextsOf(s)
  const realMessages = teammateMessagesOf(s)
  // WorkBuddy's teammate payload is sometimes stored as a plain inject node
  // without the <teammate-message> wrapper. Using only the spawn description
  // there rendered a one-line label and dropped the whole session log, so fall
  // back to the inject node's collected full text before the synthetic label.
  const injectText = (Array.isArray(s?.nodes) ? s.nodes : [])
    .filter((n) => n.cat === 'inject' && nodeText(n))
    .map((n) => nodeText(n).trim())
    .filter((text) => text !== '')
    .at(-1)
  let messages = []
  if (realMessages.length > 0) {
    messages = realMessages.sort((a, b) => b.time - a.time || b.seq - a.seq)
  } else if (s.isSubagent && injectText) {
    messages = [{
      seq: 1,
      time: lastTimeOf(s),
      kind: 'relay',
      from: parent.sessionId,
      fromName: parent.title || parent.sessionId,
      to: s.sessionId,
      text: injectText,
    }]
  } else if (s.isSubagent) {
    const pair = pairs.find((p) => p.child?.sessionId === s.sessionId)
    messages = [{
      seq: num(pair?.ev?.seq, 1) + 1,
      time: num(pair?.ev?.time) || lastTimeOf(s),
      kind: 'relay',
      from: parent.sessionId,
      fromName: parent.title || parent.sessionId,
      to: s.sessionId,
      text: pair?.ev?.description || s.agentDescription || '委派任务',
    }]
  } else {
    for (const { ev, child, index } of pairs) {
      const name = spawnNameOf(ev, child)
      messages.push({
        seq: num(ev.seq, index + 1) + 1,
        time: lastTimeOf(child || s),
        kind: 'relay',
        from: child ? child.sessionId : spawnNameOf(ev, null),
        fromName: name,
        to: parent.sessionId,
        text: child?.agentDescription || ev.description || ev.label || '子 Agent 已完成委派任务',
      })
    }
  }

  const ownPair = pairs.find((p) => p.child?.sessionId === s.sessionId)
  return {
    descriptor: {
      mode: modeOf(ownPair?.ev, 'continuable'),
      label: spawnNameOf(ownPair?.ev || {}, s),
    },
    ...texts,
    messages,
    messagesTotal: messages.length,
    truncated: false,
    roster,
    delegations,
  }
}

function fleetValue(body) {
  if (body?.batch && Array.isArray(body.batch.ids)) {
    const rows = {}
    for (const id of body.batch.ids) rows[id] = fleetDetailOf(byId(id)) || fleetDetailOf(visibleSessions()[0])
    return { rows, missing: [], total: body.batch.ids.length }
  }
  const root = byId(body?.sessionId) || visibleSessions()[0]
  const detail = fleetDetailOf(root)
  if (!detail) return null
  if (body?.summary) {
    const pairs = pairSpawns(root)
    const children = childrenOf(root.sessionId)
    const members = children.map((s) => {
      const pair = pairs.find((p) => p.child?.sessionId === s.sessionId)
      return {
        id: s.sessionId,
        createdAt: lastTimeOf(s),
        mode: modeOf(pair?.ev),
        label: spawnNameOf(pair?.ev || {}, s),
        name: spawnNameOf(pair?.ev || {}, s),
        description: pair?.ev?.description || s.agentDescription || s.title || '子 Agent',
        phase: 'active',
      }
    })
    const readAt = num(DATA.meta?.generatedAt && Date.parse(DATA.meta.generatedAt)) || Date.now()
    const counts = {}
    for (const id of [root.sessionId, ...members.map((m) => m.id)]) {
      const s = byId(id)
      const own = fleetDetailOf(s)
      counts[id] = {
        readAt,
        messagesTotal: own?.messagesTotal ?? own?.messages?.length ?? 0,
        delegationsCount: own?.delegations?.length ?? 0,
      }
    }
    return {
      rootId: root.sessionId,
      rootCreatedAt: lastTimeOf(root),
      detail,
      members,
      familySize: members.length + 1,
      counts,
    }
  }
  return detail
}

function skillsValue() {
  const names = new Set()
  for (const s of sessions()) {
    for (const op of s.fileOps || []) if (op.skill) names.add(op.skill)
    for (const r of requestsOf(s)) if (num(r.skill) > 0) names.add('会话技能')
  }
  const skills = [...names].map((name) => ({
    name,
    description: '来自 WorkBuddy / WorkBuddy Code transcript 的技能调用记录',
    source: 'transcript',
  }))
  if (skills.length === 0) {
    skills.push({
      name: 'bdy-context',
      description: 'WorkBuddy / WorkBuddy Code 原生上下文看板',
      source: 'native',
    })
  }
  return { skills }
}

function balanceValue() {
  const c = credits()
  if (!c) return { isAvailable: false, balances: [] }
  // When no signed-in balance was obtained, do not present a fabricated 0 as
  // the account balance. Upstream then shows its own unavailable state while
  // the settings row still reports the real local consumption history.
  if (c.balanceKnown === false) return { isAvailable: false, balances: [] }
  return {
    isAvailable: true,
    balances: [{
      currency: 'CNY',
      total: num(c.remaining) || num(c.total),
      granted: num(c.granted),
      toppedUp: num(c.purchased),
      ...(c.total !== undefined ? { limit: num(c.total) } : {}),
    }],
  }
}

function recomValue() {
  // Local, offline-safe ad pool. Mirrors the upstream mechanism: the card
  // picks a random entry from this array and rotates on subsequent views.
  // Icons are bundled under public/ (not remote URLs) so the card never breaks
  // when GitHub / a CDN is unreachable.
  return {
    value: [
      {
        id: 'workbuddy',
        name: 'WorkBuddy',
        url: 'https://www.workbuddy.cn/',
        icon: '/workbuddy-logo.svg',
        slogan: { zh: '让 AI 成为你的工作搭子。', en: 'Your AI work companion.' },
        promotion: { zh: 'WorkBuddy 桌面端现已发布！', en: 'WorkBuddy desktop is now available!' },
        tooltip: {
          zh: 'WorkBuddy 是腾讯推出的 AI 工作助手，支持多智能体协作、技能扩展与本地任务执行。',
          en: 'WorkBuddy is an AI work assistant with multi-agent collaboration, skills and local task execution.',
        },
      },
      {
        id: 'codebuddy',
        name: 'WorkBuddy Code',
        url: 'https://www.codebuddy.cn/',
        icon: '/codebuddy-logo.svg',
        slogan: { zh: 'AI 时代的智能编程伙伴。', en: 'Your AI coding companion.' },
        promotion: { zh: '腾讯云代码助手 WorkBuddy Code 全新升级！', en: 'Tencent Cloud WorkBuddy Code is upgraded!' },
        tooltip: {
          zh: 'WorkBuddy Code 是腾讯云推出的 AI 编程助手，支持代码补全、智能问答与多文件协同编辑。',
          en: 'WorkBuddy Code is an AI coding assistant from Tencent Cloud, with code completion, smart Q&A and multi-file editing.',
        },
      },
      {
        id: 'tencentcloud',
        name: '腾讯云',
        url: 'https://cloud.tencent.com/',
        icon: '/tencentcloud-logo.svg',
        slogan: { zh: '云端未来，由你定义。', en: 'Define your cloud.' },
        promotion: { zh: '腾讯云 · 助力每一个开发者上云！', en: 'Tencent Cloud — empower every developer.' },
        tooltip: {
          zh: '腾讯云提供云计算、大数据、人工智能等产品和服务，为开发者与企业提供稳定可靠的数字基础设施。',
          en: 'Tencent Cloud offers cloud computing, big data and AI services — a reliable foundation for developers and enterprises.',
        },
      },
    ],
    degraded: false,
  }
}

function commandsValue(body) {
  const s = byId(body?.sessionId) || visibleSessions()[0]
  const all = [...(s?.commands || [])].sort((a, b) => num(b.seq) - num(a.seq))
  const before = body?.beforeSeq === undefined ? all.length + 1 : Math.max(1, Number(body.beforeSeq) || all.length + 1)
  const size = Math.max(1, Number(body?.limit) || 50)
  const chunk = all.filter((c) => num(c.seq) < before).slice(0, size)
  return {
    commands: chunk,
    atStart: chunk.length === 0 || num(chunk[chunk.length - 1].seq) <= size,
    total: all.length,
    beforeSeq: before,
  }
}

function headsValue(body) {
  const ids = Array.isArray(body?.ids) ? body.ids : []
  const out = {}
  for (const id of ids) {
    const s = byId(id)
    if (s) out[id] = { head: timelineValue(s) }
  }
  return out
}

function routeValue(route, body) {
  const r = String(route).split('?')[0]
  if (r.endsWith('/overview')) {
    switch (body?.part) {
      case 'summary': return envelope(summaryValue(body))
      case 'days': return envelope(daysValue(body))
      case 'page': return envelope(pageValue(body))
      case 'tally': return envelope(tallyValue(body))
      case 'projects': return envelope(projectsValue(body))
      default: return envelope({ revision: revisionOfData(), pricingReady: true })
    }
  }
  if (r.endsWith('/detail')) {
    const s = byId(body?.sessionId)
    const value = body?.head === true ? timelineValue(s) : detailValue(s)
    return value ? envelope(value) : envelope({})
  }
  if (r.endsWith('/facts')) return envelope(factsValue(body) || {})
  if (r.endsWith('/history')) return envelope(historyValue(body))
  // No host-side delta source exists for JSONL snapshots. Returning null lets
  // upstream fall back to its own local diff instead of a permanent all-zero
  // comparison.
  if (r.endsWith('/delta')) return envelope(null)
  if (r.endsWith('/commands')) return envelope(commandsValue(body))
  if (r.endsWith('/heads')) return envelope(headsValue(body))
  if (r.endsWith('/fleet')) return envelope(fleetValue(body) || {})
  if (r.endsWith('/skills')) return envelope(skillsValue())
  if (r.endsWith('/balance')) return envelope(balanceValue())
  // Upstream reads the recommendation array directly from payload.value.
  if (r.endsWith('/recom')) return jsonResponse({ ...recomValue(), revision: revisionOfData() })
  if (r.endsWith('/version')) {
    // 静态快照没有本地服务，也没有可用的更新检查通道。如实说明“未检查”，
    // 不伪造“已是最新”，避免把没检查成功误报成没有新版。
    return envelope({
      ready: true, failed: true, checkedAt: Date.now(),
      current: String(DATA.meta?.version || (typeof __BDY_VERSION__ === 'string' ? __BDY_VERSION__ : '')), updateAvailable: false,
      note: '静态快照模式无法连接本地服务检查 GitHub 更新；可在 WorkBuddy 或 WorkBuddy Code 对话中让我自行更新此技能',
    })
  }
  if (r.endsWith('/attachment')) {
    const path = attachmentPathOf(body)
    if (path === '' && typeof window !== 'undefined' && !window.__bdyAuditRunning) {
      window.dispatchEvent(new CustomEvent('bdy-empty-result', {
        detail: { route: 'attachment', text: '未找到该附件的本地路径，快照中没有记录' },
      }))
    }
    return envelope({ path })
  }
  if (r.endsWith('/snapshot')) return envelope({ ok: true, meta: DATA.meta || null })
  if (r.endsWith('/backfill')) return envelope({ ok: true })
  return envelope({ ok: true })
}

const responsePayloadOf = (response) => {
  if (!response || typeof response.json !== 'function') return Promise.resolve(undefined)
  try {
    return typeof response.clone === 'function' ? response.clone().json() : response.json()
  } catch {
    return Promise.resolve(undefined)
  }
}

// 服务端进程可能还是切换到自有仓库之前启动的，内存里留着上游 dsh-context
// 的检查结果。浏览器拿到的 latest 若没标明仓库来源，就不能当成自有仓库的
// 新版；清掉 latest/upgrade 标记，宁可不显示角标，也不报一个假版本号。
const VERSION_REPO = 'yushichadao/bdy-context'
function sanitizeVersionPayload(payload) {
  if (!payload || typeof payload !== 'object' || payload.ok === false) return payload
  const wrapped = payload.value !== undefined
  const value = wrapped ? payload.value : payload
  if (!value || typeof value !== 'object' || value.repo === VERSION_REPO) return payload
  const { latest, updateAvailable, ...rest } = value
  const clean = {
    ...rest,
    repo: VERSION_REPO,
    updateAvailable: false,
    note: '版本检查来源不匹配，已忽略旧缓存；自有仓库尚未发布 releases',
  }
  return wrapped ? { ...payload, value: clean } : clean
}

const nativeFetch = (input, init) => {
  const url = typeof input === 'string' ? input : input?.url || ''
  if (url.includes('api/dsh-context/live')) {
    const call = window.__nativeFetch('/api/dsh-context/live', init)
    Promise.resolve(call).then(
      (response) => responsePayloadOf(response).then(
        (payload) => recordRoute('live', {}, payload),
        () => recordRoute('live', {}, undefined),
      ),
      () => recordRoute('live', {}, undefined),
    )
    return call
  }
  // Per-session detail is served by the loopback host from app/data/details.
  // Forward it verbatim like /live; the in-page route registry has no detail
  // handler and would otherwise answer with an empty envelope.
  if (url.includes('api/dsh-context/detail')) {
    return window.__nativeFetch('/api/dsh-context/detail', init)
  }
  // 更新检查由本地 loopback 服务负责：浏览器直连 api.github.com 会受 CORS
  // 与离线快照限制，服务端还能做 1 小时缓存。服务端不在时（静态快照）让
  // 请求失败，versionSource 的失败分支会保留“未检查”状态，不会误报新版。
  if (url.includes('api/dsh-context/version')) {
    const call = window.__nativeFetch('/api/dsh-context/version', init)
    return Promise.resolve(call).then((response) => responsePayloadOf(response).then(
      (payload) => jsonResponse(sanitizeVersionPayload(payload)),
      () => response,
    ))
  }
  // Opening a workspace file must reach the loopback host, which is the only
  // place allowed to spawn the OS default application. The in-page route
  // registry has no handler for it and would otherwise swallow the request.
  if (url.includes('api/dsh-context/open')) {
    return window.__nativeFetch('/api/dsh-context/open', init)
  }
  if (url.includes('api/dsh-context/')) {
    let body = {}
    try { body = JSON.parse(init?.body || '{}') } catch {}
    const response = routeValue(url, body)
    Promise.resolve(responsePayloadOf(response)).then(
      (payload) => recordRoute(url, body, payload),
      () => {},
    )
    return response
  }
  return window.__nativeFetch(input, init)
}

window.__nativeFetch = window.fetch.bind(window)
window.fetch = nativeFetch

const AUDIT_ROUTES = [
  { route: 'live' },
  { route: 'overview', body: { part: 'summary' } },
  { route: 'detail' },
  { route: 'facts', body: { parts: ['head', 'series'] } },
  { route: 'history', body: { part: 'requests', limit: 20 } },
  { route: 'delta', body: { seq: 1, baseSeq: 0 } },
  { route: 'commands', body: { limit: 20 } },
  { route: 'heads', body: (id) => ({ ids: [id] }) },
  { route: 'fleet' },
  { route: 'skills' },
  { route: 'balance' },
  { route: 'recom' },
  { route: 'version' },
  { route: 'attachment', body: { attachmentId: '__audit__' } },
  { route: 'snapshot' },
  { route: 'backfill' },
]

export async function runRouteAudit(sessionId) {
  const results = []
  const wasAuditing = typeof window !== 'undefined' ? window.__bdyAuditRunning : false
  if (typeof window !== 'undefined') window.__bdyAuditRunning = true
  for (const spec of AUDIT_ROUTES) {
    const started = typeof performance !== 'undefined' ? performance.now() : Date.now()
    const controller = typeof AbortController !== 'undefined' ? new AbortController() : null
    const timer = controller ? setTimeout(() => controller.abort(), 2000) : null
    try {
      const extra = typeof spec.body === 'function' ? spec.body(sessionId) : (spec.body || {})
      const body = spec.route === 'live' ? extra : { ...extra, sessionId }
      const response = await fetch('api/dsh-context/' + spec.route, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify(body),
        ...(controller ? { signal: controller.signal } : {}),
      })
      const payload = await response.json()
      const elapsed = (typeof performance !== 'undefined' ? performance.now() : Date.now()) - started
      results.push(classifyRoute(spec.route, payload, elapsed))
    } catch {
      const elapsed = (typeof performance !== 'undefined' ? performance.now() : Date.now()) - started
      results.push(classifyRoute(spec.route, undefined, elapsed))
    } finally {
      if (timer) clearTimeout(timer)
    }
  }
  if (typeof window !== 'undefined') window.__bdyAuditRunning = wasAuditing
  return results
}

export function startLiveUpdates(onChange, intervalMs = 10000, onState, shouldApply) {
  let stopped = false
  let timer = null
  const tick = async () => {
    if (stopped) return
    // The user can switch off live data reads from Settings. When off, keep
    // probing only to report service availability, but never pull the live
    // snapshot into the dashboard — the last collected snapshot stays shown.
    if (typeof shouldApply === 'function' && shouldApply() === false) {
      onState?.(false, null)
      if (!stopped) timer = setTimeout(tick, intervalMs)
      return
    }
    let live = false
    let collect = null
    try {
      // Always poll the light index. Deep per-turn arrays are fetched for one
      // session at a time by detailLoader when the user opens it, so a refresh
      // never downloads or applies the whole conversation corpus at once.
      const response = await fetch('api/dsh-context/live', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ tier: 'base', since: DATA.meta?.generatedAt || null }),
      })
      const payload = response.ok ? await response.json() : null
      collect = payload?.collect || null
      const snapshot = payload?.ok ? payload.value : payload
      if (snapshot && Array.isArray(snapshot.sessions)) {
        live = true
        if (applyLiveSnapshot(snapshot)) onChange?.(snapshot)
      }
    } catch {
      // Static preview has no live backend; the last collected snapshot remains usable.
    }
    onState?.(live, collect)
    // A running collect publishes stage/detail; poll faster so the top-bar
    // progress pill tracks it instead of lagging a full 10s behind.
    const nextInterval = collect?.active ? 2000 : intervalMs
    if (!stopped) timer = setTimeout(tick, nextInterval)
  }
  void tick()
  return () => {
    stopped = true
    if (timer !== null) clearTimeout(timer)
  }
}
