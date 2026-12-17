import type { IconName } from './Icon'
import { Icon } from './Icon'
import { Reveal } from './Reveal'
import { useLang } from '../i18n/LanguageContext'
import type { StageId } from '../i18n/copy'
import { cx } from '../lib/cx'

const WORLD_ICONS: Record<StageId, IconName> = {
  games: 'gamepad',
  music: 'music',
  podcasts: 'podcast',
  books: 'book'
}

const PILLAR_ICONS: IconName[] = ['moon', 'sliders', 'globe']

export function About() {
  const { t } = useLang()
  const a = t.about

  return (
    <section className="section about" id="about" aria-labelledby="about-title">
      <div className="container">
        <div className="about-top">
          <div className="about-head">
            <Reveal>
              <p className="eyebrow">{a.eyebrow}</p>
            </Reveal>
            <Reveal delay={70}>
              <h2 id="about-title" className="section-title">
                {a.title}
              </h2>
            </Reveal>
          </div>
          <Reveal className="about-lead" delay={140}>
            <p>{a.lead}</p>
          </Reveal>
        </div>

        <ul className="worlds" aria-label={a.worldsAria}>
          {a.worlds.map((world, index) => (
            <Reveal as="li" key={world.id} delay={index * 70} className={cx('world', `tone-${world.id}`)}>
              <div className="world-top">
                <span className="world-icon" aria-hidden="true">
                  <Icon name={WORLD_ICONS[world.id]} size={20} />
                </span>
                <span className="world-num" aria-hidden="true">
                  {String(index + 1).padStart(2, '0')}
                </span>
              </div>
              <h3>
                <span className="world-dot" aria-hidden="true" />
                {world.label}
              </h3>
              <p className="world-tagline">{world.tagline}</p>
              <p className="world-body">{world.body}</p>
            </Reveal>
          ))}
        </ul>

        <div className="about-lower">
          <Reveal className="local-card" delay={40}>
            <div className="local-head">
              <span className="local-icon" aria-hidden="true">
                <Icon name="hardDrive" size={22} />
              </span>
              <div>
                <p className="local-title">{a.localTitle}</p>
                <p className="local-body">{a.body}</p>
              </div>
            </div>
            <ul className="local-chips">
              {a.localChips.map((chip) => (
                <li key={chip}>
                  <Icon name="check" size={13} />
                  <span>{chip}</span>
                </li>
              ))}
            </ul>
          </Reveal>

          <ul className="principles-list" aria-label={a.pillarsAria}>
            {a.pillars.map((pillar, index) => (
              <Reveal as="li" className="principle-row" key={pillar.title} delay={80 + index * 70}>
                <span className="principle-row-icon" aria-hidden="true">
                  <Icon name={PILLAR_ICONS[index] ?? 'sparkles'} size={19} />
                </span>
                <div>
                  <h3>{pillar.title}</h3>
                  <p>{pillar.body}</p>
                </div>
              </Reveal>
            ))}
          </ul>
        </div>

        <Reveal delay={60}>
          <dl className="stats-band">
            {a.stats.map((stat) => (
              <div className="stat" key={stat.label}>
                <dt className="stat-label">{stat.label}</dt>
                <dd className="stat-value">{stat.value}</dd>
              </div>
            ))}
          </dl>
        </Reveal>
      </div>
    </section>
  )
}
