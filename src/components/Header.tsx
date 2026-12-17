import { useEffect, useState } from 'react'
import { useLang } from '../i18n/LanguageContext'
import { GITHUB_URL } from '../i18n/copy'
import { cx } from '../lib/cx'
import { Icon } from './Icon'
import { BrandMark } from './ui'

const SECTIONS = ['about', 'features', 'gallery', 'rewind', 'design', 'roadmap', 'faq'] as const
type SectionId = (typeof SECTIONS)[number]

export function Header() {
  const { t, toggle, lang } = useLang()
  const [scrolled, setScrolled] = useState(false)
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState<SectionId | null>(null)

  // Elevated header once the page leaves the top.
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  // Lightweight scroll-spy for the primary navigation.
  useEffect(() => {
    if (typeof IntersectionObserver === 'undefined') return
    const visible = new Map<string, boolean>()
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) visible.set(entry.target.id, entry.isIntersecting)
        const current = SECTIONS.find((id) => visible.get(id))
        setActive(current ?? null)
      },
      { rootMargin: '-42% 0px -52% 0px', threshold: 0 }
    )
    for (const id of SECTIONS) {
      const el = document.getElementById(id)
      if (el) io.observe(el)
    }
    return () => io.disconnect()
  }, [])

  // Mobile sheet: lock scroll, close on Escape, close on resize to desktop.
  useEffect(() => {
    if (!open) return
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false)
    }
    const mq = window.matchMedia('(min-width: 1100px)')
    const onMq = () => {
      if (mq.matches) setOpen(false)
    }
    window.addEventListener('keydown', onKey)
    mq.addEventListener('change', onMq)
    return () => {
      document.body.style.overflow = prev
      window.removeEventListener('keydown', onKey)
      mq.removeEventListener('change', onMq)
    }
  }, [open])

  useEffect(() => {
    setOpen(false)
  }, [lang])

  return (
    <header className={cx('site-header', scrolled && 'is-scrolled', open && 'is-open')}>
      <div className="container header-inner">
        <a href="#top" className="brand" aria-label={t.header.home}>
          <BrandMark size={34} />
          <span className="brand-word">AURORA</span>
        </a>

        <nav className="desktop-nav" aria-label={t.navAria}>
          {SECTIONS.map((id) => (
            <a key={id} href={`#${id}`} className={cx('nav-link', active === id && 'is-active')}>
              {t.nav[id]}
            </a>
          ))}
        </nav>

        <div className="header-actions">
          <button type="button" className="lang-btn" onClick={toggle} aria-label={t.header.switchLangAria}>
            <Icon name="globe" size={15} />
            <span>{t.header.switchLang}</span>
          </button>
          <a
            className="icon-btn header-github"
            href={GITHUB_URL}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={t.header.githubAria}
          >
            <Icon name="github" size={18} />
          </a>
          <a className="btn btn-primary btn-sm header-cta" href="#download">
            <span className="pulse-dot" aria-hidden="true" />
            {t.header.comingSoon}
          </a>
          <button
            type="button"
            className="icon-btn menu-btn"
            aria-label={open ? t.header.closeMenu : t.header.menu}
            aria-expanded={open}
            aria-controls="mobile-menu"
            onClick={() => setOpen((v) => !v)}
          >
            <Icon name={open ? 'close' : 'menu'} size={20} />
          </button>
        </div>
      </div>

      <div id="mobile-menu" className={cx('mobile-menu', open && 'is-open')} aria-hidden={!open} inert={!open}>
        <nav className="mobile-nav" aria-label={t.navAria}>
          {SECTIONS.map((id, index) => (
            <a
              key={id}
              href={`#${id}`}
              className="mobile-link"
              style={{ transitionDelay: open ? `${60 + index * 35}ms` : '0ms' }}
              onClick={() => setOpen(false)}
            >
              <span className="mobile-link-num">{String(index + 1).padStart(2, '0')}</span>
              <span>{t.nav[id]}</span>
              <Icon name="arrowRight" size={18} className="icon-directional mobile-link-arrow" />
            </a>
          ))}
        </nav>
        <div className="mobile-menu-foot">
          <a className="btn btn-primary" href="#download" onClick={() => setOpen(false)}>
            <span className="pulse-dot" aria-hidden="true" />
            {t.hero.ctaSecondary}
          </a>
          <div className="mobile-menu-links">
            <button type="button" className="lang-btn" onClick={toggle} aria-label={t.header.switchLangAria}>
              <Icon name="globe" size={15} />
              <span>{t.header.switchLang}</span>
            </button>
            <a className="btn btn-ghost btn-sm" href={GITHUB_URL} target="_blank" rel="noopener noreferrer">
              <Icon name="github" size={16} />
              <span>GitHub</span>
            </a>
          </div>
        </div>
      </div>
    </header>
  )
}
