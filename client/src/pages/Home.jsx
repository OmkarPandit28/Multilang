import React, { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useLanguage } from '../context/LanguageContext'
import { apiFetch } from '../api'

const typeColor = { remote: 'badge-blue', onsite: 'badge-green', hybrid: 'badge-purple' }

function InternshipCard({ item }) {
  const { t } = useLanguage()
  return (
    <div className="card" style={{ padding: 20, transition: 'box-shadow 0.2s' }}
      onMouseEnter={e => e.currentTarget.style.boxShadow = 'var(--shadow-md)'}
      onMouseLeave={e => e.currentTarget.style.boxShadow = 'var(--shadow)'}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 12 }}>
        <div>
          <h3 style={{ fontSize: 15, fontWeight: 600, marginBottom: 4 }}>{item.title}</h3>
          <p style={{ color: 'var(--text-secondary)', fontSize: 13 }}>{item.company}</p>
        </div>
        <span className={`badge ${typeColor[item.type] || 'badge-gray'}`}>{t(`internship.${item.type}`)}</span>
      </div>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 16, fontSize: 13, color: 'var(--text-secondary)', marginBottom: 14 }}>
        <span>📍 {item.location}</span>
        <span>💰 {item.stipend}</span>
        <span>🗓 {item.duration}</span>
      </div>
      {item.skills && (
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 16 }}>
          {item.skills.slice(0, 4).map(s => <span key={s} className="badge badge-gray">{s}</span>)}
        </div>
      )}
      <div style={{ display: 'flex', gap: 8 }}>
        <Link to="/login" className="btn btn-primary btn-sm" style={{ flex: 1, justifyContent: 'center' }}>{t('internship.apply')}</Link>
        <button className="btn btn-secondary btn-sm">{t('internship.save')}</button>
      </div>
    </div>
  )
}

export default function Home() {
  const { t } = useLanguage()
  const [internships, setInternships] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    apiFetch('/api/internships')
      .then(r => r.json())
      .then(d => { setInternships(d.internships || []); setLoading(false) })
      .catch(() => setLoading(false))
  }, [])

  return (
    <div>
      {/* Hero */}
      <div style={{
        background: 'linear-gradient(135deg, #4f46e5 0%, #7c3aed 100%)',
        color: '#fff', padding: '80px 0 64px'
      }}>
        <div className="container" style={{ textAlign: 'center' }}>
          <h1 style={{ fontSize: 42, fontWeight: 700, marginBottom: 16, lineHeight: 1.2 }}>
            {t('hero.title')}
          </h1>
          <p style={{ fontSize: 18, opacity: 0.85, marginBottom: 36, maxWidth: 520, margin: '0 auto 36px' }}>
            {t('hero.subtitle')}
          </p>
          <div style={{ display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap' }}>
            <Link to="/internships" className="btn btn-lg" style={{ background: '#fff', color: 'var(--primary)', fontWeight: 600 }}>
              {t('hero.cta')}
            </Link>
            <Link to="/register" className="btn btn-lg btn-outline" style={{ borderColor: 'rgba(255,255,255,0.6)', color: '#fff' }}>
              {t('hero.secondary_cta')}
            </Link>
          </div>
        </div>
      </div>

      {/* Internships */}
      <div style={{ padding: '48px 0' }}>
        <div className="container">
          <div className="flex-between" style={{ marginBottom: 28 }}>
            <h2 style={{ fontSize: 22, fontWeight: 600 }}>{t('dashboard.recommended')}</h2>
            <Link to="/internships" className="btn btn-ghost btn-sm">{t('dashboard.view_all')} →</Link>
          </div>
          {loading ? (
            <div className="flex-center" style={{ padding: 48, color: 'var(--text-secondary)' }}>
              <div className="spinner" style={{ borderTopColor: 'var(--primary)', borderColor: 'rgba(79,70,229,0.2)', width: 24, height: 24 }} />
              <span style={{ marginLeft: 12 }}>{t('status.loading')}</span>
            </div>
          ) : (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: 20 }}>
              {internships.map(item => <InternshipCard key={item.id} item={item} />)}
            </div>
          )}
        </div>
      </div>

      {/* Stats strip */}
      <div style={{ background: 'var(--bg-secondary)', borderTop: '1px solid var(--border)', padding: '40px 0' }}>
        <div className="container">
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 24, textAlign: 'center' }}>
            {[['10,000+', 'Internships'], ['5,000+', 'Companies'], ['50,000+', 'Students Placed']].map(([n, l]) => (
              <div key={l}>
                <div style={{ fontSize: 28, fontWeight: 700, color: 'var(--primary)' }}>{n}</div>
                <div style={{ color: 'var(--text-secondary)', fontSize: 14 }}>{l}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
