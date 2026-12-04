// Best-effort, read-only extraction of the signed-in browser cookies for
// workbuddy.cn. This lets a bdy-context install, on any machine where the user
// is already signed into the WorkBuddy web console, call the same billing API
// the web app uses — without asking the user to paste anything.
//
// Nothing here writes to the browser profile. All failures are swallowed and
// reported as "no cookie", so callers always fall back to the local DB / an
// explicit credential. No upstream dsh-context file is touched.

import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import crypto from 'node:crypto'
import { execFileSync } from 'node:child_process'
import { createRequire } from 'node:module'

const require = createRequire(import.meta.url)

const HOSTS = ['www.workbuddy.cn', 'workbuddy.cn', '.workbuddy.cn']
const DOMAIN_HINT = /(^|\.)workbuddy\.cn$/i

function candidates() {
  const home = os.homedir()
  const out = []
  if (process.platform === 'win32') {
    const local = process.env.LOCALAPPDATA || path.join(home, 'AppData', 'Local')
    for (const name of ['Microsoft/Edge', 'Google/Chrome', 'Chromium/Chromium']) {
      out.push({
        browser: name.split('/').pop(),
        userData: path.join(local, name, 'User Data'),
      })
    }
  } else if (process.platform === 'darwin') {
    const support = path.join(home, 'Library', 'Application Support')
    for (const name of ['Microsoft Edge', 'Google Chrome', 'Chromium']) {
      out.push({ browser: name, userData: path.join(support, name) })
    }
  } else {
    const cfg = process.env.XDG_CONFIG_HOME || path.join(home, '.config')
    for (const name of ['microsoft-edge', 'google-chrome', 'chromium']) {
      out.push({ browser: name, userData: path.join(cfg, name) })
    }
  }
  return out
}

function cookieDbPath(userData) {
  for (const rel of [
    'Default/Network/Cookies',
    'Default/Cookies',
    'Profile 1/Network/Cookies',
    'Profile 1/Cookies',
  ]) {
    const p = path.join(userData, rel)
    if (fs.existsSync(p)) return p
  }
  return null
}

function copyViaSqlite(dbPath) {
  // Read cookies via SQLite. Try a normal read-only open first (works when the
  // browser is closed); then fall back to immutable mode (works when the file
  // is only locked for writing). A full exclusive lock fails cleanly.
  let DatabaseSync
  try {
    ({ DatabaseSync } = require('node:sqlite'))
  } catch {
    return null
  }
  const uri = 'file:' + encodeURI(dbPath.replace(/\\/g, '/'))
  for (const target of [dbPath, uri + '?immutable=1']) {
    try {
      const db = new DatabaseSync(target, { readOnly: true })
      const rows = db.prepare(
        'SELECT host_key, name, encrypted_value, value FROM cookies WHERE host_key LIKE ?',
      ).all('%workbuddy.cn%')
      db.close()
      if (rows && rows.length) return rows
    } catch {}
  }
  return null
}

function winDecrypt(encrypted) {
  // Chromium on Windows: v10/v11 prefix + AES-256-GCM; key is DPAPI-protected
  // in Local State os_crypt.encrypted_key. Invoke PowerShell only for the
  // DPAPI unprotect step; AES-GCM is done here with node:crypto.
  const buf = Buffer.isBuffer(encrypted) ? encrypted : Buffer.from(encrypted || [])
  if (!buf.length) return ''
  const prefix = buf.subarray(0, 3).toString('ascii')
  if (prefix !== 'v10' && prefix !== 'v11') {
    // Older Chromium used raw DPAPI blob.
    return winDpapi(buf)
  }
  if (!globalThis.__wbAesKey) return ''
  const nonce = buf.subarray(3, 15)
  const tag = buf.subarray(buf.length - 16)
  const data = buf.subarray(15, buf.length - 16)
  try {
    const decipher = crypto.createDecipheriv('aes-256-gcm', globalThis.__wbAesKey, nonce)
    decipher.setAuthTag(tag)
    return Buffer.concat([decipher.update(data), decipher.final()]).toString('utf8')
  } catch {
    return ''
  }
}

function winDpapi(buf) {
  try {
    const b64 = buf.toString('base64')
    const ps = '[Convert]::ToBase64String([System.Security.Cryptography.ProtectedData]::Unprotect(' +
      '[Convert]::FromBase64String($args[0]),$null,[System.Security.Cryptography.DataProtectionScope]::CurrentUser))'
    const out = execFileSync('powershell.exe', ['-NoProfile', '-NonInteractive', '-Command', ps, b64], {
      encoding: 'utf8', timeout: 8000, stdio: ['ignore', 'pipe', 'ignore'], windowsHide: true,
    }).trim()
    return Buffer.from(out, 'base64').toString('utf8')
  } catch {
    return ''
  }
}

