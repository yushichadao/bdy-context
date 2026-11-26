// Session-relative "active time" formatter for the native shell.
//
// Upstream fmtTime() renders a wall-clock HH:mm:ss from an absolute epoch
// timestamp. WorkBuddy / CodeBuddy sessions commonly span days or weeks, so a
// bare clock time ("07:35:21") is ambiguous and is not the time the user
// actually spent in the conversation. The native shell instead shows the
// offset from the session's first real event (active origin):
//
//     2:56        -> 2 minutes 56 seconds into the session
//     1:02:56     -> 1 hour 2 minutes 56 seconds in
//     2271:29:15  -> a 94-day session (hours keep counting, never wrap to days)
//
// Absolute wall-clock times that must stay real (session list dates, etc.) are
// still handled by upstream's fmtTime/fmtDateTime, which we leave intact.
// This shim is injected at build time only into the in-session time columns
// (commands, tool results, events, file activity, request detail, timing).
//
// Timezone: timestamps are UTC epoch milliseconds. Any wall-clock fallback in
// this module honours the detected system timezone explicitly, so a machine in
// a non-UTC zone never sees a shifted clock.

let activeOrigin = 0

export function setActiveOrigin(t) {
  activeOrigin = Number.isFinite(t) && t > 0 && t < 8.64e15 ? t : 0
}

export function getActiveOrigin() {
  return activeOrigin
}

const pad = (n) => String(n).padStart(2, '0')

// Active offset from the session origin as a single unbounded stopwatch:
// H:MM:SS where H keeps growing across days (94 days -> "2271:29:15").
// Days are never folded into a separate "Nd" prefix — the whole value stays
// one time-like number so a reader can compare columns at a glance.
export function fmtSessionTime(t) {
  if (!Number.isFinite(t) || t <= 0) return '—'
  if (activeOrigin > 0 && t >= activeOrigin) {
    const sec = Math.floor((t - activeOrigin) / 1000)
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
