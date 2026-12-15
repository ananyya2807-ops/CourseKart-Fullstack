import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import { ClipLoader } from 'react-spinners'
import { apiFetch } from '../api'
import StatusBadge from '../components/StatusBadge'

const NEXT_LABEL = {
  placed: 'Grant Access (Ship)',
  shipped: 'Mark Delivered',
}

export default function InstructorOrdersPage() {
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [advancingId, setAdvancingId] = useState(null)

  useEffect(() => {
    let active = true
    apiFetch('/api/instructor/orders/')
      .then(async res => {
        if (!active) return
        const data = await res.json()
        if (!res.ok) {
          setError(data.detail || 'Could not load instructor orders.')
          return
        }
        const list = Array.isArray(data.results) ? data.results : Array.isArray(data) ? data : []
        setItems(list)
      })
      .catch(() => {
        if (active) setError('Network error while loading instructor orders.')
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [])

  const handleAdvance = async itemId => {
    setAdvancingId(itemId)
    setError('')
    try {
      const res = await apiFetch(`/api/instructor/orders/${itemId}/advance/`, { method: 'POST' })
      const data = await res.json()
      if (!res.ok) {
        setError(data.detail || 'Could not advance status.')
      } else {
        setItems(prev => prev.map(row => (row.id === itemId ? data : row)))
      }
    } catch {
      setError('Network error while updating item status.')
    } finally {
      setAdvancingId(null)
    }
  }

  if (loading) {
    return (
      <div className="container loader-wrap">
        <ClipLoader color="#1d4ed8" size={40} />
      </div>
    )
  }

  return (
    <div className="container">
      <h1 style={{ marginTop: 0, fontSize: '26px' }}>Instructor Orders</h1>
      <p style={{ color: '#475569', marginTop: '-8px', marginBottom: '18px' }}>
        Move each sold course row forward: <code>placed</code> → <code>shipped</code> (access granted) → <code>delivered</code> (certificate issued).
      </p>

      {error && <div className="error-box">{error}</div>}

      {items.length === 0 ? (
        <div className="card">
          <p style={{ margin: 0, color: '#475569' }}>
            No order items for your courses yet. Tip: run <code>python manage.py seed_courses --with-orders</code> or place an order as a learner.
          </p>
        </div>
      ) : (
        <div className="card">
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Order #</th>
                  <th>Buyer</th>
                  <th>Course</th>
                  <th>Seats</th>
                  <th>Amount</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {items.map(item => (
                  <tr key={item.id}>
                    <td><strong>#{item.order_number}</strong></td>
                    <td>{item.buyer_username}</td>
                    <td>{item.course_title}</td>
                    <td>{item.quantity}</td>
                    <td><strong>₹{Number(item.line_total).toFixed(2)}</strong></td>
                    <td><StatusBadge status={item.status} /></td>
                    <td>
                      {NEXT_LABEL[item.status] ? (
                        <button
                          type="button"
                          className="btn btn-primary btn-sm"
                          disabled={advancingId === item.id}
                          onClick={() => handleAdvance(item.id)}
                        >
                          {advancingId === item.id ? 'Updating...' : NEXT_LABEL[item.status]}
                        </button>
                      ) : (
                        <span style={{ fontSize: '12.5px', color: '#64748b' }}>—</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  )
}
