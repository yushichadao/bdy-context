// 上下文看板的 CLI：collect / build / serve / open / stop / install。
// upstream/ 下的上游 UI 文件保持原样；适配发生在构建期 transform、
// 宿主外壳和数据采集层。

import fs from 'node:fs'
import fsp from 'node:fs/promises'
import http from 'node:http'
import net from 'node:net'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { spawn, spawnSync } from 'node:child_process'
import { allTranscriptRoots } from './lib/transcript.mjs'
import { readContextUsage } from './lib/contextUsage.mjs'
import { readCodeBuddyContextUsage } from './lib/codebuddyContextUsage.mjs'
import { loadCredits, readLocalUsage, attachIdentity } from './lib/credits.mjs'
import { checkUpdate } from './lib/update-check.mjs'
import {
  installAutostart, uninstallAutostart, autostartStatus, autostartPath,
  installScheduledTask, uninstallScheduledTask, scheduledTaskStatus, scheduledTaskName,
} from './lib/autostart.mjs'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const HOME = process.env.USERPROFILE || process.env.HOME || ''
// The background server writes a small state file so repeated `open` calls can
// find and reuse the already-running server instead of spawning duplicates.
const STATE_FILE = path.join(ROOT, '.bdy-server.json')
// Written by `stop` so the scheduled guard knows the shutdown was intentional
// and must not resurrect the service. `open` clears it on the next launch.
const STOP_FILE = path.join(ROOT, '.bdy-stopped')
// The guard is a detached Node process, not a CMD/schtasks job. Users of the
// green skill may not have a usable CMD at all, so everything stays in Node.
const GUARD_PID_FILE = path.join(ROOT, '.bdy-guard.pid')
const DEFAULT_PORT = 4178
// Snapshot of this file's mtime at process start. A daemon reports it on ping;
// the guard compares with the live mtime and restarts when the code changed.
const CLI_FILE = fileURLToPath(import.meta.url)
const DAEMON_CODE_VERSION = (() => {
  try { return String(fs.statSync(CLI_FILE).mtimeMs) } catch { return '0' }
})()

function arg(name, fallback) {
  const at = process.argv.indexOf('--' + name)
  if (at < 0) return fallback
  const next = process.argv[at + 1]
  return next && !next.startsWith('--') ? next : fallback
}

function command() {
  return process.argv[2] || 'all'
}

function runNode(relative, args) {
  const result = spawnSync(process.execPath, [path.join(ROOT, relative), ...args], {
    cwd: ROOT, stdio: 'inherit',
  })
  if (result.status !== 0) throw new Error(relative + ' failed with ' + result.status)
}

function runBuild() {
  const npm = process.platform === 'win32' ? 'npm.cmd' : 'npm'
  const result = spawnSync(npm, ['run', 'build'], { cwd: ROOT, stdio: 'inherit', shell: process.platform === 'win32' })
  if (result.status !== 0) throw new Error('vite build failed')
}

async function collect() {
  runNode('bin/collect.mjs', [
    '--days', arg('days', '365'),
    '--limit', arg('limit', '600'),
    '--max-steps', arg('max-steps', '400'),
    ...(process.argv.includes('--full') ? ['--full'] : []),
    ...(arg('session', '') ? ['--session', arg('session', '')] : []),
    ...(arg('project', '') ? ['--project', arg('project', '')] : []),
    ...(arg('roots', '') ? ['--roots', arg('roots', '')] : []),
  ])
}

function build() {
  // Green build has no node_modules and ships a pre-built dashboard. Rebuilding
  // would only delete the working bundle and then fail on the missing vite.
  // Only rebuild when the dev toolchain is actually present.
  const modules = path.join(ROOT, 'node_modules', 'vite')
  if (!fs.existsSync(modules)) {
    const index = path.join(ROOT, 'dist', 'web', 'index.html')
    if (fs.existsSync(index)) {
      process.stdout.write('bdy-context: 使用预构建看板（绿色版，无需构建）。\n')
      return
    }
    throw new Error('缺少预构建看板 dist/web/index.html，且无 node_modules 可构建')
  }
  const assets = path.join(ROOT, 'dist', 'web', 'assets')
  if (fs.existsSync(assets)) {
    for (const file of fs.readdirSync(assets)) {
      if (file.endsWith('.js') || file.endsWith('.css')) {
        try { fs.unlinkSync(path.join(assets, file)) } catch {}
      }
    }
  }
  runBuild()
}

// Watchers must stay reachable for the lifetime of the server; a collected
// fs.FSWatcher that is dropped can be finalized by the GC on some Node builds.
const TRANSCRIPT_WATCHERS = []

// Set by makeHandler() so the server can kick a background collect right after
// startup without blocking the port. The dashboard keeps polling /live, so a
// refresh becomes visible on the next poll — no restart, no rebuild.
let triggerCollect = null

function hasUsableData() {
  return fs.existsSync(path.join(ROOT, 'app', 'data', 'live-index.json')) &&
    fs.existsSync(path.join(ROOT, 'dist', 'web', 'index.html'))
}

// Tell a running server to start a background collect. Returns immediately;
// the actual scan runs in a child process and never holds up the HTTP reply.
function kickServerCollect(port, force = false) {
  return new Promise((resolve) => {
    const req = http.request({
      host: '127.0.0.1', port, path: '/api/dsh-context/collect', method: 'POST',
      headers: { 'content-type': 'application/json' },
    }, (res) => { res.resume(); res.on('end', resolve) })
    req.on('error', resolve)
    req.end(JSON.stringify({ force }))
  })
}

// watcher 只看稳定的本机根目录：产品配置目录、显式配置和历史记忆。
// 会话库 cwd 的推导只在采集时做，避免每次服务重启都读 SQLite。
function transcriptRoots() {
  const rootsArg = arg('roots', '')
  return allTranscriptRoots(ROOT, rootsArg ? rootsArg.split(path.delimiter) : [])
}

