import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router'
import { ClipLoader } from 'react-spinners'
import { apiFetch } from '../api'
import StatusBadge from '../components/StatusBadge'

export default function OrderDetailPage() {
  const { id } = useParams()
  const [order, setOrder] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [cancelling, setCancelling] = useState(false)

  useEffect(() => {
    let active = true
    apiFetch(`/api/orders/${id}/`)
      .then(async res => {
        if (!active) return
        const data = await res.json()
        if (!res.ok) {
          setError(data.detail || 'Order not found.')
          return
        }
        setOrder(data)
      })
      .catch(() => {
        if (active) setError('Network error while loading order.')
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [id])

  const handleCancel = async () => {
    setCancelling(true)
    setError('')
    try {
      const res = await apiFetch(`/api/orders/${id}/cancel/`, { method: 'POST' })
      const data = await res.json()
      if (!res.ok) {
        setError(data.detail || 'Could not cancel order.')
      } else {
        setOrder(data)
      }
    } catch {
      setError('Network error while cancelling order.')
    } finally {
      setCancelling(false)
    }
  }

  if (loading) {
    return (
      <div className="container loader-wrap">
        <ClipLoader color="#1d4ed8" size={40} />
      </div>
    )
  }

  if (error && !order) {
    return (
      <div className="container">
        <div className="error-box">{error}</div>
        <Link to="/orders" className="btn btn-secondary">
          Back to My Orders
        </Link>
      </div>
    )
  }

  if (!order) return null

  const addr = order.address || {}

  return (
    <div className="container">
      <div style={{ marginBottom: '14px' }}>
        <Link to="/orders" style={{ color: '#1d4ed8', fontWeight: 600, fontSize: '14px' }}>
          ← Back to My Orders
        </Link>
      </div>

      {error && <div className="error-box">{error}</div>}

      <div className="card" style={{ marginBottom: '18px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
          <div>
            <h1 style={{ margin: '0 0 6px', fontSize: '24px' }}>Order #{order.order_number}</h1>
            <div style={{ fontSize: '14px', color: '#475569' }}>
              Placed on {new Date(order.created_at).toLocaleString()} · Total: <strong>₹{Number(order.total_amount).toFixed(2)}</strong>
            </div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <StatusBadge status={order.status} />
            {order.can_cancel && (
              <button type="button" className="btn btn-danger btn-sm" onClick={handleCancel} disabled={cancelling}>
                {cancelling ? 'Cancelling...' : 'Cancel Order'}
              </button>
            )}
          </div>
        </div>
      </div>

      <div className="grid-2" style={{ marginBottom: '18px' }}>
        <div className="card">
          <h3 style={{ marginTop: 0 }}>Billing Address</h3>
          <p style={{ margin: 0, fontSize: '14px', color: '#334155' }}>
            <strong>{addr.full_name}</strong> ({addr.phone})
            <br />
            {addr.address}
            <br />
            {addr.city}, {addr.state} — {addr.pincode}
          </p>
        </div>

        <div className="card">
          <h3 style={{ marginTop: 0 }}>Invoice & Payment</h3>
          <p style={{ margin: 0, fontSize: '14px', color: '#334155' }}>
            Invoice Type: <strong>{order.invoice_type}</strong>
            <br />
            Payment Method: <strong>{order.payment_method}</strong>
            <br />
            Paid Status: <strong>{order.is_paid ? 'Paid' : 'Unpaid / Pending'}</strong>
          </p>
        </div>
      </div>

      <div className="card">
        <h3 style={{ marginTop: 0 }}>Courses in Order</h3>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Course</th>
                <th>Academy</th>
                <th>Level</th>
                <th>Seats</th>
                <th>Unit Price</th>
                <th>Subtotal</th>
                <th>Item Status</th>
              </tr>
            </thead>
            <tbody>
              {(order.items || []).map(item => (
                <tr key={item.id}>
                  <td><strong>{item.course_title}</strong></td>
                  <td>{item.course_academy}</td>
                  <td>{item.course_level}</td>
                  <td>{item.quantity}</td>
                  <td>₹{Number(item.unit_price).toFixed(2)}</td>
                  <td><strong>₹{Number(item.line_total).toFixed(2)}</strong></td>
                  <td><StatusBadge status={item.status} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
