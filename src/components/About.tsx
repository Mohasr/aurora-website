import { useLang } from '../i18n/LanguageContext'
import { Reveal } from './Reveal'
import { Icon } from './Icon'
import { SectionHead } from './ui'

const PILLAR_ICONS = ['shield', 'moon', 'palette'] as const

export function About() {
  const { t } = useLang()

  return (
    <section className="section about" id="about" aria-labelledby="about-title">
      <div className="container">
        <SectionHead titleId="about-title" eyebrow={t.about.eyebrow} title={t.about.title} />

        <div className="about-grid">
          <Reveal className="about-lead">
            <p>{t.about.lead}</p>
          </Reveal>
          <Reveal className="about-side" delay={100}>
            <span className="about-side-mark" aria-hidden="true">
              <Icon name="hardDrive" size={22} />
            </span>
            <p>{t.about.body}</p>
          </Reveal>
        </div>

        <Reveal delay={80}>
          <dl className="stats-band">
            {t.about.stats.map((stat) => (
              <div className="stat" key={stat.label}>
                <dt className="stat-label">{stat.label}</dt>
                <dd className="stat-value">{stat.value}</dd>
              </div>
            ))}
          </dl>
        </Reveal>

        <ul className="pillars" aria-label={t.about.pillarsAria}>
          {t.about.pillars.map((pillar, index) => (
            <Reveal as="li" className="pillar" key={pillar.title} delay={index * 90}>
              <span className="pillar-icon" aria-hidden="true">
                <Icon name={PILLAR_ICONS[index] ?? 'sparkles'} size={22} />
              </span>
              <h3>{pillar.title}</h3>
              <p>{pillar.body}</p>
            </Reveal>
          ))}
        </ul>
      </div>
    </section>
  )
}
