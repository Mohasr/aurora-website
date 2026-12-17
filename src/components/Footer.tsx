import { GITHUB_URL } from '../i18n/copy'
import { useLang } from '../i18n/LanguageContext'
import { Icon } from './Icon'
import { BrandMark } from './ui'

export function Footer() {
  const { t } = useLang()
  const f = t.footer

  return (
    <footer className="site-footer">
      <div className="container">
        <div className="footer-grid">
          <div className="footer-brand">
            <a href="#top" className="brand" aria-label={t.header.home}>
              <BrandMark size={36} />
              <span className="brand-word">AURORA</span>
            </a>
            <p className="footer-blurb">{f.blurb}</p>
            <a className="footer-github" href={GITHUB_URL} target="_blank" rel="noopener noreferrer">
              <Icon name="github" size={17} />
              <span>{f.githubLabel}</span>
              <Icon name="arrowUpRight" size={14} className="icon-directional" />
            </a>
          </div>

          <nav className="footer-col" aria-label={f.exploreTitle}>
            <h3>{f.exploreTitle}</h3>
            <ul>
              {f.explore.map((link) => (
                <li key={link.href}>
                  <a href={link.href}>{link.label}</a>
                </li>
              ))}
            </ul>
          </nav>

          <nav className="footer-col" aria-label={f.moreTitle}>
            <h3>{f.moreTitle}</h3>
            <ul>
              {f.more.map((link) => (
                <li key={link.href}>
                  <a href={link.href}>{link.label}</a>
                </li>
              ))}
            </ul>
          </nav>
        </div>

        <div className="footer-bottom">
          <p className="footer-legal">{f.legal}</p>
          <p className="footer-copy">{f.copyright}</p>
        </div>
      </div>
      <div className="footer-wordmark" aria-hidden="true" dir="ltr">
        AURORA
      </div>
    </footer>
  )
}
