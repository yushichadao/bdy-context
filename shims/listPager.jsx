// Unified pager for every long list in the native shell. Renders the source
// project's own lc-ov-pager markup so it is visually identical to the overview
// session pager, with a numeric jump box in the middle:
//   ‹ 第 [ 1 ] / 共 24 页 · 共 1,418 条 ›
// Injected into upstream components at build time; upstream files stay intact.
import React, { useEffect, useState } from 'react'
import { pageCountOf, setListPage, useListState } from '../app/list-pager.js'

export function ListPager({ listKey, label }) {
  const state = useListState(listKey)
  const total = state?.total || 0
  const count = pageCountOf(total)
  const page = Math.min(state?.page || 0, count - 1)
  const [draft, setDraft] = useState(String(page + 1))
  useEffect(() => { setDraft(String(page + 1)) }, [page, count])
  if (count <= 1) return null

  const commit = () => {
    const n = Math.round(Number(draft))
    if (Number.isFinite(n) && n >= 1) setListPage(listKey, n - 1)
    else setDraft(String(page + 1))
  }

  return (
    <div className="lc-ov-pager bdy-list-pager" role="navigation" aria-label={label || '列表分页'}>
      <button
        type="button" className="lc-ov-pager-btn" disabled={page <= 0}
        aria-label="上一页" title="上一页" onClick={() => setListPage(listKey, page - 1)}
      ><span className="lc-ov-pager-chev">‹</span></button>
      <span className="lc-ov-pager-n">第</span>
      <input
        className="lc-ov-pager-input" type="number" min="1" max={count}
        value={draft} aria-label="跳转到页码"
        onChange={(e) => setDraft(e.target.value)}
        onBlur={commit}
        onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); commit() } }}
      />
      <span className="lc-ov-pager-n">
        {'/ 共 ' + count + ' 页' + (total > 0 ? ' · 共 ' + total.toLocaleString('zh-CN') + ' 条' : '')}
      </span>
      <button
        type="button" className="lc-ov-pager-btn" disabled={page >= count - 1}
        aria-label="下一页" title="下一页" onClick={() => setListPage(listKey, page + 1)}
      ><span className="lc-ov-pager-chev">›</span></button>
    </div>
  )
}
