import { Link, NavLink, Outlet, ScrollRestoration } from 'react-router'
import { Celebrations } from '../components/Celebrations'
import { ProgressProvider } from './ProgressProvider'
import { useProgress } from './progressContext'
import styles from './Layout.module.css'

const NAV_ITEMS = [
  { to: '/', label: 'Home', icon: 'M3 11 12 3l9 8v10h-6v-6H9v6H3z' },
  { to: '/learn', label: 'Learn', icon: 'M4 4h7a3 3 0 0 1 3 3v13a2 2 0 0 0-2-2H4zM20 4h-3a3 3 0 0 0-3 3v13a2 2 0 0 1 2-2h4z' },
  { to: '/practice', label: 'Practice', icon: 'M9 11l3 3 8-8M20 12v7a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1h11' },
  { to: '/signs', label: 'Signs', icon: 'M12 2 22 12 12 22 2 12z' },
  { to: '/exam', label: 'Exam', icon: 'M12 7v5l3 2M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z' },
] as const

export function Layout() {
  return (
    <ProgressProvider>
      <Shell />
    </ProgressProvider>
  )
}

function Shell() {
  const { level, state, updateSettings, play } = useProgress()
  const soundOn = state.settings.soundOn

  return (
    <div className={styles.shell}>
      <a className={styles.skipLink} href="#main">
        Skip to content
      </a>
      <header className={styles.header}>
        <Link to="/" className={styles.brand} viewTransition>
          <span className={styles.brandMark} aria-hidden="true" />
          Permit Prep
        </Link>
        <div className={styles.headerActions}>
          <button
            type="button"
            className={styles.iconButton}
            aria-pressed={soundOn}
            aria-label="Sound effects"
            onClick={() => {
              updateSettings({ soundOn: !soundOn })
              if (!soundOn) setTimeout(() => play('tap'), 0)
            }}
          >
            <span aria-hidden="true">{soundOn ? '🔊' : '🔇'}</span>
          </button>
          <Link to="/progress" className={styles.levelChip} viewTransition aria-label={`Progress: level ${level.level}, ${level.name}`}>
            <span aria-hidden="true">★</span> Lv {level.level}
          </Link>
        </div>
      </header>

      <main id="main" className={styles.main}>
        <Outlet />
      </main>

      <nav className={styles.nav} aria-label="Main">
        <ul className={styles.navList}>
          {NAV_ITEMS.map((item) => (
            <li key={item.to}>
              <NavLink
                to={item.to}
                end={item.to === '/'}
                viewTransition
                className={({ isActive }) => (isActive ? `${styles.navLink} ${styles.active}` : styles.navLink)}
              >
                <svg className={styles.navIcon} viewBox="0 0 24 24" aria-hidden="true">
                  <path d={item.icon} />
                </svg>
                <span>{item.label}</span>
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>
      <Celebrations />
      <ScrollRestoration />
    </div>
  )
}
