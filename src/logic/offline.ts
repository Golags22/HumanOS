/**
 * Installable offline app. The service worker caches the app shell, so Human OS opens with no
 * network. New versions install in the background and apply on the next launch, without prompts.
 */
export function registerOffline() {
  if (import.meta.env.DEV || import.meta.env.VITE_DEMO === '1') return
  if (!('serviceWorker' in navigator)) return
  import('virtual:pwa-register')
    .then(({ registerSW }) => registerSW({ immediate: true }))
    .catch(() => { /* Offline support is a bonus; the app works without it. */ })
}
