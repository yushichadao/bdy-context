// Collect WorkBuddy / CodeBuddy Code transcripts into the upstream dsh-context
// ContextTimeline wire shape. Nothing here touches upstream source or CSS.
// 部分实现移植自 dsh-context 项目（Apache-2.0）；见 NOTICE.md。

import fs from 'node:fs/promises'
import path from 'node:path'
import os from 'node:os'
import crypto from 'node:crypto'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { discoverCloudSessions, discoverTranscripts, analyzeSession, readEventsFrom, allTranscriptRootsDetailed, expandHome, rememberRoots, archivedSessionIds } from './lib/transcript.mjs'
import { discoverCodeBuddySessions, readCodeBuddyEvents, codeBuddyVirtualFile } from './lib/codebuddySessions.mjs'
import { loadCredits, readLocalUsage } from './lib/credits.mjs'
import { readContextUsage } from './lib/contextUsage.mjs'
import { readCodeBuddyUsage } from './lib/codebuddyUsage.mjs'
import { readCodeBuddyContextUsage } from './lib/codebuddyContextUsage.mjs'
import { computeCategoryWeights } from './lib/categoryBreakdown.mjs'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')

function arg(name, fallback) {
  const at = process.argv.indexOf('--' + name)
  if (at < 0) return fallback
  const next = process.argv[at + 1]
  return next && !next.startsWith('--') ? next : fallback
}

function num(v, fallback = 0) {
  return typeof v === 'number' && Number.isFinite(v) ? v : fallback
}

// Which product produced a session is decided by the transcript file's real
// storage path. CodeBuddy keeps its own workspace folder, but writes the JSONL
// under ~/.workbuddy/projects/c-Users-<u>-CodeBuddy-<slug>/. The projects
// directory segment is the stable marker; cwd only reflects what the session
// touched and must not be used. Cloud rows carry an explicit host already.
function projectHostOf(session) {
  if (session?.host === 'codebuddy' || session?.host === 'workbuddy') return session.host
  const file = String(session?.file || '').replace(/\\/g, '/')
  if (file) {
    const parts = file.split('/')
    const at = parts.findIndex((seg) => seg.toLowerCase() === 'projects')
    const tail = (at >= 0 ? parts.slice(at + 1) : parts).join('/').toLowerCase()
    if (/codebuddy/.test(tail)) return 'codebuddy'
    if (/workbuddy/.test(tail)) return 'workbuddy'
  }
  return 'workbuddy'
}

// The serve command periodically recollects while the HTTP server reads these
// files. Write to a temp file first, then rename so a reader never sees a
// half-written JSON document.
let tmpSeq = 0
async function writeAtomic(file, data) {
  const tmp = file + '.tmp-' + process.pid + '-' + (++tmpSeq)
  await fs.writeFile(tmp, data, 'utf8')
  await fs.rename(tmp, file)
}

function emptyCurrent() {
  return {
    system: 0, tools: 0, user: 0, inject: 0, skill: 0,
    assistant: 0, assistantReasoning: 0, assistantAnswerTokens: 0,
    assistantCallTokens: 0, tool: 0, total: 0,
  }
}

function compositionOf(step) {
  const c = step.composition || {}
  const o = step.outputComposition || {}
  const parts = {
    system: num(c.system),
    tools: num(c.tools),
    user: num(c.user),
    inject: num(c.inject),
    skill: num(c.skill),
    assistant: num(c.assistant),
    assistantReasoning: num(o.reasoning),
    assistantAnswerTokens: 0,
    assistantCallTokens: num(o.toolCalls),
    tool: num(c.tool),
  }
  // Upstream RequestRecord.total is the assembled context size, not the
  // provider's output-inclusive token counter. Keep the two separate so the
  // browser percentages and delta badges describe the same composition.
  parts.total = parts.system + parts.tools + parts.user + parts.inject
    + parts.skill + parts.assistant + parts.tool
  return parts
}

function previewNodes(step, nextSeq) {
  const out = []
  const previews = step.previews || {}
  const time = num(step.time)
  const add = (cat, items, tokens, extra = {}, tokenKey = '') => {
    if (!Array.isArray(items) || items.length === 0) return
    let total = num(tokens)
    if (total <= 0 && tokenKey !== '') {
      total = items.reduce((sum, item) => sum + num(item?.tokens), 0)
    }
    const each = Math.max(0, Math.round(total / items.length))
    items.forEach((item) => {
      const text = typeof item === 'string'
        ? item
        : typeof item?.preview === 'string' ? item.preview : JSON.stringify(item)
      const tool = extra.tool || item?.tool || item?.name
      out.push({
        seq: nextSeq(), time, cat, tokens: each,
        text: String(text).slice(0, 20000),
        // The row preview is short; the expanded body keeps the full text.
        ...(typeof item?.full === 'string' && item.full !== ''
          ? { full: item.full.slice(0, 1200) } : {}),
        form: extra.form,
        name: extra.name || item?.name,
        tool: extra.form === 'call' || cat === 'tool' ? tool : extra.tool,
        skill: extra.skill,
        agent: extra.agent,
        ...(typeof item?.callId === 'string' && item.callId !== '' ? { callId: item.callId } : {}),
        ...(typeof item?.argsRaw === 'string' && item.argsRaw !== '' ? { argsRaw: item.argsRaw } : {}),
        ...(item?.err === true ? { err: true } : {}),
        ...(Array.isArray(item?.attachments) && item.attachments.length > 0
          ? { attachments: item.attachments } : {}),
      })
    })
  }
  // SurfaceNode.tokens is the size of the message/event itself (upstream
  // fold.ts uses estimateMessage(message)), not the cumulative context slice
  // carried in composition.*. The latter double-counts every retained message
  // across steps and was what made the treemap assistant/tool blocks gigantic.
  add('user', previews.user, 0, {}, 'user')
  add('inject', previews.inject, 0, {}, 'inject')
  add('skill', previews.skill, 0, {}, 'skill')

  // Upstream puts one assistant reply per request: text, reasoning and tool
  // calls are blocks on that single node. Emitting one node per text/call made
  // the treemap fold 1,099 "assistant messages" for an 80-step session.
  const itemsOf = (key) => Array.isArray(previews[key]) ? previews[key] : []
  const textOf = (item) => {
    if (typeof item === 'string') return item
    if (typeof item?.full === 'string' && item.full !== '') return item.full
    if (typeof item?.preview === 'string') return item.preview
    return ''
  }
  const reasoningItems = itemsOf('reasoning')
  const answerItems = itemsOf('assistant')
  const callItems = itemsOf('toolCalls')
  const reasoningText = reasoningItems.map(textOf).filter(Boolean).join('\n\n').slice(0, 20000)
  const answerText = answerItems.map(textOf).filter(Boolean).join('\n\n').slice(0, 20000)
  const blocks = []
  if (reasoningText !== '') blocks.push({ kind: 'reasoning', text: reasoningText })
  if (answerText !== '') blocks.push({ kind: 'text', text: answerText })
  const calls = []
  for (const item of callItems) {
    const name = String(item?.tool || item?.name || 'tool')
    calls.push(name)
    blocks.push({
      kind: 'tool-call',
      name,
      argsRaw: String(item?.argsRaw ?? textOf(item) ?? ''),
    })
  }
  if (calls.length === 0) {
    for (const block of blocks) {
      if (block.kind === 'tool-call' && block.name) calls.push(block.name)
    }
  }
  const output = step.outputComposition || {}
  const estimated = [...reasoningItems, ...answerItems, ...callItems]
    .reduce((sum, item) => sum + num(item?.tokens), 0)
  // fold.ts sets SurfaceNode.tokens from estimateMessage(message), i.e. the
  // size of the reply itself. Keep that contract; the cumulative context slice
  // stays on RequestRecord.assistant and must never be summed into the treemap.
  const generated = num(output.reasoning) + num(output.assistant) + num(output.toolCalls)
  const tokens = Math.max(0, generated > 0 ? generated : estimated)
  if (blocks.length > 0 || tokens > 0) {
    const firstCall = callItems[0]
    out.push({
      seq: nextSeq(), time, cat: 'assistant', tokens,
      text: answerText,
      reasoning: num(output.reasoning),
      answerTokens: num(output.assistant),
      callTokens: num(output.toolCalls),
      ...(blocks.length > 0 ? { blocks } : {}),
      ...(calls.length > 0 ? { calls } : {}),
      ...(firstCall ? {
        tool: String(firstCall.tool || firstCall.name || 'tool'),
        argsRaw: String(firstCall.argsRaw ?? textOf(firstCall) ?? '').slice(0, 12000),
      } : {}),
    })
  }

  add('tool', previews.toolResults, 0, { form: 'result' }, 'toolResults')
  return out
}

