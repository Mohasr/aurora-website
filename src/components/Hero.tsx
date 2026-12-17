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
        <div className="hero-aurora hero-aurora-a" />
        <div className="hero-aurora hero-aurora-b" />
        <div className="hero-aurora hero-aurora-c" />
        <div className="hero-iris">
          <LensRings className="hero-rings" size={1080} />
        </div>
        <div className="hero-grid" />
        <div className="hero-floor" />
      </div>

      <div className="container hero-inner">
        <Reveal>
          <p className="hero-badge">
            <span className="pulse-dot" aria-hidden="true" />
            {t.hero.badge}
          </p>
        </Reveal>

        <Reveal delay={70}>
          <h1 className="hero-title" id="hero-title">
            {t.hero.titleA}
            <span className="grad-text">{t.hero.titleGrad}</span>
            {t.hero.titleB}
          </h1>
        </Reveal>

        <Reveal delay={140}>
          <p className="hero-sub">{t.hero.sub}</p>
        </Reveal>

        <Reveal delay={210}>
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

        <Reveal delay={280}>
          <ul className="hero-meta">
            {t.hero.meta.map((item) => (
              <li key={item}>
                <Icon name="check" size={13} />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </Reveal>
      </div>

      <Reveal delay={340} className="hero-stage-wrap">
        <div className="container container-stage">
          <HeroStage />
        </div>
      </Reveal>
    </section>
  )
}
