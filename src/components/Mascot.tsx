import styles from './Mascot.module.css'

export type Mood = 'happy' | 'cheer' | 'cool' | 'think' | 'oops' | 'sleepy'

interface MascotProps {
  mood?: Mood
  size?: number
  /** Accessible description; omit when nearby text already says it. */
  label?: string
  className?: string
}

const INK = '#1a1d21'
const BODY = '#ffd23f'
const GLASS = '#cfeaf7'

/**
 * "Dash", the app's original mascot: a friendly yellow car whose face
 * (eyes in the windshield, mouth on the grille) changes with the mood.
 */
export function Mascot({ mood = 'happy', size = 120, label, className }: MascotProps) {
  const lookUp = mood === 'think'
  const px = lookUp ? 2 : 0
  const py = lookUp ? -3 : 0
  return (
    <svg
      viewBox="0 0 160 124"
      width={size}
      height={(size * 124) / 160}
      className={`${styles.mascot} ${styles[mood]} ${className ?? ''}`}
      role={label ? 'img' : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
    >
      <ellipse cx={80} cy={114} rx={64} ry={6} fill="#000" opacity={0.12} />
      <g className={styles.car}>
        {/* wheels */}
        {[42, 118].map((x) => (
          <g key={x}>
            <circle cx={x} cy={98} r={14} fill={INK} />
            <circle cx={x} cy={98} r={5} fill="#9aa1a8" />
          </g>
        ))}
        {/* cabin + body */}
        <path d="M38 62 Q44 24 80 22 Q116 24 122 62 Z" fill={BODY} stroke={INK} strokeWidth={3} strokeLinejoin="round" />
        <rect x={12} y={58} width={136} height={42} rx={19} fill={BODY} stroke={INK} strokeWidth={3} />
        {/* windshield face */}
        <path d="M49 60 Q53 33 80 31 Q107 33 111 60 Z" fill={GLASS} stroke={INK} strokeWidth={2.5} strokeLinejoin="round" />
        <path d="M58 40 Q62 36 68 35" stroke="#fff" strokeWidth={3} strokeLinecap="round" fill="none" opacity={0.8} />

        {mood === 'cool' ? (
          <g>
            <rect x={57} y={41} width={19} height={11} rx={4} fill={INK} />
            <rect x={84} y={41} width={19} height={11} rx={4} fill={INK} />
            <path d="M76 45 H84" stroke={INK} strokeWidth={2.5} />
            <path d="M61 43 L66 43" stroke="#fff" strokeWidth={1.5} opacity={0.7} />
          </g>
        ) : mood === 'sleepy' ? (
          <g stroke={INK} strokeWidth={2.5} strokeLinecap="round" fill="none">
            <path d="M61 48 Q67 52 73 48" />
            <path d="M87 48 Q93 52 99 48" />
          </g>
        ) : mood === 'cheer' ? (
          <g stroke={INK} strokeWidth={3} strokeLinecap="round" fill="none">
            <path d="M61 50 Q67 42 73 50" />
            <path d="M87 50 Q93 42 99 50" />
          </g>
        ) : (
          <g className={styles.eyes}>
            <ellipse cx={67} cy={47} rx={7} ry={8} fill="#fff" stroke={INK} strokeWidth={1.5} />
            <ellipse cx={93} cy={47} rx={7} ry={8} fill="#fff" stroke={INK} strokeWidth={1.5} />
            <circle cx={68 + px} cy={48 + py} r={3.6} fill={INK} />
            <circle cx={94 + px} cy={48 + py} r={3.6} fill={INK} />
          </g>
        )}
        {mood === 'oops' && (
          <g stroke={INK} strokeWidth={2.5} strokeLinecap="round">
            <path d="M60 37 L72 40" />
            <path d="M100 37 L88 40" />
          </g>
        )}

        {/* headlights + cheeks */}
        <circle cx={27} cy={74} r={7} fill="#fff8d0" stroke={INK} strokeWidth={2.5} />
        <circle cx={133} cy={74} r={7} fill="#fff8d0" stroke={INK} strokeWidth={2.5} />
        <ellipse cx={46} cy={76} rx={6} ry={3.5} fill="#ff9e9e" opacity={0.75} />
        <ellipse cx={114} cy={76} rx={6} ry={3.5} fill="#ff9e9e" opacity={0.75} />

        {/* mouth on the grille */}
        {mood === 'cheer' || mood === 'cool' ? (
          <path d="M64 74 Q80 94 96 74 Z" fill={INK} stroke={INK} strokeWidth={2.5} strokeLinejoin="round" />
        ) : mood === 'oops' ? (
          <path d="M68 84 Q74 78 80 84 Q86 90 92 84" stroke={INK} strokeWidth={3} fill="none" strokeLinecap="round" />
        ) : mood === 'think' ? (
          <circle cx={84} cy={82} r={4} fill={INK} />
        ) : mood === 'sleepy' ? (
          <path d="M72 82 H88" stroke={INK} strokeWidth={3} strokeLinecap="round" />
        ) : (
          <path d="M66 76 Q80 90 94 76" stroke={INK} strokeWidth={3.5} fill="none" strokeLinecap="round" />
        )}
        {(mood === 'cheer' || mood === 'cool') && <path d="M74 84 Q80 89 86 84" fill="#ff7a7a" />}
      </g>

      {/* mood extras */}
      {mood === 'cheer' && (
        <g className={styles.sparkles} fill={BODY} stroke={INK} strokeWidth={1.5} strokeLinejoin="round">
          <path d="M14 18 l3 7 7 3 -7 3 -3 7 -3 -7 -7 -3 7 -3z" />
          <path d="M146 10 l2.5 5.5 5.5 2.5 -5.5 2.5 -2.5 5.5 -2.5 -5.5 -5.5 -2.5 5.5 -2.5z" />
          <path d="M138 40 l2 4 4 2 -4 2 -2 4 -2 -4 -4 -2 4 -2z" />
        </g>
      )}
      {mood === 'think' && (
        <g className={styles.bubble}>
          <circle cx={130} cy={22} r={14} fill="#fff" stroke={INK} strokeWidth={2} />
          <circle cx={116} cy={40} r={3} fill="#fff" stroke={INK} strokeWidth={1.5} />
          <text x={130} y={28} textAnchor="middle" fontSize={18} fontWeight={800} fill={INK} fontFamily="system-ui, sans-serif">
            ?
          </text>
        </g>
      )}
      {mood === 'sleepy' && (
        <text x={128} y={26} fontSize={16} fontWeight={800} fill={INK} fontFamily="system-ui, sans-serif" className={styles.zzz}>
          z<tspan dy={-6} fontSize={12}>z</tspan>
        </text>
      )}
      {mood === 'oops' && <path d="M126 30 q4 8 0 12 q-4 -4 0 -12z" fill="#7cc4ff" stroke={INK} strokeWidth={1.5} />}
    </svg>
  )
}
