# Human OS

A calm personal operating system, built from the approved v1 design (13 December 2026).
React 19 · TypeScript · Vite · Tailwind CSS · Zustand. Installable, works offline, data stays on the device.

## Deploy in 2 minutes (no build needed)

The `dist/` folder in this package is a finished production build. Upload its **contents** to any static host:

- **Netlify / Cloudflare Pages / GitHub Pages / S3 / any web server:** upload everything inside `dist/`.
- It works at a domain root or in a sub-folder (relative paths, hash routing: no rewrites needed).
- Serve over **HTTPS**: installing the app and offline mode require it (localhost is fine for testing).

That build ships **without** Google Calendar (the Connect buttons are disabled). To turn the calendar on, build it yourself with your client ID (below).

## Build it yourself

Needs Node.js 20.19 or newer.

```bash
npm ci                 # install exact versions from package-lock.json
cp .env.example .env   # optional: add VITE_GOOGLE_CLIENT_ID
npm run check          # type-check, 25 logic tests, lint
npm run build          # production build in dist/
npm run preview        # try the build at http://localhost:4173
```

Other scripts: `npm run dev` (development server), `npm run build:demo` (build with the design's sample content, for showing the app; never deploy it to real users).

### Hosting configs included

| Host | File | How |
|---|---|---|
| Netlify | `netlify.toml` | Connect the repo, or drag `dist/` onto Netlify Drop. Set `VITE_GOOGLE_CLIENT_ID` under Site settings → Environment variables. |
| Vercel | `vercel.json` | Import the repo; add `VITE_GOOGLE_CLIENT_ID` as an environment variable. |
| Docker / own server | `Dockerfile`, `deploy/nginx.conf` | `docker build --build-arg VITE_GOOGLE_CLIENT_ID=… -t human-os .` then `docker run -p 8080:80 human-os`. |

All three send the same security headers (Content-Security-Policy, nosniff, referrer policy) and cache rules: build files under `assets/` are cached for a year; `index.html` and `sw.js` are always re-checked so updates reach people.

## Google Calendar (optional)

Read-only. Event hours count toward Mind, Work, Play and Meaning by event colour (Settings → Google Calendar; defaults Lavender, Blueberry, Tangerine, Peacock). Only timed events with their own colour count. All-day events, and events that just use the calendar's colour, don't count.

1. Google Cloud Console → create a project → **APIs & Services → Library** → enable **Google Calendar API**.
2. **OAuth consent screen**: External, add the scope `.../auth/calendar.events.readonly`, add yourself as a test user (or publish the app).
3. **Credentials → Create credentials → OAuth client ID → Web application**. Under *Authorised JavaScript origins* add your site's origin, e.g. `https://humanos.example.com` (and `http://localhost:5173` / `http://localhost:4173` for testing).
4. Put the client ID in `.env` as `VITE_GOOGLE_CLIENT_ID=…apps.googleusercontent.com` and rebuild.

There's no server and no stored refresh token. Access lasts about an hour. While Human OS is open it syncs every 30 minutes and when the window regains focus. After that, **Sync now** in Settings asks Google again.

## Reminders

Morning 07:15, afternoon 14:00, evening 21:30 and the weekly review on Sundays at 17:00 can each be switched off in Settings. The browser asks for permission once, when reminders are turned on. Reminders are skipped when their job is already done, for example the morning one after you've picked outcomes.

**Limit:** without a push server, reminders fire only while Human OS is open, as a tab or as the installed app. On iPhone, notifications need the app added to the Home Screen first (iOS 16.4+). Reminders that arrive when the app is closed would need a push service. That's a possible later step.

## Data

Everything is stored in this browser (localStorage, key `human-os-v1`, versioned with migrations). Nothing leaves the device except calendar requests made directly to Google. Settings → Your data → **Export everything** downloads a JSON copy; **Delete my data** wipes it. Clearing site data in the browser also deletes it, so export now and then.

## Structure: logic and UI live apart

```
src/
  logic/              rules and state, no UI (pure functions are unit-tested)
    store.ts          persisted state and every action
    hooks.ts          ready-to-show values for screens
    useDomains.ts     each life domain's weekly value and scores
    background.ts     reminders and calendar sync while the app is open
    google.ts         Google sign-in and Calendar API (read-only)
    calendarHours.ts  events → hours per domain, by colour
    reminders.ts      when reminders fire, calm copy, when to skip
    offline.ts        service worker registration
    time, calendar, outcomes, inbox, floor, projects, people, money, evening,
    dashboard, plan, reviews, catalog, roving, toast, theme, demo, types
    *.test.ts         Vitest tests
  ui/                 components and screens, no rules
    components/       kit (buttons, fields, chips, switches…), Navigation, Capture, Toast, Segmented, ThemeToggle
    layout/           AppShell, Screen (phone + desktop), FlowScreen (full-screen tasks)
    screens/          Today, Outcomes, Inbox, InboxItem, Floor, Evening, Onboarding, Projects, People,
                      Money, Food, More, Dashboard, Foundation (Rules, Charter, Plan, Settings), Reviews
    ErrorBoundary.tsx last-resort screen; data stays safe
  index.css           colour tokens for light and dark, safe-area padding
public/               icons, theme-init.js (applies theme before first paint)
tailwind.config.js    type scale, radii, spacing, shadows, breakpoints from the style guide
```

## Quality checks done for 1.0

- 25 unit tests, strict TypeScript, lint clean.
- axe-core (WCAG 2.2 AA + best practice) on all 27 routes at 390 px and 1280 px, light and dark: no contrast, name, label or landmark issues.
- Production build checked in Chromium: first run goes to Welcome, onboarding → Today, capture survives reload, the service worker takes control, and the app opens with the network off.

## Milestones

1. Foundations and the morning. Done.
2. Floor, evening check-in, missed day, onboarding. Done.
3. Projects, People, Money, Food planner. Done.
4. Dashboard, Rules, four reviews, Charter, 30-day plan, Settings. Done.
5. Installable offline app, reminders, Google Calendar, accessibility pass. Done.

Later: sync between devices, push reminders, Today's next calendar events.
