// Host-side reconstruction of the upstream conversation model.
//
// The source client renders context rows from two parallel contracts:
//   SurfaceNode[]          -> category, token and step identity
//   ConversationNodeLike[] -> real message / tool-call / tool-result bodies
// WorkBuddy and CodeBuddy JSONL transcripts contain both halves, but the old
// adapter collapsed them into anonymous tool nodes and left sub-agent seq
// spaces overlapping. This module rebuilds both halves without touching
// upstream source files.

import { DATA } from './data/sessions.js'
import { filterByProduct } from './productFilter.js'

export function numOf(value) {
  return typeof value === 'number' && Number.isFinite(value) ? value : 0
}

function allSessions() {
  const base = Array.isArray(DATA.sessions)
    ? DATA.sessions.filter((s) => s?.source !== 'cloud' && s?.transport !== 'cloud')
    : []
  return filterByProduct(base)
}

function childrenOf(id, seen = new Set()) {
  const out = []
  const walk = (parent) => {
    for (const item of allSessions()) {
      if (!item.isSubagent || item.parentSessionId !== parent || seen.has(item.sessionId)) continue
      seen.add(item.sessionId)
      out.push(item)
      walk(item.sessionId)
    }
  }
  walk(id)
  return out
}

function emptySession(session) {
  return {
    requests: [], events: [], nodes: [], archive: [], fileOps: [], commands: [],
    sessionId: session?.sessionId || '', title: session?.title || '',
  }
}

export function mergedSessionOf(session) {
  if (!session) return emptySession(session)
  const family = [session, ...childrenOf(session.sessionId)]
  const requests = []
  const events = []
  const nodes = []
  const archive = []
  const fileOps = []
  const commands = []
  const systems = []
  const toolDefinitions = new Map()
  let seqBase = 0
  let stepBase = 0
  let turnBase = 0
  let credit = 0
  let rootLast = null

  for (const item of family) {
    const localNodes = Array.isArray(item.nodes) ? item.nodes : []
    const localRequests = Array.isArray(item.requests) ? item.requests : []
    const localEvents = Array.isArray(item.events) ? item.events : []
    const localFiles = Array.isArray(item.fileOps) ? item.fileOps : []
    const localCommands = Array.isArray(item.commands) ? item.commands : []
    const shift = (value) => numOf(value) > 0 ? numOf(value) + seqBase : numOf(value)

    const maxNode = Math.max(0,
      ...localNodes.map((n) => numOf(n.seq)),
      ...(Array.isArray(item.archive) ? item.archive.map((n) => numOf(n.seq)) : []),
      ...localRequests.map((r) => numOf(r.seq)),
      ...localEvents.map((e) => numOf(e.seq)),
    )

    const thisStepBase = stepBase
    const mappedRequests = localRequests.map((r) => ({
      ...r,
      seq: shift(r.seq),
      step: numOf(r.step) > 0 ? numOf(r.step) + thisStepBase : thisStepBase + 1,
      turn: (numOf(r.turn) || 1) + turnBase,
    }))
    for (const r of mappedRequests) {
      requests.push(r)
      stepBase = Math.max(stepBase, numOf(r.step))
      turnBase = Math.max(turnBase, numOf(r.turn))
    }
    if (family[0] === item && mappedRequests.length > 0) {
      rootLast = mappedRequests[mappedRequests.length - 1]
    }

    for (const n of localNodes) nodes.push({ ...n, seq: shift(n.seq) })
    for (const n of (Array.isArray(item.archive) ? item.archive : [])) {
      archive.push({ ...n, seq: shift(n.seq) })
    }
    for (const e of localEvents) events.push({ ...e, seq: shift(e.seq) })
    for (const op of localFiles) {
      const row = { ...op, seq: shift(op.seq) }
      if (row.parent !== undefined) row.parent = shift(row.parent)
      fileOps.push(row)
    }
    for (const c of localCommands) {
      const row = { ...c, seq: shift(c.seq) }
      if (row.parent !== undefined) row.parent = shift(row.parent)
      if (row.resultSeq !== undefined) row.resultSeq = shift(row.resultSeq)
      commands.push(row)
    }
    for (const sys of (Array.isArray(item.systems) ? item.systems : [])) {
      systems.push({ ...sys, seq: shift(sys.seq) })
    }
    for (const tool of (Array.isArray(item.toolDefinitions) ? item.toolDefinitions : [])) {
      if (!toolDefinitions.has(tool.name)) toolDefinitions.set(tool.name, { ...tool })
    }
    credit += numOf(item.credit)
    seqBase += maxNode + 1
  }

  requests.sort((a, b) => numOf(a.seq) - numOf(b.seq))
  events.sort((a, b) => numOf(a.seq) - numOf(b.seq) || numOf(a.time) - numOf(b.time))
  nodes.sort((a, b) => numOf(a.seq) - numOf(b.seq))

  const countKind = (kind) => events.filter((e) => e.kind === kind).length
  // Context cards describe the selected session. Sub-agent requests are merged
  // for the fleet/timeline views, but must not replace this session's live
  // context breakdown with the last child's much smaller one.
  const last = rootLast || requests[requests.length - 1] || null

  return {
    ...session,
    requests,
    events,
    nodes,
    archive,
    fileOps,
    commands,
    systems: systems.sort((a, b) => numOf(a.seq) - numOf(b.seq)),
    toolDefinitions: [...toolDefinitions.values()],
    systemPrompt: session.systemPrompt || family[0]?.systemPrompt || '',
    credit,
    last: last ? { seq: last.seq, total: last.total, prompt: last.prompt } : undefined,
    current: last ? {
      system: numOf(last.system), tools: numOf(last.tools),
      user: numOf(last.user), inject: numOf(last.inject), skill: numOf(last.skill),
      assistant: numOf(last.assistant), assistantReasoning: numOf(last.assistantReasoning),
      assistantAnswerTokens: numOf(last.assistantAnswerTokens),
      assistantCallTokens: numOf(last.assistantCallTokens),
      tool: numOf(last.tool), total: numOf(last.total),
    } : session.current,
    counts: {
      turns: new Set(requests.map((r) => numOf(r.turn) || 1)).size,
      steps: requests.length,
      injects: countKind('inject'),
      compactions: countKind('compaction'),
      prunes: countKind('prune'),
      skills: requests.filter((r) => numOf(r.skill) > 0).length,
      events: events.length,
      modelSwitches: countKind('model'),
    },
    // Keep the collector's per-step active wall clock. It already sums each
    // step's event span and carries idleMs from the idle carve; stretching it
    // to first..last folds multi-day gaps into "active" time and makes the
    // upstream residual slice report them as "other overhead".
    timing: {
      ...(session.timing || {}),
    },
    // Coloured timing strip in the upstream StatsTiming card. The collector
    // derives these contiguous spans from the same timing totals; forward them
    // unchanged so the bar renders instead of falling back to the empty reserve.
    spans: Array.isArray(session.spans) ? session.spans : undefined,
  }
}

