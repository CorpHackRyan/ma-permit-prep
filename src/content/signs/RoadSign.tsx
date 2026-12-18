import type { ReactNode } from 'react'
import { getSign } from './catalog'
import styles from './RoadSign.module.css'

/*
 * Original SVG drawings of standard U.S. (MUTCD-style) road signs.
 * All signs share a 100×100 viewBox. Colors follow sign conventions.
 */

const C = {
  red: '#c8102e',
  yellow: '#ffcd00',
  fyg: '#c5e01f',
  green: '#00704a',
  blue: '#0b4ea2',
  brown: '#6b3e1e',
  orange: '#f47920',
  black: '#111111',
  white: '#ffffff',
}

const FONT = "'Arial Narrow', 'Roboto Condensed', Arial, sans-serif"

function T({ x = 50, y, size = 14, fill = C.black, children }: { x?: number; y: number; size?: number; fill?: string; children: ReactNode }) {
  return (
    <text x={x} y={y} fontSize={size} fontFamily={FONT} fontWeight={700} fill={fill} textAnchor="middle" dominantBaseline="middle">
      {children}
    </text>
  )
}

function Diamond({ fill = C.yellow, children }: { fill?: string; children?: ReactNode }) {
  return (
    <>
      <polygon points="50,2 98,50 50,98 2,50" fill={fill} stroke={C.black} strokeWidth={2} strokeLinejoin="round" />
      <polygon points="50,8 92,50 50,92 8,50" fill="none" stroke={C.black} strokeWidth={2.5} strokeLinejoin="round" />
      {children}
    </>
  )
}

function WhiteRect({ x = 14, y = 4, w = 72, h = 92, children }: { x?: number; y?: number; w?: number; h?: number; children?: ReactNode }) {
  return (
    <>
      <rect x={x} y={y} width={w} height={h} rx={5} fill={C.white} stroke={C.black} strokeWidth={2} />
      <rect x={x + 3} y={y + 3} width={w - 6} height={h - 6} rx={3} fill="none" stroke={C.black} strokeWidth={2} />
      {children}
    </>
  )
}

/** White square with red "prohibited" circle and slash drawn over the symbol. */
function Prohibit({ children }: { children: ReactNode }) {
  return (
    <>
      <rect x={4} y={4} width={92} height={92} rx={6} fill={C.white} stroke={C.black} strokeWidth={2} />
      {children}
      <circle cx={50} cy={50} r={38} fill="none" stroke={C.red} strokeWidth={7} />
      <line x1={23} y1={23} x2={77} y2={77} stroke={C.red} strokeWidth={7} />
    </>
  )
}

function Pentagon({ fill = C.fyg, children }: { fill?: string; children?: ReactNode }) {
  return (
    <>
      <polygon points="50,3 95,38 95,97 5,97 5,38" fill={fill} stroke={C.black} strokeWidth={2} strokeLinejoin="round" />
      <polygon points="50,9 89,40 89,91 11,91 11,40" fill="none" stroke={C.black} strokeWidth={2.5} strokeLinejoin="round" />
      {children}
    </>
  )
}

function BlueService({ children }: { children: ReactNode }) {
  return (
    <>
      <rect x={6} y={6} width={88} height={88} rx={8} fill={C.blue} />
      <rect x={10} y={10} width={80} height={80} rx={6} fill="none" stroke={C.white} strokeWidth={2.5} />
      {children}
    </>
  )
}

/** Thick arrow shaft + head. `d` is the shaft path; head drawn at (hx,hy) pointing `angle` degrees (0 = up). */
function Arrow({ d, hx, hy, angle, color = C.black, w = 9 }: { d: string; hx: number; hy: number; angle: number; color?: string; w?: number }) {
  return (
    <>
      <path d={d} fill="none" stroke={color} strokeWidth={w} strokeLinecap="butt" strokeLinejoin="round" />
      <polygon points="0,-14 12,4 -12,4" fill={color} transform={`translate(${hx} ${hy}) rotate(${angle})`} />
    </>
  )
}

