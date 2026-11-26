// Native-shell paging layer for upstream row windows.
//
// The source lists filter and sort the full dataset before they ask
// useSurfaceWindow for a viewport slice. The old native shell sliced raw data
// before those operations, so counts, filters and sort order were wrong.
// This shim leaves the full dataset in place, lets upstream filter/sort it
// normally, and only limits the rendered window to the active pager page.
// Upstream files are never modified.
import { useCallback, useEffect, useMemo, useRef } from 'react'
import { LIST_PAGE_SIZE, getListState, setListState, useListState } from '../app/list-pager.js'
import {
  ROW_WINDOW_OVERSCAN,
  rowWindowFor,
  useColumnWindow,
  useMeasuredWindow,
  useRowGeometry,
  useRowWindow,
  useSurfaceWindow as useSurfaceWindowBase,
  useWindowedRows,
  rowGeometryOf,
} from '../upstream/client/components/useRowWindow.ts'

export {
  ROW_WINDOW_OVERSCAN,
  rowWindowFor,
  useColumnWindow,
  useMeasuredWindow,
  useRowGeometry,
  useWindowedRows,
  rowGeometryOf,
}

function signatureOf(key, count, getKey) {
  if (!key || count <= 0) return key ? key + ':0' : ''
  const mid = Math.floor(count / 2)
  const head = String(getKey(0))
  const middle = String(getKey(mid))
  const tail = String(getKey(count - 1))
  return key + ':' + count + ':' + head + ':' + middle + ':' + tail
}

export function useSurfaceWindow(ref, options) {
  const key = typeof options.listKey === 'string' && options.listKey !== '' ? options.listKey : ''
  const count = Math.max(0, Math.floor(options.count || 0))
  const pageState = useListState(key || '__native_unpaged__')
  const pageCount = Math.max(1, Math.ceil(count / LIST_PAGE_SIZE))
  const page = Math.min(Math.max(0, pageState?.page || 0), pageCount - 1)
  const from = key ? page * LIST_PAGE_SIZE : 0
  const pageLength = key ? Math.max(0, Math.min(LIST_PAGE_SIZE, count - from)) : count
  const signature = useMemo(
    () => signatureOf(key, count, options.getKey),
    [key, count, options.getKey],
  )
  const signatureRef = useRef(key ? signature : '')

  // A changed filter, query or sort reorders/replaces the visible keys. Reset
  // to page 1 so the reader never lands in the middle of a different result.
  useEffect(() => {
    if (key === '') return
    if (signatureRef.current !== signature) {
      signatureRef.current = signature
      setListState(key, { total: count, page: 0 })
      return
    }
    if (getListState(key).total !== count) setListState(key, { total: count })
  }, [key, signature, count])

  useEffect(() => {
    if (key === '') return
    if ((pageState?.page || 0) !== page) setListState(key, { page })
  }, [key, page, pageState?.page])

  const baseOptions = useMemo(() => {
    if (key === '') return options
    const next = {
      ...options,
      count: pageLength,
      // The native shell serves one bounded page (<= LIST_PAGE_SIZE rows) and
      // scrolls it inside a fixed viewport. Upstream's virtual window measures
      // the viewport; during a live snapshot swap it can read a zero-height
      // box and render zero rows, leaving a blank list under a pager that still
      // shows the real total. Render the whole page instead — the CSS viewport
      // handles scrolling, and a page is small enough that this is cheap.
      minCount: Number.MAX_SAFE_INTEGER,
      getKey: (index) => options.getKey(from + index),
    }
    if (typeof options.estimateSize === 'function') {
      next.estimateSize = (index) => options.estimateSize(from + index)
    }
    return next
  }, [key, options, pageLength, from])

  const base = useSurfaceWindowBase(ref, baseOptions)
  const wrappedScrollToIndex = useCallback((index, align) => {
    base.scrollToIndex(index - from, align)
  }, [base.scrollToIndex, from])

  if (key === '') return base
  return {
    ...base,
    from: from + base.from,
    to: from + base.to,
    scrollToIndex: wrappedScrollToIndex,
  }
}
