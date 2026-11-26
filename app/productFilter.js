// Product filter (WorkBuddy / CodeBuddy) for the standalone host.
//
// Sessions are identified by where the transcript file is actually stored,
// NOT by the folder the conversation was operating on. CodeBuddy projects have
// their own workspace folder (c:\Users\<u>\CodeBuddy\<project>), but their
// JSONL is written under ~/.workbuddy/projects/c-Users-<u>-CodeBuddy-<slug>/.
// The only stable product marker is that projects directory segment, so that
// is what `productOf` reads. cwd / title / host are deliberately not trusted:
// they describe what a session touched, not which product produced it.

const KEY = 'bdy-context:product-filter'
export const PRODUCT_OPTIONS = ['both', 'workbuddy', 'codebuddy']

const listeners = new Set()

function read() {
  try {
    const raw = localStorage.getItem(KEY)
    return PRODUCT_OPTIONS.includes(raw) ? raw : 'both'
  } catch {
    return 'both'
  }
}

let current = read()

// The collector now writes an authoritative host from the transcript path.
// Snapshots collected before that fix may still carry `host: 'workbuddy'` on a
// CodeBuddy transcript, so re-derive from sourceFile and let an explicit host
// win only when sourceFile is missing.
export function productOf(session) {
  const file = String(session?.sourceFile || '').replace(/\\/g, '/')
  if (file) {
    const projects = file.split('/')
    // Look at the projects directory segment and everything after it. A
    // CodeBuddy marker in any later segment still means a CodeBuddy session;
    // an unrelated word "codebuddy" in a document title does not.
    const at = projects.findIndex((seg) => seg.toLowerCase() === 'projects')
    const tail = (at >= 0 ? projects.slice(at + 1) : projects).join('/').toLowerCase()
    if (/codebuddy/.test(tail)) return 'codebuddy'
    if (/workbuddy/.test(tail)) return 'workbuddy'
    return 'unknown'
  }
  const host = String(session?.host || '').toLowerCase()
  if (host === 'codebuddy' || host === 'workbuddy') return host
  return 'unknown'
}

export function matchesProduct(session, filter = current) {
  if (filter === 'both') return true
  return productOf(session) === filter
}

export function filterByProduct(list, filter = current) {
  if (filter === 'both' || !Array.isArray(list)) return list
  return list.filter((s) => matchesProduct(s, filter))
}

export function getProductFilter() {
  return current
}

export function setProductFilter(value) {
  const next = PRODUCT_OPTIONS.includes(value) ? value : 'both'
  if (next === current) return
  current = next
  try { localStorage.setItem(KEY, next) } catch {}
  for (const listener of listeners) listener(next)
}

export function subscribeProductFilter(listener) {
  listeners.add(listener)
  return () => listeners.delete(listener)
}
