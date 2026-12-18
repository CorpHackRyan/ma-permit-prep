import type { ReactNode } from 'react'
import { getDiagram } from './catalog'
import styles from './Diagram.module.css'

/*
 * Original top-down road scenes used to illustrate questions and lessons.
 * Shared viewBox: 0 0 240 160. "You" are always the teal car.
 */

const K = {
  grass: '#cfe3bf',
  asphalt: '#53585f',
  white: '#ffffff',
  yellow: '#ffcd00',
  you: '#0fa3a3',
  other: '#e8eaed',
  otherStroke: '#7a7f86',
  red: '#e5484d',
  arrow: '#ff8a00',
  ink: '#1c1f23',
  sidewalk: '#e4e1d8',
  green: '#3fb56b',
}

function Bg({ children }: { children: ReactNode }) {
  return (
    <>
      <rect x={0} y={0} width={240} height={160} rx={10} fill={K.grass} />
      {children}
    </>
  )
}

function Car({ x, y, rot = 0, you = false, color, w = 16, h = 28 }: { x: number; y: number; rot?: number; you?: boolean; color?: string; w?: number; h?: number }) {
  const fill = color ?? (you ? K.you : K.other)
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot})`}>
      <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={4} fill={fill} stroke={you ? '#076b6b' : K.otherStroke} strokeWidth={1.2} />
      <rect x={-w / 2 + 2.5} y={-h / 2 + 4} width={w - 5} height={6} rx={1.5} fill="#2b3a44" opacity={0.75} />
      <rect x={-w / 2 + 2.5} y={h / 2 - 8} width={w - 5} height={4} rx={1.5} fill="#2b3a44" opacity={0.5} />
    </g>
  )
}

function Label({ x, y, children, size = 9, color = K.ink, anchor = 'middle' }: { x: number; y: number; children: ReactNode; size?: number; color?: string; anchor?: 'start' | 'middle' | 'end' }) {
  return (
    <text x={x} y={y} fontSize={size} fontWeight={700} fill={color} textAnchor={anchor} fontFamily="system-ui, sans-serif" paintOrder="stroke" stroke={color === K.ink ? '#ffffffcc' : '#000000aa'} strokeWidth={2.5}>
      {children}
    </text>
  )
}

function Move({ d, color = K.arrow }: { d: string; color?: string }) {
  return (
    <path d={d} fill="none" stroke={color} strokeWidth={3} strokeLinecap="round" strokeDasharray="1 6" markerEnd="url(#dg-arrow)" />
  )
}

/** Horizontal two-way road, y from top to bottom. */
function RoadH({ y = 50, h = 60 }: { y?: number; h?: number }) {
  return <rect x={0} y={y} width={240} height={h} fill={K.asphalt} />
}

function RoadV({ x = 90, w = 60 }: { x?: number; w?: number }) {
  return <rect x={x} y={0} width={w} height={160} fill={K.asphalt} />
}

function LineH({ y, color = K.white, dash, x1 = 0, x2 = 240, w = 2.5 }: { y: number; color?: string; dash?: string; x1?: number; x2?: number; w?: number }) {
  return <line x1={x1} y1={y} x2={x2} y2={y} stroke={color} strokeWidth={w} strokeDasharray={dash} />
}

function LineV({ x, color = K.white, dash, y1 = 0, y2 = 160, w = 2.5 }: { x: number; color?: string; dash?: string; y1?: number; y2?: number; w?: number }) {
  return <line x1={x} y1={y1} x2={x} y2={y2} stroke={color} strokeWidth={w} strokeDasharray={dash} />
}

function Intersection() {
  return (
    <>
      <RoadH y={50} h={60} />
      <RoadV x={90} w={60} />
      <LineH y={80} color={K.yellow} x2={90} />
      <LineH y={80} color={K.yellow} x1={150} />
      <LineV x={120} color={K.yellow} y2={50} />
      <LineV x={120} color={K.yellow} y1={110} />
    </>
  )
}

/** Vertical road with two lanes; `middle` draws the center marking(s). */
function LaneScene({ middle, sameDirection }: { middle: ReactNode; sameDirection: boolean }) {
  return (
    <Bg>
      <RoadV x={60} w={120} />
      <LineV x={64} />
      <LineV x={176} color={sameDirection ? K.white : K.white} />
      {middle}
      <Car x={150} y={110} you />
      {sameDirection ? <Car x={90} y={50} /> : <Car x={90} y={50} rot={180} />}
      <Move d={sameDirection ? 'M90 75 L90 66' : 'M90 70 L90 82'} color={K.otherStroke} />
      <Move d="M150 88 L150 76" />
    </Bg>
  )
}

function HandSignal({ kind }: { kind: 'left' | 'right' | 'stop' }) {
  const arm =
    kind === 'left' ? 'M118 70 L60 70' : kind === 'right' ? 'M118 70 L84 70 L84 36' : 'M118 70 L84 70 L84 104'
  const hand = kind === 'left' ? [56, 70] : kind === 'right' ? [84, 32] : [84, 108]
  return (
    <Bg>
      <rect x={0} y={0} width={240} height={160} rx={10} fill="#dfe9f3" />
      <path d="M110 30 L210 30 Q226 30 226 46 L226 130 L110 130 Z" fill={K.you} stroke="#076b6b" strokeWidth={2} />
      <rect x={118} y={44} width={70} height={46} rx={6} fill="#bfe3f0" stroke="#076b6b" strokeWidth={2} />
      <circle cx={150} cy={62} r={11} fill="#f2c9a0" />
      <path d={arm} fill="none" stroke="#f2c9a0" strokeWidth={10} strokeLinecap="round" strokeLinejoin="round" />
      <circle cx={hand[0]} cy={hand[1]} r={7} fill="#f2c9a0" />
      <Label x={168} y={148} size={10}>
        Driver’s side window
      </Label>
    </Bg>
  )
}

function HillPark({ kind }: { kind: 'uphill-curb' | 'downhill-curb' | 'no-curb' }) {
  // Top view: road runs vertically, curb/edge on the right at x=170. Car faces up.
  const wheelRot = kind === 'uphill-curb' ? -25 : 25 // negative = turned left (away from curb)
  const caption =
    kind === 'uphill-curb' ? 'Uphill with curb: wheels AWAY from curb' : kind === 'downhill-curb' ? 'Downhill with curb: wheels TOWARD curb' : 'No curb: wheels TOWARD road edge'
  const slope = kind === 'uphill-curb' ? 'Car faces uphill ↑' : 'Car faces downhill ↑'
  return (
    <Bg>
      <RoadV x={40} w={130} />
      {kind === 'no-curb' ? (
        <rect x={170} y={0} width={70} height={160} fill="#c9b78f" />
      ) : (
        <>
          <rect x={170} y={0} width={10} height={160} fill="#bdbdbd" />
          <rect x={180} y={0} width={60} height={160} fill={K.sidewalk} />
        </>
      )}
      <LineV x={105} color={K.yellow} />
      <g transform="translate(150 78)">
        <rect x={-14} y={-30} width={28} height={60} rx={6} fill={K.you} stroke="#076b6b" strokeWidth={1.2} opacity={0.85} />
        <rect x={-19} y={-24} width={6} height={13} rx={2} fill={K.ink} transform={`rotate(${wheelRot} -16 -17.5)`} />
        <rect x={13} y={-24} width={6} height={13} rx={2} fill={K.ink} transform={`rotate(${wheelRot} 16 -17.5)`} />
        <rect x={-19} y={12} width={6} height={13} rx={2} fill={K.ink} />
        <rect x={13} y={12} width={6} height={13} rx={2} fill={K.ink} />
      </g>
      <Label x={72} y={20} size={10} color={K.white}>
        {kind === 'no-curb' ? 'Up or down hill' : slope}
      </Label>
      <Label x={105} y={152} size={8.5}>
        {caption}
      </Label>
    </Bg>
  )
}

const SCENES: Record<string, () => ReactNode> = {
  'following-distance': () => (
    <Bg>
      <RoadH y={50} h={60} />
      <LineH y={80} color={K.white} dash="14 10" />
      <rect x={168} y={36} width={4} height={16} fill={K.ink} />
      <circle cx={170} cy={34} r={6} fill="#3a7d2c" />
      <Car x={180} y={96} rot={90} />
      <Car x={70} y={96} rot={90} you />
      <path d="M84 122 L168 122" stroke={K.ink} strokeWidth={1.5} markerStart="url(#dg-tick)" markerEnd="url(#dg-tick)" />
      <Label x={126} y={138} size={10}>
        At least 3 seconds
      </Label>
      <Label x={170} y={24}>
        fixed object
      </Label>
    </Bg>
  ),
  'pass-bicycle': () => (
    <Bg>
      <RoadH y={40} h={80} />
      <LineH y={80} color={K.yellow} dash="14 10" />
      <LineH y={116} />
      <g transform="translate(150 106)">
        <circle cx={-7} cy={0} r={5} fill="none" stroke={K.ink} strokeWidth={2} />
        <circle cx={7} cy={0} r={5} fill="none" stroke={K.ink} strokeWidth={2} />
        <path d="M-7 0 L0 -6 L7 0 M0 -6 L0 -12" stroke={K.ink} strokeWidth={2} />
      </g>
      <Car x={150} y={74} rot={90} you />
      <path d="M150 84 L150 98" stroke={K.red} strokeWidth={2} markerStart="url(#dg-tick)" markerEnd="url(#dg-tick)" />
      <Label x={172} y={94} color={K.red} size={10} anchor="start">
        4+ ft
      </Label>
    </Bg>
  ),
  'railroad-stop': () => (
    <Bg>
      <RoadV x={90} w={60} />
      <rect x={0} y={40} width={240} height={30} fill="#8d7b68" />
      {[...Array(24).keys()].map((i) => (
        <rect key={i} x={i * 10 + 2} y={40} width={4} height={30} fill="#5d4b3a" />
      ))}
      <LineH y={47} color="#b0b0b0" w={2} />
      <LineH y={63} color="#b0b0b0" w={2} />
      <rect x={152} y={80} width={6} height={10} fill={K.ink} />
      <rect x={100} y={82} width={56} height={5} fill={K.white} stroke={K.red} strokeWidth={1} />
      <circle cx={162} cy={78} r={4} fill={K.red} />
      <Car x={135} y={124} you />
      <path d="M170 88 L170 108" stroke={K.ink} strokeWidth={1.5} markerStart="url(#dg-tick)" markerEnd="url(#dg-tick)" />
      <Label x={176} y={101} size={10} anchor="start">
        15+ ft
      </Label>
    </Bg>
  ),
  'lines-white-broken': () => <LaneScene sameDirection middle={<LineV x={120} dash="14 10" />} />,
  'lines-white-solid': () => <LaneScene sameDirection middle={<LineV x={120} />} />,
  'lines-white-double': () => (
    <LaneScene
      sameDirection
      middle={
        <>
          <LineV x={117} />
          <LineV x={123} />
        </>
      }
    />
  ),
  'lines-yellow-broken': () => <LaneScene sameDirection={false} middle={<LineV x={120} color={K.yellow} dash="14 10" />} />,
  'lines-yellow-solid-near': () => (
    <LaneScene
      sameDirection={false}
      middle={
        <>
          <LineV x={117} color={K.yellow} dash="14 10" />
          <LineV x={123} color={K.yellow} />
        </>
      }
    />
  ),
  'lines-yellow-broken-near': () => (
    <LaneScene
      sameDirection={false}
      middle={
        <>
          <LineV x={117} color={K.yellow} />
          <LineV x={123} color={K.yellow} dash="14 10" />
        </>
      }
    />
  ),
  'lines-yellow-double': () => (
    <LaneScene
      sameDirection={false}
      middle={
        <>
          <LineV x={117} color={K.yellow} />
          <LineV x={123} color={K.yellow} />
        </>
      }
    />
  ),
  'hand-left': () => <HandSignal kind="left" />,
  'hand-right': () => <HandSignal kind="right" />,
  'hand-stop': () => <HandSignal kind="stop" />,
  'blind-spots': () => (
    <Bg>
      <RoadV x={50} w={140} />
      <LineV x={97} dash="14 10" />
      <LineV x={143} dash="14 10" />
      <path d="M108 86 L84 96 L84 140 L108 128 Z" fill={K.red} opacity={0.45} />
      <path d="M132 86 L156 96 L156 140 L132 128 Z" fill={K.red} opacity={0.45} />
      <Car x={120} y={78} you />
      <Car x={166} y={118} />
    </Bg>
  ),
  'turn-right-lanes': () => (
    <Bg>
      <Intersection />
      <Car x={136} y={134} you />
      <Move d="M136 118 Q136 96 160 96 L200 96" />
    </Bg>
  ),
  'uncontrolled-intersection': () => (
    <Bg>
      <Intersection />
      <Car x={136} y={130} you />
      <Car x={180} y={66} rot={-90} />
      <Move d="M164 66 L140 66" color={K.otherStroke} />
      <Label x={196} y={44} size={9}>
        car on your right
      </Label>
      <Label x={136} y={156} size={9}>
        You yield
      </Label>
    </Bg>
  ),
  'four-way-stop': () => (
    <Bg>
      <Intersection />
      {[
        [84, 112],
        [156, 48],
        [84, 48],
        [156, 112],
      ].map(([x, y]) => (
        <polygon key={`${x}-${y}`} points="-5,-2 -2,-5 2,-5 5,-2 5,2 2,5 -2,5 -5,2" transform={`translate(${x} ${y}) scale(1.4)`} fill={K.red} />
      ))}
      <Car x={136} y={128} you />
      <Car x={168} y={66} rot={-90} />
    </Bg>
  ),
  'left-turn-yield': () => (
    <Bg>
      <Intersection />
      <Car x={136} y={130} you />
      <Move d="M136 114 Q136 66 90 66 L60 66" />
      <Car x={104} y={28} rot={180} />
      <Move d="M104 44 L104 70" color={K.otherStroke} />
      <Label x={60} y={36} size={9}>
        oncoming: yield
      </Label>
    </Bg>
  ),
  rotary: () => (
    <Bg>
      <RoadH y={60} h={40} />
      <RoadV x={100} w={40} />
      <circle cx={120} cy={80} r={56} fill={K.asphalt} />
      <circle cx={120} cy={80} r={24} fill="#9ccc65" stroke={K.white} strokeWidth={2} />
      <path d="M120 40 A40 40 0 0 0 80 80" fill="none" stroke={K.arrow} strokeWidth={3} markerEnd="url(#dg-arrow)" />
      <path d="M80 80 A40 40 0 0 0 120 120" fill="none" stroke={K.arrow} strokeWidth={3} markerEnd="url(#dg-arrow)" />
      <path d="M120 120 A40 40 0 0 0 160 80" fill="none" stroke={K.arrow} strokeWidth={3} markerEnd="url(#dg-arrow)" />
      <path d="M160 80 A40 40 0 0 0 120 40" fill="none" stroke={K.arrow} strokeWidth={3} markerEnd="url(#dg-arrow)" />
      <Label x={120} y={84} size={8}>
        counter-
      </Label>
      <Label x={120} y={93} size={8}>
        clockwise
      </Label>
      <Label x={206} y={20} size={9}>
        Yield to cars
      </Label>
      <Label x={206} y={31} size={9}>
        already inside
      </Label>
    </Bg>
  ),
  passing: () => (
    <Bg>
      <RoadH y={50} h={60} />
      <LineH y={80} color={K.yellow} dash="14 10" />
      <Car x={110} y={96} rot={90} />
      <Car x={50} y={96} rot={90} you />
      <Move d="M64 92 Q82 64 110 64 Q140 64 158 92" />
      <path d="M64 30 L224 30" stroke={K.ink} strokeWidth={1.5} markerStart="url(#dg-tick)" markerEnd="url(#dg-tick)" />
      <Label x={144} y={24} size={9}>
        400+ ft clear view
      </Label>
      <Car x={222} y={64} rot={-90} />
      <path d="M170 128 L222 128" stroke={K.ink} strokeWidth={1.5} markerStart="url(#dg-tick)" markerEnd="url(#dg-tick)" />
      <Label x={196} y={142} size={9}>
        200+ ft
      </Label>
    </Bg>
  ),
  'move-over': () => (
    <Bg>
      <RoadH y={30} h={100} />
      <rect x={0} y={112} width={240} height={18} fill="#6b7077" />
      <LineH y={63} dash="14 10" />
      <LineH y={96} dash="14 10" />
      <LineH y={112} />
      <Car x={170} y={121} rot={90} color="#1e3a8a" />
      <circle cx={166} cy={121} r={3.5} fill={K.red} />
      <circle cx={174} cy={121} r={3.5} fill="#3b82f6" />
      <Car x={70} y={80} rot={90} you />
      <Move d="M84 80 Q100 80 110 48 L130 46" />
    </Bg>
  ),
  'parking-distances': () => (
    <Bg>
      <RoadH y={30} h={60} />
      <RoadV x={170} w={50} />
      <rect x={0} y={90} width={170} height={16} fill={K.sidewalk} />
      <rect x={220} y={90} width={20} height={16} fill={K.sidewalk} />
      <rect x={20} y={92} width={10} height={12} rx={3} fill={K.red} />
      <Label x={25} y={120}>
        hydrant
      </Label>
      <path d="M30 80 L62 80" stroke={K.white} strokeWidth={1.5} markerStart="url(#dg-tick)" markerEnd="url(#dg-tick)" />
      <Label x={46} y={74} color={K.white} size={9}>
        10 ft
      </Label>
      <path d="M106 80 L170 80" stroke={K.white} strokeWidth={1.5} markerStart="url(#dg-tick)" markerEnd="url(#dg-tick)" />
      <Label x={138} y={74} color={K.white} size={9}>
        20 ft
      </Label>
      <Car x={84} y={80} rot={90} you />
    </Bg>
  ),
  'hill-uphill-curb': () => <HillPark kind="uphill-curb" />,
  'hill-downhill-curb': () => <HillPark kind="downhill-curb" />,
  'hill-no-curb': () => <HillPark kind="no-curb" />,
  'parallel-park': () => (
    <Bg>
      <RoadH y={30} h={90} />
      <rect x={0} y={120} width={240} height={20} fill={K.sidewalk} />
      <Car x={40} y={106} rot={90} />
      <Car x={190} y={106} rot={90} />
      <Car x={190} y={80} rot={90} you />
      <Move d="M176 80 Q140 80 120 104" />
      <path d="M190 94 L190 100" stroke={K.ink} strokeWidth={1.5} />
      <Label x={206} y={64} size={9}>
        2–3 ft
      </Label>
    </Bg>
  ),
  skid: () => (
    <Bg>
      <RoadV x={70} w={100} />
      <g transform="translate(120 80) rotate(-18)">
        <rect x={-14} y={-26} width={28} height={52} rx={6} fill={K.you} stroke="#076b6b" />
      </g>
      <Move d="M128 110 L96 118" color={K.red} />
      <Label x={72} y={140} size={9} anchor="start" color={K.red}>
        rear slides left
      </Label>
      <Move d="M120 40 Q106 30 92 32" />
      <Label x={72} y={20} size={9} anchor="start">
        steer left (same way)
      </Label>
    </Bg>
  ),
  'school-bus': () => (
    <Bg>
      <RoadH y={40} h={80} />
      <LineH y={80} color={K.yellow} dash="14 10" />
      <rect x={90} y={86} width={70} height={24} rx={4} fill="#ffb300" stroke="#8a6100" />
      <polygon points="96,82 100,78 104,82 104,86 100,90 96,86" fill={K.red} />
      <circle cx={92} cy={90} r={3} fill={K.red} />
      <circle cx={158} cy={90} r={3} fill={K.red} />
      <Car x={56} y={98} rot={90} you />
      <Car x={196} y={62} rot={-90} />
    </Bg>
  ),
  'truck-blind-spots': () => (
    <Bg>
      <RoadV x={40} w={160} />
      <LineV x={93} dash="14 10" />
      <LineV x={147} dash="14 10" />
      <path d="M100 20 L140 20 L140 6 L100 6 Z" fill={K.red} opacity={0.45} />
      <path d="M100 140 L140 140 L140 158 L100 158 Z" fill={K.red} opacity={0.45} />
      <path d="M100 52 L96 130 L44 140 L44 70 Z" fill={K.red} opacity={0.3} />
      <path d="M140 40 L144 150 L196 158 L196 40 Z" fill={K.red} opacity={0.45} />
      <rect x={104} y={24} width={32} height={20} rx={3} fill="#cfd6dd" stroke={K.otherStroke} />
      <rect x={102} y={46} width={36} height={92} rx={2} fill="#eef1f4" stroke={K.otherStroke} />
      <Label x={120} y={98} size={8}>
        NO-ZONES
      </Label>
      <Label x={170} y={100} size={8}>
        biggest
      </Label>
    </Bg>
  ),
  'truck-wide-turn': () => (
    <Bg>
      <Intersection />
      <rect x={124} y={112} width={20} height={44} rx={2} fill="#eef1f4" stroke={K.otherStroke} />
      <Move d="M134 112 Q124 92 140 86 L196 90" color={K.otherStroke} />
      <Car x={148} y={150} you />
    </Bg>
  ),
  'dutch-reach': () => (
    <Bg>
      <g transform="translate(240 0) scale(-1 1)">
      <RoadV x={40} w={160} />
      <rect x={0} y={0} width={40} height={160} fill={K.sidewalk} />
      <g transform="translate(70 80)">
        <rect x={-18} y={-36} width={36} height={72} rx={7} fill={K.you} stroke="#076b6b" />
        <path d="M18 -8 L34 -20" stroke="#076b6b" strokeWidth={4} />
        <circle cx={6} cy={-4} r={7} fill="#f2c9a0" />
        <path d="M10 -2 L22 -8" stroke="#f2c9a0" strokeWidth={4} strokeLinecap="round" />
      </g>
      <g transform="translate(120 140)">
        <circle cx={0} cy={-8} r={5} fill="none" stroke={K.ink} strokeWidth={2} />
        <circle cx={0} cy={8} r={5} fill="none" stroke={K.ink} strokeWidth={2} />
        <path d="M0 -8 L0 8" stroke={K.ink} strokeWidth={2} />
      </g>
      <Move d="M120 124 L120 96" color={K.otherStroke} />
      </g>
      <Label x={110} y={24} size={9}>
        far (right) hand opens the door
      </Label>
    </Bg>
  ),
  'bike-box': () => (
    <Bg>
      <RoadV x={80} w={80} />
      <LineV x={120} color={K.yellow} />
      <rect x={120} y={50} width={40} height={30} fill={K.green} opacity={0.85} />
      <Label x={140} y={68} size={8} color={K.white}>
        BIKE BOX
      </Label>
      <LineH y={82} x1={120} x2={160} />
      {[0, 1, 2, 3, 4].map((i) => (
        <rect key={i} x={122 + i * 8} y={36} width={5} height={12} fill={K.white} />
      ))}
      <Car x={140} y={104} you />
    </Bg>
  ),
}

export const DRAWN_DIAGRAM_IDS: ReadonlySet<string> = new Set(Object.keys(SCENES))

interface DiagramProps {
  id: string
  className?: string
  /** false = quiz mode: hide the caption and use a neutral label so the picture can't give the answer away. */
  reveal?: boolean
}

export function Diagram({ id, className, reveal = true }: DiagramProps) {
  const draw = SCENES[id]
  const meta = getDiagram(id)
  if (!draw || !meta) return null
  return (
    <figure className={className ? `${styles.figure} ${className}` : styles.figure}>
      <svg viewBox="0 0 240 160" role="img" aria-label={reveal ? meta.alt : 'Diagram for this question'} className={styles.svg}>
        <defs>
          <marker id="dg-arrow" viewBox="0 0 10 10" refX={5} refY={5} markerWidth={4} markerHeight={4} orient="auto-start-reverse">
            <path d="M0 0 L10 5 L0 10 Z" fill={K.arrow} />
          </marker>
          <marker id="dg-tick" viewBox="0 0 4 10" refX={2} refY={5} markerWidth={2} markerHeight={6} orient="auto">
            <rect x={1} y={0} width={2} height={10} fill={K.ink} />
          </marker>
        </defs>
        {draw()}
      </svg>
      {reveal && <figcaption className={styles.caption}>{meta.caption}</figcaption>}
    </figure>
  )
}