function shortIdOf(value) {
  const text = String(value || '').replace(/^agent-/, '')
  return text.slice(0, 8) || 'agent'
}

// WorkBuddy/CodeBuddy spawn results often carry only the final reply text, so
// delegationOfCall() cannot extract name:/agent_id:/task_id: lines. The child
// transcript's first request timestamp, however, is emitted within milliseconds
// of the spawn event. Link by that timestamp before any team projection runs,
// and write the identity back onto the event so the API shim sees the same map.
function spawnStartOf(child) {
  return num(child?.requests?.[0]?.time)
    || num(child?.nodes?.[0]?.time)
    || num(child?.firstTime)
    || num(child?.createdTime)
    || num(child?.lastTime)
}

function linkSpawnsToChildren(sessions) {
  const childrenByParent = new Map()
  for (const s of sessions) {
    if (!s?.isSubagent || !s.parentSessionId) continue
    if (!childrenByParent.has(s.parentSessionId)) childrenByParent.set(s.parentSessionId, [])
    childrenByParent.get(s.parentSessionId).push(s)
  }
  for (const parent of sessions) {
    const spawns = (parent.events || []).filter((e) => e.kind === 'agent')
    const children = childrenByParent.get(parent.sessionId) || []
    if (!spawns.length || !children.length) continue
    const candidates = children.map((child) => ({
      child,
      time: spawnStartOf(child),
      text: String(child?.nodes?.[0]?.full || child?.systemPrompt || ''),
    })).filter((item) => item.time > 0)
    const used = new Set()
    const ordered = spawns.slice().sort((a, b) => num(a.time) - num(b.time) || num(a.ord) - num(b.ord))
    for (const ev of ordered) {
      const eventTime = num(ev.time)
      if (!eventTime) continue
      const description = String(ev.description || ev.label || '')
      let best = null
      for (const item of candidates) {
        if (used.has(item.child.sessionId)) continue
        const delta = item.time - eventTime
        // A child starts with the spawn; allow a little clock/order skew, but
        // never bind a late teammate-message session to an old spawn.
        if (delta < -60_000 || delta > 600_000) continue
        const matchBonus = description && item.text.includes(description) ? 30_000 : 0
        const score = Math.abs(delta) - matchBonus
        if (!best || score < best.score) best = { ...item, score }
      }
      if (!best) continue
      used.add(best.child.sessionId)
      if (!ev.to) ev.to = best.child.sessionId
      if (!ev.taskId) ev.taskId = best.child.sessionId
      if (!ev.agentId && best.child.agentId) ev.agentId = best.child.agentId
      best.child.agentDescription = description || best.child.agentDescription || ''
      best.child.spawnSeq = num(ev.seq)
      best.child.spawnTime = eventTime
    }
  }
}

function eventsOf(session) {
  const out = []
  const list = Array.isArray(session.timeline) ? session.timeline : []
  for (const ev of list) {
    const seq = Math.max(1, num(ev.step, 1))
    const base = {
      seq,
      ord: out.length + 1,
      time: num(ev.time),
      step: seq,
    }
    const type = String(ev.type || '')
    if (type === 'subagent') {
      const id = ev.taskId || (ev.agentId ? 'agent-' + ev.agentId : '') || ev.to || ''
      // A task description is never an agent name. Keeping the two separate
      // prevents a delegated job from being rendered as a teammate identity.
      const name = ev.name || (id ? 'Agent ' + shortIdOf(id) : 'Agent')
      out.push({
        ...base, kind: 'agent', sub: 'spawn',
        name,
        label: ev.label || ev.description || ev.detail || '',
        description: ev.description || ev.detail || '',
        to: id, agentId: ev.agentId || '', taskId: ev.taskId || '',
        handle: ev.handle || '',
        mode: ev.mode || 'continuable',
      })
    } else if (type === 'compaction') {
      out.push({ ...base, kind: 'compaction', count: num(ev.tokens, 1), tokens: num(ev.tokens) })
    } else if (type === 'prune') {
      out.push({ ...base, kind: 'prune', tokens: num(ev.tokens) })
    } else if (type === 'inject') {
      out.push({ ...base, kind: 'inject', form: 'inject', name: ev.detail || '系统注入', tokens: num(ev.tokens) })
    } else if (type === 'model') {
      out.push({
        ...base,
        kind: 'model',
        from: ev.from || String(ev.detail || '').split('→')[0].trim() || '?',
        to: ev.to || String(ev.detail || '').split('→').slice(1).join('→').trim() || '?',
      })
    } else if (type === 'todo') {
      out.push({ ...base, kind: 'todo-add', name: ev.detail || '任务' })
    } else if (type === 'skill') {
      out.push({ ...base, kind: 'todo-add', name: ev.detail })
    } else {
      out.push({ ...base, kind: 'todo-add', detail: String(ev.detail || type) })
    }
  }
  return out
}

function fileOpsOf(session) {
  const map = new Map()
  let seq = 0
  for (const step of session.steps || []) {
    const surface = num(step.index, 1)
    for (const op of step.fileOps || []) {
      const key = `${surface}:${op.tool}:${op.kind}:${op.path}`
      if (map.has(key)) continue
      seq += 1
      map.set(key, {
        seq, parent: surface, path: op.path, kind: op.kind || 'read', tool: op.tool || '',
        time: num(op.time), err: Boolean(op.error),
        added: num(op.added), removed: num(op.removed),
        hits: op.kind === 'search' ? 1 : undefined,
      })
    }
  }
  return [...map.values()]
}

function commandsOf(session) {
  const out = []
  let seq = 0
  for (const step of session.steps || []) {
    const surface = num(step.index, 1)
    for (const cmd of step.commands || []) {
      seq += 1
      const start = num(cmd.start, num(step.time))
      const end = num(cmd.end, start)
      // Upstream builds a command record with NO `parent`: surfaceSeqOf() is
      // `parent ?? resultSeq`, so resultSeq (the tool-result node seq) is what
      // the panel fetches to render the real command output. Emitting a parent
      // here would shadow resultSeq and make the result body show the step's
      // assistant text instead. Keep only resultSeq; the timeline pass points
      // it at the matching tool-result node via callId.
      out.push({
        seq, resultSeq: surface,
        // Carry the callId through to the timeline pass, where it is resolved to
        // the seq of the real tool-result node.
        ...(typeof cmd.callId === 'string' && cmd.callId !== '' ? { callId: cmd.callId } : {}),
        time: start, tool: cmd.tool || 'bash', cmd: cmd.command,
        start, end,
        status: cmd.error ? 'failed' : 'completed', err: Boolean(cmd.error),
        program: cmd.program,
        // Carry the runner's background flag through to the UI. The command
        // panel filters on `record.background === true`; without this the
        // "后台" tally is always 0 even when the session launched bg jobs.
        ...(cmd.background === true || cmd.bg === true ? { background: true } : {}),
      })
    }
  }
  return out
}

const CREDIT_SOURCE_LABELS = {
  generation_tool: '生成工具',
  team_member: '团队成员',
  model: '模型调用',
  unknown: '其他',
}

