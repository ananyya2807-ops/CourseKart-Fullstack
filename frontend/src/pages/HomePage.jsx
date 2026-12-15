import { Link } from 'react-router'
import ProBundlesStrip from '../components/ProBundlesStrip'

export default function HomePage({ user }) {
  return (
    <div className="container">
      <section className="card" style={{ padding: '28px', marginBottom: '22px' }}>
        <span className="badge status-shipped" style={{ marginBottom: '10px' }}>
          CourseKart Marketplace
        </span>
        <h1 style={{ margin: '6px 0 10px', fontSize: '30px' }}>
          Learn practical skills with CourseKart
        </h1>
        <p style={{ margin: '0 0 18px', color: '#475569', maxWidth: '720px' }}>
          Browse courses across Programming, Design, Data Science, and Business. Reserve seats in your cart,
          choose Personal or Company invoicing, or manage courses and orders as an instructor.
        </p>
        <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
          <Link to="/courses" className="btn btn-primary">
            Browse All Courses
          </Link>
          {!user && (
            <Link to="/login" className="btn btn-secondary">
              Sign In
            </Link>
          )}
          {user && user.user_type === 'instructor' && (
            <Link to="/instructor" className="btn btn-secondary">
              Open Instructor Dashboard
            </Link>
          )}
        </div>
      </section>

      <ProBundlesStrip user={user} />

      <section className="grid-3">
        <div className="card">
          <h3 style={{ marginTop: 0 }}>Visitors</h3>
          <p style={{ margin: 0, color: '#475569', fontSize: '14px' }}>
            Explore courses, filter by category, academy, or minimum rating, search titles and academies, and sort by price.
          </p>
        </div>
        <div className="card">
          <h3 style={{ marginTop: 0 }}>Learners</h3>
          <p style={{ margin: 0, color: '#475569', fontSize: '14px' }}>
            Unlock Pro Bundles, add multi-seat quantities to your cart, pick Personal or Company invoices, and track orders.
          </p>
        </div>
        <div className="card">
          <h3 style={{ marginTop: 0 }}>Instructors</h3>
          <p style={{ margin: 0, color: '#475569', fontSize: '14px' }}>
            Create and edit your courses, grant course access on sold items, and view 7-day sales charts and metrics.
          </p>
        </div>
      </section>
    </div>
  )
}
