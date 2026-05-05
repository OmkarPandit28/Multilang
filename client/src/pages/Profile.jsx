import React from 'react'
import { Link, Navigate } from 'react-router-dom'
import { useLanguage, LANGUAGES } from '../context/LanguageContext'
import { useAuth } from '../context/AuthContext'

export default function Profile() {
  const { t, lang, setLanguage, currentLang } = useLanguage()
  const { user } = useAuth()

  if (!user) return <Navigate to="/login" />

  return (
    <div style={{ padding: '40px 0' }}>
      <div className="container" style={{ maxWidth: 680 }}>
        <h1 style={{ fontSize: 24, fontWeight: 700, marginBottom: 28 }}>{t('nav.profile')}</h1>

        {/* Profile card */}
        <div className="card" style={{ padding: 28, marginBottom: 20 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 20, marginBottom: 24 }}>
            <div style={{
              width: 72, height: 72, borderRadius: '50%',
              background: 'linear-gradient(135deg, #4f46e5, #7c3aed)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              color: '#fff', fontSize: 28, fontWeight: 700, flexShrink: 0
            }}>
              {user.name?.[0]?.toUpperCase()}
            </div>
            <div>
              <h2 style={{ fontSize: 20, fontWeight: 600 }}>{user.name}</h2>
              <p className="text-secondary text-sm">{user.email}</p>
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
            {[
              ['📧', 'Email', user.email],
              ['🌐', t('profile' in t ? 'profile.preferred_language' : 'nav.language'), currentLang.native + ' ' + currentLang.flag],
              ['✅', 'French Verified', user.french_verified ? '✅ Yes' : '❌ No'],
              ['🔒', 'Account', 'Active'],
            ].map(([icon, label, val]) => (
              <div key={label} style={{ background: 'var(--bg-secondary)', borderRadius: 'var(--radius)', padding: '12px 16px' }}>
                <p className="text-xs text-secondary" style={{ marginBottom: 4 }}>{icon} {label}</p>
                <p style={{ fontSize: 14, fontWeight: 500 }}>{val}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Language Preference */}
        <div className="card" style={{ padding: 28 }}>
          <h3 style={{ fontSize: 16, fontWeight: 600, marginBottom: 16 }}>{t('nav.language')} Preferences</h3>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 10 }}>
            {LANGUAGES.map(l => (
              <button
                key={l.code}
                onClick={() => setLanguage(l.code)}
                style={{
                  padding: '12px', borderRadius: 'var(--radius)',
                  border: `2px solid ${l.code === lang ? 'var(--primary)' : 'var(--border)'}`,
                  background: l.code === lang ? 'var(--primary-light)' : '#fff',
                  cursor: 'pointer', textAlign: 'center', transition: 'all 0.15s',
                  color: l.code === lang ? 'var(--primary)' : 'var(--text)'
                }}
              >
                <div style={{ fontSize: 24, marginBottom: 4 }}>{l.flag}</div>
                <div style={{ fontSize: 12, fontWeight: 500 }}>{l.native}</div>
                {l.requiresOtp && l.code !== lang && (
                  <div style={{ fontSize: 9, color: '#92400e', background: '#fef3c7', borderRadius: 3, padding: '1px 4px', marginTop: 4 }}>OTP</div>
                )}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
