import React, { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react'
import { apiFetch } from '../api'

export const LANGUAGES = [
  { code: 'en', label: 'English',    native: 'English',   flag: '🇺🇸' },
  { code: 'es', label: 'Spanish',    native: 'Español',   flag: '🇪🇸' },
  { code: 'hi', label: 'Hindi',      native: 'हिन्दी',     flag: '🇮🇳' },
  { code: 'pt', label: 'Portuguese', native: 'Português', flag: '🇧🇷' },
  { code: 'zh', label: 'Chinese',    native: '中文',        flag: '🇨🇳' },
  { code: 'fr', label: 'French',     native: 'Français',  flag: '🇫🇷', requiresOtp: true },
]

const cache = {}
const LangCtx = createContext(null)

async function loadLang(code) {
  if (cache[code]) return cache[code]
  try {
    const r = await fetch(`/locales/${code}.json`)
    const data = await r.json()
    cache[code] = data
    return data
  } catch {
    return cache['en'] || {}
  }
}

export function LanguageProvider({ children }) {
  const [lang, setLang] = useState('en')
  const [trans, setTrans] = useState({})
  const [loading, setLoading] = useState(true)
  const [frenchVerified, setFrenchVerified] = useState(false)
  const [showOtp, setShowOtp] = useState(false)
  const ready = useRef(false)

  // Load translations when lang changes
  useEffect(() => {
    setLoading(true)
    loadLang(lang).then(d => { setTrans(d); setLoading(false) })
    document.documentElement.lang = lang
  }, [lang])

  // Restore language on mount
  useEffect(() => {
    if (ready.current) return
    ready.current = true
    const token = localStorage.getItem('token')
    if (token) {
      apiFetch('/api/language/status', { headers: { Authorization: `Bearer ${token}` } })
        .then(r => r.json())
        .then(d => {
          if (d.success) {
            setFrenchVerified(d.french_verified)
            setLang(d.preferred_language || 'en')
          }
        })
        .catch(() => {
          const saved = localStorage.getItem('lang')
          if (saved) setLang(saved)
        })
    } else {
      const saved = localStorage.getItem('lang')
      if (saved) setLang(saved)
    }
  }, [])

  const t = useCallback((key, params = {}) => {
    const parts = key.split('.')
    let v = trans
    for (const p of parts) { if (v == null) break; v = v[p] }
    if (typeof v !== 'string') return key
    return v.replace(/\{\{(\w+)\}\}/g, (_, k) => params[k] ?? `{{${k}}}`)
  }, [trans])

  const applyLang = useCallback((code) => {
    setLang(code)
    localStorage.setItem('lang', code)
  }, [])

  const saveLangBackend = useCallback(async (code) => {
    const token = localStorage.getItem('token')
    if (!token) return
    try {
      await fetch('/api/language/save', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ language: code })
      })
    } catch {}
  }, [])

  const setLanguage = useCallback(async (code) => {
    if (code === 'fr') {
      if (frenchVerified) { applyLang('fr'); return }
      // Send OTP then show modal
      const token = localStorage.getItem('token')
      if (!token) { alert('Please login first to switch to French.'); return }
      setShowOtp(true)
      return
    }
    applyLang(code)
    saveLangBackend(code)
  }, [frenchVerified, applyLang, saveLangBackend])

  const onFrenchOk = useCallback(() => {
    setFrenchVerified(true)
    setShowOtp(false)
    applyLang('fr')
  }, [applyLang])

  return (
    <LangCtx.Provider value={{
      lang, t, setLanguage, loading, frenchVerified, setFrenchVerified,
      showOtp, setShowOtp, onFrenchOk, applyLang,
      languages: LANGUAGES,
      currentLang: LANGUAGES.find(l => l.code === lang) || LANGUAGES[0]
    }}>
      {children}
    </LangCtx.Provider>
  )
}

export const useLanguage = () => {
  const ctx = useContext(LangCtx)
  if (!ctx) throw new Error('useLanguage must be used inside LanguageProvider')
  return ctx
}