// Overlay the desktop app's *live* context usage onto the snapshot served by
// /live. The collector only samples session_usage at collect time (and a full
// recollect is throttled / driven by transcript appends), so without this the
// "上下文用量" pill lags behind what WorkBuddy/CodeBuddy itself shows. Reading
// the small SQLite table on each poll is cheap and keeps used + window tier
// in sync with whatever the app currently reports, in near real time.
function overlayLiveContextUsage(payload) {
  try {
    const usage = readContextUsage({ home: HOME })
    // CodeBuddy's native `context-usage` rows are the only live source for
    // its newer transcript sessions; the desktop DB does not contain them.
    let cbUsage = new Map()
    try { cbUsage = readCodeBuddyContextUsage({ home: HOME }) } catch { /* optional */ }
    if ((!usage || usage.size === 0) && cbUsage.size === 0) return
    if (!payload || !Array.isArray(payload.sessions)) return
    for (const s of payload.sessions) {
      if (!s || !s.sessionId) continue
      const sid = String(s.sessionId)
      const parent = s.parentSessionId ? String(s.parentSessionId) : ''
      const dbLive = usage.get(sid) || (parent ? usage.get(parent) : null)
      const cbLive = cbUsage.get(sid) || (parent ? cbUsage.get(parent) : null)
      const live = dbLive || cbLive
      if (!live) continue
      // Keep the authoritative DB number when both sources know the session,
      // but CodeBuddy's native split carries the real skills bucket.
      const weights = dbLive?.categoryWeights || cbLive?.categoryWeights
        || s.contextUsage?.categoryWeights
      s.contextUsage = {
        used: live.used,
        size: live.size,
        model: live.model || undefined,
        rawSize: live.rawSize,
        source: dbLive ? 'app-db-live' : (live.source || 'codebuddy-context-usage'),
        ...(weights ? { categoryWeights: weights } : {}),
      }
      // Native rows do not carry the window tier; keep the session's own tier.
      if (live.size > 0) s.contextWindow = live.size
    }
  } catch { /* best-effort: stale snapshot is still usable */ }
}

// Two different truths, kept strictly separate — no arithmetic between them:
//   - remaining / total / used come from the signed-in billing API snapshot.
//     They are authoritative and are only refreshed by an explicit calibration
//     (manual refresh re-pulls the API). We never rewrite them with a guess.
//   - cumulative spend comes from the local DB (session_usage.credit_json),
//     which WorkBuddy updates on every billed request. It is a real recorded
//     value, so refreshing it on every poll gives an honest live spend figure
//     without fabricating a "remaining" that the API never reported.
// The previous version subtracted a DB delta from the API baseline to fake a
// live balance; that produced a derived number and was removed on purpose.
function overlayLiveSpend(payload) {
  try {
    const credits = payload && payload.credits
    if (!credits) return
    const local = readLocalUsage({})
    if (!local || !Number.isFinite(Number(local.totalSpent))) return
    // Re-run the same-account check on every live overlay. A changed local DB
    // (new account on this machine, signed out, cloud-only rows) must never be
    // merged into the signed-in balance just because it was once verified.
    const checked = attachIdentity({ ...credits }, '', local,
      String(credits.account?.key || ''), String(credits.account?.tail || ''))
    const now = new Date().toISOString()
    if (checked.history) {
      checked.history = { ...checked.history, live: true, observedAt: now }
    }
    if (checked.localOnly) {
      checked.localOnly = { ...checked.localOnly, live: true, observedAt: now }
    }
    payload.credits = checked
  } catch { /* best-effort: snapshot identity stays usable */ }
}

