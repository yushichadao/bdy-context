// WorkBuddy credit adapter.
//
// Source of truth, in priority order:
//   1. The signed-in billing API via the desktop app's OWN access token read
//      from its process memory (fully automatic, per-machine, no user input).
//      Runs on the bundled Python runtime under bin/runtime/python/ (with the
//      pywin32 files it needs); the bundled exe is only a fallback. This is the
//      primary path whenever WorkBuddy is running and signed in.
//   2. Explicit WORKBUDDY_CREDITS_JSON (user-supplied override) — normalized
//      as-is.
//   3. The signed-in billing API with an explicitly supplied token or cookie.
//   3. The desktop app's own local DB (~/.workbuddy/workbuddy.db,
//      table `session_usage`, column `credit_json`). This is the same backing
//      store the plans-usage page reports from, so its per-request credits are
//      the real historical consumption, not an estimate.
//
// There is deliberately NO hardcoded screenshot balance. If none of the above
// yields data, the balance is reported as unknown (remaining/total = 0 with an
// explicit origin), so the UI never presents a fabricated number as fact.
// No upstream dsh-context file is modified.

import fs from 'node:fs/promises'
import fsSync from 'node:fs'
import path from 'node:path'
import os from 'node:os'
import crypto from 'node:crypto'
import { createRequire } from 'node:module'
import { execFile } from 'node:child_process'
import { promisify } from 'node:util'
import { fileURLToPath } from 'node:url'
import { readWorkbuddyCookie } from './browser-cookie.mjs'

const execFileAsync = promisify(execFile)
const HERE = path.dirname(fileURLToPath(import.meta.url))

// Account identity is checked without ever writing a raw user id into the
// dashboard. Both sides (billing API token and local session_usage) are reduced
// to the same salt-free one-way key; only the last four characters are kept for
// human display. A key match is the ONLY condition under which the API balance
// and the local cumulative spend may be shown together.
function accountKey(id) {
  const value = String(id || '').trim()
  if (!value) return ''
  return crypto.createHash('sha256').update(value).digest('hex').slice(0, 16)
}
function accountTail(id) {
  const value = String(id || '').trim()
  return value ? value.slice(-4) : ''
}
function accountDescriptor(id) {
  const key = accountKey(id)
  return key ? { key, tail: accountTail(id) } : null
}

// Snapshot identity is the signed-in ACCOUNT, not the machine. Machine binding
// had two failure modes: the same account on a new VM was rejected, while a
// different account on the same machine inherited the balance. The account uid
// is stable across machines for one person and differs between accounts on the
// same host. machineKey() is kept only as a diagnostic field; it never gates
// snapshot reuse again.
const MACHINE_ID_FILE = path.join(os.homedir(), '.workbuddy', '.bdy-machine-id')
let _machineKey = null
function machineKey() {
  if (_machineKey) return _machineKey
  try {
    const existing = fsSync.readFileSync(MACHINE_ID_FILE, 'utf8').trim()
    if (existing) { _machineKey = existing; return _machineKey }
  } catch {}
  const fresh = crypto.randomBytes(12).toString('hex')
  try {
    fsSync.mkdirSync(path.dirname(MACHINE_ID_FILE), { recursive: true })
    fsSync.writeFileSync(MACHINE_ID_FILE, fresh + '\n', { encoding: 'utf8', mode: 0o600 })
  } catch { /* read-only profile: fall back to an in-memory id for this run */ }
  _machineKey = fresh
  return fresh
}

