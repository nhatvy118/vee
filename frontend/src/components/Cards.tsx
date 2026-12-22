import { Link } from 'react-router-dom'
import type { Work } from '../content/profile'
import type { Memory, PostSummary } from '../lib/api'
import { imageUrl } from '../lib/api'
import { formatDate } from '../lib/format'

export function WorkCard({ work }: { work: Work }) {
  return (
    <Link to={`/work/${work.slug}`} className="card work-card">
      <div className="work-card__meta">
        <span>{work.year}</span>
        <span>{work.role}</span>
      </div>
      <h3>{work.title}</h3>
      <p className="muted">{work.summary}</p>
      <div className="tags">
        {work.tags.map((t) => (
          <span key={t} className="tag">
            {t}
          </span>
        ))}
      </div>
      <span className="arrow-link">Xem dự án →</span>
    </Link>
  )
}

export function PostRow({ post }: { post: PostSummary }) {
  return (
    <Link to={`/blog/${post.slug}`} className="post-row">
      <time className="muted">{formatDate(post.publishedAt)}</time>
      <div>
        <h3>{post.title}</h3>
        {post.summary && <p className="muted">{post.summary}</p>}
      </div>
      <span className="post-row__arrow">→</span>
    </Link>
  )
}

export function MemoryTile({ memory, onOpen }: { memory: Memory; onOpen?: () => void }) {
  return (
    <button className="memory" onClick={onOpen}>
      <img src={imageUrl(memory.image)} alt={memory.caption || `Kỷ niệm ${memory.takenOn}`} loading="lazy" />
      <span className="memory__caption">
        {memory.caption && <strong>{memory.caption}</strong>}
        <span>{formatDate(memory.takenOn)}</span>
      </span>
    </button>
  )
}

export function SectionHead({ title, to, label }: { title: string; to?: string; label?: string }) {
  return (
    <div className="section-head">
      <h2>{title}</h2>
      {to && (
        <Link to={to} className="arrow-link">
          {label ?? 'Xem tất cả'} →
        </Link>
      )}
    </div>
  )
}