function Person({ x = 50, y = 50, s = 1, color = C.black }: { x?: number; y?: number; s?: number; color?: string }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} fill={color} stroke={color} strokeLinecap="round" strokeLinejoin="round">
      <circle cx={2} cy={-24} r={6} stroke="none" />
      <path d="M2 -16 L-2 6 M-2 6 L-10 26 M-2 6 L8 24 M0 -12 L-12 -2 M0 -12 L12 -4" fill="none" strokeWidth={6} />
    </g>
  )
}

function Bike({ x = 50, y = 54, s = 1, color = C.black }: { x?: number; y?: number; s?: number; color?: string }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} fill="none" stroke={color} strokeWidth={4} strokeLinecap="round" strokeLinejoin="round">
      <circle cx={-18} cy={8} r={12} />
      <circle cx={18} cy={8} r={12} />
      <path d="M-18 8 L-6 -10 L12 -10 L18 8 M-6 -10 L2 8 L12 -10 M-10 -16 L-2 -16 M10 -10 L8 -18 L14 -18" />
    </g>
  )
}

function TrafficLight({ lit, arrow, blink, color }: { lit: 0 | 1 | 2; arrow?: boolean; blink?: boolean; color: string }) {
  const ys = [22, 50, 78]
  const off = '#3a3a3a'
  return (
    <>
      <rect x={28} y={4} width={44} height={92} rx={10} fill="#1d1d1f" />
      {ys.map((y, i) => (
        <g key={y}>
          <circle cx={50} cy={y} r={11} fill={i === lit && !arrow ? color : off} className={i === lit && blink ? styles.blink : undefined} />
          {i === lit && arrow && (
            <g className={blink ? styles.blink : undefined}>
              <path d={`M58 ${y + 5} L58 ${y} Q58 ${y - 4} 54 ${y - 4} L44 ${y - 4}`} fill="none" stroke={color} strokeWidth={4} />
              <polygon points={`${40},${y - 4} ${46},${y - 9} ${46},${y + 1}`} fill={color} />
            </g>
          )}
        </g>
      ))}
    </>
  )
}

