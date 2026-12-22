import { Link } from 'react-router-dom'
import { PostRow } from '../components/Cards'
import { api } from '../lib/api'
import { useAdmin } from '../lib/useAdmin'
import { usePaged } from '../lib/usePaged'

const fetchPosts = (cursor: number | null) => api.listPosts(cursor)

export default function Blog() {
  const isAdmin = useAdmin()
  const { items, loading, error, hasMore, loadMore } = usePaged(fetchPosts)

  return (
    <div className="page">
      <div className="section-head">
        <div>
          <p className="eyebrow">Bài viết</p>
          <h1>Ghi chép & suy nghĩ</h1>
        </div>
        {isAdmin && (
          <Link to="/blog/new" className="btn btn--dark">
            Viết bài mới
          </Link>
        )}
      </div>

      <div className="post-list">
        {items.map((p) => (
          <PostRow key={p.id} post={p} />
        ))}
      </div>

      {!loading && items.length === 0 && <p className="muted">{error ?? 'Chưa có bài viết nào.'}</p>}
      {error && items.length > 0 && <p className="error">{error}</p>}
      {hasMore && items.length > 0 && (
        <button className="btn btn--light load-more" onClick={loadMore} disabled={loading}>
          {loading ? 'Đang tải…' : 'Xem thêm'}
        </button>
      )}
    </div>
  )
}
