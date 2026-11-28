// 更新提示：只做“检查是否有新版”，不下载、不替换任何文件。
// 上游 dsh-context 的客户端有 updatePill / versionSource，但 bdy-context
// 绿色包的本地服务没有 /version 路由，导致角标永远不亮。这里补上服务端
// 检查，并把结果包装成上游 versionSource.ts 期望的字段。
//
// 版本源指向本项目未来的自有仓库。仓库公开发布 releases 前 GitHub 会返回
// 404，此时如实提示未发布，并给出 WorkBuddy 对话内自行更新的路径。

import https from 'node:https'
import path from 'node:path'
import fs from 'node:fs'
import { fileURLToPath } from 'node:url'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..')
const CACHE_FILE = path.join(ROOT, 'app', 'data', 'update-check.json')
const REPO = 'yushichadao/bdy-context'
const RELEASES_URL = 'https://api.github.com/repos/' + REPO + '/releases/latest'
const UA = 'bdy-context-update-check/1.0'
const CACHE_TTL_MS = 60 * 60 * 1000   // 上游 versionSource 成功缓存 1 小时
const REQUEST_TIMEOUT_MS = 6000

// 角标由上游 updatePill 渲染，它自己会补 "v"。这里统一输出纯数字版本号，
// 任何入口（网络、缓存、失败降级）都不再带前导 v，避免显示成 vv<version>。
const MANUAL_TIP = '点击角标可打开自有仓库的 GitHub 发布页；也可在 WorkBuddy 对话中让我自行更新此技能（CodeBuddy 没有技能机制，需回到 WorkBuddy 操作）'
const OFFLINE_TIP = '更新检查失败：无法连接 GitHub 检查新版；可在 WorkBuddy 对话中让我自行更新此技能（CodeBuddy 没有技能机制，需回到 WorkBuddy 操作）'
const CACHED_TIP = 'GitHub 暂不可达，下面是上次检查结果；可在 WorkBuddy 对话中让我自行更新此技能（CodeBuddy 没有技能机制，需回到 WorkBuddy 操作）'
const NOT_PUBLISHED_TIP = '自有仓库尚未发布 releases，暂无可比较的版本号；发布后角标会自动显示新版（也可在 WorkBuddy 对话中让我自行更新此技能，CodeBuddy 无技能机制需回到 WorkBuddy 操作）'

function normalizeVersion(value) {
  return String(value || '').trim().replace(/^v(?=\d)/i, '')
}

export function currentVersion() {
  try {
    const pkg = JSON.parse(fs.readFileSync(path.join(ROOT, 'package.json'), 'utf8'))
    return String(pkg.version || '0.0.0')
  } catch { return '0.0.0' }
}

// 版本解析与上游 shared/version.ts 保持一致：major.minor.patch[-alpha|beta|rc.n]
function channelRank(channel) {
  return channel === 'rc' ? 3 : channel === 'beta' ? 2 : channel === 'pre' ? 1.5 : 1
}
const RELEASE_RANK = 4

export function parseVersion(version) {
  const match = /^v?(\d+)\.(\d+)\.(\d+)(?:-(alpha|beta|rc|pre)(?:\.(\d+))?)?(?:\+[0-9a-z.-]+)?$/i.exec(String(version || '').trim())
  if (!match) return null
  const channel = match[4] ? match[4].toLowerCase() : ''
  return {
    major: Number(match[1]),
    minor: Number(match[2]),
    patch: Number(match[3]),
    rank: channel ? channelRank(channel) : RELEASE_RANK,
    serial: match[5] ? Number(match[5]) : 0,
  }
}

export function isNewerRelease(latest, current) {
  const a = parseVersion(latest)
  const b = parseVersion(current)
  if (!a || !b) return false
  if (a.major !== b.major) return a.major > b.major
  if (a.minor !== b.minor) return a.minor > b.minor
  if (a.patch !== b.patch) return a.patch > b.patch
  if (a.rank !== b.rank) return a.rank > b.rank
  return a.serial > b.serial
}

function readCache() {
  try {
    const data = JSON.parse(fs.readFileSync(CACHE_FILE, 'utf8'))
    // 缓存必须绑定当前仓库。切换版本源后，旧缓存里的 latest 属于另一个
    // 仓库（上游 dsh-context），不能再拿来充当自有仓库的“新版本”。
    if (!data || typeof data !== 'object' || data.repo !== REPO) return null
    return data
  } catch { return null }
}

