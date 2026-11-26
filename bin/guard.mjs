// bdy-context 保活巡检。巡检逻辑完全用 Node 实现，不调用 CMD。
//   node guard.mjs --loop        常驻巡检，每分钟检查一次服务
//   node guard.mjs [port]        单次检查，给外部调度器或启动器备用
// 登录触发由 Windows 计划任务（wscript 隐藏窗口）拉起本文件的 --loop 模式，
// 进程由系统服务持有，不依附于任何终端或 AI 会话；服务被强杀后自动拉起
// detached daemon。stop 写入的 .bdy-stopped 会让巡检静默，尊重用户停止。

import fs from 'node:fs'
import http from 'node:http'
import net from 'node:net'
import path from 'node:path'
import { spawn } from 'node:child_process'
import { fileURLToPath } from 'node:url'
import { uninstallAutostart } from './lib/autostart.mjs'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const STATE_FILE = path.join(ROOT, '.bdy-server.json')
const STOP_FILE = path.join(ROOT, '.bdy-stopped')
const GUARD_PID_FILE = path.join(ROOT, '.bdy-guard.pid')
const LOG_FILE = path.join(ROOT, '.bdy-guard.log')
const SKILL_MARKER = path.join(ROOT, 'bin', 'cli.mjs')
const DEFAULT_PORT = 4178

// Remember the daemon pid in memory: the state file may be deleted along with
// the skill, but the orphaned process we started is still running.
let knownDaemonPid = Number(readState()?.pid) || 0

function readState() {
  try { return JSON.parse(fs.readFileSync(STATE_FILE, 'utf8')) } catch { return null }
}

function writeState(state) {
  try { fs.writeFileSync(STATE_FILE, JSON.stringify(state), 'utf8') } catch {}
}

function log(message) {
  try {
    fs.appendFileSync(LOG_FILE, new Date().toISOString() + ' ' + message + '\n', 'utf8')
  } catch {}
}

function pingInfo(port) {
  return new Promise((resolve) => {
    const req = http.get({
      host: '127.0.0.1',
      port,
      path: '/api/dsh-context/ping',
      timeout: 1500,
    }, (res) => {
      let body = ''
      res.on('data', (chunk) => { body += chunk })
      res.on('end', () => {
        try {
          const data = JSON.parse(body)
          resolve(data.service === 'bdy-context' ? data : null)
        } catch { resolve(null) }
      })
    })
    req.on('error', () => resolve(null))
    req.on('timeout', () => { req.destroy(); resolve(null) })
  })
}

function ping(port) {
  return pingInfo(port).then((info) => info !== null)
}

// Code-version fingerprint of the on-disk CLI. A running daemon reports the
// fingerprint it started with; when they differ the code changed underneath it
// and the daemon must be restarted to load new routes (e.g. /open).
function diskCodeVersion() {
  try { return String(fs.statSync(SKILL_MARKER).mtimeMs) } catch { return '0' }
}

function stopDaemonPid(pid) {
  if (!pid) return
  try { process.kill(pid, 'SIGTERM') } catch {}
}

function isOrphaned() {
  return !fs.existsSync(SKILL_MARKER)
}

// Users delete skills from the CB/W UI directly, never through our uninstall.
// When that happens the skill directory vanishes under this still-running
// process. Clean up what we left outside it, kill the daemon, then exit.
function cleanupOrphan() {
  if (knownDaemonPid) {
    try { process.kill(knownDaemonPid, 'SIGTERM') } catch {}
  }
  const home = process.env.USERPROFILE || process.env.HOME || ''
  const outside = [
    path.join(home, '.codebuddy', 'commands', 'bdy-context.md'),
    path.join(home, '.codebuddy', 'skills', 'bdy-context'),
  ]
  for (const file of outside) {
    try {
      const stat = fs.lstatSync(file)
      if (stat.isDirectory() && !stat.isSymbolicLink()) fs.rmSync(file, { recursive: true, force: true })
      else fs.unlinkSync(file)
    } catch {}
  }
  // The logon launcher lives in the user's Startup folder. If the skill was
  // deleted from the host UI, that launcher would keep trying a dead guard on
  // every login; remove it here so the skill leaves nothing behind.
  try { uninstallAutostart() } catch {}
  try { fs.unlinkSync(GUARD_PID_FILE) } catch {}
}

