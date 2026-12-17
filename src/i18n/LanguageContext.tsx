import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { COPY, type Copy, type Lang } from './copy'

interface LangValue {
  lang: Lang
  dir: 'ltr' | 'rtl'
  t: Copy
  setLang: (lang: Lang) => void
  toggle: () => void
}

const STORAGE_KEY = 'aurora-site-lang'
const Ctx = createContext<LangValue | null>(null)

function readInitialLang(): Lang {
  try {
    const q = new URLSearchParams(window.location.search).get('lang')
    if (q === 'ar' || q === 'en') return q
    const saved = window.localStorage.getItem(STORAGE_KEY)
    if (saved === 'ar' || saved === 'en') return saved
  } catch {
    /* storage can be unavailable in hardened browsers */
  }
  return 'en'
}

function applyLang(lang: Lang) {
  const html = document.documentElement
  const dir = lang === 'ar' ? 'rtl' : 'ltr'
  html.lang = lang
  html.dir = dir
  html.dataset.lang = lang
  document.title = COPY[lang].meta.title
  const desc = document.querySelector('meta[name="description"]')
  if (desc) desc.setAttribute('content', COPY[lang].meta.description)
}

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>(() => readInitialLang())

  useEffect(() => {
    applyLang(lang)
  }, [lang])

  const setLang = useCallback((next: Lang) => {
    setLangState(next)
    try {
      window.localStorage.setItem(STORAGE_KEY, next)
      // Drop a one-off ?lang= override so the toggle stays in control.
      if (new URLSearchParams(window.location.search).has('lang')) {
        window.history.replaceState(null, '', window.location.pathname + window.location.hash)
      }
    } catch {
      /* ignore */
    }
  }, [])

  const toggle = useCallback(() => setLang(lang === 'en' ? 'ar' : 'en'), [lang, setLang])

  const value = useMemo<LangValue>(
    () => ({ lang, dir: lang === 'ar' ? 'rtl' : 'ltr', t: COPY[lang], setLang, toggle }),
    [lang, setLang, toggle]
  )

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

export function useLang(): LangValue {
  const value = useContext(Ctx)
  if (!value) throw new Error('useLang must be used inside <LanguageProvider>')
  return value
}