function writeCache(entry) {
  try {
    fs.mkdirSync(path.dirname(CACHE_FILE), { recursive: true })
    fs.writeFileSync(CACHE_FILE, JSON.stringify({ repo: REPO, ...entry }, null, 2), 'utf8')
  } catch { /* 缓存写不进去不影响本次应答 */ }
}

function dropCache() {
  try { fs.rmSync(CACHE_FILE, { force: true }) } catch { /* 缓存删不掉也不影响本次应答 */ }
}

function fetchLatestTag() {
  return new Promise((resolve, reject) => {
    const req = https.get(RELEASES_URL, {
      headers: {
        'user-agent': UA,
        'accept': 'application/vnd.github+json',
      },
      timeout: REQUEST_TIMEOUT_MS,
    }, (res) => {
      // 跟随 GitHub 的 3xx（少数网络下会跳到 objects.githubusercontent）
      if (res.statusCode >= 300 && res.statusCode < 400 && res.headers.location) {
        res.resume()
        try {
          const next = https.get(res.headers.location, { headers: { 'user-agent': UA }, timeout: REQUEST_TIMEOUT_MS }, (r2) => {
            let body = ''
            r2.setEncoding('utf8')
            r2.on('data', (chunk) => { body += chunk })
            r2.on('end', () => finish(r2.statusCode, body))
          })
          next.on('timeout', () => next.destroy(new Error('timeout')))
          next.on('error', reject)
        } catch (error) { reject(error) }
        return
      }
      let body = ''
      res.setEncoding('utf8')
      res.on('data', (chunk) => { body += chunk })
      res.on('end', () => finish(res.statusCode, body))
    })
    req.on('timeout', () => req.destroy(new Error('timeout')))
    req.on('error', reject)

    function finish(status, body) {
      if (status !== 200) return reject(new Error('HTTP ' + status))
      try {
        const data = JSON.parse(body)
        const tag = String(data.tag_name || data.name || '').trim()
        if (!tag) return reject(new Error('no tag in release'))
        resolve(normalizeVersion(tag))
      } catch (error) { reject(error) }
    }
  })
}

// 返回上游 versionSource.ts 的 VersionRead 结构。
// 失败时 failed=true 并给出 note，让角标显示“去哪里更新”，而不是静默消失。
export async function checkUpdate(options = {}) {
  const current = currentVersion()
  const cached = readCache()
  const now = Date.now()
  if (!options.force && cached && cached.current === current && typeof cached.latest === 'string'
      && Number.isFinite(cached.checkedAt) && now - cached.checkedAt < CACHE_TTL_MS) {
    const latest = normalizeVersion(cached.latest)
    return {
      ready: true, repo: REPO, failed: false, checkedAt: cached.checkedAt,
      current, latest, note: MANUAL_TIP,
      updateAvailable: isNewerRelease(latest, current),
    }
  }
  try {
    const latest = await fetchLatestTag()
    writeCache({ checkedAt: now, current, latest })
    return {
      ready: true, repo: REPO, failed: false, checkedAt: now, current, latest, note: MANUAL_TIP,
      updateAvailable: isNewerRelease(latest, current),
    }
  } catch (error) {
    // 自有仓库未发布（404）与网络不可达是两件事。未发布时不能拿缓存里的
    // 旧版本冒充本仓库的新版：清掉缓存、不报 failed，让角标安静地不出现。
    const notPublished = /HTTP 404/.test(error instanceof Error ? error.message : String(error))
    if (notPublished) {
      dropCache()
      return {
        ready: true, repo: REPO, failed: false, checkedAt: now, current,
        updateAvailable: false, note: NOT_PUBLISHED_TIP,
      }
    }
    if (cached && typeof cached.latest === 'string') {
      const latest = normalizeVersion(cached.latest)
      return {
        ready: true, repo: REPO, failed: true, checkedAt: cached.checkedAt,
        current, latest, note: CACHED_TIP,
        updateAvailable: isNewerRelease(latest, current),
      }
    }
    return {
      ready: true, repo: REPO, failed: true, checkedAt: now, current,
      updateAvailable: false, note: OFFLINE_TIP,
    }
  }
}
