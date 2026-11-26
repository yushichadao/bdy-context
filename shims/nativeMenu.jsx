// One project-native dropdown for every menu button in the shell.
//
// The upstream primitive positioned its panel with floating coordinates and
// the date picker used a body portal; both drifted when a card scrolled or the
// viewport changed. This component keeps the panel inside the trigger's own
// positioning context, so it can never detach from the button that opened it.
// Styling is done in app/shell.css with the same classes the session picker
// uses, so all dropdowns read as one UI.
import React, { createElement as h, useCallback, useEffect, useRef, useState } from 'react'

const ITEM_HEIGHT = 30
const CHROME = 14
const EDGE = 8

function roomAround(el) {
  if (!el || typeof el.getBoundingClientRect !== 'function') return { above: 0, below: 0 }
  const rect = el.getBoundingClientRect()
  let top = 0
  let bottom = typeof window === 'undefined' ? 0 : window.innerHeight
  // Respect the nearest scrollport: a menu inside a scrollable card must not
  // open past that card's visible edge.
  for (let node = el.parentElement; node; node = node.parentElement) {
    const style = typeof getComputedStyle === 'function' ? getComputedStyle(node) : null
    const overflow = style ? style.overflowY : ''
    if (overflow !== 'auto' && overflow !== 'scroll') continue
    const box = node.getBoundingClientRect()
    top = box.top
    bottom = box.bottom
    break
  }
  return { above: rect.top - top - EDGE, below: bottom - rect.bottom - EDGE }
}

export function NativeMenu({ open, onClose, items = [], selectedId, onSelect, align = 'start', side, anchor, children, className = '' }) {
  const wrapRef = useRef(null)
  const panelRef = useRef(null)
  const [sideState, setSideState] = useState('bottom')

  const close = useCallback(() => onClose?.(), [onClose])

  useEffect(() => {
    if (!open) return undefined
    const onDown = (event) => {
      if (wrapRef.current && !wrapRef.current.contains(event.target)) close()
    }
    const onKey = (event) => {
      if (event.key === 'Escape') { event.stopPropagation(); close() }
    }
    document.addEventListener('pointerdown', onDown, true)
    document.addEventListener('keydown', onKey, true)
    window.addEventListener('resize', close)
    return () => {
      document.removeEventListener('pointerdown', onDown, true)
      document.removeEventListener('keydown', onKey, true)
      window.removeEventListener('resize', close)
    }
  }, [open, close])

  // Measure once when the panel mounts. The panel is a normal child of a
  // position:relative wrapper, so its final coordinates are CSS-relative and
  // stay correct during page scroll — no follow-up repositioning needed.
  useEffect(() => {
    if (!open) return
    if (side === 'top' || side === 'bottom') { setSideState(side); return }
    const trigger = wrapRef.current?.firstElementChild
    const room = roomAround(trigger || wrapRef.current)
    const height = Math.min(
      panelRef.current?.scrollHeight || items.length * ITEM_HEIGHT + CHROME,
      Math.max(room.above, room.below),
    )
    setSideState(room.below < height + CHROME && room.above > room.below ? 'top' : 'bottom')
  }, [open, side, items.length])

  const rows = items.map((item) => {
    const id = typeof item === 'string' ? item : item?.id
    const label = typeof item === 'string' ? item : item?.label
    const disabled = typeof item === 'object' && item !== null && item.disabled === true
    return h('button', {
      key: id,
      type: 'button',
      role: 'menuitem',
      disabled,
      className: 'bdy-menu-item' + (selectedId === id ? ' on' : ''),
      onClick: () => { close(); onSelect?.(id) },
    }, label)
  })

  return h('div', {
    ref: wrapRef,
    // Lift the whole stacking context while open. Each wrap has its own
    // z-index, so a later row's trigger would otherwise paint over this
    // row's panel (e.g. the language button covering the theme menu).
    className: 'bdy-menu-wrap' + (open ? ' bdy-menu-open' : '') + (className ? ' ' + className : ''),
  },
    anchor,
    open
      ? h('div', {
          ref: panelRef,
          role: 'menu',
          className: 'bdy-menu-panel ' + (sideState === 'top' ? 'bdy-menu-up' : 'bdy-menu-down') + ' ' + (align === 'end' ? 'bdy-menu-end' : 'bdy-menu-start'),
        }, rows)
      : null,
    children,
  )
}

export default NativeMenu