// Determine which account is currently signed in on this machine. The local
// DB is authoritative: sessions.user_id is written by the desktop app itself.
// Prefer the session id from the environment (the exact current conversation),
// then the most recently active session, then ~/.workbuddy/storage/user-<uid>.
// Tests can inject currentAccountId through options; '' means "no account".
export function currentAccountId(options = {}) {
  if (Object.prototype.hasOwnProperty.call(options, 'currentAccountId')) {
    return String(options.currentAccountId || '').trim()
  }
  const home = options.home || os.homedir()
  const sessionId = String(options.sessionId || process.env.CODEBUDDY_SESSION_ID
    || process.env.WORKBUDDY_SESSION_ID || '').trim()
  let DatabaseSync = null
  try { ({ DatabaseSync } = require('node:sqlite')) } catch {}
  if (DatabaseSync) {
    let db = null
    try { db = new DatabaseSync(path.join(home, '.workbuddy', 'workbuddy.db'), { readOnly: true }) } catch {}
    if (db) {
      try {
        const hasUserId = db.prepare("SELECT 1 FROM pragma_table_info('sessions') WHERE name='user_id'").get()
        if (hasUserId) {
          if (sessionId) {
            const exact = db.prepare('SELECT user_id FROM sessions WHERE id = ? LIMIT 1').get(sessionId)
            if (exact?.user_id) return String(exact.user_id)
          }
          const recent = db.prepare("SELECT user_id FROM sessions WHERE user_id IS NOT NULL AND user_id != '' ORDER BY updated_at DESC LIMIT 1").get()
          if (recent?.user_id) return String(recent.user_id)
        }
      } catch {} finally { try { db.close() } catch {} }
    }
  }
  // Fallback for a machine with no usable DB but a known login directory.
  try {
    const dir = path.join(home, '.workbuddy', 'storage')
    const entries = fsSync.readdirSync(dir, { withFileTypes: true })
      .map((entry) => {
        const match = /^user-([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})(?:-.*)?$/i.exec(entry.name)
        if (!match || !entry.isDirectory()) return null
        let mtime = 0
        try { mtime = fsSync.statSync(path.join(dir, entry.name)).mtimeMs } catch {}
        return { id: match[1], mtime }
      })
      .filter(Boolean)
      .sort((a, b) => b.mtime - a.mtime)
    if (entries.length) return entries[0].id
  } catch {}
  return ''
}

// Legacy snapshots without account.key carry no usable identity; reject them.
// A match means the same signed-in account, regardless of which machine wrote
// the file. Nothing here writes or compares a raw uid into the dashboard.
function snapshotBelongsHere(parsed, options = {}) {
  const savedKey = String(parsed?.account?.key || '').trim()
  if (!savedKey) return false
  const current = accountKey(currentAccountId(options))
  return Boolean(current && current === savedKey)
}
function jwtAccountId(token) {
  try {
    const payload = String(token || '').split('.')[1]
    if (!payload) return ''
    const obj = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'))
    return String(obj.sub || obj.user_id || obj.userId || '')
  } catch {
    return ''
  }
}
function accountIdFromPayload(raw) {
  if (!raw || typeof raw !== 'object') return ''
  // live-credits.py attaches the id it decoded from the desktop app's token.
  const attached = raw._bdyAccount?.id
  if (attached) return String(attached)
  // The billing response may echo a user id; accept the common spellings only
  // when they are explicit, never guess from credits or package names.
  const value = unwrap(raw)
  for (const key of ['UserId', 'userId', 'user_id', 'uid', 'sub', 'AccountId', 'accountId']) {
    if (value?.[key]) return String(value[key])
  }
  return ''
}

// Fetch the REAL billing API using the signed-in desktop app's own access
// token, read from that process's memory by a small helper. Fully automatic and
// per-machine: each user's WorkBuddy process holds its own token, so no manual
// cookie/token pasting is needed. The Python source attaches the account id
// needed for same-person verification; it runs on the bundled Python runtime so
// no system Python is required. The bundled exe is a last-resort fallback and
// lacks the id, so the UI reports an unverified balance rather than silently
// merging two possibly different accounts. Returns the raw API JSON, or null on
// any platform where this is unavailable (non-Windows, locked process, signed
// out, API error). The token is never persisted to disk.
async function fetchLiveDesktopCredits(options = {}) {
  // Compliance: opt-out switch. When set, never read tokens from process memory.
  if (process.env.WORKBUDDY_NO_AUTO_CREDENTIALS) return {}
  if (process.platform !== 'win32') return {}
  const script = path.join(HERE, 'live-credits.py')
  const exe = path.join(HERE, 'live-credits.exe')
  const bundledPython = path.resolve(HERE, '..', '..', 'bin', 'runtime', 'python', 'python.exe')
  const candidates = []
  // Prefer the bundled runtime: it is self-contained and still attaches the
  // account id. Only if that runtime is missing do we try a system Python and
  // finally the older compiled helper.
  try {
    await fs.access(bundledPython)
    candidates.push({ command: bundledPython, args: [script], env: {
      PYTHONHOME: '', PYTHONPATH: '', PYTHONIOENCODING: 'utf-8', PYTHONDONTWRITEBYTECODE: '1',
    } })
  } catch {}
  candidates.push({ command: 'python', args: [script] })
  try {
    await fs.access(exe)
    candidates.push({ command: exe, args: [] })
  } catch {}
  let structuredError = null
  for (const candidate of candidates) {
    try {
      const { stdout } = await execFileAsync(candidate.command, candidate.args, {
        timeout: Number(options.creditsTimeoutMs) > 0 ? Number(options.creditsTimeoutMs) : 38000,
        maxBuffer: 4 * 1024 * 1024,
        windowsHide: true,
        env: candidate.env ? { ...process.env, ...candidate.env } : undefined,
      })
      const text = String(stdout || '').trim()
      if (!text) continue
      const raw = JSON.parse(text)
      if (hasCreditData(raw)) return { raw }
      // The helper reports a concrete HTTP/auth failure as a small JSON object.
      // Keep it so the final degraded result can show 401 instead of a timeout.
      if (raw && raw._bdyError && typeof raw._bdyError.message === 'string' && !structuredError) {
        structuredError = raw._bdyError
      }
    } catch {}
  }
  return structuredError ? { error: structuredError } : {}
}

