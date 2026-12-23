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
// 两个独立更新源：自有服务器在国内直连，GitHub 作为兜底。两源都不可达才报离线。
const SERVER_URL = 'https://cub3d-editor.cn/bdy-context/'
const RELEASES_URL = 'https://api.github.com/repos/' + REPO + '/releases/latest'
const RELEASE_PAGE_URL = 'https://github.com/' + REPO + '/releases/latest'
const UA = 'bdy-context-update-check/1.0'
const CACHE_TTL_MS = 60 * 60 * 1000   // 上游 versionSource 成功缓存 1 小时
const REQUEST_TIMEOUT_MS = 8000

// 角标由上游 updatePill 渲染，它自己会补 "v"。这里统一输出纯数字版本号，
// 任何入口（网络、缓存、失败降级）都不再带前导 v，避免显示成 vv<version>。
const MANUAL_TIP = '点击角标可打开自有仓库的 GitHub 发布页；也可在 WorkBuddy 或 WorkBuddy Code 对话中让我自行更新此技能'
const OFFLINE_TIP = '更新检查失败：服务器与 GitHub 两个更新源都不可达；可在 WorkBuddy 或 WorkBuddy Code 对话中让我自行更新此技能'
const CACHED_TIP = '两个更新源暂不可达，下面是上次检查结果；可在 WorkBuddy 或 WorkBuddy Code 对话中让我自行更新此技能'
const NOT_PUBLISHED_TIP = '自有仓库尚未发布 releases，暂无可比较的版本号；发布后角标会自动显示新版（也可在 WorkBuddy 或 WorkBuddy Code 对话中让我自行更新此技能）'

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

// 单次请求只负责拿文本和最终 URL，解析交给上层。GitHub 的 /releases/latest
// 会 302 到 /releases/tag/<tag>，最终 URL 里就有版本号，可作为 API 故障时的
// 独立降级源；两条链路都不依赖浏览器 CORS。
function fetchText(url, redirectsLeft = 3) {
  return new Promise((resolve, reject) => {
    const req = https.get(url, {
      headers: {
        'user-agent': UA,
        'accept': 'application/vnd.github+json, text/html;q=0.9',
      },
      timeout: REQUEST_TIMEOUT_MS,
    }, (res) => {
      if (res.statusCode >= 300 && res.statusCode < 400 && res.headers.location && redirectsLeft > 0) {
        res.resume()
        const next = new URL(res.headers.location, url).toString()
        fetchText(next, redirectsLeft - 1).then(resolve, reject)
        return
      }
      let body = ''
      res.setEncoding('utf8')
      res.on('data', (chunk) => { body += chunk })
      res.on('end', () => {
        if (res.statusCode !== 200) return reject(new Error('HTTP ' + res.statusCode))
        resolve({ url, body })
      })
    })
    req.on('timeout', () => req.destroy(new Error('timeout')))
    req.on('error', reject)
  })
}

