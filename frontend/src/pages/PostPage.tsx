import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { api, ApiError, type Post } from '../lib/api'
import { formatDate } from '../lib/format'
import { renderMarkdown } from '../lib/markdown'
import { useAdmin } from '../lib/useAdmin'
import NotFound from './NotFound'

export default function PostPage() {
  const { slug = '' } = useParams()
  const navigate = useNavigate()
  const isAdmin = useAdmin()
  // Result is tagged with the slug it belongs to, so a stale result reads as "loading".
  const [result, setResult] = useState<{ slug: string; post?: Post; failure?: 'missing' | 'error' } | null>(null)

  useEffect(() => {
    let active = true
    api
      .getPost(slug)
      .then((post) => active && setResult({ slug, post }))
      .catch((err) =>
        active && setResult({ slug, failure: err instanceof ApiError && err.status === 404 ? 'missing' : 'error' }),
      )
    return () => {
      active = false
    }
  }, [slug])

  const current = result?.slug === slug ? result : null
  if (current?.failure === 'missing') return <NotFound />
  if (current?.failure === 'error') return <p className="page muted">Chưa tải được bài viết, thử lại sau nhé.</p>
  const post = current?.post
  if (!post) return <p className="page muted">Đang tải…</p>

  async function remove() {
    if (!confirm('Xoá bài viết này?')) return
    await api.deletePost(slug)
    navigate('/blog')
  }

  return (
    <article className="page page--narrow">
      <Link to="/blog" className="back">
        ← Bài viết
      </Link>
      <h1>{post.title}</h1>
      <p className="muted">
        {formatDate(post.publishedAt)}
        {post.updatedAt !== post.publishedAt && ` · cập nhật ${formatDate(post.updatedAt)}`}
      </p>
      {isAdmin && (
        <div className="actions">
          <Link to={`/blog/${slug}/edit`} className="btn btn--light">
            Sửa
          </Link>
          <button className="btn btn--light" onClick={remove}>
            Xoá
          </button>
        </div>
      )}
      <div className="prose" dangerouslySetInnerHTML={{ __html: renderMarkdown(post.body) }} />
    </article>
  )
}
