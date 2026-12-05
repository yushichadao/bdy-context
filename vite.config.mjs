import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = path.dirname(fileURLToPath(import.meta.url))
const shim = (name) => path.join(root, 'shims', name)

// 版本号只有一个来源：package.json。构建期从这里读取，界面角标、插件卡片和
// 文档口径都随之派生，避免多处手写 vX.Y.Z 造成升级后过期或对不上。
const PKG_VERSION = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8')).version

// 全部适配都发生在构建期字符串替换上。上游一旦改结构，某条替换静默失效时
// 构建照样成功、页面悄悄回退到 DeepSeek 原文或无分页状态。这里统一统计每条
// transform 是否真的命中过源文件，构建结束时核对；命中数为 0 直接抛错，
// 不让回退版本进入绿色包。upstream/ 下的文件依旧从不被磁盘写入。
const TRANSFORM_HITS = new Map()
const REQUIRED_HITS = [
  // 由一次真实构建校验后填入：每条都必须在上游源文件中命中过。
  'native-agent-jump-transform', 'native-browser-pager-transform',
  'native-column-fill-transform', 'native-command-pager-transform',
  'native-credits-text-transform', 'native-credits-transform',
  'native-event-icon-transform', 'native-file-pager-transform',
  'native-fleet-loading-state-transform', 'native-format-timezone-transform',
  'native-full-node-transform', 'native-identity-transform',
  'native-list-pager-transform', 'native-no-auto-overview-transform',
  'native-no-scroll-snap-back-transform', 'native-overview-time-tip-transform',
  'native-paged-window-transform', 'native-plugin-card-identity-transform',
  'native-popover-transform', 'native-prompt-settings-removal-transform',
  'native-session-time-transform', 'native-sidebar-preview-label-transform',
  'native-timing-other-tip-transform', 'native-timing-tip-transform',
  'native-token-footer-transform', 'native-token-split-transform',
  'native-update-notice-transform',
  'native-wb-context-breakdown-transform', 'native-workbuddy-recom-transform',
]
function tracked(plugin) {
  const original = plugin.transform
  if (typeof original !== 'function') return plugin
  return {
    ...plugin,
    transform(code, id) {
      const out = original.call(this, code, id)
      if (out !== null && out !== undefined && out !== code) {
        TRANSFORM_HITS.set(plugin.name, (TRANSFORM_HITS.get(plugin.name) || 0) + 1)
      }
      return out
    },
  }
}
function transformAudit() {
  return {
    name: 'native-transform-audit',
    apply: 'build',
    buildEnd() {
      const missed = REQUIRED_HITS.filter((name) => !(TRANSFORM_HITS.get(name) > 0))
      const lines = [...TRANSFORM_HITS.entries()]
        .sort((a, b) => a[0].localeCompare(b[0]))
        .map(([name, n]) => '  ' + name + ': ' + n)
      process.stdout.write('[transform-audit] transform 命中统计\n' + lines.join('\n') + '\n')
      if (missed.length) {
        throw new Error('[transform-audit] 构建期改写未命中，上游结构可能已变化：' + missed.join(', '))
      }
    },
  }
}

// 只清理旧 hash 产物，不整目录删除：主 bundle 会动态 import Shiki 语言包，
// 那些文件不在 index.html 里，必须跟着主 bundle 一起保留。
function staleAssetCleanup() {
  return {
    name: 'native-stale-asset-cleanup',
    apply: 'build',
    closeBundle() {
      const web = path.join(root, 'dist', 'web')
      const assets = path.join(web, 'assets')
      let html
      try { html = fs.readFileSync(path.join(web, 'index.html'), 'utf8') } catch { return }
      const refRe = /assets\/([A-Za-z0-9_.@-]+\.(?:js|css))/g
      const keep = new Set()
      for (const m of html.matchAll(refRe)) keep.add(m[1])
      // 主 bundle 里动态引用的语言包同样属于当前产物。
      for (const name of [...keep]) {
        let js
        try { js = fs.readFileSync(path.join(assets, name), 'utf8') } catch { continue }
        for (const m of js.matchAll(refRe)) keep.add(m[1])
      }
      let removed = 0
      for (const name of fs.readdirSync(assets)) {
        if (keep.has(name)) continue
        try { fs.unlinkSync(path.join(assets, name)); removed += 1 } catch {}
      }
      process.stdout.write('[asset-cleanup] 保留 ' + keep.size + ' 个当前资源，清理 ' + removed + ' 个旧产物\n')
    },
  }
}

// Build-time only: the upstream in-session time columns render an absolute
// wall clock (HH:mm:ss) via fmtTime(). WorkBuddy / CodeBuddy sessions commonly
// span days, so a bare clock time is meaningless ("07:35:21" on day 3). Rebind
// only the in-session components to a session-relative "active time" formatter
// (offset from the session's first real event, e.g. "2:56" / "1:02:56").
// Overview / session-list time stays on the real local-time clock. Upstream
// source is never written to.
function sessionTimeTransform() {
  const FILES = [
    'browser.tsx', 'commandPanel.tsx', 'events.tsx', 'fileCard.tsx',
    'requestDetail.tsx', 'timingStrip.tsx', 'agentInspector.tsx',
    'commsEvent.tsx', 'missionPulse.tsx', 'pulseTimeline.tsx',
  ]
  return {
    name: 'native-session-time-transform',
    enforce: 'pre',
    transform(code, id) {
      const p = String(id).replace(/\\/g, '/')
      if (!p.includes('/upstream/client/components/')) return null
      const file = p.split('/').pop()
      if (!FILES.includes(file)) return null
      let out = code
      if (out.includes('native-active-time')) return null
      // Remove fmtTime from kit destructures so the shim import can shadow it.
      out = out.replace(/const \{([^}]*)\} = kit/g, (m, inside) => {
        if (!/\bfmtTime\b/.test(inside)) return m
        const cleaned = inside
          .replace(/,\s*fmtTime\b/, '')
          .replace(/\bfmtTime\s*,\s*/, '')
          .replace(/\bfmtTime\b/, '')
        return `const {${cleaned}} = kit`
      })
      // Remove fmtTime from direct ../format imports (keep the other names).
      out = out.replace(/import \{([^}]*)\} from '\.\.\/format'/g, (m, inside) => {
        if (!/\bfmtTime\b/.test(inside)) return m
        const names = inside.split(',').map(s => s.trim()).filter(s => s && s !== 'fmtTime')
        return names.length ? `import { ${names.join(', ')} } from '../format'` : ''
      })
      // Time columns show the session-relative offset (fmtTime shim). Expose
      // the full real wall-clock instant as a hover tooltip so a reader can
      // still tell the actual point in time. Apply only to standalone JSX
      // time-column elements whose sole child is {fmtTime(expr)}; string
      // concatenation sites are intentionally left alone.
      const TITLE_CLASS = 'lc-event-time|lc-detail-time|lc-inspector-reply-time|lc-comms-time|lc-fa-time|lc-cmd-time'
      const titleRe = new RegExp(
        '<(span|time)(\\s+className="(?:' + TITLE_CLASS + ')"[^>]*?)>\\{fmtTime\\(([^}]+)\\)\\}</\\1>',
        'g',
      )
      out = out.replace(titleRe, (m, tag, attrs, expr) =>
        `<${tag}${attrs} title={fmtWallDateTime(${expr})}>{fmtTime(${expr})}</${tag}>`)
      // Mixed-content time columns: an adjacent stamp label precedes the time.
      // Wrap just the fmtTime(expr) call in a titled span, leaving the prefix.
      out = out.replace(
        /(\{\s*stamp !== null \?[^\n]*?:\s*''\s*\})\{fmtTime\(([^}]+)\)\}/g,
        (m, prefix, expr) => `${prefix}<span title={fmtWallDateTime(${expr})}>{fmtTime(${expr})}</span>`,
      )
      // browser metadata time: <span>{fmtTime(...)}</span> without a named class.
      out = out.replace(
        /<span>\{fmtTime\(([^}]+)\)\}<\/span>/g,
        (m, expr) => `<span title={fmtWallDateTime(${expr})}>{fmtTime(${expr})}</span>`,
      )
      return "import { fmtSessionTime as fmtTime, fmtWallDateTime } from 'native-active-time'\n" + out
    },
  }
}

// Build-time only: the overview session list shows a relative label ("94 天前"
// for a session that last ran 94 days ago). Across a multi-day session a bare
// relative count hides the actual instant, so expose the real local date-time
// as a hover tooltip without changing the visible relative label. Upstream
// source is never written to.
function overviewTimeTipTransform() {
  return {
    name: 'native-overview-time-tip-transform',
    enforce: 'pre',
    transform(code, id) {
      if (!String(id).replace(/\\/g, '/').endsWith('/upstream/client/components/overviewCard.tsx')) return null
      let out = code
      out = out.replace(
        "import { fmt, fmtShare } from '../format'",
        "import { fmt, fmtDateTime, fmtShare } from '../format'",
      )
      out = out.replace(
        '<span className="lc-ov-session-time">{relativeTime(t, row.updatedAt, props.now)}</span>',
        '<span className="lc-ov-session-time" title={fmtDateTime(row.updatedAt)}>{relativeTime(t, row.updatedAt, props.now)}</span>',
      )
      return out
    },
  }
}

// The timing strip's axis is the cumulative span duration, not wall time and
// not the offset from the session's real first event. Upstream's tooltip used
// fmtTime(s.start), which in this shell rendered "1d 16:55:44" against a bar
// labelled 0..1h6m. Show the band's position on the SAME axis as the ticks.
// The old "Nd" day prefix is gone everywhere; active time is one H:MM:SS clock
// with an unbounded hour field (94 days -> "2271:29:15").
function timingTipTransform() {
  return {
    name: 'native-timing-tip-transform',
    enforce: 'pre',
    transform(code, id) {
      if (!String(id).replace(/\\/g, '/').endsWith('/upstream/client/components/timingStrip.tsx')) return null
      let out = code
      out = out.replace(
        'const leftPct = cursor / total * 100\n        cursor += s.end - s.start',
        'const leftPct = cursor / total * 100\n        const atMs = cursor\n        cursor += s.end - s.start',
      )
      out = out.replace('${fmtTime(s.start)}', '${fmtDuration(atMs)}')
      return out
    },
  }
}

// Build-time only: the host project emits two event kinds the upstream client
// does not know ('credit' and 'todo-*'), so their rows fall back to a bare
// "•" with no icon. Bind them to the existing shipped icon components — no new
// artwork, no upstream source edit.
function eventIconTransform() {
  return {
    name: 'native-event-icon-transform',
    enforce: 'pre',
    transform(code, id) {
      if (!String(id).replace(/\\/g, '/').endsWith('/upstream/client/components/events.tsx')) return null
      let out = code
      // Add icon imports from the host primitive shim (the upstream
      // primitives.ts does not export these outline icons).
      out = out.replace(
        "import { IconBranch, IconPlus } from '../primitives'",
        "import { IconBranch, IconPlus } from '../primitives'\nimport { IconDataOutlineRegular, IconChecklistOutlineRegular } from '@deepseek-ai/dsh-client-ui-primitives'",
      )
      // Route host-only kinds to real icons before the generic '•' fallback.
      out = out.replace(
        "const glyph = workflowIcon !== undefined ? <MilestoneIcon kind={workflowIcon} />",
        "const glyph = ev.kind === 'credit' ? <IconDataOutlineRegular size={13} />\n            : ev.kind === 'todo-add' || ev.kind === 'todo-done' ? <IconChecklistOutlineRegular size={13} />\n            : workflowIcon !== undefined ? <MilestoneIcon kind={workflowIcon} />",
      )
      return out
    },
  }
}