function loadWindowsKey(userData) {
  if (globalThis.__wbAesKey) return Boolean(globalThis.__wbAesKey)
  const lsPath = path.join(userData, 'Local State')
  let ls
  try {
    ls = JSON.parse(fs.readFileSync(lsPath, 'utf8'))
  } catch {
    return false
  }
  const enc = ls?.os_crypt?.encrypted_key
  if (!enc) return false
  try {
    const raw = Buffer.from(enc, 'base64')
    const payload = raw.subarray(5) // strip 'DPAPI'
    const ps = '[Convert]::ToBase64String([System.Security.Cryptography.ProtectedData]::Unprotect(' +
      '[Convert]::FromBase64String($args[0]),$null,[System.Security.Cryptography.DataProtectionScope]::CurrentUser))'
    const b64 = execFileSync('powershell.exe', ['-NoProfile', '-NonInteractive', '-Command', ps, payload.toString('base64')], {
      encoding: 'utf8', timeout: 8000, stdio: ['ignore', 'pipe', 'ignore'], windowsHide: true,
    }).trim()
    globalThis.__wbAesKey = Buffer.from(b64, 'base64')
    return true
  } catch {
    return false
  }
}

function macDecrypt(encrypted, browser) {
  const buf = Buffer.isBuffer(encrypted) ? encrypted : Buffer.from(encrypted || [])
  const prefix = buf.subarray(0, 3).toString('ascii')
  if (prefix !== 'v10' && prefix !== 'v11') return buf.toString('utf8')
  // macOS key is stored in the Keychain; deriving it here would require the
  // security CLI and is intentionally skipped (best-effort only).
  return ''
}

function linuxDecrypt(encrypted) {
  const buf = Buffer.isBuffer(encrypted) ? encrypted : Buffer.from(encrypted || [])
  const prefix = buf.subarray(0, 3).toString('ascii')
  if (prefix !== 'v10' && prefix !== 'v11') return buf.toString('utf8')
  // Linux Chromium uses a "peanuts"-derived key (v10) or a keyring (v11).
  // Try the legacy fixed key; skip keyring-backed values.
  try {
    const key = crypto.createHash('sha256').update('peanuts').digest()
    const nonce = buf.subarray(3, 15)
    const tag = buf.subarray(buf.length - 16)
    const data = buf.subarray(15, buf.length - 16)
    const decipher = crypto.createDecipheriv('aes-256-gcm', key, nonce)
    decipher.setAuthTag(tag)
    return Buffer.concat([decipher.update(data), decipher.final()]).toString('utf8')
  } catch {
    return ''
  }
}

function decodeValue(row, platform, browser) {
  if (row.value && !row.encrypted_value) return row.value
  if (platform === 'win32') return winDecrypt(row.encrypted_value)
  if (platform === 'darwin') return macDecrypt(row.encrypted_value, browser)
  return linuxDecrypt(row.encrypted_value)
}

/**
 * Return a ready-to-use Cookie header string for workbuddy.cn, or '' when the
 * user is not signed into any supported browser (or extraction is blocked).
 */
export function readWorkbuddyCookie(options = {}) {
  if (process.platform === 'win32') {
    const override = process.env.WORKBUDDY_COOKIE
    if (override) return override.trim()
    if (options.cookieFile) {
      try { return fs.readFileSync(options.cookieFile, 'utf8').trim() } catch {}
    }
  } else {
    const override = process.env.WORKBUDDY_COOKIE
    if (override) return override.trim()
    if (options.cookieFile) {
      try { return fs.readFileSync(options.cookieFile, 'utf8').trim() } catch {}
    }
  }

  for (const cand of candidates()) {
    const db = cookieDbPath(cand.userData)
    if (!db) continue
    if (process.platform === 'win32' && !loadWindowsKey(cand.userData)) continue
    const rows = copyViaSqlite(db)
    if (!rows) continue
    const parts = []
    for (const row of rows) {
      const host = String(row.host_key || '').toLowerCase()
      if (!DOMAIN_HINT.test(host)) continue
      const value = decodeValue(row, process.platform, cand.browser)
      if (value) parts.push(row.name + '=' + value)
    }
    if (parts.length) return parts.join('; ')
  }
  return ''
}
