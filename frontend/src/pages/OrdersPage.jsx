import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import { ClipLoader } from 'react-spinners'
import { apiFetch } from '../api'
import StatusBadge from '../components/StatusBadge'

export default function OrdersPage() {
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    apiFetch('/api/orders/')
      .then(async res => {
        if (!active) return
        const data = await res.json()
        if (!res.ok) {
          setError(data.detail || 'Could not load orders.')
          return
        }
        setOrders(Array.isArray(data) ? data : [])
      })
      .catch(() => {
        if (active) setError('Network error while loading orders.')
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [])

  if (loading) {
    return (
      <div className="container loader-wrap">
        <ClipLoader color="#1d4ed8" size={40} />
      </div>
    )
  }

  return (
    <div className="container">
      <h1 style={{ marginTop: 0, fontSize: '26px' }}>My Orders</h1>

      {error && <div className="error-box">{error}</div>}

      {orders.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: '32px' }}>
          <h3 style={{ marginTop: 0 }}>No orders yet</h3>
          <p style={{ color: '#475569' }}>Once you check out a cart, your orders appear here.</p>
          <Link to="/courses" className="btn btn-primary">
            Browse Courses
          </Link>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          {orders.map(order => (
            <div key={order.id} className="card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '6px' }}>
                  <strong style={{ fontSize: '16px' }}>Order #{order.order_number}</strong>
                  <StatusBadge status={order.status} />
                </div>
                <div style={{ fontSize: '13.5px', color: '#475569' }}>
                  Date: {new Date(order.created_at).toLocaleDateString()} · Seats: {order.item_count} · Invoice:{' '}
                  <strong>{order.invoice_type}</strong> · Payment: <strong>{order.payment_method}</strong>
                </div>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                <strong style={{ fontSize: '18px' }}>₹{Number(order.total_amount).toFixed(2)}</strong>
                <Link to={`/orders/${order.id}`} className="btn btn-secondary btn-sm">
                  View Details
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
