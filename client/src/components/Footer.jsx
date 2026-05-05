import React from 'react'
import { Link } from 'react-router-dom'
import { useLanguage } from '../context/LanguageContext'

export default function Footer() {
  const { t } = useLanguage()
  return (
    <footer style={{ background: 'var(--bg-secondary)', borderTop: '1px solid var(--border)', padding: '32px 0', marginTop: 'auto' }}>
      <div className="container">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 16 }}>
          <span style={{ fontWeight: 700, color: 'var(--primary)', fontSize: 16 }}>🎓 InternHub</span>
          <div style={{ display: 'flex', gap: 24, fontSize: 13, color: 'var(--text-secondary)', flexWrap: 'wrap' }}>
            <Link to="#" style={{ color: 'var(--text-secondary)' }}>{t('footer.about')}</Link>
            <Link to="#" style={{ color: 'var(--text-secondary)' }}>{t('footer.contact')}</Link>
            <Link to="#" style={{ color: 'var(--text-secondary)' }}>{t('footer.privacy')}</Link>
            <Link to="#" style={{ color: 'var(--text-secondary)' }}>{t('footer.terms')}</Link>
          </div>
          <p style={{ fontSize: 12, color: 'var(--text-light)' }}>
            {t('footer.copyright', { year: new Date().getFullYear() })}
          </p>
        </div>
      </div>
    </footer>
  )
}
