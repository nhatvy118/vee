import { Link } from 'react-router-dom'
import type { Memory } from '../content/memories'
import type { Post } from '../content/posts'
import { formatDate } from '../lib/format'

export function PostRow({ post }: { post: Post }) {
  return (
    <Link to={`/blog/${post.slug}`} className="post-row">
      <time className="muted">{formatDate(post.date)}</time>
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
      <img src={memory.src} alt={memory.caption || `Memory from ${memory.takenOn}`} loading="lazy" />
      <span className="memory__caption">
        {memory.caption && <strong>{memory.caption}</strong>}
        <span>{formatDate(memory.takenOn)}</span>
      </span>
    </button>
  )
}
