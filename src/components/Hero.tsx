import { useLang } from '../i18n/LanguageContext'
import { HeroStage } from './HeroStage'
import { Icon } from './Icon'
import { Reveal } from './Reveal'
import { LensRings } from './ui'

export function Hero() {
  const { t } = useLang()

  return (
    <section className="hero" id="top" aria-labelledby="hero-title">
      <div className="hero-bg" aria-hidden="true">
        <div className="hero-blob hero-blob-a" />
        <div className="hero-blob hero-blob-b" />
        <div className="hero-blob hero-blob-c" />
        <LensRings className="hero-rings" size={860} />
        <div className="hero-grid" />
      </div>

      <div className="container hero-inner">
        <Reveal>
          <p className="hero-badge">
            <span className="pulse-dot" aria-hidden="true" />
            {t.hero.badge}
          </p>
        </Reveal>

        <Reveal delay={80}>
          <h1 className="hero-title" id="hero-title">
            {t.hero.titleA}
            <span className="grad-text">{t.hero.titleGrad}</span>
            {t.hero.titleB}
          </h1>
        </Reveal>

        <Reveal delay={160}>
          <p className="hero-sub">{t.hero.sub}</p>
        </Reveal>

        <Reveal delay={230}>
          <div className="hero-ctas">
            <a className="btn btn-primary btn-lg" href="#gallery">
              <Icon name="play" size={15} />
              <span>{t.hero.ctaPrimary}</span>
            </a>
            <a className="btn btn-ghost btn-lg" href="#download">
              <span className="pulse-dot" aria-hidden="true" />
              <span>{t.hero.ctaSecondary}</span>
              <Icon name="arrowDown" size={16} />
            </a>
          </div>
        </Reveal>

        <Reveal delay={300}>
          <ul className="hero-meta">
            {t.hero.meta.map((item) => (
              <li key={item}>
                <Icon name="check" size={14} />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </Reveal>

        <Reveal delay={380} className="hero-stage-wrap">
          <HeroStage />
        </Reveal>
      </div>
    </section>
  )
}
