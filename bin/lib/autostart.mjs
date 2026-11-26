// bdy-context 登录自启：把"登录时拉起巡检"注册成 skill 自带的启动项。
//
// 这是本项目唯一会写到 skill 目录之外的文件，由 install / uninstall 成对
// 管理。用户从宿主 UI 直接删除 skill 时，启动器下次登录会自删，仍在运行的
// guard 也会清掉它；两条路径都不留残留。
// 计划任务的每分钟检查由 guard --loop 自身承担，不依赖外部调度器。
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..')
const HOME = process.env.USERPROFILE || process.env.HOME || ''
const NAME = 'bdy-context-keepalive.cmd'

// Windows 的"启动"文件夹；其它平台返回空，install 会给出提示而不是静默失败。
export function startupDir() {
  if (process.platform !== 'win32') return ''
  const appdata = process.env.APPDATA || path.join(HOME, 'AppData', 'Roaming')
  return path.join(appdata, 'Microsoft', 'Windows', 'Start Menu', 'Programs', 'Startup')
}

export function autostartPath() {
  const dir = startupDir()
  return dir ? path.join(dir, NAME) : ''
}

function launcherBody() {
  const node = process.execPath
  const guard = path.join(ROOT, 'bin', 'guard.mjs')
  const marker = path.join(ROOT, 'bin', 'cli.mjs')
  const q = (p) => p.replace(/"/g, '""')
  return [
    '@echo off',
    'chcp 65001 >nul',
    'rem bdy-context keepalive - managed by skill install/uninstall.',
    'rem Self-removes when the skill is gone, so a deleted skill leaves no launcher behind.',
    `set "BDY_NODE=${q(node)}"`,
    `set "BDY_MARKER=${q(marker)}"`,
    `set "BDY_GUARD=${q(guard)}"`,
    'if not exist "%BDY_NODE%" goto missing',
    'if not exist "%BDY_MARKER%" goto missing',
    'if not exist "%BDY_GUARD%" goto missing',
    'start "" /min "%BDY_NODE%" "%BDY_GUARD%" --loop',
    'exit /b 0',
    ':missing',
    'del /f /q "%~f0" >nul 2>&1',
    'exit /b 0',
    '',
  ].join('\r\n')
}

export function installAutostart() {
  const file = autostartPath()
  if (!file) return { ok: false, reason: 'unsupported-platform', path: '' }
  try {
    fs.mkdirSync(path.dirname(file), { recursive: true })
    fs.writeFileSync(file, launcherBody(), 'utf8')
    return { ok: true, path: file }
  } catch (error) {
    return { ok: false, reason: String(error && error.message || error), path: file }
  }
}

export function uninstallAutostart() {
  const file = autostartPath()
  if (!file) return { ok: true, removed: false, path: '' }
  try {
    if (!fs.existsSync(file)) return { ok: true, removed: false, path: file }
    fs.unlinkSync(file)
    return { ok: true, removed: true, path: file }
  } catch (error) {
    return { ok: false, removed: false, reason: String(error && error.message || error), path: file }
  }
}

// True only when the launcher still points at this copy of the skill and has
// the self-cleaning guard. A stale launcher from a deleted or moved copy must
// not keep a dead guard alive, so `keepalive on` can replace it.
export function autostartStatus() {
  const file = autostartPath()
  if (!file) return { installed: false, valid: false, path: '', reason: 'unsupported-platform' }
  try {
    const body = fs.readFileSync(file, 'utf8')
    const guard = path.join(ROOT, 'bin', 'guard.mjs')
    const marker = path.join(ROOT, 'bin', 'cli.mjs')
    return { installed: true, valid: body.includes(guard) && body.includes(marker), path: file }
  } catch {
    return { installed: false, valid: false, path: file }
  }
}