// Build-time only: make the upstream real-clock formatter explicitly honour
// the detected system timezone. Epoch timestamps are UTC milliseconds; Intl
// already defaults to the host zone, but pinning it makes "recognise system
// timezone then render" unambiguous. Overview / session-list dates use this.
function formatTimezoneTransform() {
  return {
    name: 'native-format-timezone-transform',
    enforce: 'pre',
    transform(code, id) {
      if (!String(id).replace(/\\/g, '/').endsWith('/upstream/client/format.ts')) return null
      let out = code
      if (!out.includes('SYS_TIME_ZONE')) {
        out = 'const SYS_TIME_ZONE = (() => { try { return Intl.DateTimeFormat().resolvedOptions().timeZone || undefined } catch { return undefined } })()\n' + out
      }
      out = out.replace(
        "new Intl.DateTimeFormat('en-GB', { hour12: false, hour: '2-digit', minute: '2-digit', second: '2-digit' })",
        "new Intl.DateTimeFormat('en-GB', { hour12: false, hour: '2-digit', minute: '2-digit', second: '2-digit', timeZone: SYS_TIME_ZONE })",
      )
      out = out.replace(
        /(const DATE_TIME_FMT = new Intl\.DateTimeFormat\('en-GB', \{[\s\S]*?second: '2-digit',)(\s*\}\))/,
        (m, head, tail) => head + ' timeZone: SYS_TIME_ZONE,' + tail,
      )
      // Delegate absolute timestamps to the shared shim so they follow the
      // selected UI language (ICU locale) instead of a fixed en-GB string.
      if (!out.includes('__localDateTime')) {
        out = "import { fmtWallClock as __localClock, fmtWallDateTime as __localDateTime } from '../../shims/activeTime.js'\n" + out
      }
      out = out.replace(
        "export function fmtTime(t: number): string {\n  const d = new Date(t)\n  if (isNaN(d.getTime())) return '—'\n  return TIME_FMT.format(d)\n}",
        "export function fmtTime(t: number): string {\n  return __localClock(t)\n}",
      )
      out = out.replace(
        "export function fmtDateTime(t: number): string {\n  const d = new Date(t)\n  if (isNaN(d.getTime())) return '—'\n  return DATE_TIME_FMT.format(d)\n}",
        "export function fmtDateTime(t: number): string {\n  return __localDateTime(t)\n}",
      )
      return out
    },
  }
}

// Build-time only: rebind the upstream balance capsule to WorkBuddy credits.
// The source file under upstream/ is never written to.
function creditsTransform() {
  return {
    name: 'native-credits-transform',
    enforce: 'pre',
    transform(code, id) {
      if (!String(id).replace(/\\/g, '/').endsWith('/upstream/client/components/balanceCapsule.tsx')) return null
      let out = code
      // The pill caches the upstream balance route on mount. Re-read it when a
      // live poll lands a fresher API snapshot, otherwise the number stays at
      // the first frame until a full page reload.
      out = out.replace(
        "import { useState, type ReactElement } from 'react'",
        "import { useEffect, useState, type ReactElement } from 'react'",
      )
      out = out.replace(
        "import { balanceEntryOf, readPlatformBalance } from '../balance'",
        "import { balanceEntryOf, readPlatformBalance, resetPlatformBalance } from '../balance'",
      )
      out = out.replace(
        "const [balance, setBalance] = useState<PlatformBalance | null>(() => readPlatformBalance((v) =>{  setBalance(v) }))",
        "const [balance, setBalance] = useState<PlatformBalance | null>(() => readPlatformBalance((v) =>{  setBalance(v) }))\n    useEffect(() => {\n      const refresh = () => { resetPlatformBalance(); setBalance(readPlatformBalance((v) => setBalance(v))) }\n      window.addEventListener('bdy-credits-updated', refresh)\n      return () => window.removeEventListener('bdy-credits-updated', refresh)\n    }, [])",
      )
      out = out.replace("if (currency === 'CNY') return '¥'", "if (currency === 'CNY') return ''")
      out = out.replace("if (currency === 'USD') return '$'", "if (currency === 'USD') return ''")
      out = out.replace("return currency + ' '", "return ''")
      out = out.replace(
        "const USAGE_URL = 'https://platform.deepseek.com/usage'",
        "const USAGE_URL = 'https://www.workbuddy.cn/profile/plans-usage'",
      )
      out = out.replace(
        'const money = (amount: number): string => symbolOf(entry.currency) + amount.toFixed(2)',
        "const money = (amount: number): string => amount.toLocaleString('zh-CN', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' 积分'",
      )
      out = out.replace(
        "...(entry.toppedUp > 0 ? [t('balance.tip.toppedUp') + ': ' + money(entry.toppedUp)] : []),",
        "...(entry.toppedUp > 0 ? [t('balance.tip.toppedUp')] : []),",
      )
      out = out.replace(
        "...(entry.granted > 0 ? [t('balance.tip.granted') + ': ' + money(entry.granted)] : []),",
        "...(entry.granted > 0 ? [t('balance.tip.granted')] : []),",
      )
      return out
    },
  }
}

// Build-time only: relabel DeepSeek money wording as WorkBuddy credits.
// The upstream i18n source stays byte-for-byte unchanged.
function creditsTextTransform() {
  return {
    name: 'native-credits-text-transform',
    enforce: 'pre',
    transform(code, id) {
      if (!String(id).replace(/\\/g, '/').endsWith('/upstream/client/i18nZh.ts')) return null
      let out = code
      const labels = {
        "'stats.cost': '预估费用'": "'stats.cost': '积分消耗'",
        "'stats.costTip': '估算的费用，含当前智能体及所有层级的子智能体，仅供参考。'": "'stats.costTip': '按真实积分事件统计，含当前智能体及所有层级的子智能体，仅供参考。'",
        "'stats.costUnavailable': '模型价格暂不可用（自动重试中），费用暂无法估算。'": "'stats.costUnavailable': '积分数据暂不可用（自动重试中），消耗暂无法估算。'",
        "'ov.usage.cost': '费用（仅含支持计价映射的模型）'": "'ov.usage.cost': '积分消耗（全部模型）'",
        "'ov.usage.costTip': '费用'": "'ov.usage.costTip': '积分'",
        "'balance.title': 'DeepSeek 余额'": "'balance.title': 'WorkBuddy 积分余额'",
        "'balance.tip.granted': '赠送余额'": "'balance.tip.granted': '赠送积分'",
        "'balance.tip.toppedUp': '充值余额'": "'balance.tip.toppedUp': '充值积分'",
      }
      for (const [from, to] of Object.entries(labels)) out = out.split(from).join(to)
      return out
    },
  }
}

// Build-time only: DSH's right sidebar does not exist in the standalone shell.
// The "preview in sidebar" buttons now hand the file to the OS default app,
// so relabel them to match what the click actually does. All eight locales.
function sidebarPreviewLabelTransform() {
  const LABELS = {
    Zh: { "'files.preview': '在侧边栏预览'": "'files.preview': '在系统中打开'", "'fleet.openSidebar': '在侧边栏打开'": "'fleet.openSidebar': '在系统中打开'" },
    En: { "'files.preview': 'Preview in the sidebar'": "'files.preview': 'Open on your system'", "'fleet.openSidebar': 'Open in sidebar'": "'fleet.openSidebar': 'Open on your system'" },
    Ja: { "'files.preview': 'サイドバーでプレビュー'": "'files.preview': 'システムで開く'", "'fleet.openSidebar': 'サイドバーで開く'": "'fleet.openSidebar': 'システムで開く'" },
    Es: { "'files.preview': 'Previsualizar en la barra lateral'": "'files.preview': 'Abrir en tu sistema'", "'fleet.openSidebar': 'Abrir en la barra lateral'": "'fleet.openSidebar': 'Abrir en tu sistema'" },
    Fr: { "'files.preview': 'Aperçu dans la barre latérale'": "'files.preview': 'Ouvrir sur votre système'", "'fleet.openSidebar': 'Ouvrir dans la barre latérale'": "'fleet.openSidebar': 'Ouvrir sur votre système'" },
    De: { "'files.preview': 'In der Seitenleiste anzeigen'": "'files.preview': 'Auf deinem System öffnen'", "'fleet.openSidebar': 'In der Seitenleiste öffnen'": "'fleet.openSidebar': 'Auf deinem System öffnen'" },
    Ru: { "'files.preview': 'Показать на боковой панели'": "'files.preview': 'Открыть в системе'", "'fleet.openSidebar': 'Открыть на боковой панели'": "'fleet.openSidebar': 'Открыть в системе'" },
    Pt: { "'files.preview': 'Visualizar na barra lateral'": "'files.preview': 'Abrir no seu sistema'", "'fleet.openSidebar': 'Abrir na barra lateral'": "'fleet.openSidebar': 'Abrir no seu sistema'" },
  }
  return {
    name: 'native-sidebar-preview-label-transform',
    enforce: 'pre',
    transform(code, id) {
      const m = /\/upstream\/client\/i18n(Zh|En|Ja|Es|Fr|De|Ru|Pt)\.ts$/.exec(String(id).replace(/\\/g, '/'))
      if (!m) return null
      let out = code
      for (const [from, to] of Object.entries(LABELS[m[1]] || {})) out = out.split(from).join(to)
      return out
    },
  }
}

