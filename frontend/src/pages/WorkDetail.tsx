import { Link, useParams } from 'react-router-dom'
import { works } from '../content/profile'
import NotFound from './NotFound'

export default function WorkDetail() {
  const { slug } = useParams()
  const work = works.find((w) => w.slug === slug)
  if (!work) return <NotFound />

  return (
    <article className="page page--narrow">
      <Link to="/work" className="back">
        ← Dự án
      </Link>
      <h1>{work.title}</h1>
      <dl className="facts">
        <div>
          <dt>Năm</dt>
          <dd>{work.year}</dd>
        </div>
        <div>
          <dt>Vai trò</dt>
          <dd>{work.role}</dd>
        </div>
        <div>
          <dt>Công nghệ</dt>
          <dd>{work.tags.join(', ')}</dd>
        </div>
      </dl>
      <div className="prose">
        {work.body.map((p) => (
          <p key={p}>{p}</p>
        ))}
      </div>
      {work.link && (
        <a href={work.link} className="btn btn--dark" target="_blank" rel="noreferrer">
          Mở dự án ↗
        </a>
      )}
    </article>
  )
}
