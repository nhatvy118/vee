import { useState } from 'react'
import { MemoryTile } from '../components/Cards'
import { memories, type Memory } from '../content/memories'
import { formatDate, yearOf } from '../lib/format'

function groupByYear(list: Memory[]) {
  const groups = new Map<string, Memory[]>()
  for (const m of list) {
    const year = yearOf(m.takenOn)
    groups.set(year, [...(groups.get(year) ?? []), m])
  }
  return [...groups]
}

const byYear = groupByYear(memories)

export default function Memories() {
  const [open, setOpen] = useState<Memory | null>(null)

  return (
    <div className="page">
      <p className="eyebrow">Memories</p>
      <h1>Moments worth keeping</h1>

      {byYear.map(([year, list]) => (
        <section key={year} className="section">
          <h2 className="year">{year}</h2>
          <div className="memory-grid">
            {list.map((m) => (
              <MemoryTile key={m.key} memory={m} onOpen={() => setOpen(m)} />
            ))}
          </div>
        </section>
      ))}

      {memories.length === 0 && <p className="muted">The album is empty.</p>}

      {open && (
        <div className="lightbox" role="dialog" aria-modal onClick={() => setOpen(null)}>
          <figure onClick={(e) => e.stopPropagation()}>
            <img src={open.src} alt={open.caption || `Memory from ${open.takenOn}`} />
            <figcaption>
              <div>
                {open.caption && <strong>{open.caption}</strong>}
                <span className="muted">{formatDate(open.takenOn)}</span>
              </div>
              <button className="btn btn--dark" onClick={() => setOpen(null)}>
                Close
              </button>
            </figcaption>
          </figure>
        </div>
      )}
    </div>
  )
}
