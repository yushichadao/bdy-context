// 统一分页状态的兼容入口。命令面板最先接入真实分页，现在与事件、文件、
// 上下文节点和会话下拉共用同一套分页状态。

import {
  LIST_PAGE_SIZE,
  pageCountOf as unifiedPageCountOf,
  resetListPage,
  setListPage,
  listStateSnapshot,
  setListState,
  subscribe,
  useListState,
} from './list-pager.js'

export const COMMAND_PAGE_SIZE = LIST_PAGE_SIZE
export { subscribe }

export function getSnapshot() {
  return listStateSnapshot('commands')
}

export function setPager(patch) {
  setListState('commands', patch)
}

export function pageCountOf(total) {
  return unifiedPageCountOf(total)
}

export function setCommandPage(page) {
  setListPage('commands', page)
}

export function resetCommandPage() {
  resetListPage('commands')
}

export function useCommandPager() {
  return useListState('commands')
}
