import { useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { apiFetch, saveTokens } from '../api'

export default function LoginPage({ onAuthSuccess }) {
  const navigate = useNavigate()
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const handleSubmit = async e => {
    e.preventDefault()
    setError('')
    setSubmitting(true)

    try {
      const res = await apiFetch('/api/users/login/', {
        method: 'POST',
        body: JSON.stringify({ username, password }),
      })
      const data = await res.json()

      if (!res.ok) {
        setError(data.detail || 'Invalid username or password.')
        setSubmitting(false)
        return
      }

      saveTokens({ access: data.access, refresh: data.refresh })
      await onAuthSuccess()
      navigate('/courses')
    } catch {
      setError('Unable to reach the server. Please check that Django is running on port 8000.')
      setSubmitting(false)
    }
  }

  return (
    <div className="container" style={{ maxWidth: '460px' }}>
      <div className="card">
        <h1 style={{ marginTop: 0, fontSize: '24px' }}>Sign In to CourseKart</h1>
        <p style={{ color: '#475569', fontSize: '14px', marginTop: 0 }}>
          Demo accounts: <strong>Priya</strong> / <code>secret123</code> (instructor) or{' '}
          <strong>Arjun</strong> / <code>secret123</code> (learner).
        </p>

        {error && <div className="error-box">{error}</div>}

        <form onSubmit={handleSubmit}>
          <div className="field-group">
            <label htmlFor="login-username">Username</label>
            <input
              id="login-username"
              className="input"
              type="text"
              value={username}
              onChange={e => setUsername(e.target.value)}
              required
            />
          </div>

          <div className="field-group">
            <label htmlFor="login-password">Password</label>
            <input
              id="login-password"
              className="input"
              type="password"
              value={password}
              onChange={e => setPassword(e.target.value)}
              required
            />
          </div>

          <button type="submit" className="btn btn-primary" style={{ width: '100%' }} disabled={submitting}>
            {submitting ? 'Signing in...' : 'Login'}
          </button>
        </form>

        <p style={{ marginTop: '16px', marginBottom: 0, fontSize: '14px', color: '#475569' }}>
          New to CourseKart? <Link to="/register" style={{ color: '#1d4ed8', fontWeight: 600 }}>Create an account</Link>
        </p>
      </div>
    </div>
  )
}
