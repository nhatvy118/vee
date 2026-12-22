import { useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { api, ApiError } from '../lib/api'
import { setAdmin, useAdmin } from '../lib/useAdmin'

export default function Admin() {
  const isAdmin = useAdmin()
  const [token, setToken] = useState('')
  const [error, setError] = useState<string | null>(null)

  async function login(e: FormEvent) {
    e.preventDefault()
    setError(null)
    setAdmin(token)
    try {
      await api.checkSession()
    } catch (err) {
      setAdmin(null)
      setError(err instanceof ApiError && err.status === 401 ? 'Khoá không đúng.' : 'Không kết nối được server.')
    }
  }

  if (isAdmin) {
    return (
      <div className="page page--narrow">
        <p className="eyebrow">Quản lý</p>
        <h1>Bạn đang đăng nhập</h1>
        <p className="muted">Trên thiết bị này bạn có thể đăng bài và tải ảnh kỷ niệm.</p>
        <div className="actions">
          <Link to="/blog/new" className="btn btn--dark">
            Viết bài mới
          </Link>
          <Link to="/memories" className="btn btn--light">
            Tải ảnh kỷ niệm
          </Link>
          <button className="btn btn--light" onClick={() => setAdmin(null)}>
            Đăng xuất
          </button>
        </div>
      </div>
    )
  }

  return (
    <form className="page page--narrow editor" onSubmit={login}>
      <p className="eyebrow">Quản lý</p>
      <h1>Đăng nhập</h1>
      <input type="password" placeholder="Admin token" value={token} onChange={(e) => setToken(e.target.value)} required autoFocus />
      {error && <p className="error">{error}</p>}
      <button className="btn btn--dark">Đăng nhập</button>
    </form>
  )
}