const require = createRequire(import.meta.url)
const ENDPOINT = process.env.WORKBUDDY_ENDPOINT || 'https://www.workbuddy.cn'
const SOURCE_URL = 'https://www.workbuddy.cn/profile/plans-usage'
const SUMMARY_PATH = '/billing/meter/get-user-resource-summary'

const LABELS = {
  base: '套餐基础积分',
  gifted: '套餐赠送积分',
  purchased: '购买积分',
  reward: '平台奖励积分',
}

function finite(value) {
  const n = Number(value)
  return Number.isFinite(n) ? n : 0
}

function fmt(value) {
  return finite(value).toLocaleString('zh-CN', { maximumFractionDigits: 2 })
}

function bucketOf(code) {
  const c = String(code || '')
  // Official WorkBuddy PackageCode families (from the desktop app's own
  // D enum). Matched first so the real billing API's codes classify correctly.
  if (/code_009|code_036|code_038|extra|purchase|buy|addon|topup/i.test(c)) return 'purchased'
  if (/code_006|code_008|code_035|gift|赠/i.test(c)) return 'gifted'
  if (/code_007|code_028|code_029|code_030|code_037|activity|bonus|reward|奖励/i.test(c)) return 'reward'
  if (/code_001|code_002|code_003|code_005|code_023|code_026|code_027|code_039|code_040|code_043|base|pro|套餐/i.test(c)) return 'base'
  return 'base'
}

function capacityOf(raw) {
  const slice = Array.isArray(raw?.SlicePeriodUsageDetails) ? raw.SlicePeriodUsageDetails[0] : null
  const total = finite(slice?.SlicePeriodCapacitySizePrecise ?? raw?.CycleCapacitySizePrecise ?? raw?.CycleTotalCapacity)
  const left = finite(slice?.SlicePeriodCapacityRemainPrecise ?? raw?.CycleCapacityRemainPrecise ?? raw?.CycleRemainCapacity)
  return { total, left }
}

function unwrap(raw) {
  let value = raw
  for (let i = 0; i < 3; i += 1) {
    if (value && typeof value === 'object' && 'data' in value && value.data && typeof value.data === 'object') value = value.data
    else break
  }
  return value && typeof value === 'object' ? value : {}
}

