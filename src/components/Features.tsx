import { useLang } from '../i18n/LanguageContext'
import { cx } from '../lib/cx'
import { Icon } from './Icon'
import { Reveal } from './Reveal'
import { SectionHead } from './ui'

export function Features() {
  const { t } = useLang()

  return (
    <section className="section features" id="features" aria-labelledby="features-title">
      <div className="container">
        <SectionHead titleId="features-title" eyebrow={t.features.eyebrow} title={t.features.title} lead={t.features.lead} />

        <div className="bento">
          {t.features.cards.map((card, index) => (
            <Reveal
              as="article"
              key={card.id}
              delay={(index % 3) * 70}
              className={cx('feature-card', `tone-${card.tint}`, card.wide && 'is-wide', `feature-${card.id}`)}
            >
              <div className="feature-card-glow" aria-hidden="true" />
              <div className="feature-card-top">
                <span className="feature-icon" aria-hidden="true">
                  <Icon name={card.icon} size={22} />
                </span>
                <span className="feature-index" aria-hidden="true">
                  {String(index + 1).padStart(2, '0')}
                </span>
              </div>
              <h3>{card.title}</h3>
              <p>{card.body}</p>
              {card.chips ? (
                <ul className="feature-chips">
                  {card.chips.map((chip) => (
                    <li key={chip}>{chip}</li>
                  ))}
                </ul>
              ) : null}
              {card.link ? (
                <a className="text-link feature-link" href={card.link.href}>
                  <span>{card.link.label}</span>
                  <Icon name="arrowDown" size={15} />
                </a>
              ) : null}
            </Reveal>
          ))}
        </div>

        <Reveal className="also" delay={60}>
          <h3 className="also-title">{t.features.alsoTitle}</h3>
          <ul className="also-list">
            {t.features.also.map((item) => (
              <li key={item}>
                <Icon name="check" size={13} />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </Reveal>
      </div>
    </section>
  )
}
