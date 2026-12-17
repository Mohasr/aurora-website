import { GITHUB_URL } from '../i18n/copy'
import { useLang } from '../i18n/LanguageContext'
import { Icon } from './Icon'
import { Reveal } from './Reveal'
import { BrandMark, LensRings } from './ui'

export function Download() {
  const { t } = useLang()
  const d = t.download

  return (
    <section className="section download" id="download" aria-labelledby="download-title">
      <div className="container">
        <Reveal className="download-panel">
          <div className="download-glow" aria-hidden="true" />
          <LensRings className="download-rings" size={620} />

          <div className="download-copy">
            <p className="eyebrow">{d.eyebrow}</p>
            <h2 id="download-title" className="section-title">
              {d.title}
            </h2>
            <p className="section-lead">{d.body}</p>

            <h3 className="download-subtitle">{d.expectTitle}</h3>
            <ul className="download-list">
              {d.bullets.map((bullet) => (
                <li key={bullet}>
                  <span className="check-dot" aria-hidden="true">
                    <Icon name="check" size={13} />
                  </span>
                  <span>{bullet}</span>
                </li>
              ))}
            </ul>

            <div className="download-actions">
              <a className="btn btn-primary btn-lg" href={GITHUB_URL} target="_blank" rel="noopener noreferrer">
                <Icon name="github" size={18} />
                <span>{d.primary}</span>
                <Icon name="arrowUpRight" size={16} className="icon-directional" />
              </a>
              <a className="btn btn-ghost btn-lg" href="#top">
                <Icon name="arrowUp" size={16} />
                <span>{d.secondary}</span>
              </a>
            </div>
            <p className="download-fine">
              <Icon name="info" size={14} />
              <span>{d.fine}</span>
            </p>
          </div>

          <aside className="release-card" aria-label={d.cardTitle}>
            <div className="release-head">
              <BrandMark size={56} />
              <div>
                <p className="release-title">{d.cardTitle}</p>
                <p className="release-sub">{d.cardSub}</p>
              </div>
            </div>

            <div className="release-status" role="status">
              <span className="pulse-dot" aria-hidden="true" />
              <span className="release-status-text">{d.status}</span>
              <Icon name="clock" size={18} />
            </div>

            <dl className="release-rows">
              {d.rows.map((row) => (
                <div className="release-row" key={row.label}>
                  <dt>{row.label}</dt>
                  <dd>{row.value}</dd>
                </div>
              ))}
            </dl>

            <p className="release-note">
              <Icon name="lock" size={14} />
              <span>{d.cardNote}</span>
            </p>
          </aside>
        </Reveal>
      </div>
    </section>
  )
}