function tagFrom(payload) {
  const fromUrl = /(?:^|\/)releases\/tag\/([^/?#]+)/.exec(payload.url || '')
  if (fromUrl) return normalizeVersion(decodeURIComponent(fromUrl[1]))
  try {
    const data = JSON.parse(payload.body)
    const tag = String(data.tag_name || data.name || '').trim()
    if (tag) return normalizeVersion(tag)
  } catch {}
  const fromBody = /releases\/tag\/(v?\d+(?:\.\d+){2}[A-Za-z0-9.+_-]*)/.exec(payload.body || '')
  return fromBody ? normalizeVersion(fromBody[1]) : ''
}

// GitHub 偶发超时或 TLS 抖动时，旧实现直接给出“无法连接”。同一 API 再试一次，
// 再退到网页版 /releases/latest，三条链路都失败才报离线；404 仍然代表尚未发布。
async function fetchGitHubTag() {
  let lastError = null
  for (const url of [RELEASES_URL, RELEASES_URL, RELEASE_PAGE_URL]) {
    try {
      const tag = tagFrom(await fetchText(url))
      if (!tag) throw new Error('no tag in release')
      return tag
    } catch (error) {
      lastError = error
    }
  }
  throw lastError || new Error('no update source')
}

// 服务器落地页的下载链接本身带版本号，不需要另建清单文件。页面上若出现
// 多个历史链接，取最高版本，避免旧包把结果拉回去。
function serverTagFrom(body) {
  const matches = String(body || '').match(/bdy-context-v\d+(?:\.\d+){2,3}\.zip/g) || []
  let best = ''
  for (const name of matches) {
    const tag = normalizeVersion(name.slice(13, -4))
    if (!best || isNewerRelease(tag, best)) best = tag
  }
  return best
}

async function fetchServerTag() {
  const tag = serverTagFrom((await fetchText(SERVER_URL)).body)
  if (!tag) throw new Error('no version on server page')
  return tag
}

// 先查自有服务器，失败再查 GitHub。两源结果都带回去，便于诊断“查看两个更新源”。
async function fetchLatestFromSources() {
  const sources = { server: { ok: false }, github: { ok: false, skipped: true } }
  try {
    const tag = await fetchServerTag()
    sources.server = { ok: true, latest: tag }
    return { tag, source: 'server', sources }
  } catch (error) {
    sources.server = { ok: false, error: String(error instanceof Error ? error.message : error) }
    sources.github.skipped = false
  }
  try {
    const tag = await fetchGitHubTag()
    sources.github = { ok: true, latest: tag }
    return { tag, source: 'github', sources }
  } catch (error) {
    const message = String(error instanceof Error ? error.message : error)
    sources.github = { ok: false, error: message }
    return { tag: '', source: '', sources, error: message }
  }
}

// 返回上游 versionSource.ts 的 VersionRead 结构。
// 失败时 failed=true 并给出 note，让角标显示“去哪里更新”，而不是静默消失。
export async function checkUpdate(options = {}) {
  const current = currentVersion()
  const cached = readCache()
  const now = Date.now()
  const base = { ready: true, repo: REPO, current }
  if (!options.force && cached && cached.current === current && typeof cached.latest === 'string'
      && Number.isFinite(cached.checkedAt) && now - cached.checkedAt < CACHE_TTL_MS) {
    const latest = normalizeVersion(cached.latest)
    return {
      ...base, failed: false, checkedAt: cached.checkedAt, latest, note: MANUAL_TIP,
      source: cached.source || 'cache',
      sources: { server: { ok: cached.source === 'server' }, github: { ok: cached.source === 'github' } },
      updateAvailable: isNewerRelease(latest, current),
    }
  }
  const result = await fetchLatestFromSources()
  if (result.tag) {
    writeCache({ checkedAt: now, current, latest: result.tag, source: result.source })
    return {
      ...base, failed: false, checkedAt: now, latest: result.tag, note: MANUAL_TIP,
      source: result.source, sources: result.sources,
      updateAvailable: isNewerRelease(result.tag, current),
    }
  }
  // 自有仓库未发布（404）与网络不可达是两件事。未发布时不能拿缓存里的
  // 旧版本冒充本仓库的新版：清掉缓存、不报 failed，让角标安静地不出现。
  if (/HTTP 404/.test(result.error || '')) {
    dropCache()
    return {
      ...base, failed: false, checkedAt: now, updateAvailable: false,
      note: NOT_PUBLISHED_TIP, sources: result.sources,
    }
  }
  if (cached && typeof cached.latest === 'string') {
    const latest = normalizeVersion(cached.latest)
    return {
      ...base, failed: true, checkedAt: cached.checkedAt, latest, note: CACHED_TIP,
      sources: result.sources,
      updateAvailable: isNewerRelease(latest, current),
    }
  }
  return {
    ...base, failed: true, checkedAt: now, updateAvailable: false,
    note: OFFLINE_TIP, sources: result.sources,
  }
}
