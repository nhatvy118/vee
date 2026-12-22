import { Link } from 'react-router-dom'
import { profile } from '../content/about'

export default function Home() {
  return (
    <section className="hero">
      <div className="hero__text">
        <p className="eyebrow">{profile.role}</p>
        <h1>
          <span className="muted-strong">Hi, I’m</span> {profile.name}
        </h1>
        <p className="lead">{profile.intro}</p>
        <div className="actions">
          <Link to="/work" className="btn btn--dark">
            View work
          </Link>
          {profile.email && (
            <a href={`mailto:${profile.email}`} className="btn btn--light">
              Get in touch
            </a>
          )}
        </div>
      </div>
      <div className="hero__avatar">
        {profile.avatar ? (
          <img src={profile.avatar} alt={profile.fullName} />
        ) : (
          <span aria-hidden>{profile.name.split(' ').map((w) => w[0]).join('')}</span>
        )}
      </div>
    </section>
  )
}