// Read real per-request consumption from the desktop app's local DB.
// Returns totals plus a per-account breakdown. `byUser` is keyed by the same
// one-way account key used for the billing identity, so the caller can prove
// whether the balance and the local spend belong to the same person.
// Returns null when unavailable.
export function readLocalUsage(options = {}) {
  const home = options.home || os.homedir()
  const dbPath = path.join(home, '.workbuddy', 'workbuddy.db')
  let DatabaseSync
  try {
    ({ DatabaseSync } = require('node:sqlite'))
  } catch {
    return null
  }
  let db
  try {
    db = new DatabaseSync(dbPath, { readOnly: true })
  } catch {
    return null
  }
  try {
    const hasUserId = db.prepare("SELECT 1 FROM pragma_table_info('sessions') WHERE name='user_id'").get()
    const rows = hasUserId
      ? db.prepare(`SELECT su.session_id AS session_id, su.credit_json AS credit_json,
                           se.user_id AS user_id
                    FROM session_usage su LEFT JOIN sessions se ON se.id = su.session_id
                    WHERE su.credit_json IS NOT NULL`).all()
      : db.prepare('SELECT session_id, credit_json, NULL AS user_id FROM session_usage WHERE credit_json IS NOT NULL').all()
    let totalSpent = 0
    let requestCount = 0
    let sessionCount = 0
    // sessionId -> (conversationRequestId -> real credit). Used by collect.mjs
    // to attribute the exact credit of every model call.
    const bySession = new Map()
    // accountKey -> { key, tail, totalSpent, requestCount, sessionCount }
    const byUser = new Map()
    for (const row of rows) {
      let map
      try {
        map = JSON.parse(String(row.credit_json || '{}'))
      } catch {
        continue
      }
      let sessionSpent = 0
      const requestMap = new Map()
      for (const [requestId, value] of Object.entries(map)) {
        const n = finite(value)
        if (n <= 0) continue
        totalSpent += n
        requestCount += 1
        sessionSpent += n
        requestMap.set(requestId, n)
      }
      if (sessionSpent > 0) {
        sessionCount += 1
        bySession.set(String(row.session_id), requestMap)
        const userId = row.user_id ? String(row.user_id) : ''
        const key = accountKey(userId) || 'unknown'
        const bucket = byUser.get(key) || {
          key, tail: accountTail(userId), totalSpent: 0, requestCount: 0, sessionCount: 0,
        }
        let counted = 0
        for (const value of requestMap.values()) counted += value
        bucket.totalSpent += counted
        bucket.requestCount += requestMap.size
        bucket.sessionCount += 1
        byUser.set(key, bucket)
      }
    }
    if (requestCount === 0) return null
    return { totalSpent, requestCount, sessionCount, dbPath, bySession, byUser }
  } catch {
    return null
  } finally {
    try { db.close() } catch {}
  }
}

// The billing API ships a first-party grouping with explicit `Kind` codes.
// The official 积分 page renders exactly these four groups. PackageCode
// heuristics (`code_007` = reward etc.) are only a fallback: a single code
// can be re-used for a bonus package, which used to move the 2,000 gifted
// credits into 平台奖励 and leave 套餐赠送 at 0.
const GROUP_KIND_TO_KEY = {
  plan_base: 'base',
  plan_bonus: 'gifted',
  addon: 'purchased',
  benefit: 'reward',
}

function normalize(raw, origin, note) {
  const value = unwrap(raw)
  const sources = new Map(Object.keys(LABELS).map((key) => [key, 0]))

  const groups = Array.isArray(value.CreditGroups) ? value.CreditGroups : []
  const grouped = groups.some((item) => GROUP_KIND_TO_KEY[String(item?.Kind || '')])
  if (grouped) {
    for (const item of groups) {
      const key = GROUP_KIND_TO_KEY[String(item?.Kind || '')]
      if (!key) continue
      sources.set(key, finite(sources.get(key)) + finite(item?.CycleRemainCapacity ?? item?.CycleTotalCapacity))
    }
  } else if (Array.isArray(value.sources)) {
    for (const item of value.sources) {
      const key = String(item?.key || bucketOf(item?.label || item?.code))
      if (sources.has(key)) sources.set(key, finite(item?.value))
    }
  } else {
    const packages = Array.isArray(value.Packages) ? value.Packages : []
    for (const item of packages) {
      const { left } = capacityOf(item)
      const key = bucketOf(item?.PackageCode || item?.PackageName)
      sources.set(key, finite(sources.get(key)) + left)
    }
  }

  const list = Object.keys(LABELS).map((key) => ({
    key,
    label: LABELS[key],
    value: finite(sources.get(key)),
  }))

  // Real WorkBuddy payload carries TotalCredits plus per-package remaining /
  // total precise fields. Sum package capacity as the faithful total, and use
  // TotalCredits only as a fallback when package detail is absent.
  let packageLeft = 0
  let packageTotal = 0
  if (Array.isArray(value.Packages)) {
    for (const item of value.Packages) {
      const { total, left } = capacityOf(item)
      packageLeft += left
      packageTotal += total
    }
  }
  // Real WorkBuddy payload: TotalCredits is the REMAINING total (it equals the
  // sum of per-package remaining). The granted/total capacity is the sum of all
  // packages' CycleTotalCapacity. Prefer explicit remaining/total when present;
  // otherwise derive both from package detail, with TotalCredits as a last
  // resort for remaining only.
  const hasPackages = Array.isArray(value.Packages) && value.Packages.length > 0
  const groupTotal = grouped ? groups.reduce((n, item) => n + finite(item?.CycleTotalCapacity), 0) : 0
  const apiRemaining = finite(value.remaining ?? value.usageLeft ?? value.TotalCredits ?? (hasPackages ? packageLeft : 0))
  const apiTotal = finite(value.total ?? value.usageTotal ?? (grouped ? groupTotal : hasPackages ? packageTotal : value.TotalCredits))
  const sourceSum = list.reduce((n, item) => n + item.value, 0)
  const remaining = apiRemaining > 0 ? apiRemaining : sourceSum
  const total = apiTotal > 0 ? apiTotal : remaining
  const purchased = list.find((item) => item.key === 'purchased')?.value || 0
  const granted = list.filter((item) => item.key !== 'purchased').reduce((n, item) => n + item.value, 0)
  const sourceText = list.map((item) => item.label.replace('积分', '') + ' ' + fmt(item.value))
    .join(' · ') + ' · 总额度 ' + fmt(total)

  return {
    remaining,
    total,
    used: Math.max(0, total - remaining),
    granted,
    purchased,
    sources: list,
    sourceText,
    purchasedText: '购买积分 ' + fmt(purchased),
    origin,
    note: note || '',
    sourceUrl: SOURCE_URL,
    updatedAt: new Date().toISOString(),
  }
}