function creditTargetOf(stageId) {
  const stage = String(stageId || '')
  const generated = stage.match(/generation-tool:([^:]+)/)
  if (generated) return generated[1]
  if (stage.startsWith('team:')) return '团队 Agent'
  return stage || '模型调用'
}

function creditUsesOf(session) {
  const buckets = new Map()
  if ((session.creditEvents || []).length === 0 && num(session.credit) > 0) {
    buckets.set('model\u0000模型调用', {
      source: 'model',
      sourceLabel: '模型调用',
      name: '模型调用',
      credit: num(session.credit),
      count: 1,
    })
  }
  for (const row of session.creditEvents || []) {
    const source = String(row.source || 'unknown')
    const name = creditTargetOf(row.stageId)
    const key = source + '\u0000' + name
    const item = buckets.get(key) || {
      source,
      sourceLabel: CREDIT_SOURCE_LABELS[source] || source,
      name,
      credit: 0,
      count: 0,
    }
    item.credit += num(row.credit)
    item.count += 1
    buckets.set(key, item)
  }
  return [...buckets.values()].sort((a, b) => b.credit - a.credit)
}

function creditEventsOf(session) {
  const rows = session.creditEvents || []
  return rows.map((row, i) => ({
    seq: i + 1,
    ord: i + 1,
    time: num(row.time),
    step: i + 1,
    kind: 'credit',
    form: 'credit',
    name: creditTargetOf(row.stageId),
    detail: num(row.credit).toFixed(2) + ' 积分 · ' + (CREDIT_SOURCE_LABELS[row.source] || row.source || '其他'),
  }))
}

// The timing strip must be painted from the transcript's real intervals.
// Earlier versions divided each aggregate duration by a block count and
// sprinkled the resulting equal-width bands across the whole bar; that made
// same-colour bands appear at identical intervals whether or not the underlying
// events did. bin/lib/transcript.mjs now records the actual call, generation
// and tool intervals on timing.eventSpans. Here we only normalise their total
// against active time so the strip and the donut share one scale.
function spansOfTiming(timing) {
  if (!timing || !(num(timing.wallMs) > 0)) return []
  const active = Math.max(0, num(timing.wallMs) - Math.min(num(timing.idleMs), num(timing.wallMs)))
  if (active <= 0) return []
  const real = Array.isArray(timing.eventSpans) ? timing.eventSpans : []
  const valid = real
    .filter((s) => s && ['ttft', 'reasoning', 'text', 'toolarg', 'tools'].includes(s.kind)
      && Number.isFinite(s.start) && Number.isFinite(s.end) && s.end > s.start)
    .slice()
    .sort((a, b) => a.start - b.start || a.end - b.end)
  if (valid.length === 0) return []
  const rawTotal = valid.reduce((sum, s) => sum + s.end - s.start, 0)
  if (!(rawTotal > 0)) return []
  // The strip and the donut must share ONE axis. Upstream draws the strip's
  // ticks from the sum of the spans while the donut uses active time; scaling
  // only when the raw sum exceeded active left short sessions with a 2m36s
  // donut against a 1m14s strip. Always normalise to active.
  const scale = active / rawTotal
  return valid.map((s) => {
    const start = Math.round(s.start)
    const end = Math.round(s.start + Math.max(1, (s.end - s.start) * scale))
    return { kind: s.kind, start, end: Math.max(start + 1, end) }
  })
}

function timingForIndex(timing) {
  if (!timing || !Object.hasOwn(timing, 'eventSpans')) return timing
  const copy = { ...timing }
  delete copy.eventSpans
  return copy
}

