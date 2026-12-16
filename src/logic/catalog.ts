/** Fixed content from the approved design (v1). Values only; no behaviour. */

export type DomainId = 'body' | 'mind' | 'work' | 'money' | 'relationships' | 'home' | 'play' | 'meaning'

/** The eight life domains, in the framework’s fixed order, with metric and weekly target. */
export const DOMAINS: { id: DomainId; name: string; color: string; metric: string; unit: string; target: number; source: 'checkins' | 'calendar' | 'people' | 'money' | 'manual' }[] = [
  { id: 'body', name: 'Body', color: '#0E8A73', metric: 'Nights with 7h+ sleep', unit: 'nights', target: 5, source: 'checkins' },
  { id: 'mind', name: 'Mind', color: '#7B5CC4', metric: 'Learning hours', unit: 'h', target: 3, source: 'calendar' },
  { id: 'work', name: 'Work', color: '#4A72DB', metric: 'Deep-work hours', unit: 'h', target: 10, source: 'calendar' },
  { id: 'money', name: 'Money', color: '#B7791F', metric: 'Saved this month', unit: '%', target: 20, source: 'money' },
  { id: 'relationships', name: 'Relationships', color: '#C2417A', metric: 'People contacted', unit: 'people', target: 3, source: 'people' },
  { id: 'home', name: 'Home', color: '#6B7A2E', metric: 'Overdue admin items', unit: 'items', target: 0, source: 'manual' },
  { id: 'play', name: 'Play', color: '#D0632B', metric: 'Rest hours', unit: 'h', target: 6, source: 'calendar' },
  { id: 'meaning', name: 'Meaning', color: '#3C8DBA', metric: 'Hours on charter', unit: 'h', target: 5, source: 'calendar' },
]
export const domainById = (id: DomainId) => DOMAINS.find((d) => d.id === id)!

export const SCORE_WORDS = ['Neglected', 'Weak', 'Okay', 'Good', 'Thriving']
export const MOOD_WORDS = ['Low', 'Flat', 'OK', 'Good', 'Great']

/** Standard rules: the framework has nine; the text of 3–9 is still to come from the owner (placeholders, as on the canvas). */
export const STANDARD_RULES: { id: string; title: string; text: string }[] = [
  { id: 'wake', title: 'Fixed wake time', text: 'Up at 07:00, weekends too.' },
  { id: 'wait48', title: '48-hour purchase wait', text: 'Anything non-essential waits two days.' },
  ...[3, 4, 5, 6, 7, 8, 9].map((n) => ({ id: `std${n}`, title: `[Standard rule ${n}]`, text: '[What it means, in one line]' })),
]

export const RECOVERY_PLANS = ['Bad week', 'Burnout', 'Travel', 'Illness', 'Motivation collapse', 'Major life event']
/** Draft steps from the canvas (“Bad week”); the framework’s real plan content is still to come. */
export const RECOVERY_STEPS: { title: string; text: string }[] = [
  { title: 'Drop to the Floor for the rest of the week', text: 'Only the four Floor items count until Sunday.' },
  { title: 'Move what can wait', text: 'Push outcomes and next actions to next week. Nothing is lost.' },
  { title: 'Cancel or shorten one commitment', text: 'One message is enough. Use the 48-hour rule for new ones.' },
  { title: 'Tell one person how the week is going', text: 'A short message to someone in People.' },
  { title: 'Do a 15-minute weekly review', text: 'Inbox and next week only. Skip the metrics.' },
]
export const RECOVERY_STEP_UP = 'After two days with the Floor done, pick one outcome again.'

export const RHYTHMS: { label: string; days: number }[] = [
  { label: 'Every week', days: 7 },
  { label: 'Every 2 weeks', days: 14 },
  { label: 'Monthly', days: 30 },
  { label: 'Every 2 months', days: 61 },
  { label: 'Quarterly', days: 91 },
]

/** The approved install order. Steps for weeks 3 and 4 are not shown until those weeks open. */
export const INSTALL_WEEKS: { title: string; steps: string[] }[] = [
  { title: 'Week 1 · Daily loop and capture', steps: ['Set your wake time', 'Connect Google Calendar', 'Do a morning check-in', 'Do an evening check-in'] },
  { title: 'Week 2 · Weekly review and projects', steps: ['Do your first weekly review', 'Add up to 3 projects', 'Give each project a next action', 'Add people and their rhythm'] },
  { title: 'Week 3 · Dashboard, money and food', steps: [] },
  { title: 'Week 4 · Charter and rules', steps: [] },
]

export const GOOGLE_COLOURS: Record<string, string> = {
  Tomato: '#D50000', Flamingo: '#E67C73', Tangerine: '#F4511E', Banana: '#F6BF26', Sage: '#33B679', Basil: '#0B8043',
  Peacock: '#039BE5', Blueberry: '#3F51B5', Lavender: '#7986CB', Grape: '#8E24AA', Graphite: '#616161',
}
/** Approved mapping of calendar colours to the hour-based domains. */
export const DEFAULT_CALENDAR_MAP: Partial<Record<DomainId, string>> = { mind: 'Lavender', work: 'Blueberry', play: 'Tangerine', meaning: 'Peacock' }

export const REMINDERS: { id: 'morning' | 'afternoon' | 'evening' | 'weekly'; name: string; what: string; time: string }[] = [
  { id: 'morning', name: 'Morning', what: 'Check-in and 3 outcomes', time: '07:15' },
  { id: 'afternoon', name: 'Afternoon', what: 'A nudge to capture, nothing more', time: '14:00' },
  { id: 'evening', name: 'Evening', what: 'Close the day', time: '21:30' },
  { id: 'weekly', name: 'Weekly review', what: 'Sundays', time: '17:00' },
]

export const WEEKLY_STEPS = ['Inbox to zero', 'Past and next week', 'Weekly metrics', 'Projects', 'People to contact', 'Summary']