// The HTTP layer is shared by the foreground `serve` command and the detached
// daemon used by `open`. It serves the pre-built static dashboard and exposes a
// live endpoint; it never needs node_modules at runtime.
function makeHandler() {
  const root = path.join(ROOT, 'dist', 'web')
  const types = {
    '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
    '.css': 'text/css; charset=utf-8', '.svg': 'image/svg+xml', '.json': 'application/json; charset=utf-8',
  }
  let lastLiveCollect = Date.now()
  // A transcript append marks the snapshot dirty; the next /live poll recollects.
  // Debounced so a burst of writes during one assistant turn triggers once.
  let dirty = false
  let watchTimer = null
  // A full collect takes ~11s. Never block the HTTP response on it: spawn it in
  // the background and let the next poll pick up the freshly written snapshot.
  // `collecting` prevents overlapping scans from a burst of force requests.
  let collecting = false
  // Exposed on /live so the dashboard can show real sync progress instead of a
  // silent, indefinitely spinning refresh. A watchdog is essential: if a child
  // ever hangs, `collecting` must not stay true and suppress every later run.
  const collectState = { active: false, stage: '', detail: '', startedAt: 0, lastOkAt: 0, lastError: '' }
  const COLLECT_WATCHDOG_MS = 180000
  // The account balance is authoritative billing-API data, independent of the
  // transcript collect. Poll it quietly in the background so the dashboard's
  // "剩余积分" tracks the signed-in account instead of the last --full run.
  // Failures keep the last known value; never fabricate a number.
  let liveCredits = null
  let creditsRefreshing = false
  let lastCreditsRefresh = 0
  const CREDITS_TTL_MS = 45_000
  const refreshCredits = async () => {
    if (creditsRefreshing || Date.now() - lastCreditsRefresh < CREDITS_TTL_MS) return
    creditsRefreshing = true
    lastCreditsRefresh = Date.now()
    try {
      // A full credential scan can take ~25s on a cloned VM. Time out earlier
      // and every refresh falls back to a stale snapshot, which is exactly how
      // the breakdown got stuck on the old PackageCode heuristic.
      const next = await loadCredits({ cwd: ROOT, creditsTimeoutMs: 38000 })
      if (!next || !Number.isFinite(Number(next.remaining))) return
      // Never let a degraded (balance-unknown) result replace a valid snapshot
      // on disk. loadCredits already prefers a same-machine snapshot; this is a
      // second guard so a failed live call cannot zero out the stored balance.
      if (next.balanceKnown === false) return
      liveCredits = next
      // Persist the real API snapshot so a static preview / restart shows the
      // same truth and a failed API call can fall back to it honestly.
      const target = path.join(ROOT, 'app', 'data', 'credits.json')
      const tmp = target + '.tmp-' + process.pid
      await fsp.writeFile(tmp, JSON.stringify(next, null, 2) + '\n', 'utf8')
      await fsp.rename(tmp, target)
    } catch { /* keep last known balance */ } finally {
      creditsRefreshing = false
    }
  }
  void refreshCredits()
  const dataFile = path.join(ROOT, 'app', 'data', 'live-index.json')
  const detailsDir = path.join(ROOT, 'app', 'data', 'details')
  // Details are written one-by-one by the collector, so while a collect is in
  // flight a per-session file can be missing or still partial. Keep a lazily
  // parsed, in-memory map of the intact sessions.json source of truth: /detail
  // falls back to it so opening any session returns its full body immediately
  // instead of a blank card. Parsed once, reused for every later request.
  let sourceMap = null
  let sourceMapPromise = null
  const DETAIL_FIELDS = [
    'nodes', 'toolDefinitions', 'systems', 'systemPrompt',
    'commands', 'spans', 'events', 'fileOps',
  ]
  const getSourceMap = () => {
    if (sourceMap) return Promise.resolve(sourceMap)
    if (!sourceMapPromise) {
      sourceMapPromise = fsp.readFile(path.join(ROOT, 'app', 'data', 'sessions.json'), 'utf8')
        .then((text) => {
          const doc = JSON.parse(text)
          const map = new Map()
          for (const s of (Array.isArray(doc?.sessions) ? doc.sessions : [])) {
            map.set(String(s.sessionId), s)
          }
          sourceMap = map
          return map
        })
        .catch(() => null)
    }
    return sourceMapPromise
  }
  const collectArgs = [
    '--days', arg('days', '365'),
    '--limit', arg('limit', '600'),
    '--max-steps', arg('max-steps', '400'),
    ...(arg('roots', '') ? ['--roots', arg('roots', '')] : []),
  ]
  // Session-driven collection: watch the transcript roots so a new request
  // appended by the WorkBuddy/CodeBuddy process is reflected without waiting
  // for the 60s throttle. Missing roots are simply skipped.
  for (const watchRoot of transcriptRoots()) {
    try {
      const watcher = fs.watch(watchRoot, { recursive: true }, () => {
        if (watchTimer) clearTimeout(watchTimer)
        watchTimer = setTimeout(() => { dirty = true }, 1500)
      })
      watcher.on('error', () => {})
      TRANSCRIPT_WATCHERS.push(watcher)
    } catch {
      // No such directory on this machine; polling still works as a fallback.
    }
  }
  // Two distinct collection paths:
  //   - routine (dirty watcher + 15s throttle): incremental collect. Cached
  //     sessions are pure hits; only appended tails are parsed. Fast, and flat
  //     no matter how long the conversations have grown.
  //   - manual refresh (force): --full rebuilds every transcript from byte 0
  //     and re-pulls the authoritative billing API balance. This is the校准
  //     path — slower on purpose, and the only way the API truth is refreshed.
  // Both run in a spawned child so /live always replies immediately.
  const maybeCollect = (force, immediate = false) => {
    if (collecting) return false
    if (!force && !dirty && !immediate) return false
    if (!force && !immediate && Date.now() - lastLiveCollect < 15_000) return false
    lastLiveCollect = Date.now()
    dirty = false
    collecting = true
    collectState.active = true
    collectState.stage = 'start'
    collectState.detail = ''
    collectState.startedAt = Date.now()
    collectState.lastError = ''
    const args = force ? [...collectArgs, '--full'] : collectArgs
    const child = spawn(process.execPath, [path.join(ROOT, 'bin/collect.mjs'), ...args], {
      cwd: ROOT, stdio: ['ignore', 'ignore', 'pipe'], detached: false, windowsHide: true,
    })
    let timedOut = false
    // A child can be alive but wedged in one stage forever. Kill it when a
    // stage stops publishing progress, instead of leaving the pill at 99%.
    let stallTimer = null
    const armStallTimer = () => {
      if (stallTimer) clearTimeout(stallTimer)
      stallTimer = setTimeout(() => {
        timedOut = true
        collectState.lastError = '采集阶段停滞，已自动终止'
        try { child.kill() } catch { /* already gone */ }
      }, 90_000)
    }
    armStallTimer()
    let stderrTail = ''
    child.stderr?.on('data', (chunk) => {
      stderrTail += String(chunk)
      const lines = stderrTail.split('\n')
      stderrTail = lines.pop() || ''
      for (const line of lines) {
        const match = /^PROGRESS\s+(\S+)(?:\s+(.*))?$/.exec(line.trim())
        if (!match) continue
        collectState.stage = match[1]
        collectState.detail = match[2] || ''
        armStallTimer()
      }
    })
    const watchdog = setTimeout(() => {
      timedOut = true
      collectState.lastError = '采集超时，已自动终止'
      try { child.kill() } catch { /* already gone */ }
    }, COLLECT_WATCHDOG_MS)
    const done = (code) => {
      clearTimeout(watchdog)
      if (stallTimer) clearTimeout(stallTimer)
      if (!collectState.active) return
      collecting = false
      collectState.active = false
      collectState.stage = ''
      collectState.detail = ''
      if (timedOut || (code !== 0 && code !== null)) {
        if (!collectState.lastError) collectState.lastError = '采集未正常完成'
      } else {
        collectState.lastOkAt = Date.now()
        collectState.lastError = ''
      }
    }
    child.on('exit', done)
    child.on('error', (error) => {
      collectState.lastError = error?.message || '采集启动失败'
      done(-1)
    })
    return true
  }
  triggerCollect = (force = false) => maybeCollect(force, true)
  return (request, response) => {
    const rawUrl = request.url || '/'
    const queryAt = rawUrl.indexOf('?')
    const url = decodeURIComponent(queryAt < 0 ? rawUrl : rawUrl.slice(0, queryAt))
    if (url === '/api/dsh-context/ping') {
      response.writeHead(200, { 'content-type': 'application/json; charset=utf-8' })
        .end(JSON.stringify({
          ok: true, service: 'bdy-context', pid: process.pid,
          watching: TRANSCRIPT_WATCHERS.length,
          // Fingerprint of the code this daemon was started with. The guard
          // compares it with the on-disk version so a code update triggers an
          // automatic restart instead of leaving a stale daemon serving old
          // routes forever (e.g. a newly added /open endpoint).
          codeVersion: DAEMON_CODE_VERSION,
        }))
      return
    }
    if (url === '/api/dsh-context/version') {
      // 只回答“有没有新版 + 去哪里更新”，不下载也不替换任何文件。
      // 上游 versionSource 轮询这个路由来点亮概览页的更新角标。
      void checkUpdate().then((value) => {
        if (response.writableEnded || response.destroyed) return
        response.writeHead(200, { 'content-type': 'application/json; charset=utf-8' })
          .end(JSON.stringify({ ok: true, value }))
      }, () => {
        if (response.writableEnded || response.destroyed) return
        response.writeHead(200, { 'content-type': 'application/json; charset=utf-8' })
          .end(JSON.stringify({ ok: false }))
      })
      return
    }
    if (url === '/api/dsh-context/media') {
      // Loopback-only bridge for attachments recorded in WorkBuddy / CodeBuddy
      // transcripts. Only files under the user's own workspaces may be read.
      const params = new URLSearchParams(rawUrl.includes('?') ? rawUrl.slice(rawUrl.indexOf('?') + 1) : '')
      const id = params.get('id') || ''
      let target = ''
      if (id.startsWith('file:')) {
        try { target = decodeURIComponent(id.slice(5)) } catch { target = '' }
      }
      const file = path.resolve(target)
      const roots = allowedWorkspaceRoots()
      const allowed = roots.some((root) => file === root || file.startsWith(root + path.sep))
      if (!allowed) {
        response.writeHead(403).end('forbidden')
        return
      }
      fs.stat(file, (statError, stat) => {
        if (statError || !stat.isFile()) {
          response.writeHead(404).end('not found')
          return
        }
        const mediaTypes = {
          '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg',
          '.gif': 'image/gif', '.webp': 'image/webp', '.bmp': 'image/bmp',
          '.svg': 'image/svg+xml', '.mp4': 'video/mp4', '.webm': 'video/webm',
          '.mov': 'video/quicktime', '.pdf': 'application/pdf',
        }
        response.writeHead(200, {
          'content-type': mediaTypes[path.extname(file).toLowerCase()] || 'application/octet-stream',
          'content-length': stat.size,
          'cache-control': 'private, max-age=3600',
        })
        fs.createReadStream(file).pipe(response)
      })
      return
    }
    if (url === '/api/dsh-context/open') {
      // Standalone shell has no DSH sidebar to preview workspace files in.
      // Upstream's "preview in sidebar" button is rebound here to the OS
      // default application, so a click actually opens the file instead of
      // dying as a no-op. Read-only: we never write back through this route.
      let body = ''
      request.on('data', (chunk) => { body += chunk })
      request.on('end', () => {
        let target = ''
        try { target = String(JSON.parse(body || '{}').path || '') } catch {}
        const send = (payload) => {
          response.writeHead(200, { 'content-type': 'application/json; charset=utf-8' })
            .end(JSON.stringify(payload))
        }
        if (!target) { send({ ok: false, reason: 'empty' }); return }
        // The dashboard only runs on loopback and a click is an explicit user
        // action. Restricting to a few workspace roots made legitimate files
        // such as C:\Windows\System32\drivers\etc\hosts silently unopenable,
        // so allow any absolute local path and let the OS decide the app.
        if (!path.isAbsolute(target)) { send({ ok: false, reason: 'relative' }); return }
        const file = path.resolve(target)
        fs.stat(file, (statError, stat) => {
          // Any extension is handed to the OS default application. Directories
          // are valid targets too (Explorer), so a folder link is not a dead
          // click. Only genuinely absent paths are reported as missing.
          if (statError || !(stat.isFile() || stat.isDirectory())) { send({ ok: false, reason: 'missing' }); return }
          try {
            openPathAdaptive(file, stat)
            send({ ok: true })
          } catch {
            send({ ok: false, reason: 'spawn-failed' })
          }
        })
      })
      return
    }
    if (url === '/api/dsh-context/detail') {
      let body = ''
      request.on('data', (chunk) => { body += chunk })
      request.on('end', () => {
        let id = ''
        try { id = String(JSON.parse(body || '{}').sessionId || '') } catch {}
        const name = encodeURIComponent(id) + '.json'
        const file = path.resolve(detailsDir, name)
        const inside = file.startsWith(detailsDir + path.sep)
        if (!id || !inside) {
          response.writeHead(200, { 'content-type': 'application/json; charset=utf-8' })
            .end(JSON.stringify({ ok: false }))
          return
        }
        const send = (payload) => {
          response.writeHead(200, { 'content-type': 'application/json; charset=utf-8' })
            .end(JSON.stringify(payload))
        }
        fs.readFile(file, 'utf8', async (error, text) => {
          let detail = null
          if (!error) {
            try { detail = JSON.parse(text) } catch { detail = null }
          }
          // Accept a per-session file only if it carries the heavy fields;
          // otherwise (missing / mid-write / old 4-field file) fall back to
          // the full source-of-truth session so the opened card is complete.
          const complete = detail && DETAIL_FIELDS.every((k) => k in detail)
          if (!complete) {
            try {
              const map = await getSourceMap()
              const src = map && map.get(String(id))
              if (src) {
                const full = { sessionId: src.sessionId }
                for (const k of DETAIL_FIELDS) full[k] = src[k]
                detail = full
              }
            } catch { /* keep whatever we had */ }
          }
          if (!detail) { send({ ok: false, missing: true }); return }
          send(detail)
        })
      })
      return
    }
    if (url === '/api/dsh-context/collect') {
      let body = ''
      request.on('data', (chunk) => { body += chunk })
      request.on('end', () => {
        let force = false
        try { force = JSON.parse(body || '{}').force === true } catch {}
        const started = triggerCollect(force)
        response.writeHead(200, { 'content-type': 'application/json; charset=utf-8' })
          .end(JSON.stringify({ ok: true, started, collecting, collect: collectState }))
      })
      return
    }
    if (url === '/api/dsh-context/live') {
      let body = ''
      request.on('data', (chunk) => { body += chunk })
      request.on('end', () => {
        let force = false
        let tier = 'full'
        try {
          const parsed = JSON.parse(body || '{}')
          force = parsed.force === true
          // tier=base serves the small first-paint index (no heavy per-turn
          // arrays); the default keeps serving the full index for backfill.
          tier = parsed.tier === 'base' ? 'base' : 'full'
        } catch {}
        maybeCollect(force)
        const collectingNow = collecting
        const indexFile = tier === 'base'
          ? path.join(ROOT, 'app', 'data', 'base-index.json')
          : dataFile
        fs.readFile(indexFile, 'utf8', (error, text) => {
          if (error) {
            response.writeHead(200, { 'content-type': 'application/json; charset=utf-8' })
              .end(JSON.stringify({ ok: false }))
            return
          }
          let value
          try { value = JSON.parse(text) } catch { value = null }
          // The balance is refreshed independently of transcript collection.
          // Merge the newest API snapshot into every poll so the pill shows a
          // current number while the caller keeps its local spend overlay.
          void refreshCredits()
          if (value && liveCredits) {
            value.credits = { ...(value.credits || {}), ...liveCredits }
          }
          // Inject the app's live usage on every poll, independent of the
          // throttled transcript recollect, so the number tracks the app.
          overlayLiveContextUsage(value)
          overlayLiveSpend(value)
          response.writeHead(200, { 'content-type': 'application/json; charset=utf-8' })
            .end(JSON.stringify({ ok: true, value, collecting: collectingNow, collect: collectState }))
        })
      })
      return
    }
    const rel = url === '/' ? 'index.html' : url.replace(/^\/+/, '')
    const file = path.resolve(root, rel)
    if (!file.startsWith(root)) {
      response.writeHead(403).end('forbidden')
      return
    }
    fs.readFile(file, (error, data) => {
      if (error) {
        fs.readFile(path.join(root, 'index.html'), (fallbackError, html) => {
          if (fallbackError) response.writeHead(404).end('not found')
          else response.writeHead(200, { 'content-type': types['.html'] }).end(html)
        })
        return
      }
      response.writeHead(200, { 'content-type': types[path.extname(file)] || 'application/octet-stream' }).end(data)
    })
  }
}

