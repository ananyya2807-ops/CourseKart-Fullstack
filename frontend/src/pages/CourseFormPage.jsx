import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import { apiFetch } from '../api'

export default function CourseFormPage() {
  const { id } = useParams()
  const isEdit = Boolean(id)
  const navigate = useNavigate()

  const [title, setTitle] = useState('')
  const [academy, setAcademy] = useState('CodeCraft Academy')
  const [level, setLevel] = useState('Beginner')
  const [durationHours, setDurationHours] = useState(12)
  const [category, setCategory] = useState('Programming')
  const [price, setPrice] = useState('999.00')
  const [imageUrl, setImageUrl] = useState('https://picsum.photos/seed/newcourse/400/225')
  const [availability, setAvailability] = useState('Open')
  const [description, setDescription] = useState('')
  const [isPro, setIsPro] = useState(false)
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    if (!isEdit) return
    apiFetch(`/api/courses/${id}/`)
      .then(async res => {
        const data = await res.json()
        if (!res.ok) {
          setError(data.detail || 'Could not load course.')
          return
        }
        setTitle(data.title || '')
        setAcademy(data.academy || '')
        setLevel(data.level || 'Beginner')
        setDurationHours(data.duration_hours || 10)
        setCategory(data.category || 'Programming')
        setPrice(String(data.price ?? '0.00'))
        setImageUrl(data.imageUrl || data.image_url || '')
        setAvailability(data.availability || 'Open')
        setDescription(data.description || '')
        setIsPro(Boolean(data.is_pro))
      })
      .catch(() => setError('Network error while loading course.'))
  }, [id, isEdit])

  const handleSubmit = async e => {
    e.preventDefault()
    setError('')
    setSaving(true)

    const payload = {
      title,
      academy,
      level,
      duration_hours: Number(durationHours) || 1,
      category,
      price: String(price),
      imageUrl,
      availability,
      description,
      is_pro: Boolean(isPro),
    }

    try {
      const endpoint = isEdit ? `/api/courses/${id}/` : '/api/courses/'
      const method = isEdit ? 'PATCH' : 'POST'
      const res = await apiFetch(endpoint, {
        method,
        body: JSON.stringify(payload),
      })
      const data = await res.json()
      if (!res.ok) {
        setError(data.detail || JSON.stringify(data))
        setSaving(false)
        return
      }
      navigate('/instructor/courses')
    } catch {
      setError('Network error while saving course.')
      setSaving(false)
    }
  }

  return (
    <div className="container" style={{ maxWidth: '640px' }}>
      <div style={{ marginBottom: '12px' }}>
        <Link to="/instructor/courses" style={{ color: '#1d4ed8', fontWeight: 600, fontSize: '14px' }}>
          ← Back to My Courses
        </Link>
      </div>

      <div className="card">
        <h1 style={{ marginTop: 0, fontSize: '24px' }}>{isEdit ? 'Edit Course' : 'Add New Course'}</h1>

        {error && <div className="error-box">{error}</div>}

        <form onSubmit={handleSubmit}>
          <div className="field-group">
            <label htmlFor="cf-title">Title</label>
            <input id="cf-title" className="input" type="text" value={title} onChange={e => setTitle(e.target.value)} required />
          </div>

          <div className="field-group">
            <label htmlFor="cf-academy">Academy</label>
            <input id="cf-academy" className="input" type="text" value={academy} onChange={e => setAcademy(e.target.value)} required />
          </div>

          <div className="grid-2" style={{ gap: '12px' }}>
            <div className="field-group">
              <label htmlFor="cf-category">Subject / Category</label>
              <select id="cf-category" className="select" value={category} onChange={e => setCategory(e.target.value)}>
                <option value="Programming">Programming</option>
                <option value="Design">Design</option>
                <option value="Data Science">Data Science</option>
                <option value="Business">Business</option>
                <option value="Music">Music</option>
              </select>
            </div>

            <div className="field-group">
              <label htmlFor="cf-level">Level</label>
              <select id="cf-level" className="select" value={level} onChange={e => setLevel(e.target.value)}>
                <option value="Beginner">Beginner</option>
                <option value="Intermediate">Intermediate</option>
                <option value="Advanced">Advanced</option>
              </select>
            </div>
          </div>

          <div className="grid-2" style={{ gap: '12px' }}>
            <div className="field-group">
              <label htmlFor="cf-hours">Hours of Video</label>
              <input
                id="cf-hours"
                className="input"
                type="number"
                min="1"
                value={durationHours}
                onChange={e => setDurationHours(e.target.value)}
                required
              />
            </div>

            <div className="field-group">
              <label htmlFor="cf-price">Price per Seat (₹)</label>
              <input id="cf-price" className="input" type="text" value={price} onChange={e => setPrice(e.target.value)} required />
            </div>
          </div>

          <div className="grid-2" style={{ gap: '12px' }}>
            <div className="field-group">
              <label htmlFor="cf-avail">Availability</label>
              <select id="cf-avail" className="select" value={availability} onChange={e => setAvailability(e.target.value)}>
                <option value="Open">Open</option>
                <option value="Closed">Closed</option>
              </select>
            </div>

            <div className="field-group">
              <label htmlFor="cf-image">Image URL</label>
              <input id="cf-image" className="input" type="text" value={imageUrl} onChange={e => setImageUrl(e.target.value)} />
            </div>
          </div>

          <div className="field-group">
            <label htmlFor="cf-desc">Description</label>
            <textarea
              id="cf-desc"
              className="textarea"
              rows={3}
              value={description}
              onChange={e => setDescription(e.target.value)}
            />
          </div>

          <div className="field-group">
            <label style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', cursor: 'pointer' }}>
              <input type="checkbox" checked={isPro} onChange={e => setIsPro(e.target.checked)} />
              <span>Pro Bundle (members-only)</span>
            </label>
          </div>

          <button type="submit" className="btn btn-primary" disabled={saving}>
            {saving ? 'Saving...' : 'Save Course'}
          </button>
        </form>
      </div>
    </div>
  )
}
