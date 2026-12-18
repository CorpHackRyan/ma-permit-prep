/** Diagram metadata. Art lives in Diagram.tsx. Captions restate the manual rule shown. */
export interface DiagramMeta {
  id: string
  alt: string
  caption: string
}

const d = (id: string, alt: string, caption: string): DiagramMeta => ({ id, alt, caption })

export const DIAGRAMS: readonly DiagramMeta[] = [
  d('following-distance', 'Your car following another car past a tree', 'Three-second rule: count from when the car ahead passes a fixed object.'),
  d('pass-bicycle', 'Car passing a bicyclist with a four-foot gap', 'Leave at least 4 feet when passing a vulnerable road user.'),
  d('railroad-stop', 'Car stopped before a lowered railroad gate', 'Stop at least 15 feet from the gate or lights.'),
  d('lines-white-broken', 'Two same-direction lanes split by a broken white line', 'Broken white: you may change lanes when safe.'),
  d('lines-white-solid', 'Two same-direction lanes split by a solid white line', 'Solid white: don’t cross unless avoiding danger.'),
  d('lines-white-double', 'Two same-direction lanes split by a double white line', 'Double solid white: do not cross.'),
  d('lines-yellow-broken', 'Two-way road with a broken yellow center line', 'Broken yellow: you may pass when safe.'),
  d('lines-yellow-solid-near', 'Two-way road; solid yellow on your side, broken on the other', 'Solid line on your side: no passing.'),
  d('lines-yellow-broken-near', 'Two-way road; broken yellow on your side, solid on the other', 'Broken line on your side: you may pass when safe.'),
  d('lines-yellow-double', 'Two-way road with double solid yellow lines', 'Double solid yellow: no passing. Cross only to turn left.'),
  d('hand-left', 'Driver’s arm straight out the window', 'Left turn: arm straight out.'),
  d('hand-right', 'Driver’s arm bent upward out the window', 'Right turn: arm bent up.'),
  d('hand-stop', 'Driver’s arm bent downward out the window', 'Slow or stop: arm bent down.'),
  d('blind-spots', 'Car with shaded blind spots behind each side', 'Mirrors miss these areas: turn your head before changing lanes.'),
  d('turn-right-lanes', 'Car turning right from the right lane into the right lane', 'Turn from the right lane into the right lane.'),
  d('uncontrolled-intersection', 'Your car and a car on your right at an uncontrolled intersection', 'No signs or signals: yield to the vehicle on your right.'),
  d('four-way-stop', 'Four-way stop with your car and a car on your right', 'Arrived together? The car on the right goes first.'),
  d('left-turn-yield', 'Your car turning left while an oncoming car approaches', 'Turning left: yield to oncoming traffic.'),
  d('rotary', 'Rotary with counter-clockwise arrows', 'Rotaries flow counter-clockwise. Yield to cars already in it.'),
  d('passing', 'Car passing on a two-lane road with distance markers', 'See 400+ ft ahead; be back before oncoming traffic is within 200 ft.'),
  d('move-over', 'Your car moving over a lane away from a stopped police car', 'Move-over law: leave an open lane, or slow down if you can’t.'),
  d('parking-distances', 'Curb showing hydrant and intersection parking distances', 'No parking within 10 ft of a hydrant or 20 ft of an intersection.'),
  d('hill-uphill-curb', 'Top view of front wheels turned away from the curb', 'Uphill with a curb: wheels away from the curb.'),
  d('hill-downhill-curb', 'Top view of front wheels turned toward the curb', 'Downhill with a curb: wheels toward the curb.'),
  d('hill-no-curb', 'Top view of front wheels turned toward the road edge', 'No curb: wheels toward the edge of the road.'),
  d('parallel-park', 'Car backing into a parallel parking space', 'Pull up 2–3 ft from the front car, then back in slowly.'),
  d('skid', 'Car whose rear is sliding left, with steering arrow to the left', 'Skidding: steer in the direction the rear is sliding.'),
  d('school-bus', 'School bus with stop arm out on a two-lane road; cars stopped both ways', 'Red lights flashing: stop in both directions (unless divided by a barrier).'),
  d('truck-blind-spots', 'Tractor-trailer with blind spots shaded around it', 'Trucks have big blind spots on all four sides.'),
  d('truck-wide-turn', 'Truck swinging left before turning right', 'Trucks swing wide to turn right. Stay back.'),
  d('dutch-reach', 'Driver opening the door with the far hand while a bicycle approaches', 'Dutch Reach: open your door with your far hand.'),
  d('bike-box', 'Car stopped behind a green bike box', 'Stop behind the bike box, even if it’s empty.'),
]

const byId = new Map(DIAGRAMS.map((x) => [x.id, x]))

export function getDiagram(id: string): DiagramMeta | undefined {
  return byId.get(id)
}

export const DIAGRAM_IDS: ReadonlySet<string> = new Set(DIAGRAMS.map((x) => x.id))