// Build an honest credit object from local real consumption when no signed-in
// balance is available. `remaining`/`total` stay 0 (unknown) and the real
// historical spend is exposed in `history`, so the UI never shows a fake
// "5,378 / 9,471" as if it were the account balance.
function fromLocalUsage(usage) {
  const total = finite(usage.totalSpent)
  // Signed out: the only truth available is this machine's own consumption.
  // Even when one account is present locally, there is no API account to match
  // it against, so it must stay labelled as local-only, never as a balance.
  const users = usage.byUser ? [...usage.byUser.values()] : []
  const tails = users.map((u) => u.tail).filter(Boolean)
  return {
    remaining: 0,
    total: 0,
    used: total,
    granted: 0,
    purchased: 0,
    sources: [],
    sourceText: '本机累计消耗 ' + fmt(total) + ' 积分（' + usage.requestCount + ' 次请求 / ' + usage.sessionCount + ' 个会话）；账户余额暂不可用，需在积分页查看',
    purchasedText: '',
    origin: 'local-db',
    note: '真实历史消耗来自 WorkBuddy 本地数据库 session_usage.credit_json（仅本机，不含云端和其它设备）；' + SOURCE_URL,
    sourceUrl: SOURCE_URL,
    identity: {
      status: 'unknown',
      apiTail: '',
      localTails: tails,
      reason: '本次未能取得账户余额（可能凭证不可读或接口拒绝），以下仅为本机消耗，不代表账户余额',
      matched: false,
    },
    localOnly: {
      totalSpent: total,
      requestCount: usage.requestCount,
      sessionCount: usage.sessionCount,
      source: 'local-db:session_usage.credit_json',
      scope: 'local-only',
    },
    balanceKnown: false,
    updatedAt: new Date().toISOString(),
  }
}

// Attach the last concrete API failure to a degraded result. Keep it out of
// `sourceText` (which stays a factual description of the numbers) and put it
// in the fields users actually read: the settings-page reason and the log.
function withFailure(result, reason) {
  if (!reason || !result) return result
  result.failureReason = reason
  result.note = [result.note, reason].filter(Boolean).join('；')
  if (result.identity) {
    result.identity.reason = [result.identity.reason, reason].filter(Boolean).join('；')
  }
  return result
}