// A foreign listener on our preferred port is not ours to take over. Starting
// a daemon there only produces a silent EADDRINUSE exit and a restart loop.
// openDashboard() picks a free port at launch, so a healthy install never hits
// this; treat it as a hard stop and log it once instead of retrying forever.
function portOccupied(port) {
  return new Promise((resolve) => {
    const socket = net.createConnection({ host: '127.0.0.1', port })
    const done = (value) => { socket.destroy(); resolve(value) }
    socket.setTimeout(1500)
    socket.once('connect', () => done(true))
    socket.once('error', () => done(false))
    socket.once('timeout', () => done(false))
  })
}

async function checkOnce(port) {
  if (isOrphaned()) {
    cleanupOrphan()
    process.exit(0)
  }
  // An explicit `stop` means the user wants it down; stay passive.
  if (fs.existsSync(STOP_FILE)) return false

  const info = await pingInfo(port)
  let restartingForCode = false
  if (info !== null) {
    // Healthy daemon, but code on disk changed since it started. Restart it so
    // new endpoints become live without any manual kill or in-session collect.
    const liveVersion = diskCodeVersion()
    // A daemon with no codeVersion at all is an older build started before this
    // fingerprint existed — treat it as stale too, so the upgrade takes effect.
    const stale = !info.codeVersion || (liveVersion && info.codeVersion !== liveVersion)
    if (stale && liveVersion && liveVersion !== '0') {
      log('code changed, restarting daemon pid=' + info.pid + ' old=' + (info.codeVersion || 'none') + ' new=' + liveVersion)
      stopDaemonPid(info.pid)
      restartingForCode = true
      // Give the old listener a moment to release the port before respawning.
      await new Promise((resolve) => setTimeout(resolve, 800))
      // Fall through to the spawn path below.
    } else {
      return true
    }
  }
  // After our own code-change restart the port may still be in TIME_WAIT; do
  // not mistake it for a foreign listener we must leave alone.
  if (!restartingForCode && await portOccupied(port)) {
    log('port occupied by foreign process port=' + port)
    return false
  }

  const worker = path.join(ROOT, 'bin', 'cli.mjs')
  const child = spawn(process.execPath, [worker, '_serve-daemon', '--port', String(port)], {
    cwd: ROOT,
    detached: true,
    stdio: 'ignore',
    windowsHide: true,
    env: process.env,
  })
  child.unref()

  const deadline = Date.now() + 8000
  let ready = false
  while (Date.now() < deadline) {
    if (await ping(port)) { ready = true; break }
    await new Promise((resolve) => setTimeout(resolve, 200))
  }
  if (ready) {
    knownDaemonPid = child.pid
    writeState({ pid: child.pid, port, lastOpen: Date.now() })
    log('restarted pid=' + child.pid + ' port=' + port)
  } else {
    log('failed to restart port=' + port)
  }
  return ready
}

async function main() {
  const loop = process.argv.includes('--loop')
  const portArg = process.argv.find((value) => /^\d+$/.test(value))
  const port = Number(readState()?.port || portArg || DEFAULT_PORT)

  if (!loop) {
    process.exitCode = (await checkOnce(port)) ? 0 : 1
    return
  }

  // One guard per install. Both the CLI and the scheduled task may try to
  // start it; if a live guard already owns the pid file, stand down instead of
  // stacking a second interval on top of it.
  let existingPid = 0
  try { existingPid = Number(fs.readFileSync(GUARD_PID_FILE, 'utf8').trim()) } catch {}
  if (existingPid && existingPid !== process.pid) {
    try {
      process.kill(existingPid, 0)
      log('guard already running: ' + existingPid)
      return
    } catch { /* stale pid: take over */ }
  }
  try { fs.writeFileSync(GUARD_PID_FILE, String(process.pid), 'utf8') } catch {}
  const cleanup = () => { try { fs.unlinkSync(GUARD_PID_FILE) } catch {} }
  process.on('SIGINT', cleanup)
  process.on('SIGTERM', cleanup)

  await checkOnce(port)
  if (process.env.BDY_GUARD_TEST_ONCE === '1') { cleanup(); return }
  // The interval keeps the event loop alive; no unref here on purpose.
  setInterval(() => { void checkOnce(port) }, 60_000)
}

void main()
