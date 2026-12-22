import { PostRow } from '../components/Cards'
import { posts } from '../content/posts'

export default function Blog() {
  return (
    <div className="page">
      <p className="eyebrow">Writing</p>
      <h1>Notes & thoughts</h1>

      <div className="post-list">
        {posts.map((p) => (
          <PostRow key={p.slug} post={p} />
        ))}
      </div>

      {posts.length === 0 && <p className="muted">No posts yet.</p>}
    </div>
  )
}
