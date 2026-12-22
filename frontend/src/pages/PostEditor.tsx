import { useEffect, useState, type FormEvent } from 'react'
import { Navigate, useNavigate, useParams } from 'react-router-dom'
import { api } from '../lib/api'
import { slugify } from '../lib/format'
import { renderMarkdown } from '../lib/markdown'
import { useAdmin } from '../lib/useAdmin'

export default function PostEditor() {
  const { slug: editing } = useParams()
  const navigate = useNavigate()
  const isAdmin = useAdmin()
  const [title, setTitle] = useState('')
  const [slug, setSlug] = useState('')
  const [summary, setSummary] = useState('')
  const [body, setBody] = useState('')
  const [preview, setPreview] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!editing) return
    api.getPost(editing).then((p) => {
      setTitle(p.title)
      setSlug(p.slug)
      setSummary(p.summary)
      setBody(p.body)
    })
  }, [editing])

  if (!isAdmin) return <Navigate to="/admin" replace />

  async function submit(e: FormEvent) {
    e.preventDefault()
    setBusy(true)
    setError(null)
    try {
      const input = { title, summary, body }
      const saved = editing ? await api.updatePost(editing, input) : await api.createPost({ ...input, slug })
      navigate(`/blog/${saved.slug}`)
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err))
    } finally {
      setBusy(false)
    }
  }

  return (
    <form className="page page--narrow editor" onSubmit={submit}>
      <p className="eyebrow">{editing ? 'Sửa bài viết' : 'Bài viết mới'}</p>
      <input
        className="editor__title"
        placeholder="Tiêu đề"
        value={title}
        onChange={(e) => {
          setTitle(e.target.value)
          if (!editing) setSlug(slugify(e.target.value))
        }}
        required
      />
      <label className="small muted">
        Đường dẫn: /blog/
        <input value={slug} onChange={(e) => setSlug(slugify(e.target.value))} disabled={!!editing} required />
      </label>
      <input placeholder="Tóm tắt một câu" value={summary} onChange={(e) => setSummary(e.target.value)} maxLength={240} />

      <div className="editor__tabs">
        <button type="button" className={!preview ? 'active' : ''} onClick={() => setPreview(false)}>
          Viết
        </button>
        <button type="button" className={preview ? 'active' : ''} onClick={() => setPreview(true)}>
          Xem trước
        </button>
      </div>
      {preview ? (
        <div className="prose editor__preview" dangerouslySetInnerHTML={{ __html: renderMarkdown(body) }} />
      ) : (
        <textarea placeholder="Viết bằng Markdown…" value={body} onChange={(e) => setBody(e.target.value)} rows={18} required />
      )}

      {error && <p className="error">{error}</p>}
      <div className="actions">
        <button className="btn btn--dark" disabled={busy}>
          {busy ? 'Đang lưu…' : editing ? 'Lưu thay đổi' : 'Đăng bài'}
        </button>
        <button type="button" className="btn btn--light" onClick={() => navigate(-1)}>
          Huỷ
        </button>
      </div>
    </form>
  )
}
