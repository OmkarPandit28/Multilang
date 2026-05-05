import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useLanguage } from '../context/LanguageContext'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../components/Toast'

export default function Register() {
  const { t } = useLanguage()
  const { login } = useAuth()
  const { show } = useToast()
  const navigate = useNavigate()
  const [form, setForm] = useState({ name: '', email: '', password: '' })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!form.name || !form.email || !form.password) { setError(t('forms.required')); return }
    if (form.password.length < 6) { setError('Password must be at least 6 characters'); return }
    setLoading(true); setError('')
    try {
      const r = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form)
      })
      const d = await r.json()
      if (d.success) {
        login(d.token, d.user)
        show('Account created! Welcome 🎉', 'success')
        navigate('/')
      } else {
        setError(d.error || 'Registration failed')
      }
    } catch {
      setError('Network error. Try again.')
    }
    setLoading(false)
  }

  return (
    <div className="flex-center" style={{ minHeight: 'calc(100vh - 120px)', padding: 24 }}>
      <div style={{ width: '100%', maxWidth: 420 }}>
        <div className="card" style={{ padding: 36 }}>
          <h1 style={{ fontSize: 24, fontWeight: 700, marginBottom: 6, textAlign: 'center' }}>{t('auth.register')}</h1>
          <p className="text-secondary text-sm text-center" style={{ marginBottom: 28 }}>
            {t('auth.have_account')} <Link to="/login" style={{ color: 'var(--primary)', fontWeight: 500 }}>{t('auth.sign_in')}</Link>
          </p>

          {error && <div style={{ background: '#fef2f2', border: '1px solid #fecaca', borderRadius: 'var(--radius)', padding: '10px 14px', marginBottom: 16, fontSize: 13, color: 'var(--danger)' }}>{error}</div>}

          <form onSubmit={handleSubmit}>
            <div style={{ marginBottom: 16 }}>
              <label className="text-sm font-medium" style={{ display: 'block', marginBottom: 6 }}>{t('auth.name')}</label>
              <input className="input" type="text" placeholder="John Doe"
                value={form.name} onChange={e => setForm(p => ({ ...p, name: e.target.value }))} />
            </div>
            <div style={{ marginBottom: 16 }}>
              <label className="text-sm font-medium" style={{ display: 'block', marginBottom: 6 }}>{t('auth.email')}</label>
              <input className="input" type="email" placeholder="you@example.com"
                value={form.email} onChange={e => setForm(p => ({ ...p, email: e.target.value }))} />
            </div>
            <div style={{ marginBottom: 24 }}>
              <label className="text-sm font-medium" style={{ display: 'block', marginBottom: 6 }}>{t('auth.password')}</label>
              <input className="input" type="password" placeholder="Min 6 characters"
                value={form.password} onChange={e => setForm(p => ({ ...p, password: e.target.value }))} />
            </div>
            <button type="submit" className="btn btn-primary btn-full" disabled={loading}>
              {loading ? <><div className="spinner" /> {t('status.loading')}</> : t('auth.register')}
            </button>
          </form>
        </div>
      </div>
    </div>
  )
}
