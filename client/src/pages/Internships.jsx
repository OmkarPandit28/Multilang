import React, { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useLanguage } from '../context/LanguageContext'
import { apiFetch } from '../api'

const typeColor = { remote: 'badge-blue', onsite: 'badge-green', hybrid: 'badge-purple' }

export default function Internships() {
  const { t } = useLanguage()
  const [all, setAll] = useState([])
  const [filtered, setFiltered] = useState([])
  const [search, setSearch] = useState('')
  const [typeFilter, setTypeFilter] = useState('all')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    apiFetch('/api/internships')
      .then(r => r.json())
      .then(d => { setAll(d.internships || []); setFiltered(d.internships || []); setLoading(false) })
      .catch(() => setLoading(false))
  }, [])

  useEffect(() => {
    let res = all
    if (search) res = res.filter(i => i.title.toLowerCase().includes(search.toLowerCase()) || i.company.toLowerCase().includes(search.toLowerCase()))
    if (typeFilter !== 'all') res = res.filter(i => i.type === typeFilter)
    setFiltered(res)
  }, [search, typeFilter, all])

  return (
    <div style={{ padding: '40px 0' }}>
      <div className="container">
        <h1 style={{ fontSize: 26, fontWeight: 700, marginBottom: 24 }}>{t('nav.internships')}</h1>

        {/* Filters */}
        <div style={{ display: 'flex', gap: 12, marginBottom: 28, flexWrap: 'wrap' }}>
          <input
            className="input"
            style={{ maxWidth: 360 }}
            placeholder={t('forms.search_placeholder')}
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
          <select
            className="input"
            style={{ maxWidth: 160 }}
            value={typeFilter}
            onChange={e => setTypeFilter(e.target.value)}
          >
            <option value="all">{t('internship.filters')}</option>
            <option value="remote">{t('internship.remote')}</option>
            <option value="onsite">{t('internship.onsite')}</option>
            <option value="hybrid">{t('internship.hybrid')}</option>
          </select>
        </div>

        {loading ? (
          <div className="flex-center" style={{ padding: 48, color: 'var(--text-secondary)' }}>
            {t('status.loading')}
          </div>
        ) : filtered.length === 0 ? (
          <div className="flex-center" style={{ padding: 48, color: 'var(--text-secondary)' }}>
            {t('internship.no_results')}
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: 20 }}>
            {filtered.map(item => (
              <div key={item.id} className="card" style={{ padding: 22 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 10 }}>
                  <div>
                    <h3 style={{ fontSize: 15, fontWeight: 600, marginBottom: 3 }}>{item.title}</h3>
                    <p style={{ color: 'var(--text-secondary)', fontSize: 13 }}>{item.company}</p>
                  </div>
                  <span className={`badge ${typeColor[item.type] || 'badge-gray'}`}>{t(`internship.${item.type}`)}</span>
                </div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 14, fontSize: 13, color: 'var(--text-secondary)', marginBottom: 12 }}>
                  <span>📍 {item.location}</span>
                  <span>💰 {item.stipend}</span>
                  <span>🗓 {item.duration}</span>
                </div>
                {item.description && <p style={{ fontSize: 13, color: 'var(--text-secondary)', marginBottom: 12 }}>{item.description}</p>}
                {item.skills && (
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 5, marginBottom: 16 }}>
                    {item.skills.map(s => <span key={s} className="badge badge-gray">{s}</span>)}
                  </div>
                )}
                <div style={{ display: 'flex', gap: 8 }}>
                  <Link to="/login" className="btn btn-primary btn-sm" style={{ flex: 1, justifyContent: 'center' }}>{t('internship.apply')}</Link>
                  <button className="btn btn-secondary btn-sm">{t('internship.save')}</button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
