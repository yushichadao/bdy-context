// Pager for the command card's program rail. Unlike the command/event/file
// lists, upstream renders `shownPrograms` directly (it never calls the row
// window), so it cannot share the pagedRowWindow shim. This hook keeps the
// full filtered list for counts/filters but renders only the active page, and
// mirrors the total into the shared pager store so the same lc-ov-pager markup
// is reused. Injected into commandPanel.tsx at build time; upstream untouched.
import React, { useEffect } from 'react'
import { LIST_PAGE_SIZE, getListState, setListState, useListState } from '../app/list-pager.js'
import { ListPager } from './listPager.jsx'

export function useProgramPage(shown) {
  const state = useListState('programs')
  useEffect(() => {
    if (getListState('programs').total !== shown.length) {
      setListState('programs', { total: shown.length })
    }
  }, [shown.length])
  const count = Math.max(1, Math.ceil(shown.length / LIST_PAGE_SIZE))
  const page = Math.min(Math.max(0, state?.page || 0), count - 1)
  const from = page * LIST_PAGE_SIZE
  return shown.slice(from, from + LIST_PAGE_SIZE)
}

export function ProgramListPager() {
  return <ListPager listKey="programs" label="程序列表分页" />
}
