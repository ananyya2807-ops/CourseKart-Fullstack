import { useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { apiFetch } from '../api'

function getErrorMessage(data) {
  if (!data) return 'Registration failed.'
  if (typeof data.detail === 'string') return data.detail
  if (typeof data === 'object') {
    const parts = []
    for (const [key, val] of Object.entries(data)) {
      if (Array.isArray(val)) {
        parts.push(`${key}: ${val.join(', ')}`)
      } else if (typeof val === 'string') {
        parts.push(`${key}: ${val}`)
      }
    }
    if (parts.length) return parts.join(' | ')
  }
  return 'Registration failed.'
}

export default function RegisterPage() {
  const navigate = useNavigate()
  const [username, setUsername] = useState('')
  const [email, setEmail] = useState('')
  const [userType, setUserType] = useState('learner')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const handleSubmit = async e => {
    e.preventDefault()
    setError('')

    if (password !== confirmPassword) {
      setError('Passwords do not match.')
      return
    }

    setSubmitting(true)
    try {
      const res = await apiFetch('/api/users/register/', {
        method: 'POST',
        body: JSON.stringify({
          username,
          email,
          password,
          user_type: userType,
        }),
      })
      const data = await res.json()

      if (!res.ok) {
        setError(getErrorMessage(data))
        setSubmitting(false)
        return
      }

      navigate('/login')
    } catch {
      setError('Network error while creating account.')
      setSubmitting(false)
    }
  }

  return (
    <div className="container" style={{ maxWidth: '480px' }}>
      <div className="card">
        <h1 style={{ marginTop: 0, fontSize: '24px' }}>Create Account</h1>
        <p style={{ color: '#475569', fontSize: '14px', marginTop: 0 }}>
          After registering, you will be redirected to the login page.
        </p>

        {error && <div className="error-box">{error}</div>}

        <form onSubmit={handleSubmit}>
          <div className="field-group">
            <label htmlFor="reg-username">Username</label>
            <input
              id="reg-username"
              className="input"
              type="text"
              value={username}
              onChange={e => setUsername(e.target.value)}
              required
            />
          </div>

          <div className="field-group">
            <label htmlFor="reg-email">Email (optional)</label>
            <input
              id="reg-email"
              className="input"
              type="email"
              value={email}
              onChange={e => setEmail(e.target.value)}
            />
          </div>

          <div className="field-group">
            <label htmlFor="reg-usertype">Account Type</label>
            <select
              id="reg-usertype"
              className="select"
              value={userType}
              onChange={e => setUserType(e.target.value)}
            >
              <option value="learner">Learner</option>
              <option value="instructor">Instructor</option>
            </select>
          </div>

          <div className="field-group">
            <label htmlFor="reg-password">Password</label>
            <input
              id="reg-password"
              className="input"
              type="password"
              value={password}
              onChange={e => setPassword(e.target.value)}
              required
            />
          </div>

          <div className="field-group">
            <label htmlFor="reg-confirm">Confirm Password</label>
            <input
              id="reg-confirm"
              className="input"
              type="password"
              value={confirmPassword}
              onChange={e => setConfirmPassword(e.target.value)}
              required
            />
          </div>

          <button type="submit" className="btn btn-primary" style={{ width: '100%' }} disabled={submitting}>
            {submitting ? 'Creating account...' : 'Register'}
          </button>
        </form>

        <p style={{ marginTop: '16px', marginBottom: 0, fontSize: '14px', color: '#475569' }}>
          Already have an account? <Link to="/login" style={{ color: '#1d4ed8', fontWeight: 600 }}>Login</Link>
        </p>
      </div>
    </div>
  )
}
