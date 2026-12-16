/** The Floor: four daily checks that reset each day. Pure. */
import type { FloorKey } from './types'

export const FLOOR_ITEMS: { key: FloorKey; label: string; sub: string }[] = [
  { key: 'wake', label: 'Up at 07:00', sub: 'Your fixed wake time' },
  { key: 'walk', label: '10-minute walk', sub: 'Outside if you can' },
  { key: 'meal', label: 'One real meal', sub: 'Sitting down, no screen' },
  { key: 'capture', label: '5-minute capture', sub: 'Empty your head into the inbox' },
]

/** The Floor list with the owner’s wake time in the first item. */
export const floorItems = (wake: string) => FLOOR_ITEMS.map((f) => (f.key === 'wake' ? { ...f, label: `Up at ${wake}` } : f))

export const FLOOR_TIP = 'Four small things that keep a rough day from becoming a rough week. Tick what you manage; nothing more is asked.'

export function emptyFloor(): Record<FloorKey, boolean> {
  return { wake: false, walk: false, meal: false, capture: false }
}

export function toggleFloor(floor: Record<FloorKey, boolean>, key: FloorKey): Record<FloorKey, boolean> {
  return { ...floor, [key]: !floor[key] }
}