export function findSessionView(sessionId) {
  const session = allSessions().find((s) => s.sessionId === sessionId)
  return session ? mergedSessionOf(session) : null
}

function bodyOf(node) {
  const raw = typeof node?.full === 'string' && node.full !== ''
    ? node.full
    : typeof node?.text === 'string' ? node.text : ''
  return raw
}

// Rebuild the exact shapes pageNodesOf() produces from DeepSeek history rows.
// Keeping these objects in the host seat lets upstream render real call cards,
// reasoning blocks and tool bodies instead of the "outside loaded window" note.
function attachmentBlocksOf(node) {
  const refs = Array.isArray(node?.attachments) ? node.attachments : []
  return refs.map((ref) => ({
    type: ref.kind === 'image' ? 'image' : 'file',
    attachment: {
      attachmentId: 'file:' + encodeURIComponent(String(ref.path || '')),
      name: String(ref.name || String(ref.path || '').split(/[\\/]/).pop() || 'attachment'),
      ...(ref.bytes > 0 ? { bytes: ref.bytes } : {}),
      ...(ref.mediaType ? { mediaType: ref.mediaType } : {}),
    },
  }))
}

export function conversationNodesOf(session) {
  const nodes = Array.isArray(session?.nodes) ? session.nodes : []
  const conversation = nodes.map((n) => {
    const seq = numOf(n.seq)
    const text = bodyOf(n)
    const extra = attachmentBlocksOf(n)
    if (n.cat === 'tool') {
      return {
        kind: 'tool-result',
        seq,
        call: {
          name: String(n.tool || n.name || 'tool'),
          argsRaw: String(n.argsRaw || ''),
        },
        content: [{ type: 'text', text }, ...extra],
        isError: Boolean(n.err),
      }
    }
    // The collector now emits one assistant reply per request, carrying its
    // reasoning / text / tool-call blocks on the surface node. The legacy
    // single-block branches stay for snapshots collected before this fix.
    if (n.cat === 'assistant') {
      const blocks = Array.isArray(n.blocks) ? n.blocks : []
      if (blocks.length > 0) return { kind: 'assistant', seq, blocks }
      if (n.form === 'call') {
        const name = String(n.tool || n.name || 'tool')
        return { kind: 'assistant', seq, blocks: [{ kind: 'tool-call', name, argsRaw: String(n.argsRaw || text) }] }
      }
      return { kind: 'assistant', seq, blocks: [{ kind: 'text', text }] }
    }
    if (n.cat === 'reasoning') {
      return { kind: 'assistant', seq, blocks: [{ kind: 'reasoning', text }] }
    }
    return {
      kind: 'user',
      seq,
      content: [{ type: 'text', text }, ...extra],
    }
  })
  // System prompt rows are SurfaceNodes of type `system`, which upstream
  // renders through the conversation model keyed by seq. The collector only
  // emits seq/time/tokens for them, so without a matching conversation node
  // the expanded row is empty. Attach the real system prompt text at each
  // system seq so "系统提示词" expands to the actual prompt, as upstream does.
  const systemText = String(session?.systemPrompt || '')
  if (systemText !== '') {
    for (const sys of (Array.isArray(session?.systems) ? session.systems : [])) {
      const seq = numOf(sys.seq)
      if (seq > 0) conversation.push({ kind: 'system', seq, content: [{ type: 'text', text: systemText }] })
    }
  }
  return conversation
}
