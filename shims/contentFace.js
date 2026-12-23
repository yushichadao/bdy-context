// 为上游客户端提供宿主侧接口。
//
// DeepSeek 客户端通过注入的 `remote.session` 历史页读取完整正文，
// 通过 RPC 接口打开工作区路径。WorkBuddy / WorkBuddy Code 没有这些能力，
// 这里用已采集的 JSONL 快照按上游期望的事件结构提供同等数据。
// upstream/ 下的文件不会被写入。

import { watchHistoryFaces } from '../upstream/client/historyPage.ts'
import { DATA } from '../app/data/sessions.js'
import { findSessionView, numOf } from '../app/sessionModel.js'

const textOf = (node) => {
  const raw = typeof node?.full === 'string' && node.full !== '' ? node.full : node?.text
  return typeof raw === 'string' ? raw : ''
}

// Local media is addressed by its absolute path. encodeURIComponent keeps the
// id URL-safe (including Chinese filenames) without needing a Node-only Buffer
// in the browser bundle. The loopback media route decodes the same id.
export const mediaIdOf = (file) => 'file:' + encodeURIComponent(String(file || ''))

function attachmentBlocksOf(node) {
  const refs = Array.isArray(node?.attachments) ? node.attachments : []
  return refs.map((ref) => ({
    type: ref.kind === 'image' ? 'image' : 'file',
    attachment: {
      attachmentId: mediaIdOf(ref.path),
      name: ref.name || String(ref.path || '').split(/[\\/]/).pop() || 'attachment',
      ...(ref.bytes > 0 ? { bytes: ref.bytes } : {}),
      ...(ref.mediaType ? { mediaType: ref.mediaType } : {}),
      ...(ref.width > 0 ? { width: ref.width } : {}),
      ...(ref.height > 0 ? { height: ref.height } : {}),
    },
  }))
}

let viewCache = { key: '', view: null }
function viewOf(id) {
  // The detail body arrives after first paint via the on-demand loader. Key the
  // cache on its revision too, otherwise the first empty view would be sticky.
  const row = Array.isArray(DATA.sessions)
    ? DATA.sessions.find((s) => s?.sessionId === id)
    : null
  const key = String(id || '') + '|' + String(DATA.meta?.generatedAt || '')
    + '|' + String(row?.detailRev || 0)
  if (viewCache.key !== key) {
    viewCache = { key, view: findSessionView(id) }
  }
  return viewCache.view
}

function headerToolsOf(session, request) {
  const definitions = Array.isArray(session?.toolDefinitions) ? session.toolDefinitions : []
  const raw = definitions.reduce((n, tool) => n + numOf(tool.tokens), 0)
  return definitions.map((tool) => ({
    name: tool.name,
    tokens: raw > 0
      ? Math.max(1, Math.round(numOf(request?.tools) * numOf(tool.tokens) / raw))
      : 1,
    description: tool.description || ('WorkBuddy / WorkBuddy Code 工具：' + tool.name),
    schema: tool.schema || {},
  }))
}

function recordsFor(session, seq) {
  const nodes = Array.isArray(session?.nodes) ? session.nodes : []
  const records = []
  const node = nodes.find((n) => numOf(n.seq) === seq)
  if (node) {
    const text = textOf(node)
    const extra = attachmentBlocksOf(node)
    if (node.form === 'call' || node.cat === 'tool') {
      records.push({
        event: {
          type: 'tool/call',
          seq,
          data: {
            callId: String(node.callId || ('seq-' + seq)),
            name: String(node.tool || node.name || 'tool'),
            arguments: String(node.argsRaw || text),
          },
        },
      })
    }
    if (node.cat === 'tool') {
      records.push({
        event: {
          type: 'tool/result',
          seq,
          data: {
            message: {
              content: [{ type: 'text', text }, ...extra],
              toolCallId: String(node.callId || ('seq-' + seq)),
              source: { callId: String(node.callId || ('seq-' + seq)) },
              isError: node.err === true,
            },
          },
        },
      })
    } else if (node.cat === 'user' || node.cat === 'inject' || node.cat === 'skill') {
      records.push({
        event: { type: 'user/message', seq, data: { content: [{ type: 'text', text }, ...extra] } },
      })
    } else {
      records.push({
        event: {
          type: 'assistant/message',
          seq,
          data: { message: { content: [{ type: 'text', text }, ...extra] } },
        },
      })
    }
  }

  // System epochs live at request.seq - 0.5 (collector) and request headers at
  // -0.25 (projectionsOf). Keep them distinct: upstream's header fetcher caches
  // the last event at a seq, so returning both at one seq erased either the
  // system prompt or every tool schema.
  //
  // Match the system epoch by its own seq, not by request.seq - 0.5. Merging a
  // session with its sub-agents shifts both arrays by each family member's
  // seqBase, so a system node and its request can land apart; requiring the
  // -0.5 relation made fetchHeader() return null for those epochs and the
  // browser rendered "会话日志中未找到该条目的完整内容" instead of the prompt.
  const systems = Array.isArray(session?.systems) ? session.systems : []
  const systemEpoch = systems.find((s) => Math.abs(numOf(s.seq) - seq) < 0.001)
  if (systemEpoch) {
    const system = String(session?.systemPrompt || '')
    records.push({
      event: {
        type: 'system/message',
        seq,
        data: { message: { content: [{ type: 'text', text: system }] } },
      },
    })
    return records
  }
  const requests = Array.isArray(session?.requests) ? session.requests : []
  const headerRequest = requests.find((r) => Math.abs(numOf(r.seq) - 0.25 - seq) < 0.001)
  if (headerRequest) {
    records.push({
      event: {
        type: 'request/header',
        seq,
        data: {
          header: {
            seq,
            time: numOf(headerRequest.time),
            systemTokens: numOf(headerRequest.system),
            tools: headerToolsOf(session, headerRequest),
          },
        },
      },
    })
  }
  return records
}

export function installContentFace(ctx) {
  const page = async (request) => {
    const seq = Number(request?.throughSeq)
    const session = viewOf(request?.address?.sessionId)
    const records = Number.isFinite(seq) ? recordsFor(session, seq) : []
    return { records }
  }

  // Upstream's own watcher binds this object and publishes the page face to
  // every consumer (context view, modal, browser) through useHistoryFace().
  ctx.remote = { session: { page } }
  watchHistoryFaces(ctx)

  // Workspace paths cannot be opened by a standalone page. Report the capability
  // honestly and route an explicit open request into the shell so the button has
  // a visible, source-shaped response instead of being inert.
  ctx.connection = {
    isLoopback: true,
    rpc: {
      call: async (channel, endpoint, payload) => {
        if (endpoint === 'session/canOpenWorkspacePath') return { ok: true, value: true }
        if (endpoint === 'session/openWorkspacePath') {
          const target = payload?.args?.request?.path
          if (typeof target === 'string' && target !== '') {
            void fetch('/api/dsh-context/open', {
              method: 'POST',
              headers: { 'content-type': 'application/json' },
              body: JSON.stringify({ path: target }),
            }).then((r) => r.json()).then((result) => {
              if (result?.ok !== true) {
                window.dispatchEvent(new CustomEvent('bdy-open-path', { detail: { path: target } }))
              }
            }).catch(() => {
              window.dispatchEvent(new CustomEvent('bdy-open-path', { detail: { path: target } }))
            })
          }
          return { ok: true, value: true }
        }
        return { ok: false, value: null }
      },
    },
  }
}