// Resolves with the listening server, or rejects with the listen error so the
// caller can react to a port already being in use.
function startServer(port) {
  return new Promise((resolve, reject) => {
    const server = http.createServer(makeHandler())
    server.once('error', reject)
    server.listen(port, '127.0.0.1', () => {
      server.removeListener('error', reject)
      resolve(server)
    })
  })
}

async function serve() {
  const port = Number(arg('port', String(DEFAULT_PORT)))
  if (!hasUsableData()) {
    // First run only: there is nothing to serve yet, so this one is unavoidable.
    await collect()
    build()
  }
  // Normal start: serve the existing snapshot immediately. Do NOT kick a
  // collection here — opening the dashboard must be instant and must not
  // rescan every transcript. Incremental collection stays driven by real
  // transcript changes (the watcher) and by the user's manual Refresh button.
  await startServer(port)
  process.stdout.write('bdy-context: http://127.0.0.1:' + port + '/\n')
}

// Detached worker spawned by `open`. It assumes data was already collected and
// the pre-built dashboard is present, so it needs no npm dependencies.
async function serveDaemon() {
  const port = Number(arg('port', String(DEFAULT_PORT)))
  try {
    await startServer(port)
  } catch (error) {
    if (error && error.code === 'EADDRINUSE') {
      // Only exit quietly if the owner is a healthy bdy-context service.
      // A foreign process holding the port must be reported, otherwise the
      // guard retries forever and the user sees a dead dashboard.
      if (await ping(port)) process.exit(0)
      throw error
    }
    throw error
  }
  process.stdout.write('bdy-context daemon: http://127.0.0.1:' + port + '/\n')
}