// Build-time only: the upstream footer still describes DeepSeek Harness's
// built-in tokenMeter and provider-reported billing. In this shell "estimated"
// is a local fixed-density reconstruction of context composition, and "actual"
// is usage already recorded in WorkBuddy / CodeBuddy session files.
function tokenFooterTransform() {
  const FOOTERS = {
    Zh: [
      "  'footer': 'Token 数量统计：「估算」与 DeepSeek Harness 内置 tokenMeter 相同的固定密度启发式（约 4 字符 ≈ 1 token）；「实际」为供应商上报用量。',",
      "  'footer': 'Token 数量统计：“估算”由本地按约 4 字符 ≈ 1 token 推算，含消息与文本块的固定开销，用来还原上下文组成；“实际”直接读取 WorkBuddy / CodeBuddy 会话中记录的模型用量，不向供应商请求。',",
    ],
    En: [
      "  'footer': 'Token amount: “Estimated” uses the same fixed-density heuristic as DeepSeek Harness’s built-in tokenMeter (~4 chars ≈ 1 token); “Actual” is provider-reported usage.',",
      "  'footer': 'Token counts: “Estimated” is computed locally at about 4 characters per token, plus fixed per-message and per-block overhead, to reconstruct context composition; “Actual” is read directly from usage recorded in WorkBuddy / CodeBuddy sessions, with no request to the provider.',",
    ],
    Ja: [
      "  'footer': 'Token 数の集計：「推定」は DeepSeek Harness 内蔵 tokenMeter と同じ固定密度ヒューリスティック（約 4 文字 ≈ 1 Token）を使用し、「実測」はプロバイダー報告の使用量です。',",
      "  'footer': 'Token 数の集計：「推定」は約 4 文字 ≈ 1 Token としてローカルで算出し、メッセージとブロックの固定オーバーヘッドを含めます。「実測」は WorkBuddy / CodeBuddy のセッションに記録されたモデル使用量をそのまま読み取り、プロバイダーへは要求しません。',",
    ],
    Es: [
      "  'footer': 'Cantidad de tokens: «Estimado» usa la misma heurística de densidad fija que el tokenMeter integrado de DeepSeek Harness (~4 caracteres ≈ 1 token); «Real» es el uso informado por el proveedor.',",
      "  'footer': 'Cantidad de tokens: «Estimado» se calcula localmente a razón de unos 4 caracteres ≈ 1 token, con una sobrecarga fija por mensaje y bloque, para reconstruir la composición del contexto; «Real» se lee directamente del uso registrado en las sesiones de WorkBuddy / CodeBuddy, sin consultar al proveedor.',",
    ],
    Fr: [
      "  'footer': 'Nombre de tokens : « Estimation » utilise la même heuristique de densité fixe que le tokenMeter intégré à DeepSeek Harness (environ 4 caractères ≈ 1 token) ; « Réel » correspond à l’utilisation signalée par le fournisseur.',",
      "  'footer': 'Nombre de tokens : « Estimation » est calculé localement sur la base d’environ 4 caractères ≈ 1 jeton, avec un surcoût fixe par message et par bloc, pour reconstituer la composition du contexte ; « Réel » est lu directement dans l’utilisation enregistrée dans les sessions WorkBuddy / CodeBuddy, sans appel au fournisseur.',",
    ],
    De: [
      "  'footer': 'Token-Menge: „Geschätzt“ verwendet dieselbe Heuristik mit fester Dichte wie der integrierte tokenMeter von DeepSeek Harness (~4 Zeichen ≈ 1 Token); „Tatsächlich“ ist die vom Anbieter gemeldete Nutzung.',",
      "  'footer': 'Token-Menge: „Geschätzt“ wird lokal mit etwa 4 Zeichen ≈ 1 Token berechnet, zuzüglich fester Overheads pro Nachricht und Block, um die Kontextzusammensetzung zu rekonstruieren; „Tatsächlich“ wird direkt aus der in WorkBuddy / CodeBuddy-Sitzungen gespeicherten Nutzung gelesen, ohne Anfrage beim Anbieter.',",
    ],
    Ru: [
      "  'footer': 'Количество токенов: «Оценка» использует ту же эвристику фиксированной плотности, что и встроенный tokenMeter DeepSeek Harness (~4 символа ≈ 1 токен); «Фактически» — данные провайдера.',",
      "  'footer': 'Количество токенов: «Оценка» вычисляется локально из расчёта примерно 4 символа ≈ 1 токен с фиксированными накладными расходами на сообщение и блок, чтобы восстановить состав контекста; «Фактически» читается напрямую из данных об использовании, записанных в сессиях WorkBuddy / CodeBuddy, без запроса к провайдеру.',",
    ],
    Pt: [
      "  'footer': 'Quantidade de tokens: “Estimado” usa a mesma heurística de densidade fixa do tokenMeter integrado ao DeepSeek Harness (~4 caracteres ≈ 1 token); “Real” é o uso informado pelo provedor.',",
      "  'footer': 'Quantidade de tokens: “Estimado” é calculado localmente a cerca de 4 caracteres ≈ 1 token, com overhead fixo por mensagem e por bloco, para reconstruir a composição do contexto; “Real” é lido diretamente do uso registrado nas sessões do WorkBuddy / CodeBuddy, sem consultar o provedor.',",
    ],
  }
  return {
    name: 'native-token-footer-transform',
    enforce: 'pre',
    transform(code, id) {
      const m = /\/upstream\/client\/i18n(Zh|En|Ja|Es|Fr|De|Ru|Pt)\.ts$/.exec(String(id).replace(/\\/g, '/'))
      if (!m) return null
      const pair = FOOTERS[m[1]]
      if (!pair) return null
      if (!code.includes(pair[0])) throw new Error('native-token-footer-transform: i18n' + m[1] + ' footer anchor missing')
      return code.split(pair[0]).join(pair[1])
    },
  }
}

// Build-time only: the upstream update pill prepends "v" to whatever the
// version route returns and points at a plugin marketplace this green package
// does not have. Normalize the version everywhere and tell the real update
// path: GitHub releases, or ask the agent to update the skill in either host.
// WorkBuddy and CodeBuddy both support skills now.
function updateNoticeTransform() {
  const VERSION_FILE = '/upstream/client/versionSource.ts'
  const PILL_FILE = '/upstream/client/components/updatePill.tsx'
  const I18N_FILE = '/upstream/client/i18nZh.ts'
  const HOOK = [
    '',
    'export function useVersionStatus(): { latest: string | null; note: string | null } {',
    "  const [status, setStatus] = useState<{ latest: string | null; note: string | null }>({ latest: null, note: null })",
    '  useEffect(() => {',
    '    let on = true',
    '    let timer: ReturnType<typeof setTimeout> | null = null',
    '    let attempts = 0',
    '    const read = (): void => {',
    '      void readVersion().then((entry) => {',
    '        if (!on || entry === null) return',
    '        const latest = entry.updateAvailable === true ? entry.latest ?? null : null',
    "        const note = entry.failed === true ? entry.note ?? '更新检查失败：无法连接 GitHub；可在 WorkBuddy 或 CodeBuddy 对话中让我自行更新此技能' : null",
    '        setStatus({ latest, note })',
    '        if (note === null) return',
    '        attempts++',
    '        if (attempts >= 5) return',
    '        timer = setTimeout(read, 30_000)',
    '      })',
    '    }',
    '    read()',
    '    return () => { on = false; if (timer !== null) clearTimeout(timer) }',
    '  }, [])',
    '  return status',
    '}',
  ].join('\n')
  return {
    name: 'native-update-notice-transform',
    enforce: 'pre',
    transform(code, id) {
      const file = String(id).replace(/\\/g, '/')
      if (file.endsWith(VERSION_FILE)) {
        let out = code
        const latestLine = "  const latest = typeof data.latest === 'string' && data.latest !== '' ? data.latest : undefined"
        const ifaceTail = '  updateAvailable: boolean | null\n  latest?: string\n}'
        const spreadLine = '    ...(latest === undefined ? {} : { latest }),'
        const tail = '  return latest\n}\n'
        if (!out.includes(latestLine) || !out.includes(ifaceTail) || !out.includes(spreadLine) || !out.includes(tail)) {
          throw new Error('native-update-notice-transform: versionSource 锚点缺失')
        }
        out = out.replace(latestLine, [
          "  const latest = typeof data.latest === 'string' && data.latest !== ''",
          "    ? data.latest.replace(/^v(?=\\d)/i, '')",
          '    : undefined',
        ].join('\n'))
        out = out.replace(ifaceTail, '  updateAvailable: boolean | null\n  latest?: string\n  note?: string\n}')
        out = out.replace(spreadLine, spreadLine + "\n    ...(typeof data.note === 'string' && data.note !== '' ? { note: data.note } : {}),")
        out = out.replace(tail, '  return latest\n}\n' + HOOK + '\n')
        return out
      }
      if (file.endsWith(PILL_FILE)) {
        let out = code
        const importLine = "import { useNewerVersion } from '../versionSource'"
        const bodyAnchor = '    const update = useNewerVersion()\n    if (update === null) return null'
        const tipLine = "    const tip = t('update.tip', { version: 'v' + update })"
        const releasesLine = "const RELEASES_URL = PLUGIN_REPO + '/releases/latest'"
        const jumpAnchor = '    const jump = (event: MouseEvent): void => {\n      if (openPluginSettings(ctx)) event.preventDefault()\n    }\n'
        const onClickLine = '        onClick={jump}\n'
        if (!out.includes(importLine) || !out.includes(bodyAnchor) || !out.includes(tipLine)
            || !out.includes(releasesLine) || !out.includes(jumpAnchor) || !out.includes(onClickLine)) {
          throw new Error('native-update-notice-transform: updatePill 锚点缺失')
        }
        out = out.replace(importLine, "import { useVersionStatus } from '../versionSource'")
        out = out.replace(tipLine, "    const tip = note !== null ? note : t('update.tip', { version: 'v' + update })")
        // 角标链接必须指向真正被检查的版本源，否则点开的是另一个仓库的 404。
        out = out.replace(releasesLine, "const RELEASES_URL = 'https://github.com/yushichadao/bdy-context/releases/latest'")
        // 宿主把 openBundle 接到了“打开设置”，会 preventDefault 掉 GitHub 链接。
        out = out.replace(jumpAnchor, '')
        out = out.replace(onClickLine, '')
        out = out.replace(bodyAnchor, [
          '    const { latest: update, note } = useVersionStatus()',
          '    if (update === null) {',
          '      if (note === null) return null',
          '      return (',
          '        <span className="lc-ov-update" role="note" data-lc-tip={note} aria-label={note}>',
          '          <span className="lc-ov-update-label">更新检查失败</span>',
          '          <span className="lc-ov-update-version">?</span>',
          '        </span>',
          '      )',
          '    }',
        ].join('\n'))
        return out
      }
      if (file.endsWith(I18N_FILE)) {
        const tipLine = "  'update.tip': '新版本 {version} 已发布，点击前往插件页更新',"
        if (!code.includes(tipLine)) throw new Error('native-update-notice-transform: i18nZh 锚点缺失')
        return code.replace(tipLine,
          "  'update.tip': '新版本 {version} 已发布；点击可打开 GitHub 发布页，或在 WorkBuddy 或 CodeBuddy 对话中让我自行更新此技能',")
      }
      return null
    },
  }
}

