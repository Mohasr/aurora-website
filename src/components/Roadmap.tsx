import { useLang } from '../i18n/LanguageContext'
import { cx } from '../lib/cx'
import { Icon, type IconName } from './Icon'
import { Reveal } from './Reveal'
import { SectionHead } from './ui'

const ITEM_ICONS: IconName[] = ['sparkles', 'download', 'smartphone', 'compass']

export function Roadmap() {
  const { t } = useLang()

  return (
    <section className="section roadmap" id="roadmap" aria-labelledby="roadmap-title">
      <div className="container">
        <SectionHead titleId="roadmap-title" eyebrow={t.roadmap.eyebrow} title={t.roadmap.title} lead={t.roadmap.lead} />

        <ol className="roadmap-grid">
          {t.roadmap.items.map((item, index) => (
            <Reveal
              as="li"
              key={item.title}
              delay={index * 80}
              className={cx('road-card', `tone-${item.tone}`, index === 0 && 'is-now')}
            >
              <div className="road-rail" aria-hidden="true">
                <span className="road-node" />
                {index < t.roadmap.items.length - 1 ? <span className="road-line" /> : null}
              </div>
              <div className="road-body">
                <div className="road-top">
                  <span className="road-state">{item.state}</span>
                  <span className="road-icon" aria-hidden="true">
                    <Icon name={ITEM_ICONS[index] ?? 'sparkles'} size={18} />
                  </span>
                </div>
                <h3>{item.title}</h3>
                <p>{item.body}</p>
                <ul className="road-bullets">
                  {item.bullets.map((bullet) => (
                    <li key={bullet}>
                      <Icon name="check" size={13} />
                      <span>{bullet}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </Reveal>
          ))}
        </ol>

        <Reveal delay={80}>
          <p className="roadmap-footnote">
            <Icon name="info" size={15} />
            <span>{t.roadmap.footnote}</span>
          </p>
        </Reveal>
      </div>
    </section>
  )
}
