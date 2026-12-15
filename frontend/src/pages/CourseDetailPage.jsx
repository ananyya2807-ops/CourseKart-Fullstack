import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import { ClipLoader } from 'react-spinners'
import { apiFetch } from '../api'

export default function CourseDetailPage({ user, onAddToCart }) {
  const { id } = useParams()
  const navigate = useNavigate()

  const [course, setCourse] = useState(null)
  const [similar, setSimilar] = useState([])
  const [seats, setSeats] = useState(1)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [requiresLogin, setRequiresLogin] = useState(false)
  const [adding, setAdding] = useState(false)
  const [addedMsg, setAddedMsg] = useState('')

  useEffect(() => {
    let active = true
    setLoading(true)
    setError('')
    setRequiresLogin(false)
    setAddedMsg('')

    apiFetch(`/api/courses/${id}/`)
      .then(async res => {
        if (!active) return
        if (res.status === 401) {
          setRequiresLogin(true)
          setCourse(null)
          return
        }
        const data = await res.json()
        if (!res.ok) {
          setError(data.detail || 'Course not found.')
          return
        }
        const formatted = { ...data, price: Number(data.price) }
        setCourse(formatted)

        if (formatted.category) {
          const simRes = await apiFetch(`/api/courses/?category=${encodeURIComponent(formatted.category)}&page_size=4`)
          if (simRes.ok && active) {
            const simData = await simRes.json()
            const list = Array.isArray(simData.results) ? simData.results : []
            setSimilar(
              list
                .filter(item => item.id !== formatted.id)
                .slice(0, 3)
                .map(item => ({ ...item, price: Number(item.price) })),
            )
          }
        }
      })
      .catch(() => {
        if (active) setError('Network error while loading course details.')
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
    }
  }, [id, user])

  const handleAdd = async () => {
    if (!user) {
      navigate('/login')
      return
    }
    setAdding(true)
    setError('')
    setAddedMsg('')
    try {
      await onAddToCart(course.id, Number(seats) || 1)
      setAddedMsg(`Added ${seats} seat(s) to your cart.`)
    } catch (err) {
      setError(err.message || 'Could not add course to cart.')
    } finally {
      setAdding(false)
    }
  }

  if (loading) {
    return (
      <div className="container loader-wrap">
        <ClipLoader color="#1d4ed8" size={40} />
      </div>
    )
  }

  if (requiresLogin) {
    return (
      <div className="container" style={{ maxWidth: '560px' }}>
        <div className="card">
          <span className="pro-badge">Pro Bundle</span>
          <h1 style={{ marginTop: '10px' }}>Login Required</h1>
          <p style={{ color: '#475569' }}>
            This Pro Bundle is available to logged-in members only. Please sign in to view details and enroll.
          </p>
          <div style={{ display: 'flex', gap: '10px' }}>
            <Link to="/login" className="btn btn-primary">
              Go to Login
            </Link>
            <Link to="/courses" className="btn btn-secondary">
              Back to Courses
            </Link>
          </div>
        </div>
      </div>
    )
  }

  if (error && !course) {
    return (
      <div className="container">
        <div className="error-box">{error}</div>
        <Link to="/courses" className="btn btn-secondary">
          Back to Courses
        </Link>
      </div>
    )
  }

  if (!course) return null

  return (
    <div className="container">
      <div style={{ marginBottom: '14px' }}>
        <Link to="/courses" style={{ color: '#1d4ed8', fontWeight: 600, fontSize: '14px' }}>
          ← Back to Courses
        </Link>
      </div>

      <div className="card" style={{ marginBottom: '24px' }}>
        <div className="grid-2" style={{ alignItems: 'start' }}>
          <img
            src={course.imageUrl || `https://picsum.photos/seed/course${course.id}/400/225`}
            alt={course.title}
            style={{ width: '100%', maxHeight: '280px', objectFit: 'cover', borderRadius: '10px' }}
          />

          <div>
            <div style={{ display: 'flex', gap: '8px', alignItems: 'center', marginBottom: '8px' }}>
              <span className="badge status-shipped">{course.category}</span>
              {course.is_pro && <span className="pro-badge">Pro Bundle</span>}
              <span className="badge status-delivered">{course.availability}</span>
            </div>

            <h1 style={{ margin: '0 0 6px', fontSize: '26px' }}>{course.title}</h1>
            <p style={{ margin: '0 0 12px', color: '#475569', fontSize: '15px' }}>
              Academy: <strong>{course.academy}</strong> · Instructor: <strong>{course.instructor_name || 'Priya'}</strong>
            </p>

            <p style={{ margin: '0 0 14px', fontSize: '14px', color: '#334155' }}>
              Level: <strong>{course.level}</strong> · Video Hours: <strong>{course.duration_hours} hrs</strong> · Rating:{' '}
              <strong>★ {course.rating}</strong> ({course.total_reviews} reviews)
            </p>

            <p style={{ margin: '0 0 18px', color: '#334155', fontSize: '14.5px' }}>{course.description}</p>

            <div style={{ fontSize: '24px', fontWeight: 800, marginBottom: '14px' }}>
              ₹{course.price.toFixed(2)} <span style={{ fontSize: '13px', fontWeight: 500, color: '#64748b' }}>/ seat</span>
            </div>

            {error && <div className="error-box">{error}</div>}
            {addedMsg && (
              <div className="info-banner">
                <span>{addedMsg}</span>
                <Link to="/cart" className="btn btn-primary btn-sm">
                  View Cart
                </Link>
              </div>
            )}

            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
              <label htmlFor="seats-input" style={{ fontSize: '14px', fontWeight: 600 }}>
                Seats:
              </label>
              <input
                id="seats-input"
                type="number"
                min="1"
                max="50"
                className="input"
                style={{ width: '90px' }}
                value={seats}
                onChange={e => setSeats(Math.max(1, Number(e.target.value) || 1))}
              />
              <button
                type="button"
                className="btn btn-primary"
                onClick={handleAdd}
                disabled={adding || course.availability === 'Closed'}
              >
                {course.availability === 'Closed' ? 'Enrollment Closed' : adding ? 'Adding...' : 'Add to Cart'}
              </button>
            </div>
          </div>
        </div>
      </div>

      {similar.length > 0 && (
        <section>
          <h2 style={{ fontSize: '20px', marginBottom: '12px' }}>Similar Courses in {course.category}</h2>
          <div className="grid-3">
            {similar.map(sim => (
              <div key={sim.id} className="card">
                <h3 style={{ margin: '0 0 6px', fontSize: '16px' }}>{sim.title}</h3>
                <p style={{ margin: '0 0 8px', fontSize: '13px', color: '#475569' }}>
                  {sim.academy} · {sim.level} · {sim.duration_hours}h
                </p>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <strong>₹{sim.price.toFixed(2)}</strong>
                  <Link to={`/courses/${sim.id}`} className="btn btn-secondary btn-sm">
                    Open
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  )
}