// ---------- one-command open ----------

function ping(port) {
  return new Promise((resolve) => {
    const req = http.get({
      host: '127.0.0.1', port, path: '/api/dsh-context/ping', timeout: 1200,
    }, (res) => {
      let body = ''
      res.on('data', (chunk) => { body += chunk })
      res.on('end', () => {
        try { resolve(JSON.parse(body).service === 'bdy-context') } catch { resolve(false) }
      })
    })
    req.on('error', () => resolve(false))
    req.on('timeout', () => { req.destroy(); resolve(false) })
  })
}

function readState() {
  try { return JSON.parse(fs.readFileSync(STATE_FILE, 'utf8')) } catch { return null }
}

function writeState(state) {
  try { fs.writeFileSync(STATE_FILE, JSON.stringify(state), 'utf8') } catch {}
}

function isAlive(pid) {
  if (!pid) return false
  try { process.kill(pid, 0); return true } catch { return false }
}

function findFreePort(preferred) {
  return new Promise((resolve) => {
    const server = net.createServer()
    server.once('error', () => {
      // Preferred port is taken; let the OS pick an available one.
      const probe = net.createServer()
      probe.listen(0, '127.0.0.1', () => {
        const port = probe.address().port
        probe.close(() => resolve(port))
      })
    })
    server.listen(preferred, '127.0.0.1', () => {
      server.close(() => resolve(preferred))
    })
  })
}

async function waitForServer(port, timeoutMs = 8000) {
  const deadline = Date.now() + timeoutMs
  while (Date.now() < deadline) {
    if (await ping(port)) return true
    await new Promise((r) => setTimeout(r, 200))
  }
  return false
}

function openBrowser(url) {
  openWithSystemApp([url])
}

// Open a path/URL with the OS default application, without going through a
// shell builtin (some CodeBuddy/WorkBuddy sessions cannot spawn one) and
// without ever showing a console window.
function openWithSystemApp(args) {
  const platform = process.platform
  let child
  if (platform === 'win32') {
    // explorer.exe dispatches by extension: source files open in the editor,
    // media in the viewer, folders in Explorer. Do NOT pass windowsHide here:
    // explorer inherits STARTF_USESHOWWINDOW/SW_HIDE and applies it to the
    // folder window it opens, so directories would open "invisibly". explorer
    // is a GUI shell and never creates a console winow on its own, so there
    // is no black window to suppress.
    child = spawn('explorer.exe', args, {
      stdio: 'ignore', detached: true, shell: false,
    })
  } else if (platform === 'darwin') {
    child = spawn('open', args, { stdio: 'ignore', detached: true })
  } else {
    child = spawn('xdg-open', args, { stdio: 'ignore', detached: true })
  }
  child.on('error', () => {})
  child.unref()
}

// explorer.exe opens folders and OS-associated binaries fine, but for text
// suffixes with no registered handler (.md/.ts/.jsx/... on a stock Windows)
// it only shows a "choose an app" dialog that never surfaces from the service
// process — the click looks dead. Probe the content instead: plain text goes
// to Notepad (any suffix), real binaries keep the OS default application.
function looksLikeText(file) {
  let fd
  try {
    fd = fs.openSync(file, 'r')
    const buf = Buffer.alloc(8192)
    const n = fs.readSync(fd, buf, 0, buf.length, 0)
    const slice = buf.subarray(0, n)
    if (slice.includes(0)) return false
    for (const b of slice) {
      // Allow tab/CR/LF and printable bytes; reject other control bytes.
      if (b === 9 || b === 10 || b === 13 || (b >= 32 && b !== 127)) continue
      return false
    }
    return true
  } catch {
    return false
  } finally {
    if (fd !== undefined) { try { fs.closeSync(fd) } catch {} }
  }
}