async function postJson(url, body, { token, cookie, enterpriseId, fetchImpl, timeoutMs = 10000 } = {}) {
  const headers = {
    'Content-Type': 'application/json',
    Accept: 'application/json',
    'Accept-Language': 'zh-CN',
    'X-Request-ID': Date.now().toString(36) + Math.random().toString(36).slice(2, 10),
  }
  if (token) headers.Authorization = 'Bearer ' + token
  if (cookie) headers.Cookie = cookie
  // The web app sends these client hints; harmless when absent.
  headers['X-Client-Version'] = process.env.WORKBUDDY_CLIENT_VERSION || '5.11.3'
  if (enterpriseId) headers['X-Enterprise-Id'] = enterpriseId
  const doFetch = fetchImpl || globalThis.fetch
  // A stalled billing request used to hang the whole collector forever: the
  // dashboard kept polling but no new data ever landed, and `collecting` stayed
  // true so later runs were skipped too. Give every network attempt a deadline.
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), timeoutMs)
  let response
  try {
    response = await doFetch(url, {
      method: 'POST',
      headers,
      body: JSON.stringify(body || {}),
      signal: controller.signal,
    })
  } finally {
    clearTimeout(timer)
  }
  if (!response.ok) throw new Error('HTTP ' + response.status)
  return response.json()
}

function hasCreditData(raw) {
  const value = unwrap(raw)
  return Array.isArray(value.Packages) || value.usageLeft !== undefined
    || value.remaining !== undefined || value.TotalCredits !== undefined
    || Array.isArray(value.CreditGroups) || Boolean(value.sources)
}

// Verify that the signed-in billing account and the local consumption rows
// are the same person. Only a matching one-way key passes. When the API gives
// no account id, or the DB holds a different account (one machine, many
// accounts), the histories are kept separate and the UI is told why.
function identityFor(apiId, usage, savedKey = '', savedTail = '') {
  // A snapshot has no raw user id, only a one-way key. Keep its tail too, so a
  // cache-hit recheck does not silently drop the readable account identity.
  const api = accountDescriptor(apiId)
    || (savedKey ? { key: String(savedKey), tail: String(savedTail || '') } : null)
  const users = usage?.byUser ? [...usage.byUser.values()] : []
  const tails = users.map((u) => u.tail).filter(Boolean)
  if (!api) {
    return {
      status: 'unknown',
      apiTail: '',
      localTails: tails,
      reason: '未取得账户标识（凭证不可读或接口未返回），余额与本机消耗无法核对为同一人',
      matched: false,
    }
  }
  const exact = users.find((u) => u.key === api.key)
  if (!exact) {
    const hint = tails.length ? '；本机记录账号尾号 ' + tails.join('、') : '；本机没有可核对的消耗记录'
    const label = api.tail ? '余额账号尾号 ' + api.tail : '余额快照账号'
    return {
      status: 'mismatch',
      apiTail: api.tail,
      savedTail: String(savedTail || ''),
      localTails: tails,
      reason: label + ' 与本机消耗账号不一致' + hint + '；未核对为同一人，本机消耗不并入余额',
      matched: false,
    }
  }
  const others = users.filter((u) => u.key !== api.key)
  // Key matched, so the local bucket's tail is a safe fallback for old
  // snapshots that had a key but no readable tail saved with it.
  const displayTail = api.tail || exact.tail || ''
  const label = displayTail ? '尾号 ' + displayTail : '快照账号'
  return {
    status: 'same',
    apiTail: displayTail,
    localTails: tails,
    reason: '余额与本机消耗属于同一账号（' + label + '）'
      + (others.length ? '；本机另有其它账号消耗，未计入' : ''),
    matched: true,
    spend: exact.totalSpent,
    requestCount: exact.requestCount,
    sessionCount: exact.sessionCount,
  }
}

export function attachIdentity(result, apiId, usage, savedKey = '', savedTail = '') {
  const identity = identityFor(apiId, usage, savedKey, savedTail)
  result.identity = identity
  if (usage && identity.matched) {
    result.history = {
      totalSpent: identity.spend,
      requestCount: identity.requestCount,
      sessionCount: identity.sessionCount,
      source: 'local-db:session_usage.credit_json',
      scope: 'same-account',
    }
    delete result.localOnly
  } else {
    delete result.history
    if (usage) {
      result.localOnly = {
        totalSpent: usage.totalSpent,
        requestCount: usage.requestCount,
        sessionCount: usage.sessionCount,
        source: 'local-db:session_usage.credit_json',
        scope: 'local-only',
      }
    }
  }
  return result
}

