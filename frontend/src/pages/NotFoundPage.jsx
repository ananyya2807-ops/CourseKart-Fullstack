import { Link } from 'react-router'

export default function NotFoundPage() {
  return (
    <div className="container" style={{ maxWidth: '520px' }}>
      <div className="card" style={{ textAlign: 'center', padding: '36px' }}>
        <h1 style={{ marginTop: 0, fontSize: '28px' }}>404 — Not Found</h1>
        <p style={{ color: '#475569' }}>The page you requested does not exist on CourseKart.</p>
        <Link to="/" className="btn btn-primary">
          Go Home
        </Link>
      </div>
    </div>
  )
}