function openPathAdaptive(file, stat) {
  if (stat.isDirectory() || !looksLikeText(file)) {
    openWithSystemApp([file])
    return
  }
  let child
  try {
    child = spawn('notepad.exe', [file], { stdio: 'ignore', detached: true, shell: false })
    child.on('error', () => openWithSystemApp([file]))
    child.unref()
  } catch {
    openWithSystemApp([file])
  }
}

// Roots a workspace file may legitimately live under. Same policy as the
// media bridge — only the user's own WorkBuddy / CodeBuddy data is reachable
// from the loopback page.
function allowedWorkspaceRoots() {
  const home = path.resolve(HOME)
  const appdata = process.env.APPDATA || path.join(home, 'AppData', 'Roaming')
  const localappdata = process.env.LOCALAPPDATA || path.join(home, 'AppData', 'Local')
  return [
    path.resolve(path.join(home, '.workbuddy')),
    path.resolve(path.join(home, 'WorkBuddy')),
    path.resolve(path.join(home, 'CodeBuddy')),
    path.resolve(path.join(appdata, 'CodeBuddy CN')),
    path.resolve(path.join(localappdata, 'CodeBuddyExtension')),
  ]
}

async function openDashboard() {
  const requestedPort = Number(arg('port', String(DEFAULT_PORT)))
  // A previous `stop` must not keep the scheduled guard passive forever.
  try { fs.unlinkSync(STOP_FILE) } catch {}

  if (!hasUsableData()) {
    // First run only. Afterwards collection happens behind the running server
    // so opening the dashboard never waits for a full transcript scan.
    await collect()
    build()
  }

  // Reuse a healthy server from a previous `open` if its process is alive and
  // it still answers our health check. A stale state file whose pid is gone is
  // ignored, so we never hand the user a dead or foreign address.
  const state = readState()
  if (state && state.port === requestedPort && isAlive(state.pid) && await ping(requestedPort)) {
    writeState({ ...state, lastOpen: Date.now() })
    const url = 'http://127.0.0.1:' + requestedPort + '/'
    openBrowser(url)
    ensureGuard()
    process.stdout.write('bdy-context 已就绪：' + url + '\n')
    return
  }

  // If something else owns the requested port, fall back to a free one.
  const port = await findFreePort(requestedPort)

  // Spawn a detached daemon so `open` returns immediately and the server
  // survives after the CLI (and the agent turn) exits.
  const worker = path.join(ROOT, 'bin', 'cli.mjs')
  const daemonArgs = [worker, '_serve-daemon', '--port', String(port)]
  if (arg('roots', '')) daemonArgs.push('--roots', arg('roots', ''))
  const child = spawn(process.execPath, daemonArgs, {
    cwd: ROOT,
    detached: true,
    stdio: 'ignore',
    windowsHide: true,
    env: process.env,
  })
  child.unref()

  const ready = await waitForServer(port)
  if (!ready) {
    process.stderr.write('看板服务未能启动，请使用 serve --port ' + port + ' 查看错误。\n')
    process.exitCode = 1
    return
  }
  writeState({ pid: child.pid, port, lastOpen: Date.now() })
  const url = 'http://127.0.0.1:' + port + '/'
  openBrowser(url)
  ensureGuard()
  process.stdout.write('bdy-context 已就绪：' + url + '\n')
}

function stopDaemon() {
  const state = readState()
  const port = Number(arg('port', String(state?.port || DEFAULT_PORT)))
  // Stop the guard first so it cannot resurrect the daemon we are about to kill.
  try {
    const guardPid = Number(fs.readFileSync(GUARD_PID_FILE, 'utf8').trim())
    if (guardPid) process.kill(guardPid, 'SIGTERM')
  } catch {}
  try { fs.unlinkSync(GUARD_PID_FILE) } catch {}
  // Prefer a process we own; this is best-effort housekeeping only.
  if (state && isAlive(state.pid)) {
    try { process.kill(state.pid, 'SIGTERM') } catch {}
  }
  try { fs.unlinkSync(STATE_FILE) } catch {}
  // Mark the stop as intentional. A lingering guard reads this and stays passive
  // until the next `open`, so "stop" really means stopped.
  try { fs.writeFileSync(STOP_FILE, String(Date.now()), 'utf8') } catch {}
  process.stdout.write('bdy-context 已停止。\n' + port + '\n')
}

// Start one detached guard from `open`, the only command a CodeBuddy/WorkBuddy
// user ever runs. No CMD, no schtasks, no admin rights: just a Node process that
// checks the service once a minute. A pid file keeps subsequent opens from
// stacking duplicates.
function ensureGuard() {
  try {
    if (fs.existsSync(STOP_FILE)) return
    const existing = Number(fs.readFileSync(GUARD_PID_FILE, 'utf8').trim())
    if (existing) {
      try { process.kill(existing, 0); return } catch { /* stale pid */ }
    }
    const guard = path.join(ROOT, 'bin', 'guard.mjs')
    const child = spawn(process.execPath, [guard, '--loop'], {
      cwd: ROOT, detached: true, stdio: 'ignore', windowsHide: true, env: process.env,
    })
    child.unref()
    try { fs.writeFileSync(GUARD_PID_FILE, String(child.pid), 'utf8') } catch {}
  } catch { /* best-effort: never break opening the dashboard */ }
}

async function copyDir(source, destination) {
  await fsp.mkdir(destination, { recursive: true })
  for (const entry of await fsp.readdir(source, { withFileTypes: true })) {
    const from = path.join(source, entry.name)
    const to = path.join(destination, entry.name)
    if (entry.isDirectory()) await copyDir(from, to)
    else await fsp.copyFile(from, to)
  }
}

async function backupOnce(file) {
  if (!fs.existsSync(file)) return
  const backup = file + '.bdy-backup'
  if (!fs.existsSync(backup)) await fsp.copyFile(file, backup)
}

