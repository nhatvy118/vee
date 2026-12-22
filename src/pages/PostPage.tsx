import { Link, useParams } from 'react-router-dom'
import { findPost } from '../content/posts'
import { formatDate } from '../lib/format'
import { renderMarkdown } from '../lib/markdown'
import NotFound from './NotFound'

export default function PostPage() {
  const { slug = '' } = useParams()
  const post = findPost(slug)
  if (!post) return <NotFound />

  return (
    <article className="page page--narrow">
      <Link to="/blog" className="back">
        ← Writing
      </Link>
      <h1>{post.title}</h1>
      <p className="muted">{formatDate(post.date)}</p>
      <div className="prose" dangerouslySetInnerHTML={{ __html: renderMarkdown(post.body) }} />
    </article>
  )
}
