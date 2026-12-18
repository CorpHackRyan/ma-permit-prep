/**
 * Road sign catalog. Meanings come from the MA Driver's Manual (rev. 08/2026),
 * pp. 81–88 (signals, signs, work zones). Art is drawn in RoadSign.tsx.
 */

export type SignCategory = 'regulatory' | 'warning' | 'school' | 'railroad' | 'construction' | 'guide' | 'signal'

export interface SignMeta {
  id: string
  name: string
  meaning: string
  category: SignCategory
  page: number
  /** false = not pictured in the current manual; excluded from flashcards. */
  inManual: boolean
}

const m = (
  id: string,
  name: string,
  meaning: string,
  category: SignCategory,
  page: number,
  inManual = true,
): SignMeta => ({ id, name, meaning, category, page, inManual })

export const SIGNS: readonly SignMeta[] = [
  // Regulatory (p. 84, 86)
  m('stop', 'Stop', 'Come to a complete stop before the stop line or crosswalk, yield, then go when safe.', 'regulatory', 86),
  m('all-way', 'All-way stop', 'Every direction must stop. The first vehicle to stop goes first.', 'regulatory', 86),
  m('yield', 'Yield', 'Slow down and be ready to stop. Let vehicles, bicyclists, and pedestrians go first.', 'regulatory', 86),
  m('do-not-enter', 'Do not enter', 'You may not enter this road or ramp from here.', 'regulatory', 84),
  m('no-right-turn', 'No right turn', 'Right turns are not allowed.', 'regulatory', 84),
  m('no-left-turn', 'No left turn', 'Left turns are not allowed.', 'regulatory', 84),
  m('no-u-turn', 'No U-turn', 'U-turns are not allowed.', 'regulatory', 84),
  m('no-trucks', 'No trucks', 'Trucks are not allowed.', 'regulatory', 84),
  m('no-pedestrians', 'No pedestrians', 'Pedestrians are not allowed.', 'regulatory', 84),
  m('no-bicycles', 'No bicycles', 'Bicycles are not allowed.', 'regulatory', 84),
  m('no-parking-hours', 'No parking (posted hours)', 'No parking between the hours shown.', 'regulatory', 84),
  m('road-closed', 'Road closed', 'The road is closed to traffic.', 'regulatory', 84),
  m('left-lane-must-turn-left', 'Left lane must turn left', 'Drivers in the left lane must turn left.', 'regulatory', 84),
  m('one-way', 'One way', 'Traffic moves only in the direction of the arrow.', 'regulatory', 84),
  m('do-not-pass', 'Do not pass', 'You may not overtake another vehicle.', 'regulatory', 84),
  m('no-turn-on-red', 'No turn on red', 'You may not turn right after stopping at a red light.', 'regulatory', 84),
  m('left-only', 'Left only', 'All traffic in this lane must go left.', 'regulatory', 84),
  m('keep-right', 'Keep right', 'Keep to the right of the upcoming median or lane divider.', 'regulatory', 84),
  m('speed-limit-30', 'Speed limit', 'The maximum legal speed under ideal conditions. Go slower when conditions are poor.', 'regulatory', 79),
  m('wrong-way', 'Wrong way', 'You are going against traffic. Stop and turn around safely.', 'regulatory', 84, false),

  // School (p. 80, 84)
  m('school-speed-20', 'School zone speed limit', 'Speed limit near schools is 20 mph unless posted otherwise.', 'school', 80),
  m('school-zone', 'School zone', 'You are entering a school zone. Watch for children.', 'school', 84),
  m('school-crossing', 'School crossing', 'Children may be crossing. Watch for crossing guards.', 'school', 84),

  // Warning (p. 84)
  m('pedestrian-crossing', 'Pedestrian crossing', 'Pedestrians may be crossing ahead.', 'warning', 84),
  m('playground', 'Playground', 'A playground is nearby. Watch for children.', 'warning', 84),
  m('merge', 'Merging traffic', 'A lane is merging from the right. Watch for other traffic.', 'warning', 84),
  m('added-lane', 'Added lane', 'A lane is added. Entering traffic does not have to merge.', 'warning', 84),
  m('divided-begins', 'Divided highway begins', 'A median will separate the two directions of traffic ahead.', 'warning', 84),
  m('divided-ends', 'Divided highway ends', 'The median ends. Expect oncoming traffic.', 'warning', 84),
  m('two-way', 'Two-way traffic', 'Traffic ahead moves in both directions.', 'warning', 84),
  m('winding-road', 'Winding road', 'Multiple curves ahead.', 'warning', 84),
  m('turn-right', 'Road turns right', 'A sharp right turn ahead. Slow down.', 'warning', 84),
  m('curve-right', 'Road curves right', 'The road curves to the right ahead.', 'warning', 84),
  m('crossroad', 'Crossroad', 'An intersection is ahead.', 'warning', 84),
  m('side-road-right', 'Road entering from right', 'A side road enters from the right.', 'warning', 84),
  m('t-junction', 'Road ends at junction', 'The road ends ahead. You must turn left or right.', 'warning', 84),
  m('soft-shoulder', 'Soft shoulder', 'The area off the pavement is soft dirt and hazardous.', 'warning', 84),
  m('no-passing-zone', 'No passing zone', 'You may not cross the yellow line to pass. (Pennant shape, left side of road.)', 'warning', 84),
  m('stop-ahead', 'Stop ahead', 'A stop sign is ahead.', 'warning', 84),
  m('signal-ahead', 'Traffic signal ahead', 'A traffic signal is ahead.', 'warning', 84),
  m('right-lane-ends', 'Right lane ends', 'The right lane ends and the road narrows. Merge left.', 'warning', 84),
  m('slippery', 'Slippery when wet', 'The road gets slippery when wet. Slow down in rain.', 'warning', 84),
  m('both-sides', 'Traffic on both sides', 'Traffic may pass on either side of the island or obstacle ahead.', 'warning', 84),
  m('roundabout-ahead', 'Circular intersection', 'A roundabout or rotary is ahead.', 'warning', 84),
  m('deer', 'Deer crossing', 'Deer may cross the road.', 'warning', 84),
  m('low-clearance', 'Low clearance', 'Vehicles taller than the posted height cannot pass under.', 'warning', 84),
  m('road-narrows', 'Road narrows', 'The road gets narrower ahead.', 'warning', 84, false),

  // Railroad (p. 86–87)
  m('railroad-advance', 'Railroad crossing ahead', 'Slow down and be ready to stop. Never try to beat a train.', 'railroad', 86),
  m('railroad-crossbuck', 'Railroad crossbuck', 'Marks the crossing itself. If lights flash, stop at least 15 feet away.', 'railroad', 86),

  // Construction (p. 87–88)
  m('road-work-ahead', 'Road work ahead', 'A work zone is ahead. Slow down. Speeding fines are doubled.', 'construction', 87),
  m('flagger-ahead', 'Flagger ahead', 'A flag person is about 500 feet ahead. Obey their directions.', 'construction', 87),
  m('detour', 'Detour', 'Follow these signs around the closed road.', 'construction', 88),

  // Guide (p. 85–86)
  m('interstate', 'Interstate route', 'An interstate highway route marker (blue, red, and white shield).', 'guide', 86),
  m('ma-route', 'Massachusetts route', 'A state highway route marker (white rectangle, black numbers).', 'guide', 86),
  m('hospital', 'Hospital', 'Directions to a hospital.', 'guide', 85),
  m('gas', 'Gas', 'Gas station nearby (blue = motorist services).', 'guide', 85),
  m('food', 'Food', 'Food nearby (blue = motorist services).', 'guide', 85),
  m('lodging', 'Lodging', 'Lodging nearby (blue = motorist services).', 'guide', 85),
  m('accessible', 'Accessible facility', 'Access for people with disabilities.', 'guide', 85),
  m('bike-route', 'Bike route', 'A designated bicycle route.', 'guide', 85),
  m('information', 'Information', 'Tourist or traveler information.', 'guide', 85),

  // Signals (p. 80–82)
  m('signal-flashing-red', 'Flashing red light', 'Same as a STOP sign: stop completely, then go when safe.', 'signal', 81),
  m('signal-flashing-yellow', 'Flashing yellow light', 'Proceed with caution.', 'signal', 81),
  m('signal-yellow', 'Steady yellow light', 'The light is about to turn red. Stop if you can do so safely.', 'signal', 81),
  m('signal-green-arrow', 'Green arrow', 'Protected turn: oncoming traffic and pedestrians should be stopped.', 'signal', 82),
  m('signal-flashing-yellow-arrow', 'Flashing yellow arrow', 'You may turn after yielding to oncoming traffic and pedestrians.', 'signal', 81),
]

const byId = new Map(SIGNS.map((s) => [s.id, s]))

export function getSign(id: string): SignMeta | undefined {
  return byId.get(id)
}

export const SIGN_IDS: ReadonlySet<string> = new Set(SIGNS.map((s) => s.id))

export const CATEGORY_LABELS: Record<SignCategory, string> = {
  regulatory: 'Regulatory',
  warning: 'Warning',
  school: 'School',
  railroad: 'Railroad',
  construction: 'Work zone',
  guide: 'Guide & services',
  signal: 'Traffic signals',
}
