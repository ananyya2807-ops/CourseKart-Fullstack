import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import { ClipLoader } from 'react-spinners'
import { apiFetch } from '../api'
import StatusBadge from '../components/StatusBadge'

export default function InstructorDashboardPage({ user }) {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    apiFetch('/api/instructor/dashboard/')
      .then(async res => {
        if (!active) return
        const json = await res.json()
        if (!res.ok) {
          setError(json.detail || 'Access denied. Instructor account required.')
          return
        }
        setData(json)
      })
      .catch(() => {
        if (active) setError('Network error while loading dashboard.')
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [user])

  if (loading) {
    return (
      <div className="container loader-wrap">
        <ClipLoader color="#1d4ed8" size={40} />
      </div>
    )
  }

  if (error) {
    return (
      <div className="container">
        <div className="error-box">{error}</div>
        <Link to="/courses" className="btn btn-secondary">
          Back to Courses
        </Link>
      </div>
    )
  }

  if (!data) return null

  const cards = data.cards || {}
  const pendingAccess = data.still_to_grant_access || {}
  const days = data.last_7_days || []
  const maxRevenue = Math.max(1, ...days.map(d => Number(d.revenue) || 0))
  const topCourses = data.top_courses || []
  const byStatus = data.items_by_status || {}

  return (
    <div className="container">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px', marginBottom: '18px' }}>
        <h1 style={{ margin: 0, fontSize: '26px' }}>Instructor Dashboard</h1>
        <div style={{ display: 'flex', gap: '10px' }}>
          <Link to="/instructor/courses/new" className="btn btn-primary btn-sm">
            + Add Course
          </Link>
          <Link to="/instructor/orders" className="btn btn-secondary btn-sm">
            Manage Orders
          </Link>
        </div>
      </div>

      <div className="grid-4" style={{ marginBottom: '18px' }}>
        <div className="card">
          <div style={{ fontSize: '13px', color: '#64748b' }}>Total Revenue</div>
          <div style={{ fontSize: '24px', fontWeight: 800, marginTop: '4px' }}>
            ₹{Number(cards.total_revenue || 0).toFixed(2)}
          </div>
        </div>
        <div className="card">
          <div style={{ fontSize: '13px', color: '#64748b' }}>Seats Sold</div>
          <div style={{ fontSize: '24px', fontWeight: 800, marginTop: '4px' }}>
            {cards.total_seats_sold || 0}
          </div>
        </div>
        <div className="card">
          <div style={{ fontSize: '13px', color: '#64748b' }}>Orders</div>
          <div style={{ fontSize: '24px', fontWeight: 800, marginTop: '4px' }}>
            {cards.total_orders || 0}
          </div>
        </div>
        <div className="card">
          <div style={{ fontSize: '13px', color: '#64748b' }}>My Courses</div>
          <div style={{ fontSize: '24px', fontWeight: 800, marginTop: '4px' }}>
            {cards.courses_count || 0}
          </div>
        </div>
      </div>

      <div className="info-banner" style={{ marginBottom: '18px' }}>
        <div>
          <strong>Still to Grant Access:</strong> {pendingAccess.items_count || 0} item(s) ({pendingAccess.seats_count || 0} seat(s)) currently in <code>placed</code> status.
        </div>
        <Link to="/instructor/orders" className="btn btn-primary btn-sm">
          Grant Access
        </Link>
      </div>

      <div className="card" style={{ marginBottom: '18px' }}>
        <h2 style={{ marginTop: 0, fontSize: '18px' }}>Last 7 Days Revenue</h2>
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(7, 1fr)',
            gap: '12px',
            alignItems: 'end',
            minHeight: '210px',
            paddingTop: '18px',
            borderBottom: '1px solid #e2e8f0',
            paddingBottom: '10px',
          }}
        >
          {days.map(d => {
            const rev = Number(d.revenue) || 0
            const heightPct = Math.max(4, Math.round((rev / maxRevenue) * 140))
            return (
              <div key={d.date} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '6px' }}>
                <span style={{ fontSize: '11.5px', fontWeight: 700, color: '#334155' }}>₹{rev.toFixed(0)}</span>
                <div
                  title={`${d.label}: ₹${rev.toFixed(2)} (${d.seats} seats)`}
                  style={{
                    width: '100%',
                    maxWidth: '46px',
                    height: `${heightPct}px`,
                    background: rev > 0 ? '#1d4ed8' : '#e2e8f0',
                    borderRadius: '6px 6px 0 0',
                  }}
                />
                <span style={{ fontSize: '11.5px', color: '#64748b' }}>{d.label}</span>
              </div>
            )
          })}
        </div>
      </div>

      <div className="grid-2">
        <div className="card">
          <h2 style={{ marginTop: 0, fontSize: '18px' }}>Top Courses</h2>
          {topCourses.length === 0 ? (
            <p style={{ color: '#64748b', fontSize: '14px' }}>No sales yet.</p>
          ) : (
            <table>
              <thead>
                <tr>
                  <th>Course</th>
                  <th>Seats</th>
                  <th>Revenue</th>
                </tr>
              </thead>
              <tbody>
                {topCourses.map(c => (
                  <tr key={c.title}>
                    <td><strong>{c.title}</strong></td>
                    <td>{c.seats}</td>
                    <td>₹{Number(c.revenue).toFixed(2)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        <div className="card">
          <h2 style={{ marginTop: 0, fontSize: '18px' }}>Items by Status</h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            {['placed', 'shipped', 'delivered', 'cancelled'].map(st => (
              <div key={st} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <StatusBadge status={st} />
                <strong>{byStatus[st] || 0}</strong>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
