// @deepseek-ai/dsh-client-ui-primitives 的最小替身。
// 上游源码与 CSS 文件保持原样，只替换这个私有依赖边界。
// 上游采用 Apache-2.0，见 upstream/LICENSE。

import React, { createElement as h, useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react'
import { ARTWORK } from './iconArtwork.jsx'
// Real syntax highlighting from the upstream dsh-client-ui-primitives source,
// ported verbatim (shims/highlight.ts). The previous stub returned no spans,
// so the upstream command panel rendered commands as plain text. This wires
// the same shiki-backed highlighter the DSH host injects into the original.
import { grammarLoadCount, highlightLines, subscribeGrammarLoaded } from './highlight.ts'

// Real DeepSeek icon artwork (16x16) with the source project's stroke widths.
// Regular = 1px, Medium = 1.3px, matching @deepseek-ai/dsh-client-ui-primitives.
const ICON_MEDIUM_STROKE = 1.3
function makeIcon(key, strokeWidth) {
  const Artwork = ARTWORK[key]
  const Icon = (props) => h(Artwork, { ...props, strokeWidth })
  Icon.displayName = 'Icon.' + key
  return Icon
}
const regular = (key) => makeIcon(key, 1)
const medium = (key) => makeIcon(key, ICON_MEDIUM_STROKE)

export const IconBranchOutlineRegular = regular('branch')
export const IconPlusOutlineRegular = regular('plus')
export const IconCheckOutlineRegular = regular('check')
export const IconCopyOutlineRegular = regular('copy')
export const IconCloseOutlineRegular = regular('close')
export const IconSettingsOutlineMedium = medium('settings')
export const IconChevronDownOutlineMedium = medium('chevronDown')
export const IconChevronUpOutlineMedium = medium('chevronUp')
export const IconSearchOutlineRegular = regular('search')
export const IconShareOutlineRegular = regular('share')
export const IconDataOutlineRegular = regular('data')
export const IconDatabaseOutlineRegular = regular('database')
export const IconClockOutlineRegular = regular('clock')
export const IconGaugeOutlineRegular = regular('gauge')
export const IconCompareSplitOutlineRegular = regular('compare')
export const IconBrowseOutlineRegular = regular('browse')
export const IconContextInjectionOutlineRegular = regular('inject')
export const IconFolderOpenOutlineRegular = regular('folder')
export const IconApiOutlineRegular = regular('api')
export const IconInspectOutlineRegular = regular('inspect')
export const IconPluginPinwheelOutlineRegular = regular('plugin')
export const IconSkillOutlineRegular = regular('skill')
export const IconWorkspaceTreeOutlineRegular = regular('workspace')
export const IconChecklistOutlineRegular = regular('checklist')
export const IconSendOutlineRegular = regular('send')
export const IconPanelLeftOutlineRegular = regular('panelLeft')
export const IconRightUpOutlineRegular = regular('rightUp')
export const IconFlatListOutlineRegular = regular('flatList')
export const IconSparkleRegular = regular('sparkle')
// Upstream v0.87.1 added these icon names. Reuse existing artwork on this
// private host boundary; upstream sources and product-logic transforms are
// untouched. Selected glyphs are visually close stand-ins.
export const IconAgentPresetOutlineRegular = regular('plugin')
export const IconQueueOutlineRegular = regular('checklist')
export const IconUsersOutlineRegular = regular('workspace')

const DOT_COLORS = {
  idle: 'var(--dsw-alias-label-tertiary)',
  ongoing: '#4176e6',
  done: 'var(--dsw-alias-state-success-primary)',
  error: 'var(--dsw-alias-state-error-primary)',
  warn: 'var(--dsw-alias-state-warn-primary)',
  active: '#4176e6',
}

export function StateDot({ state = 'idle', size = 8, className, style }) {
  return h('span', {
    className,
    style: {
      display: 'inline-block', width: size, height: size, borderRadius: '50%',
      background: DOT_COLORS[state] || DOT_COLORS.idle, flex: 'none', ...style,
    },
  })
}

export function Tooltip({ label, side = 'top', children, className }) {
  return h('span', { className, title: typeof label === 'string' ? label : undefined, 'data-side': side }, children)
}

// Every dropdown in the dashboard shares one project-native panel. The old
// implementation used inline floating coordinates and drifted on scroll; the
// replacement anchors the panel to the trigger in normal document flow.
export { NativeMenu as Menu } from './nativeMenu.jsx'

// Verbatim from upstream @deepseek-ai/dsh-client-ui-primitives code-highlighting.ts.
// Binds the shared lazy highlighter to one language and re-renders after the
// grammar finishes loading; unknown/loading grammars fall back to plain text.
export function useCodeHighlighter(language) {
  const loaded = useSyncExternalStore(subscribeGrammarLoaded, grammarLoadCount, grammarLoadCount)
  return useCallback((code) => highlightLines(code, language), [language, loaded])
}

export function useDismissOnOutsidePointer(ref, open, dismiss) {
  useEffect(() => {
    if (!open) return undefined
    const onDown = (event) => {
      if (ref.current && !ref.current.contains(event.target)) dismiss()
    }
    document.addEventListener('pointerdown', onDown, true)
    return () => document.removeEventListener('pointerdown', onDown, true)
  }, [ref, open, dismiss])
}

export function MarkdownText({ text = '', className }) {
  return h('div', { className, style: { whiteSpace: 'pre-wrap', wordBreak: 'break-word' } }, text)
}

// Source-shaped recursive JSON tree: scalar rows stay inline, objects/arrays
// collapse with a chevron, matching the DeepSeek JSON inspector.
function JsonNode({ name, value, depth = 0, labels }) {
  const [open, setOpen] = useState(depth < 2)
  const container = value !== null && typeof value === 'object'
  const isArray = Array.isArray(value)
  const entries = container ? Object.entries(value) : []
  const toggle = () => setOpen((v) => !v)
  const preview = container
    ? (isArray ? '[' + value.length + ']' : '{' + entries.length + '}')
    : (typeof value === 'string' ? '"' + value + '"' : String(value))
  return h('div', { style: { fontFamily: 'var(--dsw-font-family-mono, monospace)', fontSize: 12 } },
    h('div', {
      role: 'treeitem',
      'aria-expanded': container ? open : undefined,
      onClick: container ? toggle : undefined,
      style: {
        display: 'flex', alignItems: 'baseline', gap: 4, paddingLeft: depth * 12,
        cursor: container ? 'pointer' : 'default', lineHeight: 1.6,
      },
    },
      container
        ? h('span', { style: { width: 10, display: 'inline-block', color: 'var(--dsw-alias-label-tertiary)' } }, open ? '\u25be' : '\u25b8')
        : h('span', { style: { width: 10, display: 'inline-block' } }),
      name != null ? h('span', { style: { color: 'var(--dsw-alias-label-secondary)' } }, name + ': ') : null,
      h('span', { style: { color: container ? 'var(--dsw-alias-label-tertiary)' : 'var(--dsw-alias-label-primary)', whiteSpace: 'pre-wrap', wordBreak: 'break-word' } },
        container && !open ? preview : (isArray ? '[' : container ? '{' : preview)),
    ),
    container && open
      ? h('div', null,
          entries.map(([k, v]) => h(JsonNode, { key: k, name: isArray ? k : k, value: v, depth: depth + 1, labels })),
          h('div', { style: { paddingLeft: depth * 12, color: 'var(--dsw-alias-label-tertiary)' } }, isArray ? ']' : '}'),
        )
      : null,
  )
}

export function JsonTree({ data, label, labels }) {
  // Upstream calls JsonTree with `data` as a JSON string in the raw view; parse
  // it so the tree renders structurally instead of a flat escaped paragraph.
  let value = data
  if (typeof data === 'string') {
    try { value = JSON.parse(data) } catch { value = data }
  }
  return h('div', { role: 'tree' },
    label ? h('div', { style: { opacity: .6, marginBottom: 4 } }, label) : null,
    h(JsonNode, { value, labels }),
  )
}

// Source-shaped file glyph: colored square keyed by extension, like the
// dsh-client-ui-primitives FileTypeIcon artwork (WorkBuddy logo is untouched).
const FILE_GLYPH = {
  json: ['#c9a227', '{ }'], js: ['#d8b02a', 'JS'], ts: ['#3178c6', 'TS'],
  tsx: ['#3178c6', 'TS'], jsx: ['#d8b02a', 'JS'], py: ['#3673a8', 'PY'],
  md: ['#5b8def', 'M'], txt: ['#8a94a6', 'T'], css: ['#8a5cd0', '#'],
  html: ['#e0602a', '<>'], sh: ['#4a9d5f', '$'], yaml: ['#8a94a6', 'Y'],
  yml: ['#8a94a6', 'Y'], pdf: ['#d9483b', 'P'],
}
export function FileTypeIcon({ path, kind, size = 14, className }) {
  const name = String(path || kind || '').toLowerCase()
  const ext = name.includes('.') ? name.split('.').pop() : name
  const [color, glyph] = FILE_GLYPH[ext] || ['#8a94a6', '\u25a4']
  return h('span', {
    className, title: path || kind,
    style: {
      display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
      width: size, height: size, flex: 'none', borderRadius: 3,
      background: color, color: '#fff', fontSize: Math.max(7, size * 0.5),
      fontWeight: 600, lineHeight: 1,
    },
  }, glyph)
}

export async function writeClipboard(text) {
  if (navigator.clipboard?.writeText) {
    try { await navigator.clipboard.writeText(text); return true } catch { /* fall through */ }
  }
  const exec = typeof document.execCommand === 'function' ? document.execCommand.bind(document) : undefined
  if (exec === undefined) return false
  const el = document.createElement('textarea')
  el.value = text
  el.setAttribute('readonly', '')
  el.style.position = 'fixed'
  el.style.left = '-9999px'
  document.body.appendChild(el)
  el.select()
  try { return exec('copy') } catch { return false } finally { el.remove() }
}