// Build-time only: replace the upstream DeepSeek promo card with WorkBuddy.
// The upstream recoms.ts file itself stays byte-for-byte unchanged.
function workbuddyRecomTransform() {
  return {
    name: 'native-workbuddy-recom-transform',
    enforce: 'pre',
    transform(code, id) {
      if (!String(id).replace(/\\/g, '/').endsWith('/upstream/shared/recoms.ts')) return null
      let out = code
      out = out.replace("id: 'deepseek-platform'", "id: 'workbuddy'")
      out = out.replace("name: 'DeepSeek'", "name: 'WorkBuddy'")
      out = out.replace("url: 'https://platform.deepseek.com/'", "url: 'https://www.workbuddy.cn/'")
      out = out.replace("icon: 'https://cdn.simpleicons.org/deepseek'", "icon: '/workbuddy-logo.svg'")
      // Upstream iconOf() demands an https URL and rewrites the value to its
      // own absolute href. Let locally bundled ad icons pass through untouched
      // so every card in the pool renders offline instead of breaking on a
      // remote GitHub/CDN fetch.
      out = out.replace(
        /function iconOf\(value: unknown\): string \| null \{\r?\n  if \(typeof value !== 'string' \|\| value\.trim\(\) === ''\) return null/,
        (m) => m + "\r\n  if (/^\\/?(workbuddy|codebuddy|tencentcloud)-logo\\.svg$/.test(value.trim())) return value",
      )
      out = out.replace("zh: '探索未至之境。'", "zh: '让 AI 成为你的工作搭子。'")
      out = out.replace("en: 'Into the Unknown.'", "en: 'Your AI work companion.'")
      out = out.replace("zh: 'DeepSeek Harness桌面端现已发布!'", "zh: 'WorkBuddy 桌面端现已发布！'")
      out = out.replace("en: 'DeepSeek Harness desktop app is now available!'", "en: 'WorkBuddy desktop is now available!'")
      out = out.replace(
        /zh: '特别感谢 DeepSeek[\s\S]*?创造。',/,
        "zh: 'WorkBuddy 是腾讯推出的 AI 工作助手，支持多智能体协作、技能扩展与本地任务执行。',",
      )
      out = out.replace(
        /en: 'Special thanks to DeepSeek[\s\S]*?creating\.',/,
        "en: 'WorkBuddy is an AI work assistant with multi-agent collaboration, skills and local task execution.',",
      )
      return out
    },
  }
}

// 仅构建期改写插件信息卡的副标题：上游的 DeepSeek Harness 营销文案
// （“最佳 DSH 上下文插件”）在本 WorkBuddy / CodeBuddy 适配里不成立，
// “最佳”也属于广告法极限词。中文副标题按用户要求恢复为项目早期的
// “WorkBuddy / CodeBuddy 上下文洞察插件”，其余语种保持中性说明。
// 上游的 DeepSeek 鲸鱼形象按用户决定保留，不替换为腾讯或 WorkBuddy 图案；
// upstream/ 下的文件从不在磁盘上被修改。
function pluginCardIdentityTransform() {
  const hint = {
    'i18nZh.ts': 'WorkBuddy / CodeBuddy 上下文洞察插件',
    'i18nEn.ts': 'Context insights for WorkBuddy / CodeBuddy',
    'i18nDe.ts': 'Kontext-Einblicke für WorkBuddy / CodeBuddy',
    'i18nEs.ts': 'Análisis de contexto para WorkBuddy / CodeBuddy',
    'i18nFr.ts': 'Analyse du contexte pour WorkBuddy / CodeBuddy',
    'i18nJa.ts': 'WorkBuddy / CodeBuddy コンテキスト分析',
    'i18nPt.ts': 'Análise de contexto para WorkBuddy / CodeBuddy',
    'i18nRu.ts': 'Анализ контекста для WorkBuddy / CodeBuddy',
  }
  return {
    name: 'native-plugin-card-identity-transform',
    enforce: 'pre',
    transform(code, id) {
      const file = String(id).replace(/\\/g, '/')
      const base = file.split('/').pop()
      if (file.includes('/upstream/client/') && base in hint) {
        return code.replace(/('plugin\.hint': )'[^']*'/, (m, key) => key + "'" + hint[base] + "'")
      }
      return null
    },
  }
}

// 构建期让插件信息卡的「产品名」跟随界面语言：中文显示“上下文看板”，
// 其他语言读取 app/main.jsx 注入的 adapt.productName。代号 bdy-context 是技术
// 标识，任何语言下都不翻译，仍以 yushichadao/bdy-context 出现在 GitHub 行。
// upstream/ 源文件不改。
function pluginCardProductNameTransform() {
  return {
    name: 'native-plugin-card-product-name-transform',
    enforce: 'pre',
    transform(code, id) {
      if (!String(id).replace(/\\/g, '/').endsWith('/upstream/client/components/pluginInfo.tsx')) return null
      const from = "const nameText = PLUGIN_NAME + ' (v' + PLUGIN_VERSION + ')'"
      const to = "const nameText = t('adapt.productName') + ' (bdy-context v' + PLUGIN_VERSION + ')'"
      if (!code.includes(from)) {
        throw new Error('[native-plugin-card-product-name] nameText line not found; check upstream version')
      }
      return code.split(from).join(to)
    },
  }
}

// 构建期移除设置页的「系统提示词前缀 / 后缀」整块设置项：上游会把
// promptPrefix / promptSuffix 注入 DSH harness，但本看板没有 WorkBuddy /
// CodeBuddy 宿主注入接口，留着输入框只会让用户以为修改已经生效。整块 Group
// 连同 8 个语种字典里的 5 个死 key 一起在构建期删除，upstream/ 下的源文件
// 从不在磁盘上被修改；匹配失败直接报错，避免上游升级后静默失效。
function promptSettingsRemovalTransform() {
  const I18N_KEYS = /^\s*'settings\.(?:group\.prompt|promptHint|promptPrefix|promptSuffix|promptPlaceholder)':.*(?:\r?\n|$)/gm
  const I18N_FILE = /\/upstream\/client\/i18n(?:Zh|En|De|Es|Fr|Ja|Pt|Ru)\.ts$/
  return {
    name: 'native-prompt-settings-removal-transform',
    enforce: 'pre',
    transform(code, id) {
      const file = String(id).replace(/\\/g, '/')
      if (file.endsWith('/upstream/client/components/settingsCard.tsx')) {
        const out = code.replace(/<Group title=\{t\('settings\.group\.prompt'\)\}>[\s\S]*?<\/Group>\s*/, '')
        if (out === code) {
          throw new Error('[native-prompt-settings-removal] upstream prompt settings group not found; check upstream version')
        }
        return out
      }
      if (I18N_FILE.test(file)) {
        const out = code.replace(I18N_KEYS, '')
        if (out === code) {
          throw new Error('[native-prompt-settings-removal] prompt i18n keys not found in ' + file)
        }
        return out
      }
      return null
    },
  }
}

// 仅构建期改写显示身份：中文产品名设为“上下文看板”，其他界面语言由
// pluginCardProductNameTransform 读取各自翻译。代号 bdy-context 是技术标识，
// 任何语言下都不翻译，作为技能名、目录名和命令名保留。版本号随上游 dsh-context
// 发布同步，具体值取自 package.json。插件信息卡 GitHub 行指向本仓库 yushichadao/bdy-context，
// 便于上线后用户找到源码；原作者署名与移植说明仍在设置页、NOTICE.md 和 LICENSE
// 中保留。本项目不是 dsh-context 官方版本，也不表示获得上游背书。upstream/ 下的
// 文件从不在磁盘上被修改。
function identityTransform() {
  return {
    name: 'native-identity-transform',
    enforce: 'pre',
    transform(code, id) {
      const file = String(id).replace(/\\/g, '/')
      if (file.endsWith('/upstream/client/meta.ts')) {
        let out = code
        out = out.replace("export const PLUGIN_NAME = 'dsh-context'", "export const PLUGIN_NAME = '上下文看板'")
        out = out.replace(
          "typeof __DSH_CTX_VERSION__ === 'string' ? __DSH_CTX_VERSION__ : '0.0.0-dev'",
          "typeof __DSH_CTX_VERSION__ === 'string' ? __DSH_CTX_VERSION__ : '" + PKG_VERSION + "'",
        )
        out = out.replace(
          "typeof __DSH_CTX_REPO__ === 'string' ? __DSH_CTX_REPO__ : 'https://github.com/bowenliang123/dsh-context'",
          "typeof __DSH_CTX_REPO__ === 'string' ? __DSH_CTX_REPO__ : 'https://github.com/yushichadao/bdy-context'",
        )
        return out
      }
      return null
    },
  }
}

// Build-time only: add the source project's own pager control to the command
// panel. Upstream relies on an infinite older-page fill that never converges
// in a fixed host panel; the native shell serves bounded pages instead. The
// commandPanel.tsx file under upstream/ is never written to.
function commandPagerTransform() {
  return {
    name: 'native-command-pager-transform',
    enforce: 'pre',
    transform(code, id) {
      if (!String(id).replace(/\\/g, '/').endsWith('/upstream/client/components/commandPanel.tsx')) return null
      let out = code
      const importLine = "import { CommandListPager } from '../../../shims/commandPager.jsx'\n"
      if (!out.includes('CommandListPager')) out = importLine + out
      // The program rail renders `shownPrograms` directly, so page it here.
      const progImport = "import { ProgramListPager, useProgramPage } from '../../../shims/programPager.jsx'\n"
      if (!out.includes('useProgramPage')) out = progImport + out
      const shownLine = "    const shownPrograms = programs.filter(p => p.name === programPick || pq === '' || p.name.toLowerCase().includes(pq))"
      const shownPaged = "    const shownPrograms = useProgramPage(programs.filter(p => p.name === programPick || pq === '' || p.name.toLowerCase().includes(pq)))"
      if (out.includes(shownLine)) out = out.replace(shownLine, shownPaged)
      const eol = out.includes('\r\n') ? '\r\n' : '\n'
      // Put the pager AFTER .lc-cmd-progs-list, still inside the section. The
      // previous insertion left it inside the scrolling viewport, so it moved
      // with the rows instead of staying pinned to the card bottom.
      const progTail = /(\{shownPrograms\.length === 0 \? <div className="lc-cmd-prog-none">\{t\('cmds\.noMatch'\)\}<\/div> : null\})(\r?\n\s{12}<\/div>)(\r?\n\s{10}<\/div>)/
      if (progTail.test(out) && !out.includes('<ProgramListPager />')) {
        out = out.replace(progTail, (_m, emptyLine, listClose, secClose) => (
          emptyLine + listClose + eol + '            <ProgramListPager />' + secClose
        ))
      }
      // Put the pager INSIDE .lc-cmd-main (the right column). The previous
      // insertion point was the card root, which made the pager span the whole
      // card and appear under the left rail instead of under the command list.
      // Keep it after the rows in DOM order so Tab reaches them first.
      const tail = /(\r?\n\s{14}<\/div>\r?\n\s{12}\)\}\r?\n)(\s{10}<\/div>\r?\n\s{8}<\/div>\r?\n\s{6}<\/div>\r?\n\s{4}\)\r?\n\s{2}\}\))/
      if (tail.test(out) && !out.includes('<CommandListPager />')) {
        out = out.replace(tail, (_match, head, rest) => (
          head
          + '            <CommandListPager />' + eol
          + rest
        ))
      }
      return out
    },
  }
}

// Build-time only: add the unified numeric pager to the event and file list
// cards. The native shell serves one bounded page per list; upstream's
// viewport-measured virtual scroll never converges in the fixed host panel.
// contextView.tsx under upstream/ is never written to.
function listPagerTransform() {
  return {
    name: 'native-list-pager-transform',
    enforce: 'pre',
    transform(code, id) {
      if (!String(id).replace(/\\/g, '/').endsWith('/upstream/client/components/contextView.tsx')) return null
      let out = code
      const importLine = "import { ListPager } from '../../../shims/listPager.jsx'\n"
      if (!out.includes('ListPager')) out = importLine + out
      const eol = out.includes('\r\n') ? '\r\n' : '\n'
      const eventRe = /(\s*canEventFocus=\{canEventFocus\}\r?\n\s*\/>)/g
      out = out.replace(eventRe, (m) => m + eol + '              <ListPager listKey="events" label="事件列表分页" />')
      return out
    },
  }
}