function toTimeline(session, index, dbCredits, dbContextUsage, archivedIds) {
  const steps = (session.steps || []).filter((s) => num(s.usage?.totalTokens) > 0)
  const requests = []
  const nodes = []
  // The upstream contract shares one seq space between nodes and requests:
  // request.seq is the seq of that step's assistant reply node, and the nodes
  // between two adjacent request.seq values are the next step's inputs. Keeping
  // the two in separate number spaces makes briefOf() find no reply and no
  // inputs (the "输入（无新增）" empty detail), and breaks step/file commands.
  let nodeSeq = 0
  const stepAnchor = new Map()

  for (let si = 0; si < steps.length; si++) {
    const step = steps[si]
    const u = step.usage || {}
    const c = compositionOf(step)
    const stepNodes = previewNodes(step, () => ++nodeSeq)
    nodes.push(...stepNodes)
    // Anchor this request on its assistant reply node when present so the
    // upstream detail panel finds a response; otherwise on the last node of
    // the step. Always increasing, so lowerBound/adjacent-input logic holds.
    const reply = stepNodes.find((n) => n.cat === 'assistant' && n.form !== 'call')
      || stepNodes[stepNodes.length - 1]
    if (reply === undefined) nodeSeq += 1
    const seq = reply !== undefined ? reply.seq : nodeSeq
    stepAnchor.set(num(step.index, si + 1), seq)
    requests.push({
      // A step with no valid event timestamp used to leak Number.MAX_SAFE_INTEGER
      // here, which new Date() rejects and the session picker rendered as
      // "无时间". Out-of-range times become 0 (unknown); the front end falls
      // back to the session-level lastTime computed from real events.
      requestId: String(step.requestId || ''),
      turn: num(step.turn, si + 1), step: num(step.index, si + 1),
      time: (() => { const t = num(step.time); return t > 0 && t < 8.64e15 ? t : 0 })(), seq,
      total: c.total, prompt: num(u.inputTokens),
      system: c.system, tools: c.tools, user: c.user, inject: c.inject,
      skill: c.skill, assistant: c.assistant, tool: c.tool,
      cacheRead: num(u.cachedTokens), output: num(u.outputTokens),
      net: Math.max(0, num(u.totalTokens) - num(u.cachedTokens)),
      // Upstream's duration curve and its right-hand quartile axis read the
      // per-step activeMs written by transcript.mjs. Leave stepCount unset in
      // step granularity: its presence makes timelineChart treat every column
      // as an aggregated turn bar and misaligns the turn labels with the bars.
      ...(num(step.activeMs) > 0 ? { activeMs: num(step.activeMs) } : {}),
    })
  }

  // Real per-request credits come from the desktop app's own DB
  // (session_usage.credit_json, keyed by conversationRequestId). The transcript
  // `credit-usage` events are a fallback for sessions not in that DB. Credits
  // are attributed by exact requestId — never spread over token counts, which
  // fabricated numbers for calls that cost nothing.
  const creditByRequest = new Map()
  const dbSession = dbCredits && typeof dbCredits.get === 'function'
    ? dbCredits.get(String(session.sessionId || ''))
    : null
  if (dbSession) {
    for (const [rid, value] of dbSession) creditByRequest.set(String(rid), num(value))
  }
  for (const event of session.creditEvents || []) {
    const id = String(event.conversationRequestId || '')
    if (!id || creditByRequest.has(id)) continue
    creditByRequest.set(id, num(event.credit))
  }
  let attachedCredit = 0
  for (const request of requests) {
    const rid = String(request.requestId || '')
    const value = rid ? num(creditByRequest.get(rid)) : 0
    request.credit = value
    attachedCredit += value
  }
  // Session total is the sum of real request credits; when the transcript
  // carries an explicit total, prefer whichever is larger so no real spend is
  // lost to a partial request mapping. Never invent a value from token ratios.
  const creditTotal = Math.max(attachedCredit, num(session.credit))

  // Upstream StatsContext renders "billed tokens / cost". In this host the
  // right-hand side is credits, but the left-hand side must still carry the
  // provider-reported billed tokens. Writing cost:{} here made billedTokensOf()
  // return 0 for every session, producing the misleading "0 / 48.68 积分".
  // Mirror the upstream SessionCostUsage shape (provider -> model -> period ->
  // bucket) so no upstream rendering contract is weakened.
  const costUsage = {}
  if (requests.length > 0) {
    const bucket = { uncached: 0, cacheRead: 0, cacheWrite: 0, output: 0 }
    for (const r of requests) {
      const cached = num(r.cacheRead)
      bucket.uncached += Math.max(0, num(r.prompt) - cached)
      bucket.cacheRead += cached
      bucket.output += num(r.output)
    }
    const provider = 'workbuddy'
    const model = String(session.model || 'unknown')
    costUsage[provider] = { [model]: { off: bucket } }
  }

  const generatedReasoning = (session.steps || []).reduce((n, s) => n + num(s.outputComposition?.reasoning), 0)
  const generatedAnswer = (session.steps || []).reduce((n, s) => n + num(s.outputComposition?.assistant), 0)
  const generatedCall = (session.steps || []).reduce((n, s) => n + num(s.outputComposition?.toolCalls), 0)

  const last = requests[requests.length - 1] || null

  // Authoritative context occupancy from the desktop app's own DB. WorkBuddy /
  // CodeBuddy show exactly `session_usage.used / size` in their UI. Sub-agents
  // are not separate rows there, so fall back to the parent session. Anything
  // missing falls back to the transcript-derived estimate below.
  let appUsage = null
  if (dbContextUsage instanceof Map) {
    const sid = String(session.sessionId || '')
    appUsage = dbContextUsage.get(sid) || null
    if (!appUsage && session.parentSessionId) appUsage = dbContextUsage.get(String(session.parentSessionId)) || null
  }
  const authoritativeUsed = appUsage ? num(appUsage.used) : 0
  const authoritativeWindow = appUsage ? num(appUsage.size) : 0

  // Upstream keeps assistantReasoning / assistantAnswerTokens / assistantCallTokens
  // as the *input-side* composition of the assistant tokens currently in the
  // window (they sum to `assistant`). Do not feed last step's output split here:
  // mixing that small output number with the large input `assistant` makes
  // billedParts scale a tiny ratio across the whole prompt and wildly inflate
  // the "tool calls" slice. Split the input assistant by the session-wide
  // output distribution instead, which is the same-unit approximation.
  const current = last ? (() => {
    const totalGen = generatedReasoning + generatedAnswer + generatedCall
    const assistant = num(last.assistant)
    const reasoning = totalGen > 0 ? Math.round(assistant * generatedReasoning / totalGen) : 0
    const answers = totalGen > 0 ? Math.round(assistant * generatedAnswer / totalGen) : 0
    // Keep the three parts summing exactly to `assistant`.
    const calls = Math.max(0, assistant - reasoning - answers)
    return {
      system: last.system, tools: last.tools, user: last.user, inject: last.inject,
      skill: last.skill, assistant,
      assistantReasoning: reasoning,
      assistantAnswerTokens: answers,
      assistantCallTokens: calls,
      tool: last.tool, total: last.total,
    }
  })() : emptyCurrent()

  // fileOps/commands/events carry a step number in `parent`/`resultSeq`/`seq`.
  // Upstream compares those directly against request.seq (locateStepOf,
  // boundaryIndex, filesBefore), so they must use the same anchor seq as the
  // requests now do. Remap them; keep `step` itself for human-facing labels.
  const anchorOf = (value) => stepAnchor.get(value) ?? value
  const files = fileOpsOf(session)
  for (const f of files) f.parent = anchorOf(f.parent)
  // Upstream's command record carries no `parent`; surfaceSeqOf() therefore
  // resolves to resultSeq, which the panel fetches to render the command's real
  // output. Point resultSeq at the tool-result node matched by callId. fall back
  // to the step anchor for commands with no matching result node.
  const resultSeqByCallId = new Map()
  for (const n of nodes) {
    if (n.cat === 'tool' && n.form === 'result' && n.callId && !resultSeqByCallId.has(n.callId)) {
      resultSeqByCallId.set(n.callId, n.seq)
    }
  }
  const commands = commandsOf(session)
  for (const c of commands) {
    const matched = c.callId ? resultSeqByCallId.get(c.callId) : undefined
    if (matched !== undefined) c.resultSeq = matched
    else if (c.resultSeq !== undefined) c.resultSeq = anchorOf(c.resultSeq)
  }
  const timelineEvents = eventsOf(session)
  for (const ev of timelineEvents) ev.seq = anchorOf(ev.seq)
  const events = [...timelineEvents, ...creditEventsOf(session)]
  const countKind = (kind) => events.filter((e) => e.kind === kind).length
  const timing = session.timing && num(session.timing.wallMs) > 0
    ? session.timing
    : { wallMs: 0, ttftMs: 0, genMs: 0, calls: requests.length, toolsMs: 0, toolCalls: 0, tools: {} }
  // Upstream's overview card renders its "最后消息" line only when the session
  // carries a short `lastUser` preview. Derive it here from the last user node
  // so the light index can include it without shipping any detail body.
  const lastUserNode = [...nodes].reverse().find((n) => n && n.cat === 'user')
  const lastUserText = typeof session.lastUser === 'string' && session.lastUser !== ''
    ? session.lastUser
    : lastUserNode
      ? String(lastUserNode.full || lastUserNode.text || '').replace(/\s+/g, ' ').trim()
      : ''

  return {
    ok: true,
    sessionId: session.sessionId || session.id,
    title: session.title || session.id,
    ...(lastUserText ? { lastUser: lastUserText.slice(0, 200) } : {}),
    project: session.project || '',
    cwd: session.cwd || '',
    isSubagent: Boolean(session.isSubagent),
    archived: archivedIds instanceof Set && archivedIds.has(String(session.sessionId || session.id || '')),
    parentSessionId: session.parentSessionId || null,
    agentId: session.agentId || null,
    sourceFile: session.file,
    source: session.source || (session.file && session.file.startsWith('cloud://') ? 'cloud' : 'local'),
    sourceLabel: session.sourceLabel || '',
    transport: session.transport || (session.file && session.file.startsWith('cloud://') ? 'cloud' : 'local'),
    // analyzeSession stores the real event-derived time on `lastTime`; older
    // rows used `time`/`updatedAt`. Read all three before trusting request.time
    // (which can be 0 for timestampless steps). Without this CodeBuddy sessions
    // lose their time in the picker.
    lastTime: num(session.lastTime) || num(session.time) || num(session.updatedAt) || (last ? num(last.time) : 0),
    createdTime: num(session.createdAt),
    // Product belongs to the transcript's real storage path, not to the folder
    // the conversation happened to operate on. CodeBuddy workspaces live under
    // c:\Users\<u>\CodeBuddy\<project> but their JSONL is stored under
    // ~/.workbuddy/projects/c-Users-<u>-CodeBuddy-<slug>/. Only that projects
    // directory segment is a reliable product marker. An explicit cloud origin
    // (set by discoverCloudSessions) still wins.
    host: projectHostOf(session),
    systemPrompt: session.systemPrompt || '',
    systemTokens: num(session.systemTokens),
    // systemAt() selects the last system record with seq < request.seq. Writing
    // the request's own seq made the first request see no system prompt at all.
    systems: requests.map((r) => ({ seq: num(r.seq) - 0.5, time: r.time, tokens: num(r.system) })),
    toolDefinitions: (session.toolDefinitions || []).map((tool) => ({
      name: tool.name,
      tokens: num(tool.tokens),
      description: tool.schema?.description || '',
      schema: tool.schema || {},
      argsRaw: tool.argsRaw || '',
    })),
    model: steps.length ? (steps[steps.length - 1].model || 'unknown') : 'unknown',
    provider: 'hy',
    // The window tier is per-session in WorkBuddy / CodeBuddy. We take it live
    // from sessions.context_window in the app DB and never hardcode a tier, so
    // the occupancy percentage always matches what the UI currently shows.
    // Keep the old guess only as a last-resort fallback for sessions absent
    // from that DB.
    contextWindow: authoritativeWindow || 200000,
    maxOutputTokens: 32000,
    // Authoritative context occupancy from the app DB. The frontend pressure
    // projection prefers this over the transcript-derived `last.total`, which
    // is a text-length heuristic and never matched the app's own number.
    ...(appUsage ? { contextUsage: {
      used: authoritativeUsed,
      size: authoritativeWindow,
      source: appUsage.source || 'app-db',
      ...((appUsage && appUsage.categoryWeights)
        ? { categoryWeights: appUsage.categoryWeights }
        : (session.categoryWeights ? { categoryWeights: session.categoryWeights } : {})),
    } } : {}),
    current,
    requests,
    credit: creditTotal,
    creditUses: creditUsesOf(session),
    cost: costUsage,
    costRead: { usd: creditTotal, ready: true },
    events,
    nodes,
    droppedNodes: 0,
    archive: [],
    counts: {
      turns: new Set(requests.map((r) => num(r.turn, r.seq))).size, steps: requests.length,
      injects: countKind('inject'),
      compactions: countKind('compaction'),
      prunes: countKind('prune'),
      skills: requests.filter((r) => r.skill > 0).length,
      events: events.length,
      modelSwitches: countKind('model'),
    },
    last: last ? { seq: last.seq, total: last.total, prompt: last.prompt } : undefined,
    fileOps: files,
    commands,
    timing: timingForIndex(timing),
    spans: spansOfTiming(timing),
    toolTally: session.toolTally || {},
    programTally: session.programTally || {},
    commandStats: session.commandStats || { runs: commands.length, failed: 0, ms: 0, bg: 0 },
    generatedReasoning,
    generatedAnswerTokens: generatedAnswer,
    generatedCallTokens: generatedCall,
    toolCalls: files.length + commands.length,
    humanInputs: requests.filter((r) => r.user > 0).length,
    answers: requests.length,
  }
}

