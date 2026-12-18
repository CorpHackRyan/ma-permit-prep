import type { Topic, TopicId } from './types'

/** Ordered like the manual. Exam weights reflect Ch. 1 p. 16: alcohol, suspensions, JOL, rules of the road, signs. */
export const TOPICS: readonly Topic[] = [
  { id: 'licensing', title: 'Permits & JOL', blurb: 'Who can drive, when, and with whom', chapter: 1, examWeight: 3, emoji: '🪪' },
  { id: 'safety', title: 'Seat Belts & Phones', blurb: 'Belts, air bags, kids, and hands-free rules', chapter: 2, examWeight: 2, emoji: '📵' },
  { id: 'defensive', title: 'Defensive Driving', blurb: 'Following distance, night, rain, snow', chapter: 2, examWeight: 2, emoji: '🛡️' },
  { id: 'violations', title: 'Violations & Suspensions', blurb: 'What it costs when you break the rules', chapter: 3, examWeight: 3, emoji: '⚖️' },
  { id: 'alcohol', title: 'Alcohol & Drugs', blurb: 'OUI, BAC limits, and chemical tests', chapter: 3, examWeight: 3, emoji: '🚫' },
  { id: 'speed-signals', title: 'Speed & Signals', blurb: 'Speed limits and traffic lights', chapter: 4, examWeight: 2, emoji: '🚦' },
  { id: 'signs', title: 'Road Signs', blurb: 'Shapes, colors, and meanings', chapter: 4, examWeight: 3, emoji: '🛑' },
  { id: 'markings', title: 'Pavement Markings', blurb: 'Lines, arrows, and crosswalks', chapter: 4, examWeight: 2, emoji: '〰️' },
  { id: 'lanes-turns', title: 'Lanes & Turns', blurb: 'Signals, highways, intersections, turns', chapter: 4, examWeight: 2, emoji: '↪️' },
  { id: 'right-of-way', title: 'Right-of-Way & Passing', blurb: 'Who goes first, and passing safely', chapter: 4, examWeight: 3, emoji: '🔀' },
  { id: 'sharing', title: 'Sharing the Road', blurb: 'Pedestrians, bikes, trucks, buses', chapter: 4, examWeight: 2, emoji: '🚲' },
  { id: 'parking', title: 'Parking & Other Rules', blurb: 'Where you can and can’t park', chapter: 4, examWeight: 1, emoji: '🅿️' },
  { id: 'emergencies', title: 'Emergencies & Crashes', blurb: 'Sirens, police stops, breakdowns, crashes', chapter: 5, examWeight: 2, emoji: '🚨' },
]

const byId = new Map(TOPICS.map((t) => [t.id, t]))

export function getTopic(id: TopicId): Topic {
  const topic = byId.get(id)
  if (!topic) throw new Error(`Unknown topic: ${id}`)
  return topic
}