const ART: Record<string, () => ReactNode> = {
  stop: () => (
    <>
      <polygon points="30,3 70,3 97,30 97,70 70,97 30,97 3,70 3,30" fill={C.red} stroke={C.white} strokeWidth={2} />
      <polygon points="31.5,7 68.5,7 93,31.5 93,68.5 68.5,93 31.5,93 7,68.5 7,31.5" fill="none" stroke={C.white} strokeWidth={2.5} />
      <T y={52} size={27} fill={C.white}>STOP</T>
    </>
  ),
  'all-way': () => (
    <>
      <polygon points="33,2 67,2 90,25 90,59 67,82 33,82 10,59 10,25" fill={C.red} stroke={C.white} strokeWidth={2} />
      <T y={43} size={22} fill={C.white}>STOP</T>
      <rect x={20} y={84} width={60} height={14} rx={2} fill={C.red} stroke={C.white} strokeWidth={1.5} />
      <T y={91.5} size={10} fill={C.white}>ALL WAY</T>
    </>
  ),
  yield: () => (
    <>
      <polygon points="4,8 96,8 50,94" fill={C.red} stroke={C.black} strokeWidth={1.5} strokeLinejoin="round" />
      <polygon points="19,17 81,17 50,74" fill={C.white} />
      <T y={32} size={13} fill={C.red}>YIELD</T>
    </>
  ),
  'do-not-enter': () => (
    <>
      <rect x={4} y={4} width={92} height={92} rx={6} fill={C.white} stroke={C.black} strokeWidth={2} />
      <circle cx={50} cy={50} r={42} fill={C.red} />
      <rect x={16} y={43} width={68} height={14} fill={C.white} />
      <T y={31} size={12} fill={C.white}>DO NOT</T>
      <T y={70} size={12} fill={C.white}>ENTER</T>
    </>
  ),
  'wrong-way': () => (
    <>
      <rect x={4} y={18} width={92} height={64} rx={4} fill={C.red} stroke={C.white} strokeWidth={2} />
      <T y={38} size={18} fill={C.white}>WRONG</T>
      <T y={62} size={18} fill={C.white}>WAY</T>
    </>
  ),
  'no-right-turn': () => (
    <Prohibit>
      <Arrow d="M40 78 L40 46 Q40 38 48 38 L62 38" hx={68} hy={38} angle={90} />
    </Prohibit>
  ),
  'no-left-turn': () => (
    <Prohibit>
      <Arrow d="M60 78 L60 46 Q60 38 52 38 L38 38" hx={32} hy={38} angle={-90} />
    </Prohibit>
  ),
  'no-u-turn': () => (
    <Prohibit>
      <Arrow d="M62 76 L62 44 Q62 28 48 28 Q36 28 36 44 L36 54" hx={36} hy={60} angle={180} />
    </Prohibit>
  ),
  'no-trucks': () => (
    <Prohibit>
      <g fill={C.black}>
        <rect x={22} y={38} width={34} height={22} rx={2} />
        <path d="M58 44 L70 44 L78 52 L78 60 L58 60 Z" />
        <circle cx={32} cy={63} r={6} />
        <circle cx={68} cy={63} r={6} />
      </g>
    </Prohibit>
  ),
  'no-pedestrians': () => (
    <Prohibit>
      <Person x={50} y={54} s={1} />
    </Prohibit>
  ),
  'no-bicycles': () => (
    <Prohibit>
      <Bike x={50} y={52} s={0.95} />
    </Prohibit>
  ),
  'no-parking-hours': () => (
    <WhiteRect x={16} y={4} w={68} h={92}>
      <circle cx={50} cy={36} r={24} fill="none" stroke={C.red} strokeWidth={5} />
      <T y={37} size={30}>P</T>
      <line x1={33} y1={19} x2={67} y2={53} stroke={C.red} strokeWidth={5} />
      <T y={72} size={9} fill={C.red}>8:30 AM</T>
      <T y={84} size={9} fill={C.red}>TO 5:30 PM</T>
    </WhiteRect>
  ),
  'road-closed': () => (
    <WhiteRect x={4} y={22} w={92} h={56}>
      <T y={40} size={18}>ROAD</T>
      <T y={62} size={18}>CLOSED</T>
    </WhiteRect>
  ),
  'left-lane-must-turn-left': () => (
    <WhiteRect x={18} y={4} w={64} h={92}>
      <T y={26} size={10}>LEFT LANE</T>
      <T y={50} size={15}>MUST</T>
      <T y={74} size={10}>TURN LEFT</T>
    </WhiteRect>
  ),
  'one-way': () => (
    <>
      <rect x={4} y={26} width={92} height={48} rx={4} fill={C.black} />
      <rect x={8} y={36} width={74} height={28} fill={C.white} />
      <polygon points="80,30 96,50 80,70" fill={C.white} />
      <T x={46} y={51} size={15}>ONE WAY</T>
    </>
  ),
  'do-not-pass': () => (
    <WhiteRect x={18} y={4} w={64} h={92}>
      <T y={27} size={19}>DO</T>
      <T y={50} size={19}>NOT</T>
      <T y={73} size={19}>PASS</T>
    </WhiteRect>
  ),
  'no-turn-on-red': () => (
    <WhiteRect x={18} y={4} w={64} h={92}>
      <T y={22} size={18}>NO</T>
      <T y={41} size={14}>TURN</T>
      <T y={58} size={14}>ON</T>
      <T y={77} size={18} fill={C.red}>RED</T>
    </WhiteRect>
  ),
  'left-only': () => (
    <WhiteRect x={18} y={4} w={64} h={92}>
      <Arrow d="M56 70 L56 40 Q56 30 46 30 L40 30" hx={34} hy={30} angle={-90} />
      <T y={84} size={14}>ONLY</T>
    </WhiteRect>
  ),
  'keep-right': () => (
    <WhiteRect x={18} y={4} w={64} h={92}>
      <path d="M38 26 Q30 50 38 82 L48 82 Q42 50 48 26 Z" fill={C.black} />
      <Arrow d="M58 84 L58 58 Q58 46 66 40 L66 32" hx={66} hy={26} angle={0} w={7} />
    </WhiteRect>
  ),
  'speed-limit-30': () => (
    <WhiteRect x={18} y={4} w={64} h={92}>
      <T y={22} size={13}>SPEED</T>
      <T y={37} size={13}>LIMIT</T>
      <T y={68} size={38}>30</T>
    </WhiteRect>
  ),
  'school-speed-20': () => (
    <>
      <rect x={18} y={2} width={64} height={20} rx={2} fill={C.fyg} stroke={C.black} strokeWidth={1.5} />
      <T y={12.5} size={11}>SCHOOL</T>
      <WhiteRect x={18} y={24} w={64} h={74}>
        <T y={38} size={11}>SPEED</T>
        <T y={51} size={11}>LIMIT</T>
        <T y={78} size={32}>20</T>
      </WhiteRect>
    </>
  ),
  'school-zone': () => (
    <Pentagon>
      <Person x={38} y={62} s={0.9} />
      <Person x={62} y={66} s={0.75} />
    </Pentagon>
  ),
  'school-crossing': () => (
    <Pentagon>
      <Person x={38} y={58} s={0.85} />
      <Person x={62} y={62} s={0.7} />
      <rect x={18} y={82} width={64} height={4} fill={C.black} />
    </Pentagon>
  ),
  'pedestrian-crossing': () => (
    <Diamond fill={C.fyg}>
      <Person x={48} y={52} s={1.05} />
    </Diamond>
  ),
  playground: () => (
    <Diamond>
      <path d="M22 66 L78 46" stroke={C.black} strokeWidth={5} strokeLinecap="round" />
      <polygon points="50,58 44,72 56,72" fill={C.black} />
      <circle cx={28} cy={54} r={5} fill={C.black} />
      <circle cx={72} cy={34} r={5} fill={C.black} />
    </Diamond>
  ),
  merge: () => (
    <Diamond>
      <Arrow d="M44 80 L44 34" hx={44} hy={28} angle={0} />
      <path d="M68 76 Q66 56 48 46" fill="none" stroke={C.black} strokeWidth={7} />
    </Diamond>
  ),
  'added-lane': () => (
    <Diamond>
      <Arrow d="M38 80 L38 34" hx={38} hy={28} angle={0} w={7} />
      <Arrow d="M66 80 Q66 62 58 52 L58 34" hx={58} hy={28} angle={0} w={7} />
    </Diamond>
  ),
  'divided-begins': () => (
    <Diamond>
      <path d="M50 52 L50 82" stroke={C.black} strokeWidth={0} />
      <path d="M44 84 L44 58 Q44 46 34 38 L34 28 M56 84 L56 58 Q56 46 66 38 L66 28" fill="none" stroke={C.black} strokeWidth={7} />
      <path d="M50 64 Q50 46 50 34" stroke={C.black} strokeWidth={0} />
      <polygon points="50,40 44,52 56,52" fill={C.black} />
    </Diamond>
  ),
  'divided-ends': () => (
    <Diamond>
      <path d="M34 84 L34 72 Q34 60 44 52 L44 22 M66 84 L66 72 Q66 60 56 52 L56 22" fill="none" stroke={C.black} strokeWidth={7} />
      <polygon points="50,62 44,74 56,74" fill={C.black} />
    </Diamond>
  ),
  'two-way': () => (
    <Diamond>
      <Arrow d="M40 80 L40 36" hx={40} hy={30} angle={0} w={7} />
      <Arrow d="M60 20 L60 64" hx={60} hy={70} angle={180} w={7} />
    </Diamond>
  ),
  'winding-road': () => (
    <Diamond>
      <Arrow d="M46 82 Q58 72 46 62 Q34 52 46 42 Q56 34 50 28" hx={49} hy={24} angle={-10} w={7} />
    </Diamond>
  ),
  'turn-right': () => (
    <Diamond>
      <Arrow d="M40 78 L40 44 L62 44" hx={68} hy={44} angle={90} />
    </Diamond>
  ),
  'curve-right': () => (
    <Diamond>
      <Arrow d="M40 80 L40 56 Q40 36 58 32" hx={64} hy={30} angle={75} />
    </Diamond>
  ),
  crossroad: () => (
    <Diamond>
      <path d="M50 18 L50 82 M18 50 L82 50" stroke={C.black} strokeWidth={9} />
    </Diamond>
  ),
  'side-road-right': () => (
    <Diamond>
      <path d="M46 18 L46 82 M46 50 L80 50" stroke={C.black} strokeWidth={9} />
    </Diamond>
  ),
  't-junction': () => (
    <Diamond>
      <path d="M22 38 L78 38 M50 38 L50 82" stroke={C.black} strokeWidth={10} />
    </Diamond>
  ),
  'soft-shoulder': () => (
    <Diamond>
      <T y={43} size={12}>SOFT</T>
      <T y={58} size={10}>SHOULDER</T>
    </Diamond>
  ),
  'no-passing-zone': () => (
    <>
      <polygon points="3,14 97,50 3,86" fill={C.yellow} stroke={C.black} strokeWidth={2} strokeLinejoin="round" />
      <T x={30} y={38} size={11}>NO</T>
      <T x={32} y={51} size={11}>PASSING</T>
      <T x={30} y={64} size={11}>ZONE</T>
    </>
  ),
  'stop-ahead': () => (
    <Diamond>
      <polygon points="44,36 56,36 64,44 64,56 56,64 44,64 36,56 36,44" fill={C.red} />
      <Arrow d="M50 88 L50 74" hx={50} hy={72} angle={0} w={6} />
    </Diamond>
  ),
  'signal-ahead': () => (
    <Diamond>
      <rect x={40} y={22} width={20} height={56} rx={4} fill={C.black} />
      <circle cx={50} cy={33} r={6} fill={C.red} />
      <circle cx={50} cy={50} r={6} fill={C.yellow} />
      <circle cx={50} cy={67} r={6} fill="#2fbf5a" />
    </Diamond>
  ),
  'right-lane-ends': () => (
    <Diamond>
      <path d="M38 84 L38 18" stroke={C.black} strokeWidth={7} />
      <path d="M64 84 L64 60 Q64 48 52 38 L52 18" fill="none" stroke={C.black} strokeWidth={7} />
    </Diamond>
  ),
  'road-narrows': () => (
    <Diamond>
      <path d="M34 84 L34 62 Q34 52 42 46 L42 18 M66 84 L66 62 Q66 52 58 46 L58 18" fill="none" stroke={C.black} strokeWidth={7} />
    </Diamond>
  ),
  slippery: () => (
    <Diamond>
      <g fill={C.black}>
        <rect x={38} y={26} width={26} height={16} rx={4} transform="rotate(-8 51 34)" />
        <circle cx={41} cy={44} r={4} />
        <circle cx={61} cy={41} r={4} />
      </g>
      <path d="M38 78 Q30 66 40 58 M60 80 Q52 66 62 56" fill="none" stroke={C.black} strokeWidth={4} strokeLinecap="round" />
    </Diamond>
  ),
  'both-sides': () => (
    <Diamond>
      <rect x={45} y={36} width={10} height={20} rx={2} fill={C.black} />
      <Arrow d="M50 80 L50 70 Q50 62 40 58 L34 48" hx={31} hy={42} angle={-30} w={6} />
      <Arrow d="M50 70 Q50 62 60 58 L66 48" hx={69} hy={42} angle={30} w={6} />
    </Diamond>
  ),
  'roundabout-ahead': () => (
    <Diamond>
      <g fill="none" stroke={C.black} strokeWidth={6}>
        <path d="M50 30 A20 20 0 0 1 70 50" />
        <path d="M70 50 A20 20 0 0 1 50 70" />
        <path d="M50 70 A20 20 0 0 1 30 50" />
        <path d="M30 50 A20 20 0 0 1 50 30" />
      </g>
      <polygon points="64,28 74,40 60,40" fill={C.black} />
      <polygon points="72,64 60,74 60,60" fill={C.black} />
      <polygon points="36,72 26,60 40,60" fill={C.black} />
      <polygon points="28,36 40,26 40,40" fill={C.black} />
    </Diamond>
  ),
  deer: () => (
    <Diamond>
      <g fill={C.black}>
        <ellipse cx={50} cy={52} rx={16} ry={8} />
        <path d="M62 48 L70 34 L74 36 L68 50 Z" />
        <path d="M70 34 L66 26 M70 34 L76 26 M72 30 L80 28" stroke={C.black} strokeWidth={2.5} />
        <path d="M38 56 L32 72 M44 58 L42 74 M56 58 L58 74 M62 56 L68 70" stroke={C.black} strokeWidth={3.5} strokeLinecap="round" />
      </g>
    </Diamond>
  ),
  'low-clearance': () => (
    <Diamond>
      <Arrow d="M50 30 L50 30" hx={50} hy={24} angle={0} w={1} />
      <Arrow d="M50 70 L50 70" hx={50} hy={76} angle={180} w={1} />
      <T y={51} size={20}>{'7\u2032-6\u2033'}</T>
    </Diamond>
  ),
  'railroad-advance': () => (
    <>
      <circle cx={50} cy={50} r={46} fill={C.yellow} stroke={C.black} strokeWidth={2} />
      <circle cx={50} cy={50} r={41} fill="none" stroke={C.black} strokeWidth={2.5} />
      <path d="M22 22 L78 78 M78 22 L22 78" stroke={C.black} strokeWidth={6} />
      <T x={26} y={50} size={18}>R</T>
      <T x={74} y={50} size={18}>R</T>
    </>
  ),
  'railroad-crossbuck': () => (
    <>
      <g transform="rotate(35 50 50)">
        <rect x={2} y={41} width={96} height={18} fill={C.white} stroke={C.black} strokeWidth={2} />
        <T x={27} y={50.5} size={10}>RAIL</T>
        <T x={73} y={50.5} size={10}>ROAD</T>
      </g>
      <g transform="rotate(-35 50 50)">
        <rect x={2} y={41} width={96} height={18} fill={C.white} stroke={C.black} strokeWidth={2} />
        <T x={25} y={50.5} size={10}>CROSS</T>
        <T x={75} y={50.5} size={10}>ING</T>
      </g>
    </>
  ),
  'road-work-ahead': () => (
    <Diamond fill={C.orange}>
      <T y={37} size={11}>ROAD</T>
      <T y={51} size={11}>WORK</T>
      <T y={65} size={11}>AHEAD</T>
    </Diamond>
  ),
  'flagger-ahead': () => (
    <Diamond fill={C.orange}>
      <Person x={44} y={56} s={0.95} />
      <path d="M58 44 L58 26" stroke={C.black} strokeWidth={3} />
      <rect x={58} y={24} width={14} height={10} fill={C.black} />
    </Diamond>
  ),
  detour: () => (
    <>
      <rect x={4} y={26} width={92} height={48} rx={5} fill={C.orange} stroke={C.black} strokeWidth={2} />
      <T x={41} y={51} size={15}>DETOUR</T>
      <polygon points="76,38 92,50 76,62" fill={C.black} />
    </>
  ),
  interstate: () => (
    <>
      <path d="M10 22 Q10 8 22 8 Q36 12 50 6 Q64 12 78 8 Q90 8 90 22 L90 50 Q90 80 50 96 Q10 80 10 50 Z" fill={C.white} stroke={C.black} strokeWidth={1} />
      <path d="M14 28 L86 28 L86 50 Q86 76 50 91 Q14 76 14 50 Z" fill={C.blue} />
      <path d="M14 26 Q14 12 24 12 Q37 16 50 10 Q63 16 76 12 Q86 12 86 26 Z" fill={C.red} />
      <T y={19.5} size={8} fill={C.white}>INTERSTATE</T>
      <T y={56} size={34} fill={C.white}>93</T>
    </>
  ),
  'ma-route': () => (
    <>
      <rect x={10} y={18} width={80} height={64} rx={4} fill={C.white} stroke={C.black} strokeWidth={2} />
      <rect x={14} y={22} width={72} height={56} rx={3} fill="none" stroke={C.black} strokeWidth={2.5} />
      <T y={51} size={34}>129</T>
    </>
  ),
  hospital: () => (
    <BlueService>
      <T y={52} size={56} fill={C.white}>H</T>
    </BlueService>
  ),
  gas: () => (
    <BlueService>
      <rect x={32} y={24} width={26} height={54} rx={3} fill={C.white} />
      <rect x={36} y={30} width={18} height={14} fill={C.blue} />
      <path d="M58 40 L66 40 L66 66 Q66 72 70 72 Q74 72 74 66 L74 36 L68 28" fill="none" stroke={C.white} strokeWidth={4} />
    </BlueService>
  ),
  food: () => (
    <BlueService>
      <circle cx={50} cy={50} r={30} fill={C.white} />
      <path d="M38 30 L38 70 M32 30 L32 44 Q32 50 38 50 Q44 50 44 44 L44 30" fill="none" stroke={C.blue} strokeWidth={3.5} />
      <path d="M62 30 Q54 40 58 54 L62 54 L62 70" fill="none" stroke={C.blue} strokeWidth={4} />
    </BlueService>
  ),
  lodging: () => (
    <BlueService>
      <g fill={C.white}>
        <rect x={20} y={36} width={6} height={36} />
        <rect x={20} y={56} width={60} height={8} />
        <rect x={74} y={56} width={6} height={16} />
        <circle cx={36} cy={48} r={7} />
        <rect x={46} y={44} width={34} height={12} rx={4} />
      </g>
    </BlueService>
  ),
  accessible: () => (
    <BlueService>
      <g fill="none" stroke={C.white} strokeWidth={5} strokeLinecap="round">
        <circle cx={46} cy={24} r={5} fill={C.white} stroke="none" />
        <path d="M46 34 L46 54 L64 54 L70 72" />
        <path d="M46 42 L60 42" />
        <path d="M38 48 A16 16 0 1 0 60 66" />
      </g>
    </BlueService>
  ),
  'bike-route': () => (
    <>
      <rect x={6} y={10} width={88} height={80} rx={6} fill={C.green} />
      <rect x={10} y={14} width={80} height={72} rx={4} fill="none" stroke={C.white} strokeWidth={2.5} />
      <Bike x={50} y={42} s={0.9} color={C.white} />
      <T y={74} size={11} fill={C.white}>BIKE ROUTE</T>
    </>
  ),
  information: () => (
    <BlueService>
      <T y={54} size={58} fill={C.white}>?</T>
    </BlueService>
  ),
  'signal-flashing-red': () => <TrafficLight lit={0} blink color="#ff3b30" />,
  'signal-flashing-yellow': () => <TrafficLight lit={1} blink color="#ffcc00" />,
  'signal-yellow': () => <TrafficLight lit={1} color="#ffcc00" />,
  'signal-green-arrow': () => <TrafficLight lit={2} arrow color="#34c759" />,
  'signal-flashing-yellow-arrow': () => <TrafficLight lit={1} arrow blink color="#ffcc00" />,
}

export const DRAWN_SIGN_IDS: ReadonlySet<string> = new Set(Object.keys(ART))

interface RoadSignProps {
  id: string
  size?: number | string
  /** Hide the sign's name from assistive tech (for "what does this mean?" quizzes). */
  concealName?: boolean
  /** Hide from assistive tech when nearby text already names the sign. */
  decorative?: boolean
  className?: string
}

export function RoadSign({ id, size = 120, concealName = false, decorative = false, className }: RoadSignProps) {
  const draw = ART[id]
  const meta = getSign(id)
  if (!draw) return null
  const label = concealName ? 'Road sign' : meta?.name ?? 'Road sign'
  return (
    <svg
      viewBox="0 0 100 100"
      width={size}
      height={size}
      role={decorative ? undefined : 'img'}
      aria-label={decorative ? undefined : label}
      aria-hidden={decorative || undefined}
      className={className ? `${styles.sign} ${className}` : styles.sign}
    >
      {draw()}
    </svg>
  )
}
