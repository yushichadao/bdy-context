// Minimal stand-in for @deepseek-ai/dsh-util-workspace-path.

export function isAbsoluteWorkspacePath(p) {
  if (typeof p !== 'string') return false
  return p.startsWith('/') || p.startsWith('\\') || /^[A-Za-z]:[\\/]/.test(p)
}

export function resolveWorkspacePath(workspace, p) {
  if (typeof p !== 'string') return workspace || ''
  if (isAbsoluteWorkspacePath(p)) return p
  return (workspace || '').replace(/[\\/]+$/, '') + '/' + p
}

export function fileAddressFor(sessionId, workspace, p) {
  // Generated images/videos should open in a real preview, not in an inert
  // workspace-path toast. Route media files through the loopback bridge.
  if (/\.(png|jpe?g|gif|webp|bmp|svg|mp4|webm|mov|pdf)$/i.test(String(p || ''))) {
    return '/api/dsh-context/media?id=' + encodeURIComponent('file:' + encodeURIComponent(String(p)))
  }
  return './attachment?session=' + encodeURIComponent(sessionId || '') + '&path=' + encodeURIComponent(p || '')
}

export function workspaceTitleOf(cwd) {
  if (typeof cwd !== 'string' || cwd === '') return ''
  const parts = cwd.replace(/[\\/]+$/, '').split(/[\\/]/)
  return parts[parts.length - 1] || cwd
}

export function pathPartsOf(display) {
  const s = String(display || '')
  const at = Math.max(s.lastIndexOf('/'), s.lastIndexOf('\\'))
  if (at < 0) return { directory: '', name: s }
  // Keep the separator with the directory so Windows paths such as
  // C:\Users\...\SKILL.md render as "C:\Users\...\" + "SKILL.md" and the
  // backslashes are not lost or split away from the directory portion.
  return { directory: s.slice(0, at + 1), name: s.slice(at + 1) }
}
