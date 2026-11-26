// Session-relative "active time" formatter for the native shell.
//
// Upstream fmtTime() renders a wall-clock HH:mm:ss from an absolute epoch
// timestamp. WorkBuddy / CodeBuddy sessions commonly span days or weeks, so a
// bare clock time ("07:35:21") is ambiguous and is not the time the user
// actually spent in the conversation. The native shell instead shows a stopwatch
// of ACTIVE time: the sum of gaps between real events, with idle gaps dropped.
//
//     0:02:56   -> 2 minutes 56 seconds of active work in the session
//     1:02:56   -> 1 hour 2 minutes 56 seconds of active work
//     2:05:04   -> a session that ran on 8/6 and 8/14 then resumed 11/9;
//                  the 7.5-day and 87-day idle gaps are NOT counted
//
// A gap longer than IDLE_GAP_MS (30 min) is treated as "user left the desk":
// neither the gap nor anything inside it advances the stopwatch. The real
// instant of any row is still available in its hover tooltip (fmtWallDateTime),
// so nothing about wall-clock truth is lost — only the relative number changes.
//
// Absolute wall-clock times that must stay real (session list dates, etc.) are
// still handled by upstream's fmtTime/fmtDateTime, which we leave intact.
// This shim is injected at build time only into the in-session time columns
// (commands, tool results, events, file activity, request detail, timing).
//
// Timezone: timestamps are UTC epoch milliseconds. Any wall-clock fallback in
// this module honours the detected system timezone explicitly, so a machine in
// a non-UTC zone never sees a shifted clock.

const IDLE_GAP_MS = 30 * 60 * 1000
const VALID_MAX = 8.64e15

let activeOrigin = 0
let anchors = []      // ascending, de-duplicated event timestamps
let prefixMs = []     // prefixMs[i] = active ms elapsed at anchors[i]

// t is a hint for the session origin; timeline is the full set of real event
// timestamps. Every gap between consecutive anchors that is <= IDLE_GAP_MS
// counts as active time; longer gaps are skipped entirely.
export function setActiveOrigin(t, timeline) {
  const valid = (x) => Number.isFinite(x) && x > 0 && x < VALID_MAX
  const src = Array.isArray(timeline) && timeline.length ? timeline : (valid(t) ? [t] : [])
  anchors = [...new Set(src.filter(valid))].sort((a, b) => a - b)
  prefixMs = []
  let acc = 0
  for (let i = 0; i < anchors.length; i++) {
    if (i > 0) {
      const gap = anchors[i] - anchors[i - 1]
      if (gap <= IDLE_GAP_MS) acc += gap
    }
    prefixMs[i] = acc
  }
  activeOrigin = anchors.length ? anchors[0] : 0
}

export function getActiveOrigin() {
  return activeOrigin
}

const pad = (n) => String(n).padStart(2, '0')

// Upper bound: number of anchors <= t.
function upperBound(t) {
  let lo = 0
  let hi = anchors.length
  while (lo < hi) {
    const mid = (lo + hi) >>> 1
    if (anchors[mid] <= t) lo = mid + 1
    else hi = mid
  }
  return lo
}

// Active offset from session origin as a single unbounded stopwatch:
// H:MM:SS where H keeps growing across days. Idle gaps never advance it.
export function fmtSessionTime(t) {
  if (!Number.isFinite(t) || t <= 0) return '—'
  if (activeOrigin > 0 && t >= activeOrigin) {
    let ms = 0
    const n = upperBound(t) - 1
    if (n >= 0) {
      ms = prefixMs[n]
      if (n < anchors.length - 1) {
        const gap = anchors[n + 1] - anchors[n]
        if (gap <= IDLE_GAP_MS) ms += t - anchors[n]
      }
    }
    const sec = Math.floor(ms / 1000)
    const h = Math.floor(sec / 3600)
    const m = Math.floor((sec % 3600) / 60)
    const s = sec % 60
    return `${h}:${pad(m)}:${pad(s)}`
  }
  // No origin (e.g. a stray record before any request): fall back to a
  // timezone-correct wall clock rather than a bogus offset.
  return fmtWallClock(t)
}

const zone = (() => {
  try { return Intl.DateTimeFormat().resolvedOptions().timeZone || undefined }
  catch { return undefined }
})()

const CLOCK_FMT = new Intl.DateTimeFormat('en-GB', {
  hour12: false, hour: '2-digit', minute: '2-digit', second: '2-digit',
  ...(zone ? { timeZone: zone } : {}),
})
const DATE_TIME_FMT = new Intl.DateTimeFormat('en-GB', {
  year: 'numeric', month: '2-digit', day: '2-digit',
  hour12: false, hour: '2-digit', minute: '2-digit', second: '2-digit',
  ...(zone ? { timeZone: zone } : {}),
})

export function fmtWallClock(t) {
  const d = new Date(t)
  if (isNaN(d.getTime())) return '—'
  return CLOCK_FMT.format(d)
}

export function fmtWallDateTime(t) {
  const d = new Date(t)
  if (isNaN(d.getTime())) return '—'
  return DATE_TIME_FMT.format(d)
}
