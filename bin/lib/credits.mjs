// WorkBuddy credit adapter.
//
// Source of truth, in priority order:
//   1. The signed-in billing API via the desktop app's OWN access token read
//      from its process memory (fully automatic, per-machine, no user input).
//      Ships as a bundled Windows exe; Python + pywin32 is only a fallback.
//      This is the primary path whenever WorkBuddy is running and signed in.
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
import path from 'node:path'
import os from 'node:os'
import { createRequire } from 'node:module'
import { execFile } from 'node:child_process'
import { promisify } from 'node:util'
import { fileURLToPath } from 'node:url'
import { readWorkbuddyCookie } from './browser-cookie.mjs'

const execFileAsync = promisify(execFile)
const HERE = path.dirname(fileURLToPath(import.meta.url))

// Fetch the REAL billing API using the signed-in desktop app's own access
// token, read from that process's memory by a small bundled helper. Fully
// automatic and per-machine: each user's WorkBuddy process holds its own token,
// so no manual cookie/token pasting is needed. The bundled exe needs no Python
// install; the .py source is kept as a transparent fallback. Returns the raw
// API JSON, or null on any platform where this is unavailable (non-Windows,
// locked process, signed out, API error). The token is never persisted to disk.
async function fetchLiveDesktopCredits(options = {}) {
  // Compliance: opt-out switch. When set, never read tokens from process memory.
  if (process.env.WORKBUDDY_NO_AUTO_CREDENTIALS) return null
  if (process.platform !== 'win32') return null
  const script = path.join(HERE, 'live-credits.py')
  const exe = path.join(HERE, 'live-credits.exe')
  const candidates = []
  try {
    await fs.access(exe)
    candidates.push({ command: exe, args: [] })
  } catch {}
  candidates.push({ command: 'python', args: [script] })
  for (const candidate of candidates) {
    try {
      const { stdout } = await execFileAsync(candidate.command, candidate.args, {
        timeout: Number(options.creditsTimeoutMs) > 0 ? Number(options.creditsTimeoutMs) : 30000,
        maxBuffer: 4 * 1024 * 1024,
        windowsHide: true,
      })
      const text = String(stdout || '').trim()
      if (!text) continue
      const raw = JSON.parse(text)
      if (hasCreditData(raw)) return raw
    } catch {}
  }
  return null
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
// Returns { totalSpent, requestCount, sessionCount } or null when unavailable.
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
    const rows = db.prepare('SELECT session_id, credit_json FROM session_usage WHERE credit_json IS NOT NULL').all()
    let totalSpent = 0
    let requestCount = 0
    let sessionCount = 0
    // sessionId -> (conversationRequestId -> real credit). Used by collect.mjs
    // to attribute the exact credit of every model call.
    const bySession = new Map()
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
      }
    }
    if (requestCount === 0) return null
    return { totalSpent, requestCount, sessionCount, dbPath, bySession }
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
  return {
    remaining: 0,
    total: 0,
    used: total,
    granted: 0,
    purchased: 0,
    sources: [],
    sourceText: '本地记录全时段累计消耗 ' + fmt(total) + ' 积分（' + usage.requestCount + ' 次请求 / ' + usage.sessionCount + ' 个会话）；账户余额需在已登录的积分页查看',
    purchasedText: '',
    origin: 'local-db',
    note: '真实历史消耗来自 WorkBuddy 本地数据库 session_usage.credit_json；' + SOURCE_URL,
    sourceUrl: SOURCE_URL,
    history: {
      totalSpent: total,
      requestCount: usage.requestCount,
      sessionCount: usage.sessionCount,
      source: 'local-db:session_usage.credit_json',
    },
    balanceKnown: false,
    updatedAt: new Date().toISOString(),
  }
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

function signedInResult(raw, origin, note, usage) {
  const result = normalize(raw, origin, note)
  result.balanceKnown = true
  if (usage) result.history = {
    totalSpent: usage.totalSpent,
    requestCount: usage.requestCount,
    sessionCount: usage.sessionCount,
    source: 'local-db:session_usage.credit_json',
  }
  return result
}

export async function loadCredits(options = {}) {
  const cwd = options.cwd || process.cwd()
  const fetchImpl = options.fetch || globalThis.fetch
  const token = process.env.WORKBUDDY_ACCESS_TOKEN || process.env.CODEBUDDY_ACCESS_TOKEN || ''
  const enterpriseId = process.env.WORKBUDDY_ENTERPRISE_ID || ''
  const localUsage = readLocalUsage(options)

  // 1. Explicit pasted detail JSON always wins.
  const inline = process.env.WORKBUDDY_CREDITS_JSON
  if (inline) {
    try {
      const result = normalize(JSON.parse(inline), 'env-json', '来自 WORKBUDDY_CREDITS_JSON（积分明细）')
      result.balanceKnown = true
      if (localUsage) result.history = {
        totalSpent: localUsage.totalSpent, requestCount: localUsage.requestCount,
        sessionCount: localUsage.sessionCount, source: 'local-db:session_usage.credit_json',
      }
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
    const liveRaw = await fetchLiveDesktopCredits(options)
    if (liveRaw) {
      const note = '来自 workbuddy.cn 真实积分接口 /billing/meter/get-user-resource-summary（自动读取桌面应用当前登录态调用，实时数据）'
      const result = signedInResult(liveRaw, 'api:desktop-live', note, localUsage)
      return result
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
      return signedInResult(raw, 'api:' + attempt.kind, note, localUsage)
    } catch (error) {
      console.warn('[credits] ' + attempt.kind + ' 凭证调用积分接口失败：' + error.message)
    }
  }

  // 4. A previously captured REAL API snapshot. This is data that was already
  // obtained from the signed-in workbuddy.cn billing API (browser login state
  // sent to the server). It must outrank the local-DB degradation below, or a
  // re-collect would overwrite genuine API numbers with a fabricated balance.
  // Only `api:` origins (real signed-in API responses) qualify — never the
  // removed SNAPSHOT and never a local-db/unavailable fabrication.
  const file = path.join(cwd, 'app', 'data', 'credits.json')
  if (!options.skipFile) {
    try {
      const parsed = JSON.parse(await fs.readFile(file, 'utf8'))
      const isRealApiSnapshot = parsed && typeof parsed.origin === 'string'
        && parsed.origin.startsWith('api:') && parsed.balanceKnown === true
        && (Array.isArray(parsed.sources) || parsed.remaining !== undefined)
      if (isRealApiSnapshot) {
        const result = normalize(parsed, parsed.origin, parsed.note || '来自 workbuddy.cn 积分接口快照')
        result.balanceKnown = true
        // Keep the real per-request consumption attribution as history only.
        if (localUsage) result.history = {
          totalSpent: localUsage.totalSpent, requestCount: localUsage.requestCount,
          sessionCount: localUsage.sessionCount, source: 'local-db:session_usage.credit_json',
        }
        return result
      }
    } catch {}
  }

  // 5. Unauthenticated graceful degradation: real local consumption, balance
  // explicitly unknown. This mirrors the web app's signed-out state: it never
  // invents a balance and asks the user to sign in to see the account figure.
  if (localUsage) return fromLocalUsage(localUsage)

  return {
    remaining: 0, total: 0, used: 0, granted: 0, purchased: 0,
    sources: [],
    sourceText: '未登录，账户余额需在已登录的积分页查看 ' + SOURCE_URL,
    purchasedText: '', origin: 'unavailable', note: '',
    sourceUrl: SOURCE_URL, balanceKnown: false,
    updatedAt: new Date().toISOString(),
  }
}