async function main() {
  const cwd = process.cwd()
  progress('start')
  const days = Number(arg('days', '365'))
  const limit = Number(arg('limit', '600'))
  const maxSteps = Number(arg('max-steps', '400'))
  const rootsOption = arg('roots', '')
  const commandLineRoots = rootsOption ? rootsOption.split(path.delimiter) : []
  // 采集根目录 = 产品目录 + 会话库 cwd + 历史记忆 + --roots。
  // 记忆只写自动解析出的根目录；一次性 --roots 不落盘，避免临时路径变成永久负担。
  const autoRoots = await allTranscriptRootsDetailed(cwd)
  rememberRoots(autoRoots)
  const roots = await allTranscriptRootsDetailed(cwd, commandLineRoots)

  const discovered = await discoverTranscripts({
    cwd, roots, days, session: arg('session', undefined), project: arg('project', undefined), maxFiles: limit,
  })
  const picked = discovered.slice(0, limit)
  progress('discover-wb', `${picked.length}`)
  // WorkBuddy 会话库里的归档状态。正文 JSONL 仍在 projects 目录下照常采集，
  // 这里只取 id 集合用于给会话打 archived 标记，让看板的归档筛选与计数生效。
  const archivedIds = await archivedSessionIds({})
  const localUsage = readLocalUsage({})
  const dbCredits = localUsage?.bySession || null
  // WorkBuddy sessions get real usage from the app DB. CodeBuddy IDE sessions
  // are absent there, but its own logs record per-step usage; merge those in
  // so CB cards show real occupancy instead of a text-length estimate. Real
  // app-DB values win on id collisions (a session present in both sources).
  const dbContextUsage = readContextUsage({})
  let cbUsage = new Map()
  try { cbUsage = readCodeBuddyUsage({ days }) } catch { /* logs optional */ }
  for (const [sid, usage] of cbUsage) {
    if (!dbContextUsage.has(sid)) dbContextUsage.set(sid, usage)
  }
  // New CodeBuddy transcripts carry a native `context-usage` row with the
  // exact five-bucket split (including skills). Prefer it for sessions the
  // desktop DB and IDE logs never saw; when a session exists in both, keep
  // the authoritative DB/log numbers and only attach the native split.
  let cbNativeUsage = new Map()
  try { cbNativeUsage = readCodeBuddyContextUsage({ days }) } catch { /* native rows optional */ }
  for (const [sid, usage] of cbNativeUsage) {
    const prior = dbContextUsage.get(sid)
    if (!prior) {
      dbContextUsage.set(sid, usage)
    } else if (!prior.categoryWeights && usage.categoryWeights) {
      prior.categoryWeights = usage.categoryWeights
    }
  }
  const sessions = []
  for (let wi = 0; wi < picked.length; wi++) {
    const entry = picked[wi]
    if (wi % 100 === 0) progress('analyze-wb', `${wi}/${picked.length}`)
    try {
      // Reads + parses + analyses the transcript, cached by file fingerprint so
      // unchanged sessions are reused across refreshes. DB live values are
      // injected fresh by toTimeline below.
      const cached = await analyzeWithCache(entry.file, maxSteps)
      if (!cached || !cached.analyzed) continue
      sessions.push(toTimeline(cached.analyzed, sessions.length, dbCredits, dbContextUsage, archivedIds))
    } catch {
      // a single unreadable transcript must not block the rest
    }
  }

  // CodeBuddy IDE (CodeBuddy CN) conversations live in a private vscdb + message
  // store under AppData, not in ~/.workbuddy/projects/*.jsonl. Without this pass
  // the dozens of CB IDE projects were silently absent from the board. Bodies
  // are read-only. Real per-step usage comes from readCodeBuddyUsage() above
  // (IDE logs, merged into dbContextUsage); only sessions with no log match
  // fall back to the text-length estimate, and the label tells them apart.
  const includeCb = arg('cb', 'show') !== 'hide'
  if (includeCb) {
    const cbEntries = await discoverCodeBuddySessions({
      days,
      // CB IDE holds ~900 sessions across 100+ projects; the WB --limit (600)
      // is meant for local JSONL transcripts and must not truncate the IDE set.
      limit: Math.max(limit, 2000),
      session: arg('session', undefined),
    })
    progress('discover-cb', `${cbEntries.length}`)
    for (let ci = 0; ci < cbEntries.length; ci++) {
      const cb = cbEntries[ci]
      if (ci % 100 === 0) progress('analyze-cb', `${ci}/${cbEntries.length}`)
      try {
        const analyzed = await analyzeCodeBuddyCached(cb, maxSteps)
        if (!analyzed) continue
        // IDE metadata is authoritative for the human-facing fields; the
        // virtual file path is only used internally for seq/project derivation.
        analyzed.sessionId = cb.cid
        analyzed.title = cb.title || (cb.cwd ? path.basename(cb.cwd) : cb.cid)
        analyzed.cwd = cb.cwd || ''
        analyzed.project = cb.cwd ? path.basename(cb.cwd) : 'WorkBuddy Code'
        analyzed.file = cb.dir
        analyzed.host = 'codebuddy'
        analyzed.source = 'local'
        analyzed.sourceLabel = dbContextUsage.has(cb.cid)
          ? 'WorkBuddy Code IDE · 真实用量（IDE 日志）'
          : 'WorkBuddy Code IDE · 估算 token'
        analyzed.transport = 'local'
        analyzed.time = cb.updatedAt || cb.createdAt
        analyzed.createdAt = cb.createdAt
        analyzed.updatedAt = cb.updatedAt
        sessions.push(toTimeline(analyzed, sessions.length, dbCredits, dbContextUsage, archivedIds))
      } catch {
        // a single unreadable IDE conversation must not block the rest
      }
    }
  }

  // Cloud-only conversations have no local JSONL. They leave no transcript on
  // this machine, so including them produced empty "暂无上下文数据" cards and
  // inflated the session totals with rows that can never have a context trace.
  // Keep the metadata path behind an explicit opt-in for debugging only.
  const includeCloud = arg('cloud', 'hide') === 'show'
  const cloudEntries = includeCloud ? await discoverCloudSessions({
    days,
    limit,
    session: arg('session', undefined),
    project: arg('project', undefined),
    localIds: sessions.map((s) => s.sessionId),
  }) : []
  for (const entry of cloudEntries) {
    sessions.push(toTimeline({
      sessionId: entry.sessionId,
      title: entry.title + '（云端记录）',
      project: entry.project,
      cwd: '',
      file: entry.file,
      host: entry.host,
      systemPrompt: '',
      steps: [],
      timeline: [],
      creditEvents: [],
      toolDefinitions: [],
      credit: 0,
      source: 'cloud',
      sourceLabel: entry.sourceLabel,
      transport: 'cloud',
      time: entry.time,
      createdAt: entry.createdAt,
      updatedAt: entry.updatedAt,
      timing: null,
      toolTally: {},
      programTally: {},
      commandStats: { runs: 0, failed: 0, ms: 0, bg: 0 },
    }, sessions.length, dbCredits, dbContextUsage, archivedIds))
  }
  sessions.sort((a, b) => num(b.lastTime) - num(a.lastTime) || b.requests.length - a.requests.length)

  linkSpawnsToChildren(sessions)

  // Spawn events now carry a linked child id. Keep repeated names unique so
  // two different agents never collapse into one identity in the comms view.
  const spawnByTask = new Map()
  const nameCounts = new Map()
  for (const s of sessions) {
    for (const ev of s.events || []) {
      if (ev.kind !== 'agent') continue
      const key = ev.taskId || (ev.agentId ? 'agent-' + ev.agentId : ev.to)
      if (!key) continue
      const info = {
        name: ev.description || ev.label || ev.name || '',
        description: ev.description || ev.label || '',
        to: ev.to || key,
        agentId: ev.agentId || '',
        mode: ev.mode || 'continuable',
        seq: ev.seq,
      }
      spawnByTask.set(key, info)
      if (info.name) nameCounts.set(info.name, (nameCounts.get(info.name) || 0) + 1)
    }
  }
  for (const s of sessions) {
    if (!s.isSubagent) continue
    const keys = [s.sessionId]
    if (s.agentId) keys.push('agent-' + s.agentId, 'agent-' + shortIdOf(s.agentId))
    const hit = keys.map((key) => spawnByTask.get(key)).find(Boolean)
    const baseName = hit?.name || '子 Agent ' + shortIdOf(s.agentId || s.sessionId)
    const uniqueName = (nameCounts.get(baseName) || 0) > 1
      ? baseName + ' · ' + shortIdOf(s.agentId || s.sessionId)
      : baseName
    s.agentName = uniqueName
    s.title = uniqueName
    s.agentDescription = hit?.description || s.agentDescription || ''
  }

  // Feed the upstream agentTeam projection. Without members/tasks upstream
  // falls back to guessing every sub-agent as "队友" and shows 0 work items.
  for (const s of sessions) {
    const children = sessions.filter((child) => child.isSubagent && child.parentSessionId === s.sessionId)
    const members = [{
      id: s.sessionId,
      name: s.title || s.sessionId,
      role: 'lead',
      phase: 'active',
    }, ...children.map((child) => ({
      id: child.sessionId,
      name: child.agentName || child.title || child.sessionId,
      role: 'teammate',
      phase: 'active',
    }))]
    const tasks = []
    const seen = new Set()
    for (const ev of (s.events || []).filter((e) => e.kind === 'agent')) {
      const child = children.find((item) => item.sessionId === ev.to
        || item.sessionId === ev.taskId
        || (ev.agentId && item.agentId === ev.agentId))
      const id = child?.agentName || child?.sessionId || ev.to || ev.taskId || 'spawn-' + ev.seq
      if (seen.has(id)) continue
      seen.add(id)
      tasks.push({
        id,
        subject: ev.description || ev.name || '委派任务',
        description: ev.description || ev.label || '',
        status: child && (child.requests || []).length > 0 ? 'completed' : 'in_progress',
        ...(child ? { ownerId: child.sessionId, ownerName: child.agentName || child.title } : {}),
        blockedBy: [],
        writeScopes: [],
        ready: true,
        warnings: [],
      })
    }
    s.agentTeam = { enabled: true, members, tasks }
    s.subagentCatalog = children.map((child) => ({
      id: child.sessionId,
      name: child.agentName || child.title || child.sessionId,
      mode: 'continuable',
    }))
  }

  // A manual --full calibration re-pulls the authoritative billing API instead
  // of reusing the 5-minute cache; routine incremental runs keep the cache.
  const credits = FORCE_FULL
    ? await loadCredits({ cwd })
    : await loadCreditsCached({ cwd })
  progress('assemble', `${sessions.length}`)
  const payload = {
    meta: {
      generatedAt: new Date().toISOString(),
      cwd, days, limit,
      attribution: 'UI: dsh-context project (Apache-2.0), bowenliang123. Adaptation: bdy-context by yushichadao.',
    },
    credits,
    sessions,
  }
  // Read strategy: the browser bundle and the /live poll carry only a light
  // index (no per-turn body), so first paint stays fast. The heavy detail
  // fields live in one file per session and are fetched only when a session is
  // opened. The full snapshot is still written verbatim as the source of truth
  // and for rollback, so no transcript data is ever dropped by this split.
  // The light index carries the session-level summary AND the small
  // per-request token rows (requests/timing) that the overview KPIs, day
  // series and session list totals need on first paint. The truly heavy
  // per-turn arrays (commands/spans/events/fileOps) plus the four detail body
  // fields are written to each session's own detail file and fetched only
  // when the user opens that session (bin/cli.mjs /api/dsh-context/detail +
  // app/detailLoader.js). This is the "collect while showing, load what the
  // user opens first" strategy: first paint never waits for nor downloads
  // the whole conversation corpus.
  const DETAIL_KEYS = ['nodes', 'toolDefinitions', 'systems', 'systemPrompt']
  // Heavy fields stripped from BOTH index tiers; served per-session on demand.
  const HEAVY_KEYS = ['commands', 'spans', 'events', 'fileOps', ...DETAIL_KEYS]
  // Empty shells (no requests, no steps, no transcript file) cannot show a
  // context trace and surface as blank "WorkBuddy" rows in the session list.
  // Keep them in sessions.json as the source of truth, but omit them from the
  // light index the UI reads — no transcript data is dropped.
  const visibleSessions = sessions.filter((s) => (
    num(s.requests?.length) > 0 || num(s.steps?.length) > 0 || Boolean(s.file)
  ))
  // A single light index now serves both first paint and every background
  // refresh. requests/timing stay (small, needed by the overview KPIs); the
  // heavy arrays go to per-session detail files and are loaded only for the
  // session the user actually opens. Nothing downloads the whole corpus, so
  // there is no "wait until everything is collected before the UI updates".
  // The overview's tool/skill/cmd tallies aggregate across every session, so
  // keep a compact projection of commands/fileOps (only the tally fields) in
  // the index; opening a session replaces it with the full array from detail.
  const indexSessions = visibleSessions.map((s) => {
    const row = { ...s, hasDetail: true }
    for (const key of HEAVY_KEYS) delete row[key]
    row.commands = (s.commands || []).map((c) => ({
      tool: c.tool, program: c.program, time: c.time,
      ...(c.background === true ? { background: true } : {}),
    }))
    row.fileOps = (s.fileOps || []).map((op) => ({
      tool: op.tool, skill: op.skill, time: op.time,
    }))
    return row
  })
  const indexPayload = { meta: payload.meta, credits: payload.credits, sessions: indexSessions }
  // The dashboard bundle ships code only, never the user's transcripts. DATA is
  // an empty runtime shell; the real snapshot is fetched from the loopback
  // /api/dsh-context/live route and injected before React mounts (see
  // bootstrapLive in app/main.jsx). Keeping sessions.js data-free is what makes
  // this project safe to open-source: cloning the repo pulls no private data,
  // and each user's sessions are read from their own machine at runtime.
  const js = '// generated by bin/collect.mjs — do not edit\n' +
    '// Runtime shell only. Data is loaded from /api/dsh-context/live.\n' +
    'export const DATA = { meta: {}, credits: {}, sessions: [] }\n'
  const dataDir = path.join(ROOT, 'app', 'data')
  const detailsDir = path.join(dataDir, 'details')
  await fs.mkdir(detailsDir, { recursive: true })
  // Details go down first and live-index.json goes down last. The frontend
  // polls the index, so the index is the commit point: once a new session is
  // visible there, its detail file is already on disk. This keeps continuous
  // background collection safe while the dashboard is open.
  const kept = new Set()
  // Detail write is the slowest part of assembly: ~1000 files / ~450 MB, with a
  // single transcript reaching 13 MB. The transcript analysis above is already
  // incremental (byte-offset cache), but a naive loop here rewrote every detail
  // file on every poll. Skip unchanged ones by comparing a tiny SHA-1 sidecar
  // against the freshly serialized body, and write only what actually changed,
  // in small parallel batches. The index files stay the commit point, written
  // last, so a reader never sees an index referencing a half-written detail.
  //
  // A sidecar is trusted only when the detail file itself is present and
  // non-empty; missing/corrupt/tampered bodies are always rewritten. --full
  // ignores the sidecars and rebuilds everything (authoritative calibration).
  const detailStep = Math.max(1, Math.ceil(sessions.length / 20))
  const WRITE_CONCURRENCY = 8
  // Duplicate session ids (e.g. a sub-agent session merged into its parent)
  // map to the same detail file. Keep one write per target file so a batch can
  // never race two writes onto the same path, on Windows or POSIX.
  const pendingByFile = new Map()
  for (let i = 0; i < sessions.length; i++) {
    const s = sessions[i]
    const name = encodeURIComponent(String(s.sessionId)) + '.json'
    const sidecarName = name + '.sha1'
    kept.add(name)
    kept.add(sidecarName)
    const detail = { sessionId: s.sessionId }
    for (const key of HEAVY_KEYS) detail[key] = s[key]
    const text = JSON.stringify(detail)
    const hash = crypto.createHash('sha1').update(text).digest('hex')
    pendingByFile.set(name, { name, sidecarName, text, hash })
    if ((i + 1) % detailStep === 0 || i === sessions.length - 1) {
      progress('assemble', `${i + 1}/${sessions.length}`)
    }
  }
  const pending = [...pendingByFile.values()]
  // Decide and write in bounded-parallel batches. Each task is independent, so
  // concurrency turns hundreds of small file writes into a few round trips.
  let changed = 0
  let skipped = 0
  const writeDetail = async (item) => {
    const detailPath = path.join(detailsDir, item.name)
    const sidecarPath = path.join(detailsDir, item.sidecarName)
    let reusable = false
    if (!FORCE_FULL) {
      try {
        const [bodyStat, sidecar] = await Promise.all([
          fs.stat(detailPath),
          fs.readFile(sidecarPath, 'utf8'),
        ])
        reusable = bodyStat.size > 0 && sidecar.trim() === item.hash
      } catch { /* missing body or sidecar -> rewrite */ }
    }
    if (reusable) { skipped++; return }
    // Write the body first, then the sidecar: if we crash between the two, the
    // next run sees a mismatched/missing sidecar and rewrites. Never a stale hit.
    await writeAtomic(detailPath, item.text)
    await writeAtomic(sidecarPath, item.hash)
    changed++
  }
  for (let i = 0; i < pending.length; i += WRITE_CONCURRENCY) {
    await Promise.all(pending.slice(i, i + WRITE_CONCURRENCY).map(writeDetail))
  }
  progress('assemble', `${sessions.length}/${sessions.length} (写 ${changed} 跳过 ${skipped})`)
  progress('finalize', `${sessions.length}`)
  try {
    for (const file of await fs.readdir(detailsDir)) {
      if ((file.endsWith('.json') || file.endsWith('.sha1')) && !kept.has(file)) {
        await fs.unlink(path.join(detailsDir, file))
      }
    }
  } catch { /* best effort stale cleanup */ }
  await writeAtomic(path.join(dataDir, 'sessions.js'), js)
  await writeAtomic(path.join(dataDir, 'sessions.json'), JSON.stringify(payload, null, 2) + '\n')
  await writeAtomic(path.join(dataDir, 'credits.json'), JSON.stringify(credits, null, 2) + '\n')
  // Both index files are now the same light snapshot: boot() reads base-index
  // for first paint, the poll reads live-index for refreshes. Details land on
  // disk first, so once either index is visible its per-session detail files
  // are already present. No heavy array is ever written into an index.
  const indexText = JSON.stringify(indexPayload) + '\n'
  await writeAtomic(path.join(dataDir, 'base-index.json'), indexText)
  await writeAtomic(path.join(dataDir, 'live-index.json'), indexText)
  process.stdout.write(`收集完成：${sessions.length} 个会话，${sessions.reduce((n, s) => n + s.requests.length, 0)} 个请求\n`)
  const creditFailure = credits.failureReason ? `，失败原因：${credits.failureReason}` : ''
  process.stdout.write(`积分余额：${credits.remaining.toFixed(2)} / ${credits.total}（${credits.origin}）${creditFailure}\n`)
  process.stdout.write(`数据文件：${path.join(ROOT, 'app', 'data', 'sessions.js')}\n`)
  progress('done', `${sessions.length}`)
}

