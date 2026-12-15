import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import { ClipLoader } from 'react-spinners'
import { apiFetch } from '../api'

export default function InstructorCoursesPage() {
  const [courses, setCourses] = useState([])
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [deletingId, setDeletingId] = useState(null)

  const loadCourses = query => {
    setLoading(true)
    setError('')
    const qs = query.trim() ? `?search=${encodeURIComponent(query.trim())}` : ''
    apiFetch(`/api/instructor/courses/${qs}`)
      .then(async res => {
        const data = await res.json()
        if (!res.ok) {
          setError(data.detail || 'Failed to load instructor courses.')
          return
        }
        const list = Array.isArray(data.results) ? data.results : Array.isArray(data) ? data : []
        setCourses(list.map(c => ({ ...c, price: Number(c.price) })))
      })
      .catch(() => setError('Network error while loading courses.'))
      .finally(() => setLoading(false))
  }

  useEffect(() => {
    loadCourses('')
  }, [])

  const handleSearch = e => {
    e.preventDefault()
    loadCourses(search)
  }

  const handleDelete = async courseId => {
    setDeletingId(courseId)
    setError('')
    try {
      const res = await apiFetch(`/api/courses/${courseId}/`, { method: 'DELETE' })
      if (res.status === 204 || res.ok) {
        setCourses(prev => prev.filter(c => c.id !== courseId))
      } else {
        const data = await res.json()
        setError(data.detail || 'Could not delete course.')
      }
    } catch {
      setError('Network error while deleting course.')
    } finally {
      setDeletingId(null)
    }
  }

  return (
    <div className="container">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px', marginBottom: '16px' }}>
        <h1 style={{ margin: 0, fontSize: '26px' }}>My Courses</h1>
        <Link to="/instructor/courses/new" className="btn btn-primary">
          + Add Course
        </Link>
      </div>

      {error && <div className="error-box">{error}</div>}

      <div className="card" style={{ marginBottom: '18px' }}>
        <form onSubmit={handleSearch} style={{ display: 'flex', gap: '10px' }}>
          <input
            type="text"
            className="input"
            placeholder="Search your courses by title or academy..."
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
          <button type="submit" className="btn btn-secondary">
            Filter
          </button>
        </form>
      </div>

      {loading ? (
        <div className="loader-wrap">
          <ClipLoader color="#1d4ed8" size={40} />
        </div>
      ) : (
        <div className="card">
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Title</th>
                  <th>Category</th>
                  <th>Level</th>
                  <th>Hours</th>
                  <th>Price</th>
                  <th>Pro</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {courses.map(course => (
                  <tr key={course.id}>
                    <td>{course.id}</td>
                    <td>
                      <strong>{course.title}</strong>
                      <div style={{ fontSize: '12px', color: '#64748b' }}>{course.academy}</div>
                    </td>
                    <td>{course.category}</td>
                    <td>{course.level}</td>
                    <td>{course.duration_hours}h</td>
                    <td>₹{course.price.toFixed(2)}</td>
                    <td>{course.is_pro ? <span className="pro-badge">Pro</span> : 'No'}</td>
                    <td>
                      <div style={{ display: 'flex', gap: '8px' }}>
                        <Link to={`/instructor/courses/${course.id}/edit`} className="btn btn-secondary btn-sm">
                          Edit
                        </Link>
                        <button
                          type="button"
                          className="btn btn-danger btn-sm"
                          disabled={deletingId === course.id}
                          onClick={() => handleDelete(course.id)}
                        >
                          {deletingId === course.id ? 'Deleting...' : 'Delete'}
                        </button>
                      </div>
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
