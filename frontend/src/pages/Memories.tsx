import { useState, type FormEvent } from 'react'
import { MemoryTile } from '../components/Cards'
import { api, imageUrl, type Memory } from '../lib/api'
import { formatDate, yearOf } from '../lib/format'
import { useAdmin } from '../lib/useAdmin'
import { usePaged } from '../lib/usePaged'

const todayISO = () => new Date().toISOString().slice(0, 10)

const fetchMemories = (cursor: number | null) => api.listMemories(cursor)

function groupByYear(memories: Memory[]) {
  const groups = new Map<string, Memory[]>()
  for (const m of memories) {
    const year = yearOf(m.takenOn)
    groups.set(year, [...(groups.get(year) ?? []), m])
  }
  return [...groups]
}

function UploadForm({ onUploaded }: { onUploaded: () => void }) {
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [today] = useState(todayISO)

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const form = e.currentTarget
    const data = new FormData(form)
    const files = data.getAll('image').filter((f): f is File => f instanceof File && f.size > 0)
    if (files.length === 0) return setError('Chọn ít nhất một ảnh.')

    setBusy(true)
    setError(null)
    try {
      // Upload one at a time so a large batch never holds every file in one request.
      for (const file of files) {
        const one = new FormData()
        one.set('image', file)
        one.set('caption', String(data.get('caption') ?? ''))
        one.set('takenOn', String(data.get('takenOn') ?? today))
        await api.uploadMemory(one)
      }
      form.reset()
      onUploaded()
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err))
    } finally {
      setBusy(false)
    }
  }

  return (
    <form className="card upload" onSubmit={submit}>
      <p className="eyebrow">Thêm kỷ niệm</p>
      <input type="file" name="image" accept="image/jpeg,image/png,image/webp,image/gif" multiple required />
      <div className="upload__row">
        <input type="text" name="caption" placeholder="Chú thích (không bắt buộc)" maxLength={200} />
        <input type="date" name="takenOn" defaultValue={today} required />
        <button className="btn btn--dark" disabled={busy}>
          {busy ? 'Đang tải…' : 'Tải lên'}
        </button>
      </div>
      {error && <p className="error">{error}</p>}
      <p className="muted small">JPEG, PNG, WebP hoặc GIF, tối đa 10 MB mỗi ảnh.</p>
    </form>
  )
}

export default function Memories() {
  const isAdmin = useAdmin()
  const { items, setItems, loading, error, hasMore, loadMore, reload } = usePaged(fetchMemories)
  const [open, setOpen] = useState<Memory | null>(null)

  async function remove(memory: Memory) {
    if (!confirm('Xoá ảnh này?')) return
    await api.deleteMemory(memory.id)
    setItems((prev) => prev.filter((m) => m.id !== memory.id))
    setOpen(null)
  }

  return (
    <div className="page">
      <p className="eyebrow">Kỷ niệm</p>
      <h1>Những khoảnh khắc mình muốn giữ lại</h1>

      {isAdmin && <UploadForm onUploaded={reload} />}

      {groupByYear(items).map(([year, memories]) => (
        <section key={year} className="section">
          <h2 className="year">{year}</h2>
          <div className="memory-grid">
            {memories.map((m) => (
              <MemoryTile key={m.id} memory={m} onOpen={() => setOpen(m)} />
            ))}
          </div>
        </section>
      ))}

      {!loading && items.length === 0 && <p className="muted">{error ?? 'Album đang trống.'}</p>}
      {error && items.length > 0 && <p className="error">{error}</p>}
      {hasMore && items.length > 0 && (
        <button className="btn btn--light load-more" onClick={loadMore} disabled={loading}>
          {loading ? 'Đang tải…' : 'Xem thêm'}
        </button>
      )}

      {open && (
        <div className="lightbox" role="dialog" aria-modal onClick={() => setOpen(null)}>
          <figure onClick={(e) => e.stopPropagation()}>
            <img src={imageUrl(open.image)} alt={open.caption || `Kỷ niệm ${open.takenOn}`} />
            <figcaption>
              <div>
                {open.caption && <strong>{open.caption}</strong>}
                <span className="muted">{formatDate(open.takenOn)}</span>
              </div>
              <div className="actions">
                {isAdmin && (
                  <button className="btn btn--light" onClick={() => remove(open)}>
                    Xoá
                  </button>
                )}
                <button className="btn btn--dark" onClick={() => setOpen(null)}>
                  Đóng
                </button>
              </div>
            </figcaption>
          </figure>
        </div>
      )}
    </div>
  )
}
