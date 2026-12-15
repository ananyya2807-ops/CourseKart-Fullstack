import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import { ClipLoader } from 'react-spinners'
import { apiFetch } from '../api'
import ProBundlesStrip from '../components/ProBundlesStrip'

const CATEGORIES = ['', 'Programming', 'Design', 'Data Science', 'Business', 'Music']
const ACADEMIES = [
  '',
  'CodeCraft Academy',
  'PixelForge Studio',
  'DataPulse Institute',
  'VentureScale School',
  'CloudNest Labs',
]
const RATINGS = ['', '3.5', '4', '4.5']

export default function CoursesPage({ user }) {
  const [courses, setCourses] = useState([])
  const [count, setCount] = useState(0)
  const [totalPages, setTotalPages] = useState(1)
  const [page, setPage] = useState(1)

  const [category, setCategory] = useState('')
  const [academy, setAcademy] = useState('')
  const [rating, setRating] = useState('')
  const [ordering, setOrdering] = useState('')

  const [typedSearch, setTypedSearch] = useState('')
  const [submittedSearch, setSubmittedSearch] = useState('')

  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    setLoading(true)
    setError('')

    const params = new URLSearchParams()
    params.set('page', String(page))
    if (category) params.set('category', category)
    if (academy) params.set('academy', academy)
    if (rating) params.set('rating', rating)
    if (ordering) params.set('ordering', ordering)
    if (submittedSearch.trim()) params.set('search', submittedSearch.trim())

    apiFetch(`/api/courses/?${params.toString()}`)
      .then(async res => {
        if (!active) return
        const data = await res.json()
        if (!res.ok) {
          setError(data.detail || 'Failed to load courses.')
          return
        }
        const rawList = Array.isArray(data.results) ? data.results : []
        setCourses(
          rawList.map(c => ({
            ...c,
            price: Number(c.price),
          })),
        )
        setCount(Number(data.count) || 0)
        setTotalPages(Math.max(1, Number(data.total_pages) || 1))
      })
      .catch(() => {
        if (active) setError('Network error while loading courses.')
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
    }
  }, [page, category, academy, rating, ordering, submittedSearch])

  const handleSearchSubmit = e => {
    e.preventDefault()
    setPage(1)
    setSubmittedSearch(typedSearch)
  }

  const handleClearFilters = () => {
    setCategory('')
    setAcademy('')
    setRating('')
    setOrdering('')
    setTypedSearch('')
    setSubmittedSearch('')
    setPage(1)
  }

  return (
    <div className="container">
      <ProBundlesStrip user={user} />

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', flexWrap: 'wrap', gap: '8px', marginBottom: '14px' }}>
        <div>
          <h1 style={{ margin: 0, fontSize: '26px' }}>Course Catalogue</h1>
          <p style={{ margin: '2px 0 0', color: '#475569', fontSize: '14px' }}>
            Showing {courses.length} on page {page} of {totalPages} ({count} matching courses)
          </p>
        </div>
        <button type="button" className="btn btn-secondary btn-sm" onClick={handleClearFilters}>
          Reset Filters
        </button>
      </div>

      <section className="card" style={{ marginBottom: '20px' }}>
        <form onSubmit={handleSearchSubmit} style={{ display: 'flex', gap: '10px', marginBottom: '14px' }}>
          <input
            type="text"
            className="input"
            placeholder="Search by course title or academy, then press Enter..."
            value={typedSearch}
            onChange={e => setTypedSearch(e.target.value)}
          />
          <button type="submit" className="btn btn-primary">
            Search
          </button>
        </form>

        <div className="grid-4">
          <div className="field-group" style={{ marginBottom: 0 }}>
            <label htmlFor="filter-category">Category</label>
            <select
              id="filter-category"
              className="select"
              value={category}
              onChange={e => {
                setCategory(e.target.value)
                setPage(1)
              }}
            >
              {CATEGORIES.map(cat => (
                <option key={cat || 'all'} value={cat}>
                  {cat || 'All Categories'}
                </option>
              ))}
            </select>
          </div>

          <div className="field-group" style={{ marginBottom: 0 }}>
            <label htmlFor="filter-academy">Academy</label>
            <select
              id="filter-academy"
              className="select"
              value={academy}
              onChange={e => {
                setAcademy(e.target.value)
                setPage(1)
              }}
            >
              {ACADEMIES.map(ac => (
                <option key={ac || 'all'} value={ac}>
                  {ac || 'All Academies'}
                </option>
              ))}
            </select>
          </div>

          <div className="field-group" style={{ marginBottom: 0 }}>
            <label htmlFor="filter-rating">Minimum Rating</label>
            <select
              id="filter-rating"
              className="select"
              value={rating}
              onChange={e => {
                setRating(e.target.value)
                setPage(1)
              }}
            >
              {RATINGS.map(r => (
                <option key={r || 'any'} value={r}>
                  {r ? `${r}★ & up` : 'Any Rating'}
                </option>
              ))}
            </select>
          </div>

          <div className="field-group" style={{ marginBottom: 0 }}>
            <label htmlFor="sort-ordering">Sort By Price</label>
            <select
              id="sort-ordering"
              className="select"
              value={ordering}
              onChange={e => {
                setOrdering(e.target.value)
                setPage(1)
              }}
            >
              <option value="">Default Order</option>
              <option value="price">Price: Low to High</option>
              <option value="-price">Price: High to Low</option>
            </select>
          </div>
        </div>
      </section>

      {error && <div className="error-box">{error}</div>}

      {loading ? (
        <div className="loader-wrap">
          <ClipLoader color="#1d4ed8" size={40} />
        </div>
      ) : courses.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: '36px' }}>
          <h3 style={{ marginTop: 0 }}>No courses found</h3>
          <p style={{ color: '#475569', marginBottom: '14px' }}>
            Try adjusting your filters or search query.
          </p>
          <button type="button" className="btn btn-secondary" onClick={handleClearFilters}>
            Clear Filters
          </button>
        </div>
      ) : (
        <>
          <div className="grid-3">
            {courses.map(course => (
              <article key={course.id} className="card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                <div>
                  <img
                    src={course.imageUrl || `https://picsum.photos/seed/course${course.id}/400/225`}
                    alt={course.title}
                    style={{ width: '100%', height: '150px', objectFit: 'cover', borderRadius: '8px', marginBottom: '12px' }}
                  />
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px', marginBottom: '6px' }}>
                    <span style={{ fontSize: '12px', fontWeight: 700, color: '#1d4ed8' }}>{course.category}</span>
                    <div style={{ display: 'flex', gap: '6px', alignItems: 'center' }}>
                      {course.is_pro && <span className="pro-badge">Pro</span>}
                      <span style={{ fontSize: '12.5px', color: '#475569' }}>★ {course.rating}</span>
                    </div>
                  </div>
                  <h2 style={{ margin: '0 0 6px', fontSize: '17px' }}>{course.title}</h2>
                  <p style={{ margin: '0 0 8px', fontSize: '13.5px', color: '#475569' }}>
                    {course.academy}
                  </p>
                  <p style={{ margin: '0 0 14px', fontSize: '13px', color: '#334155' }}>
                    Level: <strong>{course.level}</strong> · Duration: <strong>{course.duration_hours} hrs</strong>
                  </p>
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid #f1f5f9', paddingTop: '12px' }}>
                  <div>
                    <div style={{ fontSize: '17px', fontWeight: 800 }}>₹{course.price.toFixed(2)}</div>
                    <div style={{ fontSize: '11.5px', color: '#64748b' }}>per seat · {course.availability}</div>
                  </div>
                  <Link to={`/courses/${course.id}`} className="btn btn-primary btn-sm">
                    Details
                  </Link>
                </div>
              </article>
            ))}
          </div>

          <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '12px', marginTop: '24px' }}>
            <button
              type="button"
              className="btn btn-secondary"
              disabled={page <= 1}
              onClick={() => setPage(p => Math.max(1, p - 1))}
            >
              Previous
            </button>
            <span style={{ fontSize: '14px', fontWeight: 600 }}>
              Page {page} of {totalPages}
            </span>
            <button
              type="button"
              className="btn btn-secondary"
              disabled={page >= totalPages}
              onClick={() => setPage(p => Math.min(totalPages, p + 1))}
            >
              Next
            </button>
          </div>
        </>
      )}
    </div>
  )
}
