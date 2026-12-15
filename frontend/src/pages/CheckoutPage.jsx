import { useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { apiFetch } from '../api'

export default function CheckoutPage({ cart, onOrderPlaced }) {
  const navigate = useNavigate()
  const items = cart?.items || []
  const totalPrice = Number(cart?.total_price) || 0

  const [paymentMethod, setPaymentMethod] = useState('COD')
  const [invoiceType, setInvoiceType] = useState('PERSONAL')
  const [fullName, setFullName] = useState('')
  const [phone, setPhone] = useState('')
  const [address, setAddress] = useState('')
  const [city, setCity] = useState('')
  const [stateName, setStateName] = useState('')
  const [pincode, setPincode] = useState('')
  const [error, setError] = useState('')
  const [placing, setPlacing] = useState(false)

  const handlePlaceOrder = async e => {
    e.preventDefault()
    setError('')
    setPlacing(true)

    try {
      const res = await apiFetch('/api/orders/', {
        method: 'POST',
        body: JSON.stringify({
          payment_method: paymentMethod,
          invoice_type: invoiceType,
          address: {
            full_name: fullName,
            phone,
            address,
            city,
            state: stateName,
            pincode,
          },
        }),
      })
      const data = await res.json()
      if (!res.ok) {
        setError(data.detail || 'Could not place order. Check all address fields.')
        setPlacing(false)
        return
      }
      await onOrderPlaced()
      navigate(`/orders/${data.id}`)
    } catch {
      setError('Network error while placing order.')
      setPlacing(false)
    }
  }

  if (items.length === 0) {
    return (
      <div className="container">
        <div className="card" style={{ textAlign: 'center', padding: '32px' }}>
          <h2 style={{ marginTop: 0 }}>Your cart is empty</h2>
          <p style={{ color: '#475569' }}>Add at least one course before checking out.</p>
          <Link to="/courses" className="btn btn-primary">
            Browse Courses
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="container">
      <h1 style={{ marginTop: 0, fontSize: '26px' }}>Checkout</h1>

      {error && <div className="error-box">{error}</div>}

      <div className="grid-2" style={{ alignItems: 'start' }}>
        <form onSubmit={handlePlaceOrder} className="card">
          <h2 style={{ marginTop: 0, fontSize: '18px' }}>Billing & Contact Details</h2>

          <div className="field-group">
            <label htmlFor="addr-name">Full Name</label>
            <input
              id="addr-name"
              className="input"
              type="text"
              value={fullName}
              onChange={e => setFullName(e.target.value)}
              required
            />
          </div>

          <div className="field-group">
            <label htmlFor="addr-phone">Phone</label>
            <input
              id="addr-phone"
              className="input"
              type="text"
              value={phone}
              onChange={e => setPhone(e.target.value)}
              required
            />
          </div>

          <div className="field-group">
            <label htmlFor="addr-line">Street / Address</label>
            <input
              id="addr-line"
              className="input"
              type="text"
              value={address}
              onChange={e => setAddress(e.target.value)}
              required
            />
          </div>

          <div className="grid-2" style={{ gap: '12px' }}>
            <div className="field-group">
              <label htmlFor="addr-city">City</label>
              <input
                id="addr-city"
                className="input"
                type="text"
                value={city}
                onChange={e => setCity(e.target.value)}
                required
              />
            </div>

            <div className="field-group">
              <label htmlFor="addr-state">State</label>
              <input
                id="addr-state"
                className="input"
                type="text"
                value={stateName}
                onChange={e => setStateName(e.target.value)}
                required
              />
            </div>
          </div>

          <div className="field-group">
            <label htmlFor="addr-pincode">Pincode</label>
            <input
              id="addr-pincode"
              className="input"
              type="text"
              value={pincode}
              onChange={e => setPincode(e.target.value)}
              required
            />
          </div>

          <div className="field-group">
            <label htmlFor="payment-method">Payment Option</label>
            <select
              id="payment-method"
              className="select"
              value={paymentMethod}
              onChange={e => setPaymentMethod(e.target.value)}
            >
              <option value="COD">Pay Later (COD)</option>
              <option value="ONLINE">Pay Now (Online)</option>
            </select>
          </div>

          <div className="field-group">
            <label htmlFor="invoice-type">Invoice Type</label>
            <select
              id="invoice-type"
              className="select"
              value={invoiceType}
              onChange={e => setInvoiceType(e.target.value)}
            >
              <option value="PERSONAL">Personal</option>
              <option value="COMPANY">Company</option>
            </select>
          </div>

          <button type="submit" className="btn btn-primary" style={{ width: '100%' }} disabled={placing}>
            {placing ? 'Placing Order...' : 'Place Order'}
          </button>
        </form>

        <div className="card">
          <h2 style={{ marginTop: 0, fontSize: '18px' }}>Order Summary</h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginBottom: '16px' }}>
            {items.map(item => (
              <div
                key={item.id}
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  paddingBottom: '8px',
                  borderBottom: '1px solid #f1f5f9',
                  fontSize: '14px',
                }}
              >
                <div>
                  <strong>{item.course_title}</strong>
                  <div style={{ fontSize: '12.5px', color: '#64748b' }}>
                    {item.quantity} seat(s) × ₹{Number(item.course_price).toFixed(2)}
                  </div>
                </div>
                <strong>₹{(Number(item.course_price) * Number(item.quantity)).toFixed(2)}</strong>
              </div>
            ))}
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '20px', fontWeight: 800 }}>
            <span>Total</span>
            <span>₹{totalPrice.toFixed(2)}</span>
          </div>
        </div>
      </div>
    </div>
  )
}
