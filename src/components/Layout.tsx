import { useEffect, useState } from 'react'
import { NavLink, Outlet, useLocation } from 'react-router-dom'

const nav = [
  { to: '/', label: 'Home' },
  { to: '/about', label: 'About' },
  { to: '/work', label: 'Work' },
  { to: '/memories', label: 'Memories' },
  { to: '/blog', label: 'Writing' },
  { to: '/contact', label: 'Contact' },
]

type Theme = 'light' | 'dark'

function ThemeToggle() {
  const [theme, setTheme] = useState<Theme>(() => (document.documentElement.dataset.theme as Theme) ?? 'light')
  useEffect(() => {
    document.documentElement.dataset.theme = theme
    localStorage.setItem('vee-theme', theme)
  }, [theme])
  const next = theme === 'dark' ? 'light' : 'dark'
  return (
    <button className="theme-toggle" onClick={() => setTheme(next)} aria-label={`Switch to ${next} theme`}>
      <span className="theme-toggle__knob" />
    </button>
  )
}

export default function Layout() {
  const { pathname } = useLocation()
  // The menu stays open only on the page where it was opened, so navigating closes it.
  const [openOn, setOpenOn] = useState<string | null>(null)
  const open = openOn === pathname
  const setOpen = (value: boolean) => setOpenOn(value ? pathname : null)

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])

  return (
    <>
      <div className="glow" aria-hidden />
      <header className="nav-wrap">
        <nav className={`nav ${open ? 'nav--open' : ''}`}>
          <button className="nav__menu" onClick={() => setOpen(!open)} aria-expanded={open} aria-label="Open menu">
            ☰
          </button>
          <ul className="nav__links">
            {nav.map((item) => (
              <li key={item.to}>
                <NavLink to={item.to} end>{item.label}</NavLink>
              </li>
            ))}
          </ul>
          <div className="nav__end">
            <ThemeToggle />
          </div>
        </nav>
      </header>

      <main className="container">
        <Outlet />
      </main>
    </>
  )
}
