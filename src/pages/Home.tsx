import { Link } from 'react-router-dom'
import { MemoryTile, PostRow, SectionHead, WorkCard } from '../components/Cards'
import { profile } from '../content/about'
import { works } from '../content/work'
import { memories } from '../content/memories'
import { posts } from '../content/posts'

const latestPosts = posts.slice(0, 3)
const latestMemories = memories.slice(0, 6)

export default function Home() {
  return (
    <>
      <section className="hero">
        <div className="hero__text">
          <p className="eyebrow">{profile.role}</p>
          <h1>
            <span className="muted-strong">Hi, I’m</span> {profile.name}
          </h1>
          <p className="lead">{profile.intro}</p>
          <div className="actions">
            <Link to="/work" className="btn btn--dark">
              View work
            </Link>
            {profile.email && (
              <a href={`mailto:${profile.email}`} className="btn btn--light">
                Get in touch
              </a>
            )}
          </div>
        </div>
        <div className="hero__avatar">
          {profile.avatar ? (
            <img src={profile.avatar} alt={profile.fullName} />
          ) : (
            <span aria-hidden>{profile.name.split(' ').map((w) => w[0]).join('')}</span>
          )}
        </div>
      </section>

      <section className="section">
        <SectionHead title="Selected work" to="/work" />
        <div className="grid grid--2">
          {works.slice(0, 4).map((w) => (
            <WorkCard key={w.slug} work={w} />
          ))}
        </div>
      </section>

      <section className="section">
        <SectionHead title="Latest writing" to="/blog" />
        {latestPosts.length > 0 ? (
          <div className="post-list">
            {latestPosts.map((p) => (
              <PostRow key={p.slug} post={p} />
            ))}
          </div>
        ) : (
          <p className="muted">First post coming soon.</p>
        )}
      </section>

      <section className="section">
        <SectionHead title="Memories" to="/memories" label="View album" />
        {latestMemories.length > 0 ? (
          <div className="memory-grid memory-grid--preview">
            {latestMemories.map((m) => (
              <MemoryTile key={m.key} memory={m} />
            ))}
          </div>
        ) : (
          <p className="muted">The album is empty.</p>
        )}
      </section>
    </>
  )
}
