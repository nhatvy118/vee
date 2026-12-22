import { Link, useParams } from 'react-router-dom'
import { findWork } from '../content/work'
import { renderMarkdown } from '../lib/markdown'
import NotFound from './NotFound'

export default function WorkDetail() {
  const { slug } = useParams()
  const work = findWork(slug ?? '')
  if (!work) return <NotFound />

  return (
    <article className="page page--narrow">
      <Link to="/work" className="back">
        ← Work
      </Link>
      <h1>{work.title}</h1>
      <dl className="facts">
        <div>
          <dt>Year</dt>
          <dd>{work.year}</dd>
        </div>
        <div>
          <dt>Role</dt>
          <dd>{work.role}</dd>
        </div>
        <div>
          <dt>Stack</dt>
          <dd>{work.tags.join(', ')}</dd>
        </div>
      </dl>
      <div className="prose" dangerouslySetInnerHTML={{ __html: renderMarkdown(work.body) }} />
      {work.link && (
        <a href={work.link} className="btn btn--dark" target="_blank" rel="noreferrer">
          Visit project ↗
        </a>
      )}
    </article>
  )
}
