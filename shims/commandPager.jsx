// Native-shell pager for the command list. Reuses the source project's own
// lc-ov-pager classes with a numeric jump box, injected into commandPanel.tsx
// at build time. Upstream files are never written to.
import React from 'react'
import { ListPager } from './listPager.jsx'
import { COMMAND_PAGE_SIZE } from '../app/command-pager.js'

export function CommandListPager() {
  return <ListPager listKey="commands" label="命令列表分页" />
}

export { COMMAND_PAGE_SIZE }
