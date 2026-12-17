import { useRef, useState, type KeyboardEvent } from 'react'
import { SHOT_BY_ID, type ShotId } from '../data/screenshots'
import { useLang } from '../i18n/LanguageContext'
import type { Tone } from '../i18n/copy'
import { cx } from '../lib/cx'
import { Icon } from './Icon'
import { Reveal } from './Reveal'
import { SectionHead } from './ui'

const STEP_SHOT: Record<string, ShotId> = {
  recap: 'monthly-recap',
  stats: 'statistics',
  music: 'music-insights',
  calendar: 'calendar',
  trophies: 'achievements'
}

const STEP_TONE: Record<string, Tone> = {
  recap: 'gold',
  stats: 'games',
  music: 'music',
  calendar: 'podcasts',
  trophies: 'gold'
}

export function DeepFeature() {
  const { t } = useLang()
  const steps = t.rewind.steps
  const [active, setActive] = useState(0)
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([])

  const onTabKey = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    let next = index
    if (event.key === 'ArrowRight' || event.key === 'ArrowDown') next = (index + 1) % steps.length
    else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') next = (index - 1 + steps.length) % steps.length
    else if (event.key === 'Home') next = 0
    else if (event.key === 'End') next = steps.length - 1
    else return
    event.preventDefault()
    setActive(next)
    tabRefs.current[next]?.focus()
  }

  const current = steps[active]
  const tone = STEP_TONE[current.id] ?? 'gold'

  return (
    <section className="section deep" id="rewind" aria-labelledby="rewind-title">
      <div className="deep-bg" aria-hidden="true" />
      <div className="container deep-container">
        <SectionHead titleId="rewind-title" eyebrow={t.rewind.eyebrow} title={t.rewind.title} lead={t.rewind.lead} />
        <Reveal delay={120}>
          <p className="deep-chip">
            <Icon name="shield" size={15} />
            <span>{t.rewind.chip}</span>
          </p>
        </Reveal>

        <div className="deep-grid">
          <div className="deep-left">
            <div className="deep-tabs" role="tablist" aria-label={t.rewind.tabsAria}>
              {steps.map((step, index) => (
                <button
                  key={step.id}
                  ref={(el) => {
                    tabRefs.current[index] = el
                  }}
                  type="button"
                  role="tab"
                  id={`rewind-tab-${step.id}`}
                  aria-selected={index === active}
                  aria-controls="rewind-panel"
                  tabIndex={index === active ? 0 : -1}
                  className={cx('deep-tab', index === active && 'is-active')}
                  onClick={() => setActive(index)}
                  onKeyDown={(event) => onTabKey(event, index)}
                >
                  <span className="deep-tab-num">{String(index + 1).padStart(2, '0')}</span>
                  <span className="deep-tab-label">{step.short}</span>
                  <Icon name="chevronRight" size={16} className="icon-directional deep-tab-arrow" />
                </button>
              ))}
            </div>

            <div
              className="deep-detail"
              role="tabpanel"
              id="rewind-panel"
              aria-labelledby={`rewind-tab-${current.id}`}
              key={current.id}
            >
              <span className="deep-detail-icon" aria-hidden="true">
                <Icon name={current.icon} size={22} />
              </span>
              <h3>{current.title}</h3>
              <p>{current.body}</p>
              <ul className="deep-bullets">
                {current.bullets.map((bullet) => (
                  <li key={bullet}>
                    <Icon name="check" size={14} />
                    <span>{bullet}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <Reveal className={cx('deep-visual', `tone-${tone}`)} delay={80}>
            <div className="deep-visual-glow" aria-hidden="true" />
            <figure className="shot-frame">
              {steps.map((step, index) => {
                const shot = SHOT_BY_ID[STEP_SHOT[step.id]]
                return (
                  <img
                    key={step.id}
                    src={shot.src}
                    alt={index === active ? step.alt : ''}
                    aria-hidden={index !== active}
                    width={shot.width}
                    height={shot.height}
                    className={cx('deep-shot', index === active && 'is-active')}
                    loading="lazy"
                    decoding="async"
                    draggable={false}
                  />
                )
              })}
            </figure>
            <p className="shot-note">
              <Icon name="info" size={14} />
              <span>{t.rewind.captureNote}</span>
            </p>
          </Reveal>
        </div>
      </div>
    </section>
  )
}
