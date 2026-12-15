import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import { apiFetch } from '../api'

export default function ProBundlesStrip({ user }) {
  const [bundles, setBundles] = useState([])
  const [loading, setLoading] = useState(false)
  const [authRequired, setAuthRequired] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    setLoading(true)
    setError('')
    setAuthRequired(false)

    apiFetch('/api/courses/?is_pro=true&page_size=6')
      .then(async res => {
        if (!active) return
        if (res.status === 401) {
          setAuthRequired(true)
          setBundles([])
          return
        }
        const data = await res.json()
        if (!res.ok) {
          setError(data.detail || 'Could not load Pro Bundles.')
          return
        }
        const list = Array.isArray(data.results) ? data.results : []
        setBundles(
          list.map(c => ({
            ...c,
            price: Number(c.price),
          })),
        )
      })
      .catch(() => {
        if (active) setError('Network error while loading Pro Bundles.')
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
    }
  }, [user])

  if (!user || authRequired) {
    return (
      <section className="info-banner" style={{ marginBottom: '22px' }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
            <span className="pro-badge">Pro Bundles</span>
            <strong>Members-Only Multi-Course Bundles</strong>
          </div>
          <div style={{ fontSize: '14px' }}>
            Log in to unlock exclusive Pro Bundles (6 member-only bundles available).
          </div>
        </div>
        <Link to="/login" className="btn btn-primary btn-sm">
          Log in to view Pro Bundles
        </Link>
      </section>
    )
  }

  return (
    <section className="card" style={{ marginBottom: '22px', background: '#fffbeb', borderColor: '#fde68a' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <span className="pro-badge">Pro Bundles</span>
          <h2 style={{ margin: 0, fontSize: '18px' }}>Exclusive Pro Bundles ({bundles.length})</h2>
        </div>
      </div>

      {loading && <p style={{ margin: 0, fontSize: '14px' }}>Loading Pro Bundles...</p>}
      {error && <div className="error-box">{error}</div>}

      {!loading && !error && (
        <div className="grid-3">
          {bundles.map(bundle => (
            <div key={bundle.id} className="card" style={{ padding: '14px' }}>
              <img
                src={bundle.imageUrl || `https://picsum.photos/seed/course${bundle.id}/400/225`}
                alt={bundle.title}
                style={{ width: '100%', height: '130px', objectFit: 'cover', borderRadius: '8px', marginBottom: '10px' }}
              />
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                <span className="pro-badge">Pro</span>
                <span style={{ fontSize: '12px', color: '#475569' }}>{bundle.category}</span>
              </div>
              <h3 style={{ margin: '0 0 4px', fontSize: '15px' }}>{bundle.title}</h3>
              <p style={{ margin: '0 0 8px', fontSize: '13px', color: '#475569' }}>
                {bundle.academy} · {bundle.level} · {bundle.duration_hours}h
              </p>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <strong style={{ fontSize: '15px' }}>₹{bundle.price.toFixed(2)}</strong>
                <Link to={`/courses/${bundle.id}`} className="btn btn-primary btn-sm">
                  View Bundle
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  )
}