async function deprecateLegacy() {
  const notice = `---\nname: dsh-context-deprecated\ndescription: 已迁移到 bdy-context。此条目只作为历史记录保留，不再维护或使用。\n---\n\n# dsh-context 已迁移\n\n该旧插件已被 bdy-context 替代。请使用技能 bdy-context，或 WorkBuddy Code 命令 /bdy-context。\n\n原插件内容已备份为 SKILL.md.bdy-backup；维护者 yushichadao，上游 dsh-context 版权归 bowenliang123（Apache-2.0）。\n`
  const commandNotice = `<!-- 已迁移到 /bdy-context；此文件仅保留历史记录。 -->\n\n请使用 /bdy-context。\n`
  const roots = [
    path.join(HOME, '.workbuddy', 'skills', 'dsh-context'),
    path.join(HOME, '.codebuddy', 'skills', 'dsh-context'),
  ]
  for (const dir of roots) {
    if (!fs.existsSync(dir)) continue
    const skill = path.join(dir, 'SKILL.md')
    await backupOnce(skill)
    await fsp.writeFile(skill, notice, 'utf8')
    const cmd = path.join(dir, 'commands', 'dsh-context.md')
    if (fs.existsSync(cmd)) {
      await backupOnce(cmd)
      await fsp.writeFile(cmd, commandNotice, 'utf8')
    }
  }
  const globalCmd = path.join(HOME, '.codebuddy', 'commands', 'dsh-context.md')
  if (fs.existsSync(globalCmd)) {
    await backupOnce(globalCmd)
    await fsp.writeFile(globalCmd, commandNotice, 'utf8')
  }
}

async function install() {
  const target = arg('target', 'both')
  const cwd = process.cwd()
  const installed = []
  const targets = []
  if (target === 'workbuddy' || target === 'both') targets.push([path.join(HOME, '.workbuddy', 'skills'), 'workbuddy'])
  if (target === 'codebuddy' || target === 'both') targets.push([path.join(HOME, '.codebuddy', 'skills'), 'codebuddy'])
  if (target === 'project') {
    targets.push([path.join(cwd, '.workbuddy', 'skills'), 'workbuddy'])
    targets.push([path.join(cwd, '.codebuddy', 'skills'), 'codebuddy'])
  }
  for (const [base, host] of targets) {
    const dest = path.join(base, 'bdy-context')
    await copyDir(path.join(ROOT, 'adapters', host), dest)
    await copyDir(path.join(ROOT, 'upstream'), path.join(dest, 'upstream'))
    await copyDir(path.join(ROOT, 'shims'), path.join(dest, 'shims'))
    await copyDir(path.join(ROOT, 'app'), path.join(dest, 'app'))
    // Ship the built dashboard with the skill. Without this the installed
    // plugin keeps an old hashed bundle even after a fresh workspace build.
    const webDist = path.join(ROOT, 'dist', 'web')
    if (fs.existsSync(webDist)) await copyDir(webDist, path.join(dest, 'dist', 'web'))
    const publicDir = path.join(ROOT, 'public')
    if (fs.existsSync(publicDir)) await copyDir(publicDir, path.join(dest, 'public'))
    for (const file of [
      'package.json',
      'package-lock.json',
      'index.html',
      'vite.config.mjs',
      'icon.svg',
      'LICENSE',
      'NOTICE.md',
      'README.md',
    ]) {
      const from = path.join(ROOT, file)
      if (fs.existsSync(from)) await fsp.copyFile(from, path.join(dest, file))
    }
    await copyDir(path.join(ROOT, 'bin'), path.join(dest, 'bin'))
    const modules = path.join(ROOT, 'node_modules')
    if (fs.existsSync(modules)) await copyDir(modules, path.join(dest, 'node_modules'))
    installed.push(dest)
  }
  if (target === 'codebuddy' || target === 'both' || target === 'project') {
    const cmd = path.join(HOME, '.codebuddy', 'commands', 'bdy-context.md')
    await fsp.mkdir(path.dirname(cmd), { recursive: true })
    await fsp.copyFile(path.join(ROOT, 'adapters', 'codebuddy', 'commands', 'bdy-context.md'), cmd)
    installed.push(cmd)
  }
  await deprecateLegacy()

  // Keepalive runs as a Windows scheduled task, held by the Task Scheduler
  // service rather than by any terminal/AI session. Retire the older Startup
  // launcher so the two mechanisms never stack duplicate guards.
  const task = installScheduledTask()
  if (task.ok) installed.push(task.path)
  else process.stdout.write('计划任务未注册（' + task.reason + '）；看板仍可手动打开。\n')
  const legacy = autostartStatus()
  if (legacy.installed && legacy.valid) uninstallAutostart()

  process.stdout.write('已安装：\n' + installed.map((p) => '  ' + p).join('\n') + '\n')
}

// Symmetric to install(): remove every artefact this skill creates. Follows
// dsh's dispose-on-unload discipline — the plugin owns it, the plugin cleans it.
async function uninstall() {
  const target = arg('target', 'both')
  const cwd = process.cwd()
  const removed = []
  const safeRemove = async (file) => {
    try {
      const stat = await fsp.lstat(file)
      if (stat.isSymbolicLink() || stat.isFile()) await fsp.unlink(file)
      else await fsp.rm(file, { recursive: true, force: true })
      removed.push(file)
    } catch {}
  }

  // Stop the live service and its detached guard first, then remove both the
  // scheduled task and any legacy Startup launcher. The skill owns everything
  // it creates and removes only its own artefacts.
  stopDaemon()
  const task = uninstallScheduledTask()
  if (task.ok && task.removed) removed.push(task.path)
  const auto = uninstallAutostart()
  if (auto.ok && auto.removed) removed.push(auto.path)

  // Runtime state owned by this skill.
  for (const name of ['.bdy-server.json', '.bdy-guard.log', '.bdy-guard.pid', '.bdy-stopped']) {
    await safeRemove(path.join(ROOT, name))
  }

  // Half-written collector temporaries.
  try {
    const dataDir = path.join(ROOT, 'app', 'data')
    for (const name of await fsp.readdir(dataDir)) {
      if (/\.tmp-\d+$/.test(name)) await safeRemove(path.join(dataDir, name))
    }
  } catch {}

  // Analysis cache is intentionally NOT removed. It lives outside the skill
  // directory (~/.workbuddy/cache/bdy-context-analysis-v2), is expensive to
  // rebuild, and is kept so reinstalling (or regret) reuses it.

  // Installed copies and host command. lstat() above keeps a symlink from being
  // followed into the live skill directory.
  const dirs = []
  if (target === 'workbuddy' || target === 'both') dirs.push(path.join(HOME, '.workbuddy', 'skills', 'bdy-context'))
  if (target === 'codebuddy' || target === 'both') dirs.push(path.join(HOME, '.codebuddy', 'skills', 'bdy-context'))
  if (target === 'project') {
    dirs.push(path.join(cwd, '.workbuddy', 'skills', 'bdy-context'))
    dirs.push(path.join(cwd, '.codebuddy', 'skills', 'bdy-context'))
  }
  for (const dir of dirs) await safeRemove(dir)
  if (target === 'codebuddy' || target === 'both' || target === 'project') {
    await safeRemove(path.join(HOME, '.codebuddy', 'commands', 'bdy-context.md'))
  }

  process.stdout.write('已清理：\n' + (removed.length ? removed.map((p) => '  ' + p).join('\n') : '  （无可清理项）') + '\n')
}

