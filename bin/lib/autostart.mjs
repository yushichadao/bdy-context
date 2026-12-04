// bdy-context 登录自启：把"登录时拉起巡检"注册成 skill 自带的启动项。
//
// 这是本项目唯一会写到 skill 目录之外的文件，由 install / uninstall 成对
// 管理。用户从宿主 UI 直接删除 skill 时，启动器下次登录会自删，仍在运行的
// guard 也会清掉它；两条路径都不留残留。
// 常驻保活改用 Windows 计划任务（登录触发），由系统服务拉起 guard --loop，
// 不依附于任何 AI 会话；每分钟健康检查仍由 guard --loop 自己负责。
import fs from 'node:fs'
import path from 'node:path'
import { spawnSync } from 'node:child_process'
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
    'start "" /b "%BDY_NODE%" "%BDY_GUARD%" --loop',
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

// ---------------------------------------------------------------------------
// Windows 计划任务：登录时由 Task Scheduler 服务启动常驻 guard。
// 由系统服务持有，不随某个终端/AI 会话退出而被回收；用 wscript 包装启动，
// 完全不显示 node.exe 控制台窗口。
// ---------------------------------------------------------------------------
const TASK_NAME = 'bdy-context-keepalive'
const VBS_PATH = path.join(ROOT, 'bin', 'keepalive.vbs')
const WSCRIPT = path.join(process.env.WINDIR || 'C:\\Windows', 'System32', 'wscript.exe')

export function scheduledTaskName() { return TASK_NAME }

function writeLauncherVbs() {
  const node = process.execPath
  const guard = path.join(ROOT, 'bin', 'guard.mjs')
  const q = (p) => String(p).replace(/"/g, '""')
  const body = [
    'option explicit',
    'dim sh, nodePath, guardPath',
    `nodePath = "${q(node)}"`,
    `guardPath = "${q(guard)}"`,
    'set sh = createobject("WScript.Shell")',
    'sh.Run """" & nodePath & """ """ & guardPath & """ --loop", 0, false',
    '',
  ].join('\r\n')
  // WSH 按 ANSI 读取无 BOM 的 .vbs，路径里的中文会被解成乱码并导致
  // 80070002（找不到 node.exe）。写成 UTF-16LE + BOM，WSH 才能正确识别。
  fs.writeFileSync(VBS_PATH, '\uFEFF' + body, 'utf16le')
  return VBS_PATH
}

// 中文 Windows 的 schtasks.exe 输出是 GBK 字节。按 utf8 解码会得到一堆
// 替换字符，再把这串乱码交给 CLI 显示就成了“乱码: 拒绝访问”。这里先把
// 权限错误映射成明确提示，其余情况只保留可读的 ASCII 片段。
const GBK_ACCESS_DENIED = Buffer.from([0xbe, 0xe0, 0xbe, 0xcd, 0xb7, 0xc3, 0xce, 0xca])
function readableTaskOutput(buffer, text) {
  if (!String(text || '').trim()) {
    return '未获得有效错误信息（右键以管理员身份运行后重试）'
  }
  const lower = String(text || '').toLowerCase()
  if (/access is denied|access denied/.test(lower) || buffer.includes(GBK_ACCESS_DENIED)) {
    return '拒绝访问，需要管理员权限（右键以管理员身份运行）'
  }
  if (String(text || '').includes('\uFFFD')) {
    const ascii = String(text).replace(/[^\x20-\x7E\r\n]/g, '').trim()
    return ascii
      ? ascii + '（中文错误详情请在管理员命令提示符中直接运行 schtasks 查看）'
      : '计划任务命令返回错误（右键以管理员身份运行后重试）'
  }
  return String(text || '').trim()
}

function schtasks(args) {
  const result = spawnSync('schtasks.exe', args, { windowsHide: true })
  const buffer = Buffer.concat([
    Buffer.isBuffer(result.stdout) ? result.stdout : Buffer.from(String(result.stdout || '')),
    Buffer.isBuffer(result.stderr) ? result.stderr : Buffer.from(String(result.stderr || '')),
  ])
  return {
    ok: result.status === 0,
    output: readableTaskOutput(buffer, buffer.toString('utf8')),
  }
}

export function installScheduledTask() {
  if (process.platform !== 'win32') {
    return { ok: false, reason: 'unsupported-platform', path: '' }
  }
  try {
    const vbs = writeLauncherVbs()
    const created = schtasks([
      '/Create', '/TN', TASK_NAME,
      '/TR', `"${WSCRIPT}" "${vbs}"`,
      '/SC', 'ONLOGON', '/F',
    ])
    if (!created.ok) {
      return { ok: false, reason: created.output.trim(), path: vbs }
    }
    // 立即运行一次：由计划任务服务持有进程，不挂在本次会话的进程树上。
    schtasks(['/Run', '/TN', TASK_NAME])
    return { ok: true, path: vbs, output: created.output.trim() }
  } catch (error) {
    return { ok: false, reason: String(error && error.message || error), path: VBS_PATH }
  }
}

export function uninstallScheduledTask() {
  if (process.platform !== 'win32') return { ok: true, removed: false, path: VBS_PATH }
  const result = schtasks(['/Delete', '/TN', TASK_NAME, '/F'])
  let vbsRemoved = false
  try {
    if (fs.existsSync(VBS_PATH)) { fs.unlinkSync(VBS_PATH); vbsRemoved = true }
  } catch {}
  return { ok: result.ok, removed: vbsRemoved, path: VBS_PATH, output: result.output.trim() }
}

export function scheduledTaskStatus() {
  if (process.platform !== 'win32') {
    return { installed: false, status: 'unsupported-platform', path: VBS_PATH }
  }
  const result = schtasks(['/Query', '/TN', TASK_NAME, '/FO', 'LIST', '/V'])
  const text = result.output
  const state = /(?:Status|状态)\s*:\s*(\S+)/i.exec(text)
  return {
    installed: result.ok,
    status: result.ok ? (state ? state[1] : 'ready') : 'off',
    path: VBS_PATH,
  }
}
