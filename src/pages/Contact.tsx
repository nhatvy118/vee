import { profile } from '../content/about'

export default function Contact() {
  const links = [
    ...(profile.email ? [{ label: 'Email', value: profile.email, href: `mailto:${profile.email}` }] : []),
    ...profile.socials.map((s) => ({ label: s.label, value: s.href.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, ''), href: s.href })),
  ]
  return (
    <article className="page page--narrow">
      <p className="eyebrow">Contact</p>
      <h1>Let’s talk</h1>
      <p className="lead">Open to backend roles and interesting problems, especially in finance and banking.</p>
      <ul className="contact-list">
        {links.map((l) => (
          <li key={l.href}>
            <a href={l.href} target={l.href.startsWith('mailto:') ? undefined : '_blank'} rel="noreferrer">
              <span className="eyebrow">{l.label}</span>
              <span className="contact-list__value">{l.value} →</span>
            </a>
          </li>
        ))}
      </ul>
    </article>
  )
}
