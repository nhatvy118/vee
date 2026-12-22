import { profile } from '../content/profile'

export default function About() {
  return (
    <article className="page">
      <p className="eyebrow">Giới thiệu</p>
      <h1>Đôi điều về mình</h1>
      <div className="about">
        <div className="prose">
          {profile.about.map((p) => (
            <p key={p}>{p}</p>
          ))}
        </div>
        <aside className="about__side">
          <div>
            <p className="eyebrow">Kỹ năng</p>
            <div className="tags">
              {profile.skills.map((s) => (
                <span key={s} className="tag">
                  {s}
                </span>
              ))}
            </div>
          </div>
          {profile.cv && (
            <a href={profile.cv} className="btn btn--dark" target="_blank" rel="noreferrer">
              Tải CV
            </a>
          )}
        </aside>
      </div>

      <section className="section">
        <h2>Hành trình</h2>
        <ol className="timeline">
          {profile.journey.map((j) => (
            <li key={j.period + j.title}>
              <span className="muted">{j.period}</span>
              <div>
                <strong>{j.title}</strong>
                <p className="muted">{j.place}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>
    </article>
  )
}
