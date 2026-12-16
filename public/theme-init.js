// Applies the saved theme before first paint, so dark mode never flashes white.
try {
  var p = (JSON.parse(localStorage.getItem('human-os-v1') || '{}').state || {}).themePref || 'system'
  var dark = p === 'dark' || (p === 'system' && matchMedia('(prefers-color-scheme: dark)').matches)
  document.documentElement.dataset.theme = dark ? 'dark' : 'light'
} catch {
  // Storage unavailable: keep the light default.
}
