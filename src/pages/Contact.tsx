import { useState } from 'react'
import SocialIcon from '../components/SocialIcon'
import { profile } from '../content/about'

// "https://www.linkedin.com/in/name/" → "@name"
const handle = (href: string) => `@${new URL(href).pathname.split('/').filter(Boolean).pop()?.replace(/^@/, '') ?? ''}`

export default function Contact() {
  const [copied, setCopied] = useState(false)

  const copy = () =>
    navigator.clipboard.writeText(profile.email).then(() => {
      setCopied(true)
      setTimeout(() => setCopied(false), 1800)
    })

  return (
    <article className="page">
      <p className="eyebrow">Contact</p>
      <h1>Let’s talk</h1>
      <p className="lead">Open to backend roles and interesting problems, especially in finance and banking.</p>

      {profile.email && (
        <section className="mail-card">
          <p className="eyebrow">Drop me a line</p>
          <a className="mail-card__address" href={`mailto:${profile.email}`}>
            {profile.email}
          </a>
          <div className="actions">
            <a className="btn btn--accent" href={`mailto:${profile.email}`}>
              <SocialIcon name="email" /> Send an email
            </a>
            <button type="button" className="btn btn--ghost" onClick={copy}>
              {copied ? 'Copied ✓' : 'Copy address'}
            </button>
          </div>
          <span className="sr-only" aria-live="polite">
            {copied ? 'Email address copied' : ''}
          </span>
        </section>
      )}

      {profile.socials.length > 0 && (
        <ul className="social-grid">
          {profile.socials.map((s) => (
            <li key={s.key}>
              <a className={`social-card social-card--${s.key}`} href={s.href} target="_blank" rel="noreferrer">
                <span className="social-card__icon">
                  <SocialIcon name={s.key} />
                </span>
                <span className="social-card__text">
                  <span className="social-card__name">{s.label}</span>
                  <span className="social-card__handle">{handle(s.href)}</span>
                </span>
                <span className="social-card__arrow" aria-hidden="true">
                  →
                </span>
              </a>
            </li>
          ))}
        </ul>
      )}
    </article>
  )
}