function signedInResult(raw, origin, note, usage, apiId) {
  const result = normalize(raw, origin, note)
  result.balanceKnown = true
  result.machineKey = machineKey()
  attachIdentity(result, apiId, usage)
  return result
}

// Only a snapshot belonging to the CURRENT signed-in account may be reused.
// The account key is re-derived from this machine's login on every hit, so a
// copied package is fine for the same account but a different account on the
// same machine cannot inherit its balance. `options.currentAccountId` lets
// tests simulate both sides without touching the real DB.
export function reuseSnapshot(parsed, localUsage, options = {}) {
  if (!snapshotBelongsHere(parsed, options)) return null
  if (parsed.balanceKnown !== true) return null
  if (typeof parsed.origin !== 'string' || !parsed.origin.startsWith('api:')) return null
  if (!Array.isArray(parsed.sources) && parsed.remaining === undefined) return null
  const result = normalize(parsed, 'api:snapshot',
    '本机上次成功获取的积分快照（' + (parsed.updatedAt || '时间未知') + '），非实时；本次未能连接积分接口')
  result.balanceKnown = true
  // Diagnostic only. Identity was already proved by account.key above.
  result.machineKey = machineKey()
  result.snapshotAt = parsed.updatedAt || parsed.snapshotAt || ''
  // A reused snapshot is never presented as a live reading. Keep the old
  // updatedAt so the UI can show how stale it is.
  result.updatedAt = parsed.updatedAt || result.updatedAt
  const savedKey = String(parsed.account?.key || '')
  const savedTail = String(parsed.account?.tail || '')
  attachIdentity(result, '', localUsage, savedKey, savedTail)
  result.account = parsed.account || null
  return result
}

