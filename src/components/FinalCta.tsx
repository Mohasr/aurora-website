import { GITHUB_URL } from '../i18n/copy'
import { useLang } from '../i18n/LanguageContext'
import { Icon } from './Icon'
import { Reveal } from './Reveal'
import { BrandMark, LensRings } from './ui'

export function FinalCta() {
  const { t } = useLang()
  const f = t.final

  return (
    <section className="final" aria-labelledby="final-title">
      <div className="final-bg" aria-hidden="true">
        <div className="final-aurora final-aurora-a" />
        <div className="final-aurora final-aurora-b" />
        <LensRings className="final-rings" size={760} />
      </div>
      <div className="container final-inner">
        <Reveal>
          <div className="final-mark">
            <BrandMark size={60} />
          </div>
        </Reveal>
        <Reveal delay={50}>
          <h2 id="final-title" className="final-title">
            {f.title}
          </h2>
        </Reveal>
        <Reveal delay={90}>
          <p className="final-body">{f.body}</p>
        </Reveal>
        <Reveal delay={170}>
          <div className="final-actions">
            <a className="btn btn-primary btn-lg" href={GITHUB_URL} target="_blank" rel="noopener noreferrer">
              <Icon name="github" size={18} />
              <span>{f.cta}</span>
              <Icon name="arrowUpRight" size={16} className="icon-directional" />
            </a>
            <a className="btn btn-ghost btn-lg" href="#top">
              <Icon name="arrowUp" size={16} />
              <span>{f.secondary}</span>
            </a>
          </div>
        </Reveal>
      </div>
    </section>
  )
}
