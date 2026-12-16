/**
 * Read-only Google Calendar connection (Google Identity Services token flow, no server).
 * Needs VITE_GOOGLE_CLIENT_ID at build time; without it the Connect buttons stay disabled.
 * Access tokens last about an hour and are kept in memory only, never stored.
 */
import type { CalEvent } from './calendarHours'

const SCOPE = 'https://www.googleapis.com/auth/calendar.events.readonly'
export const CLIENT_ID: string = import.meta.env.VITE_GOOGLE_CLIENT_ID ?? ''
export const calendarAvailable = () => CLIENT_ID !== ''

interface TokenResponse { access_token?: string; expires_in?: number; error?: string }
interface TokenClient { requestAccessToken: (o?: { prompt?: string }) => void; callback: (r: TokenResponse) => void }
declare global {
  interface Window { google?: { accounts: { oauth2: { initTokenClient: (c: { client_id: string; scope: string; callback: (r: TokenResponse) => void; error_callback?: (e: unknown) => void }) => TokenClient; revoke: (t: string, cb?: () => void) => void } } } }
}

let token: { value: string; until: number } | null = null
let loader: Promise<void> | null = null

function loadGis(): Promise<void> {
  if (window.google?.accounts) return Promise.resolve()
  loader ??= new Promise((resolve, reject) => {
    const s = document.createElement('script')
    s.src = 'https://accounts.google.com/gsi/client'
    s.async = true
    s.onload = () => resolve()
    s.onerror = () => { loader = null; reject(new Error('Could not load Google sign-in')) }
    document.head.appendChild(s)
  })
  return loader
}

export const hasToken = () => !!token && token.until > Date.now() + 60_000

/** Ask Google for access. Call from a click: browsers block the pop-up otherwise. */
export async function authorize(prompt: '' | 'consent' = ''): Promise<void> {
  if (!calendarAvailable()) throw new Error('Google Calendar is not set up for this app')
  await loadGis()
  return new Promise((resolve, reject) => {
    const client = window.google!.accounts.oauth2.initTokenClient({
      client_id: CLIENT_ID,
      scope: SCOPE,
      callback: (r) => {
        if (r.error || !r.access_token) return reject(new Error(r.error ?? 'No access'))
        token = { value: r.access_token, until: Date.now() + (r.expires_in ?? 3600) * 1000 }
        resolve()
      },
      error_callback: () => reject(new Error('Sign-in closed')),
    })
    client.requestAccessToken({ prompt })
  })
}

export function disconnect() {
  if (token && window.google?.accounts) window.google.accounts.oauth2.revoke(token.value)
  token = null
}

/** Timed events on the primary calendar between two moments. */
export async function fetchEvents(from: Date, to: Date): Promise<CalEvent[]> {
  if (!hasToken()) throw new Error('Not connected')
  const out: CalEvent[] = []
  let page = ''
  do {
    const q = new URLSearchParams({ timeMin: from.toISOString(), timeMax: to.toISOString(), singleEvents: 'true', maxResults: '2500', fields: 'nextPageToken,items(colorId,status,start,end)' })
    if (page) q.set('pageToken', page)
    const r = await fetch(`https://www.googleapis.com/calendar/v3/calendars/primary/events?${q}`, { headers: { Authorization: `Bearer ${token!.value}` } })
    if (r.status === 401) { token = null; throw new Error('Not connected') }
    if (!r.ok) throw new Error(`Calendar request failed (${r.status})`)
    const j = (await r.json()) as { items?: CalEvent[]; nextPageToken?: string }
    out.push(...(j.items ?? []))
    page = j.nextPageToken ?? ''
  } while (page)
  return out
}