export async function loadCredits(options = {}) {
  const cwd = options.cwd || process.cwd()
  const fetchImpl = options.fetch || globalThis.fetch
  const token = process.env.WORKBUDDY_ACCESS_TOKEN || process.env.CODEBUDDY_ACCESS_TOKEN || ''
  const enterpriseId = process.env.WORKBUDDY_ENTERPRISE_ID || ''
  const localUsage = readLocalUsage(options)
  let lastFailure = ''

  // 1. Explicit pasted detail JSON always wins. It carries no verifiable
  // account id, so its balance is never merged with local consumption.
  const inline = process.env.WORKBUDDY_CREDITS_JSON
  if (inline) {
    try {
      const result = normalize(JSON.parse(inline), 'env-json', '来自 WORKBUDDY_CREDITS_JSON（积分明细）')
      result.balanceKnown = true
      result.machineKey = machineKey()
      attachIdentity(result, '', localUsage)
      return result
    } catch (error) {
      console.warn('[credits] WORKBUDDY_CREDITS_JSON 无法解析：' + error.message)
    }
  }

  // 2. Live signed-in API via the desktop app's own in-memory token. This is
  // the fully automatic, per-machine path: the running WorkBuddy process holds
  // a fresh access token for the signed-in account; we read it from memory and
  // call the real billing endpoint. No user input, no cookie files, no stale
  // snapshot. This is the preferred source whenever the desktop app is running
  // and signed in.
  if (!options.skipLive) {
    const live = await fetchLiveDesktopCredits(options)
    if (live.raw) {
      const note = '来自 workbuddy.cn 真实积分接口 /billing/meter/get-user-resource-summary（自动读取桌面应用当前登录态调用，实时数据）'
      const apiId = accountIdFromPayload(live.raw)
      const result = signedInResult(live.raw, 'api:desktop-live', note, localUsage, apiId)
      result.account = accountDescriptor(apiId)
      return result
    }
    if (live.error && live.error.message) {
      lastFailure = live.error.message
      // Surface which credential audiences were actually found and tried, so a
      // WorkBuddy-only machine can tell "wrong token type" apart from "no token".
      const profiles = Array.isArray(live.error.triedProfiles) ? live.error.triedProfiles : []
      if (profiles.length) {
        const describe = profiles.map((p) =>
          'aud=' + (p.aud || '(空)') + (p.app_type ? '/app_type=' + p.app_type : ''),
        )
        lastFailure += '；已尝试凭证类型：' + [...new Set(describe)].join('、')
      }
      // Per-stage timings let a slow VM see where the time went without a second
      // round of guesswork. Scan cost is the usual fixed chunk; a budget-exhausted
      // flag distinguishes "gateway slow" from "too many candidates".
      const stages = []
      if (Number.isFinite(live.error.scanSeconds)) {
        stages.push('内存扫描 ' + live.error.scanSeconds + 's')
        if (live.error.scanExhausted) stages.push('扫描已达上限')
      }
      if (Number.isFinite(live.error.requestSeconds)) stages.push('请求 ' + live.error.requestSeconds + 's')
      if (Number.isFinite(live.error.elapsedSeconds)) stages.push('总耗时 ' + live.error.elapsedSeconds + 's')
      if (stages.length) lastFailure += '；' + stages.join('、')
      if (live.error.budgetExhausted) lastFailure += '（请求预算耗尽，提前停止重试）'
    }
  }

  // 3/4. Signed-in API via explicitly supplied credentials. Two generic forms:
  // a Bearer token, or the workbuddy.cn session cookie (explicitly supplied, or
  // auto-detected from a signed-in browser profile).
  const explicitCookie = process.env.WORKBUDDY_COOKIE
  const cookieFile = process.env.WORKBUDDY_COOKIE_FILE
  // Compliance: opt-out switch. When set, never auto-read browser cookies.
  const autoCredentialsAllowed = !process.env.WORKBUDDY_NO_AUTO_CREDENTIALS
  let autoCookie = ''
  if (options.cookie !== undefined) autoCookie = options.cookie
  else if (autoCredentialsAllowed && !token && !explicitCookie) autoCookie = readWorkbuddyCookie({ cookieFile })
  const cookie = explicitCookie || autoCookie

  const attempts = []
  if (token) attempts.push({ kind: 'token', cred: { token, enterpriseId, fetchImpl } })
  if (cookie) attempts.push({ kind: 'cookie', cred: { cookie, enterpriseId, fetchImpl } })

  for (const attempt of attempts) {
    if (!fetchImpl) break
    try {
      const raw = await postJson(ENDPOINT + SUMMARY_PATH, {}, attempt.cred)
      if (!hasCreditData(raw)) throw new Error('接口未返回积分字段')
      const note = attempt.kind === 'token'
        ? '来自 WorkBuddy 积分明细接口（访问令牌）'
        : '来自 WorkBuddy 积分明细接口（浏览器登录态）'
      const apiId = attempt.kind === 'token' ? jwtAccountId(token) : accountIdFromPayload(raw)
      const result = signedInResult(raw, 'api:' + attempt.kind, note, localUsage, apiId)
      result.account = accountDescriptor(apiId)
      return result
    } catch (error) {
      const reason = /^HTTP /.test(error.message)
        ? attempt.kind + ' 凭证 ' + error.message
        : attempt.kind + ' 凭证调用失败：' + error.message
      lastFailure = reason
      console.warn('[credits] ' + reason)
    }
  }

  // 4. A snapshot captured for the CURRENT account by the signed-in API. It
  // outranks the local-DB degradation so one failed refresh cannot turn a known
  // balance into 0. It is labelled `api:snapshot`, never as live data, and is
  // only reused when its account key matches this machine's signed-in user.
  const file = path.join(cwd, 'app', 'data', 'credits.json')
  if (!options.skipFile) {
    try {
      const parsed = JSON.parse(await fs.readFile(file, 'utf8'))
      const reused = reuseSnapshot(parsed, localUsage, options)
      if (reused) return reused
    } catch {}
  }

  // 5. Unauthenticated graceful degradation: real local consumption, balance
  // explicitly unknown. This mirrors the web app's signed-out state: it never
  // invents a balance and asks the user to sign in to see the account figure.
  if (localUsage) return withFailure(fromLocalUsage(localUsage), lastFailure)

  return withFailure({
    remaining: 0, total: 0, used: 0, granted: 0, purchased: 0,
    sources: [],
    sourceText: '本机暂无可核对的消耗记录；账户余额暂不可用，需在积分页查看 ' + SOURCE_URL,
    purchasedText: '', origin: 'unavailable', note: '',
    sourceUrl: SOURCE_URL, balanceKnown: false,
    identity: {
      status: 'unknown', apiTail: '', localTails: [],
      reason: '本次未取得余额且本机无可核对的消耗记录，暂无可显示的积分数据',
      matched: false,
    },
    updatedAt: new Date().toISOString(),
  }, lastFailure)
}
