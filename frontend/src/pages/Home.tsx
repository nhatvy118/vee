import { Link } from 'react-router-dom'
import { MemoryTile, PostRow, SectionHead, WorkCard } from '../components/Cards'
import { profile, works } from '../content/profile'
import { api } from '../lib/api'
import { usePaged } from '../lib/usePaged'

const latestPosts = () => api.listPosts(null, 3)
const latestMemories = () => api.listMemories(null, 6)

export default function Home() {
  const posts = usePaged(latestPosts)
  const memories = usePaged(latestMemories)

  return (
    <>
      <section className="hero">
        <div className="hero__text">
          <p className="eyebrow">{profile.role}</p>
          <h1>
            <span className="muted-strong">Mình là</span> {profile.name}
          </h1>
          <p className="lead">{profile.intro}</p>
          <div className="actions">
            <Link to="/work" className="btn btn--dark">
              Xem dự án
            </Link>
            <a href={`mailto:${profile.email}`} className="btn btn--light">
              Liên hệ
            </a>
          </div>
        </div>
        <div className="hero__avatar" aria-hidden>
          <span>{profile.name.split(' ').map((w) => w[0]).join('')}</span>
        </div>
      </section>

      <section className="section">
        <SectionHead title="Dự án chọn lọc" to="/work" />
        <div className="grid grid--2">
          {works.slice(0, 4).map((w) => (
            <WorkCard key={w.slug} work={w} />
          ))}
        </div>
      </section>

      <section className="section">
        <SectionHead title="Bài viết mới" to="/blog" />
        {posts.items.length > 0 ? (
          <div className="post-list">
            {posts.items.map((p) => (
              <PostRow key={p.id} post={p} />
            ))}
          </div>
        ) : (
          !posts.loading && <p className="muted">{posts.error ? 'Chưa tải được bài viết.' : 'Bài viết đầu tiên sắp lên.'}</p>
        )}
      </section>

      <section className="section">
        <SectionHead title="Kỷ niệm" to="/memories" label="Xem album" />
        {memories.items.length > 0 ? (
          <div className="memory-grid memory-grid--preview">
            {memories.items.map((m) => (
              <MemoryTile key={m.id} memory={m} />
            ))}
          </div>
        ) : (
          !memories.loading && <p className="muted">{memories.error ? 'Chưa tải được ảnh.' : 'Album đang trống.'}</p>
        )}
      </section>
    </>
  )
}