// Reading the live credit balance spawns a Python helper that scans the
// WorkBuddy process memory for its token (up to ~25s on a busy VM) and then
// calls the billing API. That cost dominated every manual refresh even though
// the balance barely moves second to second. Reuse the last on-disk snapshot
// for a short TTL; a background refresh still happens naturally on the next
// collect once the TTL lapses. `history` is derived from the local DB and is
// refreshed separately below, so it never goes stale with the cached balance.
const CREDITS_TTL_MS = 5 * 60 * 1000
const CREDITS_FETCH_DEADLINE_MS = 42000

function withDeadline(promise, ms) {
  let timer
  const deadline = new Promise((_, reject) => {
    timer = setTimeout(() => reject(new Error('积分接口超时')), ms)
  })
  return Promise.race([promise, deadline]).finally(() => clearTimeout(timer))
}

function progress(stage, detail = '') {
  process.stderr.write('PROGRESS ' + stage + (detail ? ' ' + detail : '') + '\n')
}

async function loadCreditsCached(options = {}) {
  const creditsFile = path.join(ROOT, 'app', 'data', 'credits.json')
  let cached = null
  try {
    cached = JSON.parse(await fs.readFile(creditsFile, 'utf8'))
    const age = cached && cached.updatedAt ? Date.now() - Date.parse(cached.updatedAt) : Infinity
    // Only reuse a real signed-in API snapshot; never cache a transient error
    // or a "balance unknown" result.
    if (Number.isFinite(age) && age >= 0 && age < CREDITS_TTL_MS
        && cached.balanceKnown && typeof cached.origin === 'string' && cached.origin.startsWith('api:')) {
      // Even a fresh snapshot must belong to the current signed-in account. A
      // release package copied from another computer can carry a recent updatedAt;
      // age alone used to make its balance appear as ours. reuseSnapshot re-runs
      // the account check against today's local DB on every hit, so the same
      // account works across machines while a different account is rejected.
      try {
        const mod = await import(pathToFileURL(path.join(ROOT, 'bin', 'lib', 'credits.mjs')).href)
        const local = mod.readLocalUsage(options)
        const reused = mod.reuseSnapshot(cached, local, options)
        if (reused) return reused
      } catch { /* fall through to a fresh fetch */ }
    }
  } catch { /* no usable cache — fetch live below */ }

  // Refresh failed or expired: never let a degraded/unavailable result replace
  // a valid snapshot on disk. A failed call may have zero remaining and
  // balanceKnown=false; writing that into credits.json and live-index.json is
  // what made the dashboard's balance drop to 0 after a single 401. Keep the
  // last snapshot (freshly re-checked against today's local DB), labelled as a
  // snapshot, so the number stays but is never passed off as a live reading.
  progress('credits')
  let fresh = null
  try {
    fresh = await withDeadline(loadCredits(options), CREDITS_FETCH_DEADLINE_MS)
    if (fresh && fresh.failureReason) {
      process.stderr.write(`[credits] ${fresh.failureReason}\n`)
    }
  } catch (error) {
    process.stderr.write(`[credits] 刷新失败，沿用上次快照：${error.message}\n`)
  }
  // A real API response (live / token / cookie / env) always wins. Only a
  // degraded result is held back in favour of the on-disk snapshot.
  if (fresh && fresh.balanceKnown === true && typeof fresh.origin === 'string'
      && fresh.origin.startsWith('api:')) return fresh
  if (fresh && fresh.origin === 'env-json') return fresh
  if (cached) {
    const { reuseSnapshot } = await import(pathToFileURL(path.join(ROOT, 'bin', 'lib', 'credits.mjs')).href)
    let local = null
    try {
      const mod = await import(pathToFileURL(path.join(ROOT, 'bin', 'lib', 'credits.mjs')).href)
      local = mod.readLocalUsage(options)
    } catch { /* keep cached identity as-is */ }
    const reused = reuseSnapshot(cached, local, options)
    if (reused) {
      if (fresh && fresh.failureReason) reused.failureReason = fresh.failureReason
      return reused
    }
    // A snapshot from a different account (or an old unbound one) is not ours
    // to show. Fall through to the degraded result rather than display a
    // foreign balance as if it belonged to the signed-in user.
    if (fresh) return fresh
  }
  return fresh || loadCredits({ ...options, skipLive: true })
}

