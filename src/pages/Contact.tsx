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
    <article className="page contact">
      <div className="contact__main">
        <p className="eyebrow">Contact</p>
        <h1>Let’s talk</h1>
        <p className="lead">Open to backend roles and interesting problems, especially in finance and banking.</p>

        {profile.email && (
          <>
            <a className="contact__email" href={`mailto:${profile.email}`}>
              {profile.email}
            </a>
            <div className="actions">
              <a className="btn btn--dark" href={`mailto:${profile.email}`}>
                <SocialIcon name="email" /> Send an email
              </a>
              <button type="button" className="btn btn--light" onClick={copy}>
                {copied ? 'Copied ✓' : 'Copy address'}
              </button>
            </div>
            <span className="sr-only" aria-live="polite">
              {copied ? 'Email address copied' : ''}
            </span>
          </>
        )}
      </div>

      {profile.socials.length > 0 && (
        <aside className="contact__elsewhere" aria-label="Elsewhere">
          <p className="eyebrow">Elsewhere</p>
          <ul className="social-list">
            {profile.socials.map((s) => (
              <li key={s.key}>
                <a className={`social-link social-link--${s.key}`} href={s.href} target="_blank" rel="noreferrer">
                  <span className="social-link__icon">
                    <SocialIcon name={s.key} />
                  </span>
                  <span className="social-link__text">
                    <span className="social-link__name">{s.label}</span>
                    <span className="social-link__handle">{handle(s.href)}</span>
                  </span>
                  <span className="social-link__arrow" aria-hidden="true">
                    →
                  </span>
                </a>
              </li>
            ))}
          </ul>
        </aside>
      )}
    </article>
  )
}