// Build-time only: give every long context-browser list the same numeric
// pager the other lists use. Upstream renders every node in one unbounded
// virtual list; in the fixed host window that left no way to page and the
// bottom rows were simply clipped. Both the DNA flat list and each expanded
// category list get a pager. browser.tsx stays untouched on disk.
function browserPagerTransform() {
  return {
    name: 'native-browser-pager-transform',
    enforce: 'pre',
    transform(code, id) {
      if (!String(id).replace(/\\/g, '/').endsWith('/upstream/client/components/browser.tsx')) return null
      let out = code
      const importLine = "import { ListPager } from '../../../shims/listPager.jsx'\n"
      if (!out.includes('ListPager')) out = importLine + out
      // DNA mode: one flat list, paged under the card's fixed window.
      out = out.replace(
        /const flatScope = useSurfaceWindow\(scrollRef, \{\n(\s*)count: flatModel\.entries\.length,/,
        (_m, indent) => `const flatScope = useSurfaceWindow(scrollRef, {\n${indent}listKey: 'nodes',\n${indent}count: flatModel.entries.length,`,
      )
      // Category mode: one independent page state per expanded category, so
      // switching categories does not carry someone else's page number.
      out = out.replace(
        /const catScope = useSurfaceWindow\(scrollRef, \{\n(\s*)count: catCount,/,
        (_m, indent) => `const catScope = useSurfaceWindow(scrollRef, {\n${indent}listKey: catModel !== null ? 'browser:' + (catModel.kind === 'tools' ? 'tools' : openCat) : '',\n${indent}count: catCount,`,
      )
      if (!out.includes('listKey: \'nodes\'') || !out.includes('listKey: catModel')) return null
      // Put the pager INSIDE each expanded category body (.lc-br-body), at the
      // bottom of that green list — not at the card root below the scroll
      // window. The user explicitly wants it one level deeper, attached to the
      // dropdown it pages. DNA (flat) mode has no body, so keep one pager at
      // the end of .lc-br-flat for that branch. Page state follows openCat so
      // every dropdown keeps its own independent 50-per-page position.
      const bodyRe = /\{open \? <div className="lc-br-body" id=\{catBodyIdOf\(c\.key\)\}>\{catBody\(c\.key\)\}<\/div> : null\}/
      if (!bodyRe.test(out)) return null
      out = out.replace(bodyRe,
        "{open ? <div className=\"lc-br-body\" id={catBodyIdOf(c.key)}>"
        + "{catBody(c.key)}"
        + "<ListPager listKey={'browser:' + (c.key === 'tools' ? 'tools' : c.key)} label=\"上下文清单分页\" />"
        + "</div> : null}",
      )
      // Flat/DNA branch: keep a pager pinned to the end of the flat list.
      const flatTail = /(                \{flatCount === 0[\s\S]*?<\/div>\n              : null\}\n)(            <\/div>\n            \))/
      if (flatTail.test(out)) {
        out = out.replace(flatTail,
          "$1"
          + "                <ListPager listKey=\"nodes\" label=\"上下文清单分页\" />\n"
          + "$2")
      }
      return out
    },
  }
}

// Build-time only: inject the file-activity pager inside the FileCard root so
// it sits at the bottom of the card instead of beside it. fileCard.tsx under
// upstream/ is never written to.
function filePagerTransform() {
  return {
    name: 'native-file-pager-transform',
    enforce: 'pre',
    transform(code, id) {
      if (!String(id).replace(/\\/g, '/').endsWith('/upstream/client/components/fileCard.tsx')) return null
      let out = code
      const importLine = "import { ListPager } from '../../../shims/listPager.jsx'\n"
      if (!out.includes('ListPager')) out = importLine + out
      const eol = out.includes('\r\n') ? '\r\n' : '\n'
      // The lc-fa-list container closes right before the card root closes.
      const anchor = `          )}
        </div>
      </div>
    )
  })`
      const anchorCrLf = anchor.replace(/\n/g, eol)
      if (out.includes(anchorCrLf)) {
        out = out.replace(anchorCrLf,
          `          )}${eol}          <ListPager listKey="files" label="文件活动分页" />${eol}        </div>${eol}      </div>${eol}    )${eol}  })`)
      }
      return out
    },
  }
}

// Build-time only: WorkBuddy/CodeBuddy sessions routinely run into the
// hundreds of steps, so upstream's 100-step auto-overview would force every
// session into the "总览" trend chart on load. "总览" is a separate toggle from
// the step/turn granularity buttons, so it looked like the chart was stuck.
// Keep the manual 总览 control but stop the automatic jump. Upstream source is
// never written to.
function noAutoOverviewTransform() {
  return {
    name: 'native-no-auto-overview-transform',
    enforce: 'pre',
    transform(code, id) {
      if (!String(id).replace(/\\/g, '/').endsWith('/upstream/client/settings.ts')) return null
      let out = code
      out = out.replace("overviewAutoSteps: '100',", "overviewAutoSteps: 'off',")
      out = out.replace("state.overviewAutoSteps : '100'", "state.overviewAutoSteps : 'off'")
      return out === code ? null : out
    },
  }
}

// Build-time only: let an expanded context-browser row read the full text
// collected alongside the short preview. Upstream files stay untouched.
function fullNodeTransform() {
  return {
    name: 'native-full-node-transform',
    enforce: 'pre',
    transform(code, id) {
      if (!String(id).replace(/\\/g, '/').endsWith('/upstream/client/components/browserNodes.tsx')) return null
      const out = code.replace(
        /text=\{node\.text\} rich=\{rich\}/,
        'text={(node as SurfaceNode & { full?: string }).full ?? node.text} rich={rich}',
      )
      return out === code ? null : out
    },
  }
}

// Build-time only: tell the paged row-window shim which pager store each
// upstream list belongs to. Without the key the shim stays a pass-through.
function pagedWindowTransform() {
  return {
    name: 'native-paged-window-transform',
    enforce: 'pre',
    transform(code, id) {
      const file = String(id).replace(/\\/g, '/')
      let out = code
      if (file.endsWith('/upstream/client/components/events.tsx')) {
        out = out.replace(
          /const scope = useSurfaceWindow\(rootRef, \{\r?\n(\s*)count: sorted\.length/,
          (match, indent) => match.replace('count: sorted.length', "listKey: 'events'," + (out.includes('\r\n') ? '\r\n' : '\n') + indent + 'count: sorted.length'),
        )
      } else if (file.endsWith('/upstream/client/components/fileCard.tsx')) {
        out = out.replace(
          /const scope = useSurfaceWindow\(listRef, \{\r?\n(\s*)count: shown\.length/,
          (match, indent) => match.replace('count: shown.length', "listKey: 'files'," + (out.includes('\r\n') ? '\r\n' : '\n') + indent + 'count: shown.length'),
        )
      } else if (file.endsWith('/upstream/client/components/commandPanel.tsx')) {
        out = out.replace(
          /const scope = useSurfaceWindow\(listRef, \{\r?\n(\s*)count: shown\.length/,
          (match, indent) => match.replace('count: shown.length', "listKey: 'commands'," + (out.includes('\r\n') ? '\r\n' : '\n') + indent + 'count: shown.length'),
        )
      }
      return out === code ? null : out
    },
  }
}

// Build-time only: stop the virtual row window from writing scrollTop while
// the user is scrolling. Upstream's anchor compensation re-adds a delta when a
// newly rendered row is measured; at the bottom of a page that delta pulls the
// scroll position back down, so wheel-up looks like it keeps snapping back.
// Keep the compensation for forced layout/data updates (force === true), where
// it is needed to preserve the visual anchor. Upstream source is never edited.
function noScrollSnapBackTransform() {
  return {
    name: 'native-no-scroll-snap-back-transform',
    enforce: 'pre',
    transform(code, id) {
      const file = String(id).replace(/\\/g, '/')
      if (!file.endsWith('/upstream/client/components/useRowWindow.ts')) return null
      const before = 'if (previous !== null && previous.keys === keys && previous.leadingEl === leadingEl) {'
      const after = 'if (force && previous !== null && previous.keys === keys && previous.leadingEl === leadingEl) {'
      if (!code.includes(before)) return null
      return code.replace(before, after)
    },
  }
}

// Build-time only: split the upstream "toolCalls" token slice into two rows —
// "toolResults" (tool outputs replayed in the prompt) and "toolCalls" (call
// names/arguments). Upstream merges both into one Donut slice, which on
// agent-heavy sessions reads as a single ~80% block and looks like a broken
// Build-time only: give the "其他开销" timing slice a hover explanation.
// Upstream ships the bare label with no tooltip, so users see an unexplained
// percentage. The tip defines it as the leftover active time not attributed to
// model wait / thinking / reply / tool args / tool execution (e.g. thinking
// between turns, system overhead). Source files under upstream/ stay untouched.
function timingOtherTipTransform() {
  const repl = (code, pairs) => {
    let out = code
    for (const [from, to] of pairs) {
      if (!out.includes(from)) continue
      out = out.split(from).join(to)
    }
    return out
  }
  return {
    name: 'native-timing-other-tip-transform',
    enforce: 'pre',
    transform(code, id) {
      const file = String(id).replace(/\\/g, '/')
      if (file.endsWith('/upstream/client/i18nZh.ts')) {
        return repl(code, [[
          "  'timing.other': '其他开销',",
          "  'timing.other': '其他开销',\n  'timing.otherTip': '活跃时长中未归入模型等待、思考、回复、工具参数与工具执行的剩余时间，例如轮次之间的停顿与系统开销。',",
        ]])
      }
      if (file.endsWith('/upstream/client/components/statsTiming.tsx')) {
        return repl(code, [[
          "      { slice: otherSlice, ring: other },",
          "      { slice: otherSlice, ring: other, tip: t('timing.otherTip') },",
        ]])
      }
      return null
    },
  }
}

// statistic. Splitting makes the composition legible. Source files under
// upstream/ are never written to.
function tokenSplitTransform() {
  const repl = (code, pairs) => {
    let out = code
    for (const [from, to] of pairs) {
      if (!out.includes(from)) continue
      out = out.split(from).join(to)
    }
    return out
  }
  return {
    name: 'native-token-split-transform',
    enforce: 'pre',
    transform(code, id) {
      const file = String(id).replace(/\\/g, '/')
      if (file.endsWith('/upstream/shared/categories.ts')) {
        const out = repl(code, [
          ["export const RING_ORDER: readonly string[] = ['system', 'tools', 'user', 'inject', 'skill', 'toolCalls', 'thinking', 'answers']",
           "export const RING_ORDER: readonly string[] = ['system', 'tools', 'user', 'inject', 'skill', 'toolResults', 'toolCalls', 'thinking', 'answers']"],
          ["  toolCalls: CAT_COLOR.tool,",
           "  toolResults: CAT_COLOR.tool,\n  toolCalls: 'var(--color-blue-500)',"],
          ["    ...parts.map(p => p.key === 'tool' ? { ...p, key: 'toolCalls', value: promptToolResults + promptCalls + outCalls } : p),",
           "    ...parts.map(p => p.key === 'tool' ? { ...p, key: 'toolResults', value: promptToolResults } : p),\n    { key: 'toolCalls', color: 'var(--color-blue-500)', value: promptCalls + outCalls },"],
        ])
        return out === code ? null : out
      }
      if (file.endsWith('/upstream/client/components/tokenRows.ts')) {
        const out = repl(code, [
          ["  toolCalls: 'tokens.toolCalls',",
           "  toolResults: 'tokens.toolResults',\n  toolCalls: 'tokens.toolCalls',"],
          ["  toolCalls: 'tokens.toolCallsTip',",
           "  toolResults: 'tokens.toolResultsTip',\n  toolCalls: 'tokens.toolCallsTip',"],
        ])
        return out === code ? null : out
      }
      if (file.endsWith('/upstream/client/i18nZh.ts')) {
        const out = repl(code, [
          ["  'tokens.toolCalls': '工具调用',",
           "  'tokens.toolResults': '工具结果',\n  'tokens.toolResultsTip': '工具返回的全部内容在提示词中重放所占的 token，含每一轮被重新带入的历史工具输出；不含调用名称与参数（见“工具调用”）和模型回复。',\n  'tokens.toolCalls': '工具调用',"],
          ["  'tokens.toolCallsTip': '工具调用统计的内容：\\n• 调用名称与参数：提示词中重放的 + 输出中生成的\\n• 工具结果：工具返回的全部内容\\n不含模型回复正文与模型思考；工具定义单独统计。',",
           "  'tokens.toolCallsTip': '工具调用统计的内容：\\n• 调用名称与参数：提示词中重放的 + 输出中生成的\\n不含模型回复正文、模型思考与工具结果（见“工具结果”）；工具定义单独统计。',"],
        ])
        return out === code ? null : out
      }
      return null
    },
  }
}

// Build-time only: adapt the "当前上下文" card's segment breakdown to the
// five categories WorkBuddy / CodeBuddy itself shows in its "上下文用量"
// popover — 系统提示词 / 工具及子智能体 / 对话消息 / 连接器及 MCP / 技能.
// The app computes those from an in-memory `usageByCategory` that is never
// persisted, so an exact read is impossible from an external process. Instead
// remap the collector's own prompt-side token fields into the same five-bucket
// schema, keep the authoritative DB total, and show each slice as a share of
// the window (WB's convention) rather than of the used total. Only the current
// card is touched; the Token ring chart keeps upstream's own categories.
// Upstream sources on disk are never written to.
function wbContextBreakdownTransform() {
  const repl = (code, pairs) => {
    let out = code
    for (const [from, to] of pairs) {
      if (!out.includes(from)) continue
      out = out.split(from).join(to)
    }
    return out
  }
  return {
    name: 'native-wb-context-breakdown-transform',
    enforce: 'pre',
    transform(code, id) {
      const file = String(id).replace(/\\/g, '/')
      const targeted = file.endsWith('/upstream/client/headline.ts')
        || file.endsWith('/upstream/client/components/currentComposition.tsx')
        || file.endsWith('/upstream/client/components/stackedBar.tsx')
        || file.endsWith('/upstream/client/wire.ts')
        || file.endsWith('/upstream/client/components/settingsCard.tsx')
      if (!targeted) return null
      // Upstream sources use CRLF: normalise to LF for matching, restore after.
      const crlf = code.includes('\r\n')
      const src = crlf ? code.replace(/\r\n/g, '\n') : code
      let out = src
      if (file.endsWith('/upstream/client/wire.ts')) {
        // Preserve the collector's WB five-bucket weights through the wire
        // parser so headlineOf can prefer them over the seven-class guess.
        out = repl(out, [
          [
            '  return { systemTokens, toolsTokens, messageTokens }',
            '  return { systemTokens, toolsTokens, messageTokens, categoryWeights: asRecord(data.categoryWeights) }',
          ],
        ])
      } else if (file.endsWith('/upstream/client/headline.ts')) {
        out = repl(out, [
          [
            "  const parts = anchoredParts(\n    officialParts(current, breakdown),\n    occupancyTokens !== null && tokens > 0 ? tokens : null,\n  )",
            [
              '  // WorkBuddy five-bucket view, built self-contained from the collector\'s',
              '  // own real category token fields. The upstream helper chain is bypassed',
              '  // because its re-anchoring zeroed system/skill and over-inflated the',
              '  // conversation bucket. Scale the five raw buckets to the authoritative',
              '  // occupancy total with largest-remainder conservation so the sum is exact.',
              '  const wbNum = (v: unknown): number => typeof v === \'number\' && Number.isFinite(v) && v > 0 ? v : 0',
              '  const cw = breakdown?.categoryWeights as Record<string, number> | undefined | null',
              '  const hasCw = !!cw && (wbNum(cw.systemPrompt) + wbNum(cw.conversation) + wbNum(cw.tools) + wbNum(cw.mcp) + wbNum(cw.skills)) > 0',
              '  const rawWb: Record<string, number> = hasCw ? {',
              '    systemPrompt: wbNum(cw!.systemPrompt),',
              '    tools: wbNum(cw!.tools),',
              '    conversation: wbNum(cw!.conversation),',
              '    mcp: wbNum(cw!.mcp),',
              '    skills: wbNum(cw!.skills),',
              '  } : {',
              '    systemPrompt: wbNum(current.system),',
              '    tools: wbNum(current.tools),',
              '    conversation: wbNum(current.user) + wbNum(current.assistant) + wbNum(current.tool),',
              '    mcp: wbNum(current.inject),',
              '    skills: wbNum(current.skill),',
              '  }',
              '  const wbKeys = [\'systemPrompt\', \'tools\', \'conversation\', \'mcp\', \'skills\']',
              '  const wbTarget = tokens > 0 ? tokens : current.total',
              '  const wbSum = wbKeys.reduce((a, k) => a + rawWb[k], 0)',
              '  const wbVal: Record<string, number> = {}',
              '  if (wbSum > 0 && wbTarget > 0) {',
              '    let assigned = 0',
              '    const wbrest: { k: string; r: number }[] = []',
              '    for (const k of wbKeys) {',
              '      const exact = rawWb[k] / wbSum * wbTarget',
              '      wbVal[k] = Math.floor(exact)',
              '      assigned += wbVal[k]',
              '      wbrest.push({ k, r: exact - Math.floor(exact) })',
              '    }',
              '    wbrest.sort((a, b) => b.r - a.r)',
              '    let wbLeft = wbTarget - assigned',
              '    for (let i = 0; i < wbLeft; i++) wbVal[wbrest[i % wbrest.length].k] += 1',
              '  } else {',
              '    for (const k of wbKeys) wbVal[k] = 0',
              '  }',
              '  const parts: PartsPart[] = [',
              '    { key: \'systemPrompt\', color: \'var(--color-indigo-500)\', value: wbVal.systemPrompt, raw: wbVal.systemPrompt, label: \'系统提示词\' },',
              '    { key: \'tools\', color: \'var(--color-amber-500)\', value: wbVal.tools, raw: wbVal.tools, label: \'工具及子智能体\' },',
              '    { key: \'conversation\', color: \'var(--color-blue-500)\', value: wbVal.conversation, raw: wbVal.conversation, label: \'对话消息\' },',
              '    { key: \'mcp\', color: \'var(--color-purple-500)\', value: wbVal.mcp, raw: wbVal.mcp, label: \'连接器及 MCP\' },',
              '    { key: \'skills\', color: \'var(--color-orange-500)\', value: wbVal.skills, raw: wbVal.skills, label: \'技能\' },',
              '  ]',
            ].join('\n'),
          ],
        ])
      } else if (file.endsWith('/upstream/client/components/currentComposition.tsx')) {
        out = repl(out, [
          [
            '        <Legend parts={head.parts} hoverKey={props.hoverKey} onHoverKey={props.onHoverKey} />',
            '        <Legend parts={head.parts} denom={head.window} hoverKey={props.hoverKey} onHoverKey={props.onHoverKey} />',
          ],
        ])
      } else if (file.endsWith('/upstream/client/components/stackedBar.tsx')) {
        out = repl(out, [
          ['  delta?: boolean\n}\n\nexport function makeLegend', '  delta?: boolean\n  denom?: number\n}\n\nexport function makeLegend'],
          ["                  'aria-label': `${catLabel(p.key)} ${fmt(count)}`,", "                  'aria-label': `${p.label ?? catLabel(p.key)} ${fmt(count)}`,"],
          ['              <span className="lc-chip-label">{catLabel(p.key)}</span>', '              <span className="lc-chip-label">{p.label ?? catLabel(p.key)}</span>'],
          ['                {props.delta !== true && total > 0 ? <em>{`${Math.round(count / total * 100)}%`}</em> : null}',
           '                {props.delta !== true && (props.denom ?? total) > 0 ? <em>{`${(count / (props.denom ?? total) * 100).toFixed(1)}%`}</em> : null}'],
        ])
      } else if (file.endsWith('/upstream/client/components/settingsCard.tsx')) {
        // Repurpose the placement row (meaningless in a standalone dashboard)
        // into a live-data-read privacy switch. Still persists via
        // defaultPlacement ('all' = read live, 'hide' = snapshot only).
        out = repl(out, [
          ['          label={t(\'settings.placement\')}', '          label={t(\'settings.liveRead\')}'],
          ['          value={state.placement}', "          value={state.placement === 'hide' ? 'off' : 'on'}"],
          [
            '            { id: \'all\', label: t(\'placement.all\') },\n            { id: \'tab\', label: t(\'placement.tab\') },\n            { id: \'sidebar\', label: t(\'placement.sidebar\') },\n            { id: \'hide\', label: t(\'placement.hide\') },',
            '            { id: \'on\', label: t(\'placement.liveOn\') },\n            { id: \'off\', label: t(\'placement.liveOff\') },',
          ],
          ['          onPick={(id) => { set?.(\'defaultPlacement\', id) }}', "          onPick={(id) => { set?.('defaultPlacement', id === 'off' ? 'hide' : 'all') }}"],
        ])
      }
      if (out === src) return null
      return crlf ? out.replace(/\n/g, '\r\n') : out
    },
  }
}

// Build-time only: fleet detail buttons must reach the native sub-agent view.
// Upstream files stay untouched; their three buttons already carry the right
// agent id, so we only wire the filter/open controls to the host bridge.
function agentJumpTransform() {
  return {
    name: 'native-agent-jump-transform',
    enforce: 'pre',
    transform(code, id) {
      const file = String(id).replace(/\\/g, '/')
      if (!file.endsWith('/upstream/client/components/commsEvent.tsx')
        && !file.endsWith('/upstream/client/components/pulseEvents.tsx')
        && !file.endsWith('/upstream/client/components/missionPulse.tsx')) return null
      let out = code
      out = out.replace(
        'onClick={() => { props.onSelect(person.id) }}',
        'onClick={() => { props.onSelect(person.id); window.__bdyOpenAgent?.(person.id) }}',
      )
      out = out.replace(
        'onClick={() => { props.onSelect(to.id) }}',
        'onClick={() => { props.onSelect(to.id); window.__bdyOpenAgent?.(to.id) }}',
      )
      // In this native shell all three fleet-detail actions ("只看该 Agent",
      // sidebar pane, open) are bridged to the same openAgentView. Keep only
      // the labelled filter button; drop the two redundant icon buttons.
      // Upstream source stays untouched — this is build-time only.
      if (file.endsWith('/commsEvent.tsx')) {
        out = out.replace(
          /\s*\{!person\.self && person\.role !== 'other' \? \(\s*<>\s*<button[\s\S]*?IconPanelLeftOutlineRegular[\s\S]*?<\/button>\s*<button[\s\S]*?IconRightUpOutlineRegular[\s\S]*?<\/button>\s*<\/>\s*\) : null\}/,
          '',
        )
      }
      if (file.endsWith('/pulseEvents.tsx')) {
        out = out.replace(
          /\{delegation\.mode !== 'external' \? \(\s*<>\s*<button[\s\S]*?IconPanelLeftOutlineRegular[\s\S]*?<\/button>\s*<button[\s\S]*?IconRightUpOutlineRegular[\s\S]*?<\/button>\s*<\/>\s*\) : null\}/,
          '',
        )
      }
      if (file.endsWith('/missionPulse.tsx')) {
        // 任务负责人展开区里"在系统中打开"(onOpen) 和"打开会话"(onEnter)
        // 在本原生壳里都桥到同一个 openAgentView。按 commsEvent/pulseEvents
        // 的既有口径合并成一个：删掉误导性且冗余的 onOpen，只留"打开会话"。
        out = out.replace(
          '                                    <button type="button" onClick={() => { props.onOpen(owner.id) }}><IconPanelLeftOutlineRegular size={11} />{t(\'fleet.openSidebar\')}</button>\n',
          '',
        )
      }
      return out === code ? null : out
    },
  }
}

// 构建期只改加载中间态的空态表达，不动 upstream/ 源文件。
// 上游在 pending 时先渲染几乎没有可见内容的细骨架，且把所有尚未加载详情的
// Agent 归到"安静 Agent"虚线框里，看起来像"数据缺失/布局坏掉"。这里：
//   1) 任务列表按 visibleItems 判断空态，筛选后没有条目时直接显示空态；
//   2) pending 最多展示 8 秒骨架，防止 family.pending 永久挂起；
//   3) 时间线骨架和任务骨架附一句可见的"正在载入编队详情"，让中间态可解释。
function fleetLoadingStateTransform() {
  return {
    name: 'native-fleet-loading-state-transform',
    enforce: 'pre',
    transform(code, id) {
      const file = String(id).replace(/\\/g, '/')
      if (file.endsWith('/upstream/client/components/missionPulse.tsx')) {
        let out = code.replace(
          '  const pendingRevealRef = useRef<string | null>(null)\n',
          `  const pendingRevealRef = useRef<string | null>(null)\n` +
          `  const [pendingGrace, setPendingGrace] = useState(true)\n` +
          `  useEffect(() => {\n` +
          `    setPendingGrace(true)\n` +
          `    if (props.pending !== true) return undefined\n` +
          `    const timer = window.setTimeout(() => setPendingGrace(false), 8000)\n` +
          `    return () => window.clearTimeout(timer)\n` +
          `  }, [props.pending])\n`,
        )
        out = out.replace(
          ') : props.pending === true ? (\n        <SkeletonRows rows={5} className="lc-pulse-tasks-skel" />',
          ') : props.pending === true && pendingGrace && props.visibleItems.length > 0 ? (\n' +
          '        <div className="lc-pulse-tasks-skel lc-pulse-loading-note">正在载入编队详情…<SkeletonRows rows={5} /></div>',
        )
        out = out.replace(
          "t('fleet.pulse.workSub', { shown: shownItems.length, total: props.items.length })",
          "t('fleet.pulse.workSub', { shown: shownItems.length, total: props.visibleItems.length })",
        )
        return out === code ? null : out
      }
      if (file.endsWith('/upstream/client/components/pulseTimeline.tsx')) {
        const out = code.replace(
          '<div className="lc-pulse-timeline-loading" aria-hidden="true"><SkeletonRows rows={6} /></div>',
          '<div className="lc-pulse-timeline-loading"><span className="lc-pulse-loading-note">正在载入编队详情…</span><SkeletonRows rows={6} /></div>',
        )
        if (out !== code) return out
      }
      // 采集器按需写详情文件，短暂缺文件时上游会显示"加载失败，点击重试"，
      // 让人误以为数据丢了。改成中性措辞：真失败时也仍然可点重试。
      if (file.endsWith('/upstream/client/i18nZh.ts')) {
        return code.replace(
          "'detail.loadFailed': '历史数据加载失败，点击重试',",
          "'detail.loadFailed': '历史详情尚未就绪或读取失败，点击重试',",
        )
      }
      return null
    },
  }
}

// Build-time only: the date picker's body portal is replaced with an inline
// panel anchored to its trigger, so it cannot drift when a card scrolls. The
// upstream file under upstream/ is never written to.
function nativePopoverTransform() {
  return {
    name: 'native-popover-transform',
    enforce: 'pre',
    transform(code, id) {
      if (!String(id).replace(/\\/g, '/').endsWith('/upstream/client/components/dateRange.tsx')) return null
      let out = code
      out = out.replace('{grid === null ? null : createPortal(', '{grid === null ? null : (')
      out = out.replace('          </div>,\n          document.body,\n        )}', '          </div>\n        )}')
      out = out.replace(`            style={shown === null
              ? { left: 0, top: 0, visibility: 'hidden' }
              : { left: shown.left, top: shown.top }}`, "            style={{ visibility: shown === null ? 'hidden' : 'visible' }}")
      return out === code ? null : out
    },
  }
}

// Build-time only: drop the upstream maxHeight cap on the browser column so
// the shell can grow the browser window to match the timeline card below it.
// The file-activity card stays in the upstream belowFold row next to events.
function columnFillTransform() {
  return {
    name: 'native-column-fill-transform',
    enforce: 'pre',
    transform(code, id) {
      const file = String(id).replace(/\\/g, '/')
      if (!file.endsWith('/upstream/client/components/contextView.tsx')) return null
      const oldBrowser = `          <div
            ref={browserRef}
            className="lc-col lc-col-browser flex-1 min-w-[min(360px,100%)]"
            style={browserCap !== null ? { maxHeight: browserCap } : undefined}
          >{browserMounted ? browserCard : <Skeletons.Browser />}</div>`
      const newBrowser = `          <div
            ref={browserRef}
            className="lc-col lc-col-browser flex-1 min-w-[min(360px,100%)]"
          >{browserMounted ? browserCard : <Skeletons.Browser />}</div>`
      let out = code
      if (out.includes(oldBrowser)) out = out.replace(oldBrowser, newBrowser)
      // The browser cap is no longer applied as an inline maxHeight: card
      // bottoms are aligned by CSS stretch. Keep the upstream code untouched
      // on disk, but drop the resize observer here — it only re-measured rows
      // and re-rendered the whole browser card on every window resize.
      const oldObserver = `    useEffect(() => {
      const col = leftColRef.current
      if (col === null || typeof ResizeObserver !== 'function') return
      const observer = new ResizeObserver(syncBrowserCap)
      observer.observe(col)
      for (const el of col.querySelectorAll(':scope > .lc-card')) observer.observe(el)
      return () => { observer.disconnect() }
    }, [sidebarVisible, syncBrowserCap])`
      const newObserver = `    // Native shell aligns the row with CSS stretch; the upstream measuring
    // observer is removed at build time to keep window resizing immediate.`
      if (out.includes(oldObserver)) out = out.replace(oldObserver, newObserver)
      return out === code ? null : out
    },
  }
}

// The vendored upstream i18n still mentions DeepSeek Harness / dsh-context in
// five help strings that remain reachable from the native shell. Replace them
// by key at build time so upstream sources stay untouched.
function upstreamBrandTransform() {
  const TEXT = {
    Zh: {
      'fleet.membership': '会话关系',
      'fleet.role.lead': '父会话',
      'fleet.role.teammate': '子会话',
      'fleet.tasks.ownerTip': '高亮该会话',
      'fleet.tasks.agentBox': '任务负责人',
      'balance.title': 'WorkBuddy / CodeBuddy 积分余额',
      'gate.title': '请更新 WorkBuddy 或 CodeBuddy 版本',
      'gate.body': '上下文看板支持 WorkBuddy / CodeBuddy v{minimum} 或更新版本。',
      'stats.costTipDeepseek': 'Token 统计：“估算”由本地按约 4 字符 ≈ 1 token 推算；“实际”直接读取会话中记录的模型用量。',
      'timing.tpsTip': '输出速度（TPS）：累计解码输出 tokens ÷ 累计解码时长，与会话统计同口径。',
      'attach.imageTokensTip': '按本地图片尺寸换算（单图上限 {cap} tokens）估算的 token 消耗',
      'ov.fold.unreadableTip': '这些会话日志暂不可读，补算已跳过；数据源恢复后会自动重试',
    },
    En: {
      'fleet.membership': 'Session role',
      'fleet.role.lead': 'Parent session',
      'fleet.role.teammate': 'Subagent',
      'fleet.tasks.ownerTip': 'Highlight this session',
      'fleet.tasks.agentBox': 'Task owner',
      'balance.title': 'WorkBuddy / CodeBuddy Credits',
      'gate.title': 'Update WorkBuddy or CodeBuddy',
      'gate.body': 'Context Board supports WorkBuddy / CodeBuddy v{minimum} or newer.',
      'stats.costTipDeepseek': 'Token counts: “Estimated” is computed locally at about 4 characters per token; “Actual” is read directly from usage recorded in sessions.',
      'timing.tpsTip': 'Output speed (TPS): summed decoded output tokens over summed decode time, using the same pairing as session stats.',
      'attach.imageTokensTip': 'Estimated token cost from local image-size conversion ({cap}-token cap per image)',
      'ov.fold.unreadableTip': 'These session logs are not readable right now, so folding skips them; they will be retried automatically once the data source recovers.',
    },
    Ja: {
      'fleet.membership': 'セッション関係',
      'fleet.role.lead': '親セッション',
      'fleet.role.teammate': 'サブセッション',
      'fleet.tasks.ownerTip': 'このセッションを強調',
      'fleet.tasks.agentBox': 'タスク担当',
      'balance.title': 'WorkBuddy / CodeBuddy 残高',
      'gate.title': 'WorkBuddy または CodeBuddy を更新してください',
      'gate.body': 'コンテキスト看板は WorkBuddy / CodeBuddy v{minimum} 以降をサポートします。',
      'stats.costTipDeepseek': 'Token 集計：「推定」は約 4 文字 ≈ 1 Token としてローカルで算出し、「実測」はセッションに記録されたモデル使用量を読み取ります。',
      'timing.tpsTip': '出力速度（TPS）：累計デコード出力 Token ÷ 累計デコード時間。セッション統計と同じ基準です。',
      'attach.imageTokensTip': 'ローカルの画像サイズ換算（1 画像あたり上限 {cap} Token）による推定 Token 消費',
      'ov.fold.unreadableTip': 'これらのセッションログは現在読み取れないため、補算をスキップしました。データソースが復旧すると自動で再試行されます。',
    },
    Es: {
      'fleet.membership': 'Relación de sesión',
      'fleet.role.lead': 'Sesión principal',
      'fleet.role.teammate': 'Subsesión',
      'fleet.tasks.ownerTip': 'Resaltar esta sesión',
      'fleet.tasks.agentBox': 'Responsable de la tarea',
      'balance.title': 'Saldo de WorkBuddy / CodeBuddy',
      'gate.title': 'Actualiza WorkBuddy o CodeBuddy',
      'gate.body': 'Context Board admite WorkBuddy / CodeBuddy v{minimum} o posterior.',
      'stats.costTipDeepseek': 'Recuento de tokens: «Estimado» se calcula localmente a unos 4 caracteres ≈ 1 token; «Real» se lee del uso registrado en las sesiones.',
      'timing.tpsTip': 'Velocidad de salida (TPS): tokens de salida decodificados acumulados divididos por el tiempo de decodificación acumulado, con la misma correspondencia que las estadísticas de sesión.',
      'attach.imageTokensTip': 'Coste estimado en tokens según la conversión local de tamaño de imagen (límite de {cap} tokens por imagen)',
      'ov.fold.unreadableTip': 'Estos registros de sesión no se pueden leer ahora, así que el cálculo los omite; se reintentarán automáticamente cuando la fuente de datos se recupere.',
    },
    Fr: {
      'fleet.membership': 'Rôle de la session',
      'fleet.role.lead': 'Session parente',
      'fleet.role.teammate': 'Sous-session',
      'fleet.tasks.ownerTip': 'Mettre cette session en évidence',
      'fleet.tasks.agentBox': 'Responsable de la tâche',
      'balance.title': 'Solde WorkBuddy / CodeBuddy',
      'gate.title': 'Mettez à jour WorkBuddy ou CodeBuddy',
      'gate.body': 'Context Board prend en charge WorkBuddy / CodeBuddy v{minimum} ou une version ultérieure.',
      'stats.costTipDeepseek': 'Comptage des tokens : « Estimation » est calculé localement à environ 4 caractères ≈ 1 jeton ; « Réel » est lu directement dans l’utilisation enregistrée dans les sessions.',
      'timing.tpsTip': 'Vitesse de sortie (TPS) : somme des tokens de sortie décodés divisée par la somme des temps de décodage, avec le même appariement que les statistiques de session.',
      'attach.imageTokensTip': 'Coût estimé en tokens selon la conversion locale de la taille de l’image (plafond de {cap} tokens par image)',
      'ov.fold.unreadableTip': 'Ces journaux de session ne sont pas lisibles pour le moment ; le calcul les ignore et les réessaiera automatiquement lorsque la source de données sera rétablie.',
    },
    De: {
      'fleet.membership': 'Sitzungsrolle',
      'fleet.role.lead': 'Übersitzung',
      'fleet.role.teammate': 'Untersitzung',
      'fleet.tasks.ownerTip': 'Diese Sitzung hervorheben',
      'fleet.tasks.agentBox': 'Aufgabenverantwortlicher',
      'balance.title': 'WorkBuddy / CodeBuddy Guthaben',
      'gate.title': 'WorkBuddy oder CodeBuddy aktualisieren',
      'gate.body': 'Context Board unterstützt WorkBuddy / CodeBuddy v{minimum} oder neuer.',
      'stats.costTipDeepseek': 'Token-Zählung: „Geschätzt“ wird lokal mit etwa 4 Zeichen ≈ 1 Token berechnet; „Tatsächlich“ wird direkt aus der in Sitzungen gespeicherten Nutzung gelesen.',
      'timing.tpsTip': 'Ausgabegeschwindigkeit (TPS): summierte dekodierte Ausgabe-Tokens dividiert durch summierte Dekodierzeit, mit derselben Paarung wie in den Sitzungsstatistiken.',
      'attach.imageTokensTip': 'Geschätzte Token-Kosten durch lokale Bildgrößenumrechnung (max. {cap} Tokens pro Bild)',
      'ov.fold.unreadableTip': 'Diese Sitzungsprotokolle sind derzeit nicht lesbar; die Berechnung überspringt sie und versucht es nach Wiederherstellung der Datenquelle automatisch erneut.',
    },
    Ru: {
      'fleet.membership': 'Роль сеанса',
      'fleet.role.lead': 'Родительский сеанс',
      'fleet.role.teammate': 'Дочерняя сессия',
      'fleet.tasks.ownerTip': 'Выделить этот сеанс',
      'fleet.tasks.agentBox': 'Ответственный за задачу',
      'balance.title': 'Баланс WorkBuddy / CodeBuddy',
      'gate.title': 'Обновите WorkBuddy или CodeBuddy',
      'gate.body': 'Context Board поддерживает WorkBuddy / CodeBuddy v{minimum} или новее.',
      'stats.costTipDeepseek': 'Подсчёт токенов: «Оценка» вычисляется локально из расчёта примерно 4 символа ≈ 1 токен; «Фактически» читается из данных об использовании, записанных в сессиях.',
      'timing.tpsTip': 'Скорость вывода (TPS): сумма декодированных выходных токенов, делённая на суммарное время декодирования, по той же схеме, что и в статистике сессий.',
      'attach.imageTokensTip': 'Оценка стоимости токенов по локальному пересчёту размера изображения (не более {cap} токенов на изображение)',
      'ov.fold.unreadableTip': 'Эти журналы сеансов сейчас недоступны для чтения, поэтому расчёт пропускает их; после восстановления источника данных попытка повторится автоматически.',
    },
    Pt: {
      'fleet.membership': 'Relação da sessão',
      'fleet.role.lead': 'Sessão principal',
      'fleet.role.teammate': 'Subssessão',
      'fleet.tasks.ownerTip': 'Destacar esta sessão',
      'fleet.tasks.agentBox': 'Responsável pela tarefa',
      'balance.title': 'Saldo WorkBuddy / CodeBuddy',
      'gate.title': 'Atualize o WorkBuddy ou o CodeBuddy',
      'gate.body': 'O Context Board é compatível com WorkBuddy / CodeBuddy v{minimum} ou mais recente.',
      'stats.costTipDeepseek': 'Contagem de tokens: “Estimado” é calculado localmente a cerca de 4 caracteres ≈ 1 token; “Real” é lido diretamente do uso registrado nas sessões.',
      'timing.tpsTip': 'Velocidade de saída (TPS): total de tokens de saída decodificados dividido pelo tempo total de decodificação, com o mesmo emparelhamento das estatísticas de sessão.',
      'attach.imageTokensTip': 'Custo estimado de tokens pela conversão local de tamanho de imagem (limite de {cap} tokens por imagem)',
      'ov.fold.unreadableTip': 'Estes registros de sessão não podem ser lidos agora, então o cálculo os ignora; eles serão tentados novamente automaticamente quando a fonte de dados for restaurada.',
    },
  }
  const escapeRegExp = (value) => String(value).replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  return {
    name: 'native-upstream-brand-transform',
    enforce: 'pre',
    transform(code, id) {
      const m = /\/upstream\/client\/i18n(Zh|En|Ja|Es|Fr|De|Ru|Pt)\.ts$/.exec(String(id).replace(/\\/g, '/'))
      if (!m) return null
      const table = TEXT[m[1]]
      if (!table) return null
      let out = code
      for (const [key, value] of Object.entries(table)) {
        const re = new RegExp(`(^  '${escapeRegExp(key)}':\\s*)(['"])([^\\r\\n]*?)(\\2)(,?)$`, 'm')
        if (!re.test(out)) throw new Error('native-upstream-brand-transform: i18n' + m[1] + ' ' + key + ' anchor missing')
        const escaped = String(value).replace(/\\/g, '\\\\').replace(/'/g, "\\'")
        out = out.replace(re, (_all, prefix, quote, _old, _quote, comma) => `${prefix}${quote}${escaped}${quote}${comma}`)
      }
      return out === code ? null : out
    },
  }
}

const PLUGINS = [identityTransform(), nativePopoverTransform(), agentJumpTransform(), sessionTimeTransform(), timingTipTransform(), overviewTimeTipTransform(), formatTimezoneTransform(), eventIconTransform(), sidebarPreviewLabelTransform(), tokenFooterTransform(), upstreamBrandTransform(), creditsTransform(), creditsTextTransform(), updateNoticeTransform(), workbuddyRecomTransform(), pluginCardIdentityTransform(), pluginCardProductNameTransform(), promptSettingsRemovalTransform(), fleetLoadingStateTransform(), tokenSplitTransform(), timingOtherTipTransform(), wbContextBreakdownTransform(), commandPagerTransform(), listPagerTransform(), browserPagerTransform(), filePagerTransform(), noAutoOverviewTransform(), fullNodeTransform(), pagedWindowTransform(), noScrollSnapBackTransform(), columnFillTransform(), react(), tailwindcss()]

export default defineConfig({
  plugins: PLUGINS.map(tracked).concat([transformAudit(), staleAssetCleanup()]),
  // 浏览器侧需要版本兜底的地方（如静态快照的 /version）从这里取，
  // 与界面角标、package.json 共用一个来源，不再各自写死。
  define: { __BDY_VERSION__: JSON.stringify(PKG_VERSION) },
  resolve: {
    alias: [
      { find: 'native-active-time', replacement: shim('activeTime.js') },
      { find: '@deepseek-ai/dsh-client-ui-primitives', replacement: shim('primitives.jsx') },
      { find: '@deepseek-ai/dsh-util-workspace-path', replacement: shim('workspacePath.js') },
      { find: '@deepseek-ai/dsh-session-projection/types', replacement: shim('cordis.js') },
      { find: '@deepseek-ai/dsh-session-projection', replacement: shim('cordis.js') },
      { find: '@deepseek-ai/cordis', replacement: shim('cordis.js') },
      { find: 'simple-icons', replacement: shim('simpleIcons.js') },
      // Credits boundary: upstream imports stay verbatim; only the resolved
      // cost module is swapped so money renders as WorkBuddy / CodeBuddy credits.
      { find: /^\.\.\/cost$/, replacement: shim('cost.js') },
      { find: /^\.\/cost$/, replacement: shim('cost.js') },
      // Paging layer: upstream still filters/sorts the full dataset; only the
      // rendered row window is limited to the active page.
      { find: /^\.\/useRowWindow$/, replacement: shim('pagedRowWindow.jsx') },
    ],
  },
  build: {
    outDir: 'dist/web',
    // 不用 emptyOutDir：那样会连当前产物一起删。构建结束后由
    // staleAssetCleanup() 按白名单逐个清理旧 hash 文件，Shiki 语言包保留。
    emptyOutDir: false,
    chunkSizeWarningLimit: 4000,
  },
  server: { host: '127.0.0.1' },
})