// The transcript is an append-only journal. Re-reading + JSON-parsing a 90 MB
// file on every poll costs ~600 ms and grows linearly with conversation length.
// Instead, cache the compacted events AND the exact byte offset they came from.
// On the next run, read only the appended tail and concatenate — the resulting
// events are byte-for-byte identical to a full read (verified), so this is an
// exact optimization, not an approximation. Only the current session grows; the
// other ~190 sessions are pure cache hits.
//
// A full rebuild is still available: `collect --full` ignores the cache. Manual
// refresh uses it as an authoritative re-scan / calibration.
// Cache lives OUTSIDE the skill directory, in the user cache area. Deleting
// the skill (from the CB/W UI or via uninstall) deliberately keeps it, so a
// later reinstall reuses the analysis instead of re-parsing every session.
const ANALYSIS_CACHE_DIR = path.join(os.homedir(), '.workbuddy', 'cache', 'bdy-context-analysis-v2')
const FORCE_FULL = process.argv.includes('--full')
let analysisCacheReady = false

function cachePathOf(full, maxSteps) {
  return path.join(
    ANALYSIS_CACHE_DIR,
    crypto.createHash('sha1').update([full, maxSteps].join('|')).digest('hex'),
  )
}

async function analyzeWithCache(file, maxSteps) {
  const full = expandHome(file)
  let stat
  try { stat = await fs.stat(full) } catch { return null }
  const base = cachePathOf(full, maxSteps)
  const metaFile = base + '.meta.json'
  const eventsFile = base + '.events.json'
  const opts = { maxEvents: 40000 }

  let meta = null
  if (!FORCE_FULL) {
    // The hot path reads ONLY the small meta file (offset + analyzed result),
    // never the potentially hundreds-of-MB events array. That keeps an
    // unchanged poll flat regardless of how long the conversation has grown.
    try {
      const value = JSON.parse(await fs.readFile(metaFile, 'utf8'))
      if (value && Number.isFinite(value.byteOffset)
          && value.analyzed && Number.isFinite(value.size)) {
        meta = value
      }
    } catch { /* cold or corrupt cache — rebuild below */ }
  }

  // Unchanged transcript: reuse the analyzed result verbatim. One tiny read,
  // no re-analysis, no cache write. ~189 of 190 sessions take this path.
  if (meta && meta.size === stat.size && stat.size >= meta.byteOffset) {
    return { analyzed: meta.analyzed }
  }

  // The file grew (or was truncated). Load the cached events so we can append
  // only the new tail. A smaller file invalidates the old byte boundary.
  let events = null
  let byteOffset = 0
  if (meta && stat.size >= meta.byteOffset) {
    try {
      const stored = JSON.parse(await fs.readFile(eventsFile, 'utf8'))
      if (Array.isArray(stored.events)) {
        events = stored.events
        byteOffset = meta.byteOffset
      }
    } catch { /* missing events snapshot — rebuild from byte 0 */ }
  }
  if (events === null) {
    const read = await readEventsFrom(full, 0, opts)
    events = read.events
    byteOffset = read.byteOffset
  } else if (stat.size > byteOffset) {
    // Only the appended tail is read; tail events are already compactEvent()'d
    // by readEventsFrom, identical to the head events from the cache.
    const read = await readEventsFrom(full, byteOffset, opts)
    if (read.events.length) events = events.concat(read.events)
    byteOffset = read.byteOffset
  }
  if (!events || events.length === 0) return null

  const analyzed = analyzeSession(full, events, { maxSteps, maxEvents: 40000 })
  let categoryWeights = null
  try { categoryWeights = computeCategoryWeights({ events }) } catch { /* keep going without weights */ }
  if (categoryWeights) analyzed.categoryWeights = categoryWeights

  // Persist both parts so the next unchanged poll stays on the tiny hot path.
  // Best-effort: a write failure must never break collection.
  try {
    if (!analysisCacheReady) {
      await fs.mkdir(ANALYSIS_CACHE_DIR, { recursive: true })
      analysisCacheReady = true
    }
    await writeAtomic(metaFile, JSON.stringify({ byteOffset, size: stat.size, analyzed }))
    await writeAtomic(eventsFile, JSON.stringify({ byteOffset, events }))
  } catch { /* ignore */ }
  return { analyzed }
}