// Keepalive control. `on` registers a Windows scheduled task that Task
// Scheduler holds (never tied to this chat session), retires the old Startup
// launcher, and runs the guard immediately. `off` removes both and stops the
// service. `status` is safe for scripts to call.
async function keepalive() {
  const action = process.argv[3] || 'status'
  if (action === 'on' || action === 'enable') {
    const result = installScheduledTask()
    if (!result.ok) {
      process.stderr.write('计划任务注册失败：' + result.reason + '\n')
      process.exitCode = 1
      return
    }
    const legacy = autostartStatus()
    if (legacy.installed && legacy.valid) uninstallAutostart()
    // Do not spawn a guard from this process: the scheduled task was already
    // run by Task Scheduler, which owns the process beyond this session.
    process.stdout.write('保活已开启：计划任务 ' + scheduledTaskName() + '（' + result.path + '）\n')
    return
  }
  if (action === 'off' || action === 'disable') {
    stopDaemon()
    const task = uninstallScheduledTask()
    const legacy = uninstallAutostart()
    process.stdout.write('保活已关闭：' + (task.ok ? '计划任务 ' + scheduledTaskName() : legacy.path || '（无启动项）') + '\n')
    return
  }
  const task = scheduledTaskStatus()
  const legacy = autostartStatus()
  const guardFile = path.join(ROOT, '.bdy-guard.pid')
  let guardPid = 0
  try { guardPid = Number(fs.readFileSync(guardFile, 'utf8').trim()) } catch {}
  const guardAlive = guardPid ? isAlive(guardPid) : false
  const state = readState()
  const serviceAlive = state && isAlive(state.pid) ? await ping(state.port || DEFAULT_PORT) : false
  process.stdout.write(JSON.stringify({
    scheduledTask: task.installed ? task.status : 'off',
    scheduledTaskName: scheduledTaskName(),
    autostart: legacy.installed ? (legacy.valid ? 'legacy' : 'stale') : 'off',
    autostartPath: legacy.path || autostartPath(),
    guard: guardAlive ? 'running' : 'stopped',
    guardPid: guardAlive ? guardPid : 0,
    service: serviceAlive ? 'running' : 'stopped',
    port: state && state.port || DEFAULT_PORT,
  }, null, 2) + '\n')
}

// 只读状态检查：不采集、不构建、不启动服务、不写任何文件。
// 脚本和排错可以用它确认服务、保活、数据与积分核对状态；AI 入口仍只执行 open。
async function status() {
  const state = readState()
  const port = state && state.port || DEFAULT_PORT
  const pid = state && state.pid || 0
  const alive = pid ? isAlive(pid) : false
  const service = alive ? await ping(port) : false
  const task = scheduledTaskStatus()
  const legacy = autostartStatus()
  let guardPid = 0
  try { guardPid = Number(fs.readFileSync(path.join(ROOT, '.bdy-guard.pid'), 'utf8').trim()) } catch {}
  const guardAlive = guardPid ? isAlive(guardPid) : false
  let data = null
  try {
    const idx = JSON.parse(fs.readFileSync(path.join(ROOT, 'app', 'data', 'live-index.json'), 'utf8'))
    const c = idx.credits || {}
    data = {
      generatedAt: idx.meta && idx.meta.generatedAt || null,
      sessions: Array.isArray(idx.sessions) ? idx.sessions.length : 0,
      creditsOrigin: c.origin || 'unavailable',
      creditsIdentity: c.identity && c.identity.status || 'unverified',
      creditsUpdatedAt: c.updatedAt || null,
    }
  } catch {}
  process.stdout.write(JSON.stringify({
    command: 'status',
    readOnly: true,
    service: service ? 'running' : 'stopped',
    port,
    pid: alive ? pid : 0,
    dashboard: fs.existsSync(path.join(ROOT, 'dist', 'web', 'index.html')),
    keepalive: {
      scheduledTask: task.installed ? task.status : 'off',
      autostart: legacy.installed ? (legacy.valid ? 'legacy' : 'stale') : 'off',
      guard: guardAlive ? 'running' : 'stopped',
      guardPid: guardAlive ? guardPid : 0,
    },
    data,
  }, null, 2) + '\n')
}

const COMMANDS = new Set([
  'collect', 'build', 'serve', 'open', 'stop', 'status', 'keepalive',
  '_serve-daemon', 'install', 'uninstall', 'all',
])

async function main() {
  const cmd = process.argv[2]
  // An unknown argument used to fall through to `all`, which silently ran a
  // collection. Never do that: a typo must not turn into a data scan.
  if (cmd && !COMMANDS.has(cmd)) {
    process.stderr.write('bdy-context: 未知命令 ' + cmd + '。只读检查用 status，完整初始化用 all。\n')
    process.exitCode = 2
    return
  }
  switch (cmd || 'all') {
    case 'collect': await collect(); break
    case 'build': build(); break
    case 'serve': await serve(); break
    case 'open': await openDashboard(); break
    case 'stop': stopDaemon(); break
    case 'status': await status(); break
    case 'keepalive': await keepalive(); break
    case '_serve-daemon': await serveDaemon(); break
    case 'install': await install(); break
    case 'uninstall': await uninstall(); break
    case 'all':
      await collect()
      build()
      process.stdout.write('看板：' + path.join(ROOT, 'dist', 'web', 'index.html') + '\n')
      break
  }
}

main().catch((error) => {
  console.error(error)
  process.exitCode = 1
})
