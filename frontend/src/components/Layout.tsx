import { useEffect, useState } from 'react'
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom'
import { profile } from '../content/profile'

const nav = [
  { to: '/about', label: 'Giới thiệu' },
  { to: '/work', label: 'Dự án' },
  { to: '/memories', label: 'Kỷ niệm' },
  { to: '/blog', label: 'Bài viết' },
]

const year = new Date().getFullYear()

type Theme = 'light' | 'dark'

function ThemeToggle() {
  const [theme, setTheme] = useState<Theme>(() => (document.documentElement.dataset.theme as Theme) ?? 'light')
  useEffect(() => {
    document.documentElement.dataset.theme = theme
    localStorage.setItem('vee-theme', theme)
  }, [theme])
  const next = theme === 'dark' ? 'light' : 'dark'
  return (
    <button className="theme-toggle" onClick={() => setTheme(next)} aria-label={`Chuyển sang giao diện ${next === 'dark' ? 'tối' : 'sáng'}`}>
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
          <Link to="/" className="nav__logo">
            [vee]
          </Link>
          <button className="nav__menu" onClick={() => setOpen(!open)} aria-expanded={open} aria-label="Mở menu">
            ☰
          </button>
          <ul className="nav__links">
            {nav.map((item) => (
              <li key={item.to}>
                <NavLink to={item.to}>{item.label}</NavLink>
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

      <footer className="footer container">
        <div>
          <p className="footer__name">{profile.fullName}</p>
          <p className="muted">© {year} · Viết và xây bằng tay.</p>
        </div>
        <div className="footer__cols">
          <div>
            <p className="eyebrow">Liên kết</p>
            {nav.map((item) => (
              <Link key={item.to} to={item.to}>
                {item.label}
              </Link>
            ))}
          </div>
          <div>
            <p className="eyebrow">Mạng xã hội</p>
            {profile.socials.map((s) => (
              <a key={s.href} href={s.href} target="_blank" rel="noreferrer">
                {s.label}
              </a>
            ))}
            <a href={`mailto:${profile.email}`}>Email</a>
          </div>
        </div>
      </footer>
    </>
  )
}