// CB IDE stores a conversation as a directory of per-message JSON files rather
// than one append-only JSONL, so the byte-offset cache above does not apply.
// Use a cheap directory fingerprint (message count + newest mtime) instead:
// unchanged conversations are pure cache hits, so a 900-session refresh stays
// fast. A live IDE conversation gets a new fingerprint as messages are added.
async function codeBuddyFingerprint(cb) {
  try {
    const entries = await fs.readdir(path.join(cb.dir, 'messages'), { withFileTypes: true })
    let newest = 0
    let count = 0
    for (const e of entries) {
      if (!e.name.endsWith('.json') || !e.isFile()) continue
      count++
      try {
        const st = await fs.stat(path.join(cb.dir, 'messages', e.name))
        if (st.mtimeMs > newest) newest = st.mtimeMs
      } catch { /* ignore */ }
    }
    return count + ':' + Math.round(newest)
  } catch {
    return '0:0'
  }
}

async function analyzeCodeBuddyCached(cb, maxSteps) {
  const fp = await codeBuddyFingerprint(cb)
  const key = crypto.createHash('sha1').update(['cb', cb.cid, fp, maxSteps].join('|')).digest('hex')
  const cacheFile = path.join(ANALYSIS_CACHE_DIR, 'cb-' + key + '.json')
  if (!FORCE_FULL) {
    try { return JSON.parse(await fs.readFile(cacheFile, 'utf8')) } catch { /* rebuild */ }
  }
  // Read the full IDE history. Truncation used to drop older turns to bound the
  // embedded bundle; with detail split into per-session files that constraint
  // is gone, so nothing is discarded. Read cost is bounded by maxEvents only.
  const events = await readCodeBuddyEvents(cb.dir, { maxEvents: 40000 })
  if (!events.length) return null
  const analyzed = analyzeSession(codeBuddyVirtualFile(cb), events, { maxSteps, maxEvents: 40000 })
  try {
    if (!analysisCacheReady) {
      await fs.mkdir(ANALYSIS_CACHE_DIR, { recursive: true })
      analysisCacheReady = true
    }
    await fs.writeFile(cacheFile, JSON.stringify(analyzed))
  } catch { /* ignore */ }
  return analyzed
}

main().catch((error) => {
  console.error(error)
  process.exitCode = 1
})
