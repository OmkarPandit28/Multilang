import React, { useState, useRef, useEffect } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { useLanguage } from '../context/LanguageContext'
import { useAuth } from '../context/AuthContext'
import { useToast } from './Toast'

export default function Navbar() {
  const { t, lang, setLanguage, languages, currentLang } = useLanguage()
  const { user, logout } = useAuth()
  const { show } = useToast()
  const navigate = useNavigate()
  const location = useLocation()
  const [dropOpen, setDropOpen] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const dropRef = useRef(null)

  useEffect(() => {
    const fn = (e) => { if (dropRef.current && !dropRef.current.contains(e.target)) setDropOpen(false) }
    document.addEventListener('mousedown', fn)
    return () => document.removeEventListener('mousedown', fn)
  }, [])

  const handleLogout = () => {
    logout()
    show(t('alerts.logout_success'), 'success')
    navigate('/')
  }

  const handleLang = (code) => {
    setDropOpen(false)
    setLanguage(code)
  }

  const isActive = (path) => location.pathname === path

  return (
    <nav style={{
      position: 'sticky', top: 0, zIndex: 100,
      background: '#fff', borderBottom: '1px solid var(--border)',
      boxShadow: '0 1px 3px rgba(0,0,0,0.05)'
    }}>
      <div className="container" style={{ height: 60, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        {/* Logo */}
        <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: 8, fontWeight: 700, fontSize: 18, color: 'var(--primary)' }}>
          🎓 InternHub
        </Link>

        {/* Desktop nav */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <Link to="/" className="btn btn-ghost btn-sm" style={{ color: isActive('/') ? 'var(--primary)' : undefined }}>
            {t('nav.home')}
          </Link>
          <Link to="/internships" className="btn btn-ghost btn-sm" style={{ color: isActive('/internships') ? 'var(--primary)' : undefined }}>
            {t('nav.internships')}
          </Link>
          {user && (
            <Link to="/profile" className="btn btn-ghost btn-sm" style={{ color: isActive('/profile') ? 'var(--primary)' : undefined }}>
              {t('nav.profile')}
            </Link>
          )}

          {/* Language Switcher */}
          <div ref={dropRef} style={{ position: 'relative' }}>
            <button
              className="btn btn-secondary btn-sm"
              onClick={() => setDropOpen(o => !o)}
              style={{ gap: 6 }}
              title={t('nav.language')}
            >
              <span>{currentLang.flag}</span>
              <span>{currentLang.native}</span>
              <span style={{ fontSize: 10, opacity: 0.6 }}>▼</span>
            </button>
            {dropOpen && (
              <div style={{
                position: 'absolute', top: 'calc(100% + 6px)', right: 0,
                background: '#fff', border: '1px solid var(--border)',
                borderRadius: 'var(--radius-lg)', boxShadow: 'var(--shadow-lg)',
                minWidth: 190, overflow: 'hidden', zIndex: 200
              }}>
                {languages.map(l => (
                  <button
                    key={l.code}
                    onClick={() => handleLang(l.code)}
                    style={{
                      width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                      padding: '10px 14px', background: l.code === lang ? 'var(--primary-light)' : 'transparent',
                      border: 'none', cursor: 'pointer', fontSize: 14, textAlign: 'left',
                      color: l.code === lang ? 'var(--primary)' : 'var(--text)',
                      borderBottom: '1px solid var(--border)',
                      transition: 'background 0.1s'
                    }}
                    onMouseEnter={e => { if (l.code !== lang) e.currentTarget.style.background = 'var(--bg-secondary)' }}
                    onMouseLeave={e => { if (l.code !== lang) e.currentTarget.style.background = 'transparent' }}
                  >
                    <span style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <span style={{ fontSize: 18 }}>{l.flag}</span>
                      <span>{l.native}</span>
                    </span>
                    <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                      {l.requiresOtp && l.code !== lang && (
                        <span style={{ fontSize: 9, background: '#fef3c7', color: '#92400e', padding: '1px 5px', borderRadius: 4, fontWeight: 600 }}>
                          OTP
                        </span>
                      )}
                      {l.code === lang && <span style={{ color: 'var(--success)', fontWeight: 700 }}>✓</span>}
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Auth buttons */}
          {user ? (
            <button className="btn btn-ghost btn-sm" onClick={handleLogout}>
              {t('nav.logout')}
            </button>
          ) : (
            <>
              <Link to="/login" className="btn btn-ghost btn-sm">{t('nav.login')}</Link>
              <Link to="/register" className="btn btn-primary btn-sm">{t('nav.register')}</Link>
            </>
          )}
        </div>
      </div>
    </nav>
  )
}
