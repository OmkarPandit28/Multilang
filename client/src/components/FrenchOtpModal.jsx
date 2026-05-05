import React, { useState, useEffect, useRef, useCallback } from 'react'
import { useLanguage } from '../context/LanguageContext'
import { useToast } from './Toast'

const OTP_LEN = 6
const COOLDOWN = 60

export default function FrenchOtpModal() {
  const { t, showOtp, setShowOtp, onFrenchOk } = useLanguage()
  const { show } = useToast()
  const [otp, setOtp] = useState(Array(OTP_LEN).fill(''))
  const [masked, setMasked] = useState('')
  const [status, setStatus] = useState('idle') // idle | loading | verifying | success
  const [error, setError] = useState('')
  const [timer, setTimer] = useState(0)
  const [attempts, setAttempts] = useState(5)
  const inputRefs = useRef([])
  const timerRef = useRef(null)

  const startTimer = () => {
    setTimer(COOLDOWN)
    clearInterval(timerRef.current)
    timerRef.current = setInterval(() => {
      setTimer(s => { if (s <= 1) { clearInterval(timerRef.current); return 0 } return s - 1 })
    }, 1000)
  }

  const sendOtp = useCallback(async () => {
    setStatus('loading')
    setError('')
    try {
      const token = localStorage.getItem('token')
      const r = await fetch('/api/language/send-otp', {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` }
      })
      const d = await r.json()
      if (d.success) {
        if (d.alreadyVerified) { onFrenchOk(); return }
        setMasked(d.maskedEmail || '')
        startTimer()
        setStatus('idle')
        setTimeout(() => inputRefs.current[0]?.focus(), 100)
      } else {
        setError(d.error || 'Failed to send OTP')
        setStatus('idle')
      }
    } catch {
      setError('Network error. Try again.')
      setStatus('idle')
    }
  }, [onFrenchOk])

  useEffect(() => {
    if (showOtp) {
      setOtp(Array(OTP_LEN).fill(''))
      setError('')
      setStatus('idle')
      sendOtp()
    }
    return () => clearInterval(timerRef.current)
  }, [showOtp])

  const verify = useCallback(async (code) => {
    setStatus('verifying')
    setError('')
    try {
      const token = localStorage.getItem('token')
      const r = await fetch('/api/language/verify-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ otp: code })
      })
      const d = await r.json()
      if (d.success) {
        setStatus('success')
        show(t('otp.success'), 'success')
        setTimeout(() => onFrenchOk(), 1000)
      } else {
        setStatus('idle')
        setAttempts(d.remainingAttempts ?? attempts - 1)
        if (d.code === 'MAX_ATTEMPTS') setError(t('otp.error_attempts'))
        else if (d.code === 'OTP_NOT_FOUND') setError(t('otp.error_expired'))
        else setError(t('otp.error_invalid'))
        setOtp(Array(OTP_LEN).fill(''))
        setTimeout(() => inputRefs.current[0]?.focus(), 50)
      }
    } catch {
      setStatus('idle')
      setError('Network error.')
    }
  }, [t, onFrenchOk, show])

  const onChange = (i, val) => {
    if (!/^\d*$/.test(val)) return
    const n = [...otp]; n[i] = val.slice(-1); setOtp(n); setError('')
    if (val && i < OTP_LEN - 1) inputRefs.current[i + 1]?.focus()
    if (val) {
      const filled = n.filter(Boolean)
      if (filled.length === OTP_LEN) verify(n.join(''))
    }
  }

  const onKeyDown = (i, e) => {
    if (e.key === 'Backspace' && !otp[i] && i > 0) inputRefs.current[i - 1]?.focus()
    if (e.key === 'ArrowLeft' && i > 0) inputRefs.current[i - 1]?.focus()
    if (e.key === 'ArrowRight' && i < OTP_LEN - 1) inputRefs.current[i + 1]?.focus()
  }

  const onPaste = (e) => {
    e.preventDefault()
    const pasted = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, OTP_LEN)
    if (!pasted) return
    const n = Array(OTP_LEN).fill('')
    for (let i = 0; i < pasted.length; i++) n[i] = pasted[i]
    setOtp(n)
    inputRefs.current[Math.min(pasted.length, OTP_LEN - 1)]?.focus()
    if (pasted.length === OTP_LEN) verify(pasted)
  }

  if (!showOtp) return null

  const verifying = status === 'verifying'
  const loading = status === 'loading'
  const success = status === 'success'

  return (
    <div className="modal-overlay" onClick={e => { if (e.target === e.currentTarget) setShowOtp(false) }}>
      <div className="modal">
        {/* Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 20 }}>
          <div>
            <div style={{ fontSize: 32, marginBottom: 8 }}>🇫🇷</div>
            <h2 style={{ fontSize: 20, fontWeight: 600, marginBottom: 4 }}>{t('otp.title')}</h2>
            {masked && <p className="text-sm text-secondary">{t('otp.subtitle', { email: masked })}</p>}
          </div>
          <button onClick={() => setShowOtp(false)} style={{ background: 'none', border: 'none', fontSize: 22, cursor: 'pointer', color: 'var(--text-secondary)', lineHeight: 1 }}>×</button>
        </div>

        {/* Security note */}
        <div style={{ background: '#fffbeb', border: '1px solid #fde68a', borderRadius: 'var(--radius)', padding: '10px 14px', marginBottom: 24, fontSize: 13, color: '#92400e' }}>
          🔒 {t('otp.security_note')}
        </div>

        {loading && (
          <div className="flex-center" style={{ padding: '32px 0', gap: 12, color: 'var(--text-secondary)' }}>
            <div className="spinner" style={{ borderTopColor: 'var(--primary)', borderColor: 'rgba(79,70,229,0.2)' }} />
            <span>{t('status.sending')}</span>
          </div>
        )}

        {success && (
          <div className="flex-center" style={{ flexDirection: 'column', padding: '24px 0', gap: 12 }}>
            <div style={{ fontSize: 48 }}>✅</div>
            <p style={{ fontWeight: 600, color: 'var(--success)', fontSize: 16 }}>{t('otp.success')}</p>
          </div>
        )}

        {!loading && !success && (
          <>
            {/* OTP boxes */}
            <label className="text-sm font-medium" style={{ display: 'block', marginBottom: 10 }}>{t('otp.label')}</label>
            <div style={{ display: 'flex', gap: 10, marginBottom: 16 }} onPaste={onPaste}>
              {otp.map((d, i) => (
                <input
                  key={i}
                  ref={el => inputRefs.current[i] = el}
                  type="text" inputMode="numeric" maxLength={1} value={d}
                  onChange={e => onChange(i, e.target.value)}
                  onKeyDown={e => onKeyDown(i, e)}
                  disabled={verifying}
                  style={{
                    width: 48, height: 56, textAlign: 'center', fontSize: 22, fontWeight: 600,
                    border: `2px solid ${error ? 'var(--danger)' : d ? 'var(--primary)' : 'var(--border)'}`,
                    borderRadius: 'var(--radius)', background: verifying ? 'var(--bg-secondary)' : '#fff',
                    transition: 'border-color 0.15s', outline: 'none', color: 'var(--text)'
                  }}
                />
              ))}
            </div>

            {error && (
              <p className="text-sm text-danger" style={{ marginBottom: 12 }}>
                {error}
                {attempts > 0 && attempts < 5 && <span className="text-secondary"> ({attempts} left)</span>}
              </p>
            )}

            <button
              className="btn btn-primary btn-full"
              disabled={otp.filter(Boolean).length < OTP_LEN || verifying}
              onClick={() => verify(otp.join(''))}
              style={{ marginBottom: 12 }}
            >
              {verifying ? <><div className="spinner" /> {t('status.verifying')}</> : t('otp.verify')}
            </button>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <button
                onClick={sendOtp}
                disabled={timer > 0 || loading}
                style={{ background: 'none', border: 'none', cursor: timer > 0 ? 'default' : 'pointer', fontSize: 13, color: timer > 0 ? 'var(--text-light)' : 'var(--primary)' }}
              >
                {timer > 0 ? t('otp.resend_timer', { n: timer }) : t('otp.resend')}
              </button>
              <button onClick={() => setShowOtp(false)} style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: 13, color: 'var(--text-secondary)' }}>
                {t('otp.cancel')}
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  )
}
