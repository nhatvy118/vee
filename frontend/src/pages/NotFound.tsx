import { Link } from 'react-router-dom'

export default function NotFound() {
  return (
    <div className="page page--narrow">
      <p className="eyebrow">404</p>
      <h1>Không tìm thấy trang này</h1>
      <Link to="/" className="btn btn--dark">
        Về trang chủ
      </Link>
    </div>
  )
}
