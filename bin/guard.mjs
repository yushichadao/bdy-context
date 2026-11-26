// bdy-context 保活巡检。完全用 Node 实现，不调用 CMD、不依赖系统计划任务。
//   node guard.mjs --loop        常驻巡检，每分钟检查一次服务
//   node guard.mjs [port]        单次检查，给外部调度器或启动器备用
// 登录自启由 skill 自带的启动项拉起本文件的 --loop 模式；服务被强杀后自动
// 拉起 detached daemon。stop 写入的 .bdy-stopped 会让巡检静默，尊重用户停止。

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

function ping(port) {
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
        try { resolve(JSON.parse(body).service === 'bdy-context') } catch { resolve(false) }
      })
    })
    req.on('error', () => resolve(false))
    req.on('timeout', () => { req.destroy(); resolve(false) })
  })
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
  if (await ping(port)) return true
  if (await portOccupied(port)) {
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

  // One guard per install. cli.mjs checks this pid before spawning another.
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
