import { useState } from 'react'
import { Link } from 'react-router'

export default function CartPage({ cart, onUpdateQuantity, onRemoveItem }) {
  const [busyId, setBusyId] = useState(null)
  const [error, setError] = useState('')

  const items = cart?.items || []
  const totalPrice = Number(cart?.total_price) || 0

  const handleQtyChange = async (itemId, nextQty) => {
    setBusyId(itemId)
    setError('')
    try {
      if (nextQty <= 0) {
        await onRemoveItem(itemId)
      } else {
        await onUpdateQuantity(itemId, nextQty)
      }
    } catch (err) {
      setError(err.message || 'Could not update seat quantity.')
    } finally {
      setBusyId(null)
    }
  }

  const handleRemove = async itemId => {
    setBusyId(itemId)
    setError('')
    try {
      await onRemoveItem(itemId)
    } catch (err) {
      setError(err.message || 'Could not remove item.')
    } finally {
      setBusyId(null)
    }
  }

  return (
    <div className="container">
      <h1 style={{ marginTop: 0, fontSize: '26px' }}>Your Course Cart</h1>

      {error && <div className="error-box">{error}</div>}

      {items.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: '36px' }}>
          <h3 style={{ marginTop: 0 }}>Your cart is empty</h3>
          <p style={{ color: '#475569' }}>Browse courses and select the number of seats you want.</p>
          <Link to="/courses" className="btn btn-primary">
            Explore Courses
          </Link>
        </div>
      ) : (
        <div className="card">
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Course</th>
                  <th>Level</th>
                  <th>Price / Seat</th>
                  <th>Seats</th>
                  <th>Subtotal</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {items.map(item => {
                  const unitPrice = Number(item.course_price)
                  const qty = Number(item.quantity)
                  const subtotal = unitPrice * qty
                  const isBusy = busyId === item.id

                  return (
                    <tr key={item.id}>
                      <td>
                        <Link to={`/courses/${item.course}`} style={{ fontWeight: 700, color: '#1d4ed8' }}>
                          {item.course_title}
                        </Link>
                      </td>
                      <td>{item.course_level}</td>
                      <td>₹{unitPrice.toFixed(2)}</td>
                      <td>
                        <div style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }}>
                          <button
                            type="button"
                            className="btn btn-secondary btn-sm"
                            disabled={isBusy}
                            onClick={() => handleQtyChange(item.id, qty - 1)}
                          >
                            -
                          </button>
                          <strong>{qty}</strong>
                          <button
                            type="button"
                            className="btn btn-secondary btn-sm"
                            disabled={isBusy}
                            onClick={() => handleQtyChange(item.id, qty + 1)}
                          >
                            +
                          </button>
                        </div>
                      </td>
                      <td>
                        <strong>₹{subtotal.toFixed(2)}</strong>
                      </td>
                      <td>
                        <button
                          type="button"
                          className="btn btn-danger btn-sm"
                          disabled={isBusy}
                          onClick={() => handleRemove(item.id)}
                        >
                          Remove
                        </button>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>

          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: '12px',
              marginTop: '20px',
              paddingTop: '16px',
              borderTop: '1px solid #e2e8f0',
            }}
          >
            <div>
              <div style={{ fontSize: '13px', color: '#475569' }}>Total Seats: {cart.total_items || 0}</div>
              <div style={{ fontSize: '22px', fontWeight: 800 }}>Total: ₹{totalPrice.toFixed(2)}</div>
            </div>
            <Link to="/checkout" className="btn btn-primary">
              Proceed to Checkout
            </Link>
          </div>
        </div>
      )}
    </div>
  )
}
