// 宿主外壳里所有长列表共用的分页状态。
// 上游客户端按可视区域做虚拟滚动，在固定高度的外壳面板里无法收敛；
// 这里改为每个列表只渲染一页，并复用上游自带的 lc-ov-pager 控件。
//
// 状态键：commands、events、files、nodes。

import { useSyncExternalStore } from 'react'

export const LIST_PAGE_SIZE = 50

const EMPTY = { page: 0, total: 0 }
const state = {}
const listeners = new Set()

function ensure(key) {
  if (!state[key]) state[key] = { page: 0, total: 0 }
  return state[key]
}

function emit() {
  for (const listener of listeners) listener()
}

export function subscribe(listener) {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

export function getSnapshot() {
  return state
}

export function getListState(key) {
  return ensure(key)
}

export function listStateSnapshot(key) {
  return state[key] || EMPTY
}

export function setListState(key, patch) {
  const cur = ensure(key)
  const page = patch && patch.page !== undefined ? Math.max(0, Math.trunc(patch.page)) : cur.page
  const total = patch && patch.total !== undefined ? Math.max(0, Math.trunc(patch.total)) : cur.total
  if (page === cur.page && total === cur.total) return
  state[key] = { page, total }
  emit()
}

export function pageCountOf(total) {
  return Math.max(1, Math.ceil((total || 0) / LIST_PAGE_SIZE))
}

export function setListPage(key, page) {
  const count = pageCountOf(ensure(key).total)
  const next = Math.max(0, Math.min(Math.trunc(page || 0), count - 1))
  setListState(key, { page: next })
}

export function resetListPage(key) {
  setListState(key, { page: 0 })
}

export function useListState(key) {
  return useSyncExternalStore(subscribe, () => listStateSnapshot(key), () => listStateSnapshot(key))
}
