import { useEffect, useRef, useState, type KeyboardEvent } from 'react'
import { SHOT_BY_ID, type ShotId } from '../data/screenshots'
import { useLang } from '../i18n/LanguageContext'
import type { StageId, Tone } from '../i18n/copy'
import { cx } from '../lib/cx'
import { Icon, type IconName } from './Icon'

const STAGES: Array<{ id: StageId; shot: ShotId; icon: IconName; tone: Tone }> = [
  { id: 'games', shot: 'home', icon: 'gamepad', tone: 'games' },
  { id: 'music', shot: 'music-home', icon: 'music', tone: 'music' },
  { id: 'podcasts', shot: 'podcasts', icon: 'podcast', tone: 'podcasts' },
  { id: 'books', shot: 'books', icon: 'book', tone: 'books' }
]

const ROTATE_MS = 6500

export function HeroStage() {
  const { t } = useLang()
  const [active, setActive] = useState(0)
  const [auto, setAuto] = useState(true)
  const [hover, setHover] = useState(false)
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([])

  // Gently rotate through the four workspaces until the visitor takes over.
  useEffect(() => {
    if (!auto || hover) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const id = window.setInterval(() => setActive((i) => (i + 1) % STAGES.length), ROTATE_MS)
    return () => window.clearInterval(id)
  }, [auto, hover])

  const select = (index: number) => {
    setActive(index)
    setAuto(false)
  }

  const onTabKey = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    let next = index
    if (event.key === 'ArrowRight' || event.key === 'ArrowDown') next = (index + 1) % STAGES.length
    else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') next = (index - 1 + STAGES.length) % STAGES.length
    else if (event.key === 'Home') next = 0
    else if (event.key === 'End') next = STAGES.length - 1
    else return
    event.preventDefault()
    select(next)
    tabRefs.current[next]?.focus()
  }

  const current = STAGES[active]

  return (
    <div
      className={cx('stage', `tone-${current.tone}`)}
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
    >
      <div className="stage-top">
        <div className="stage-tabs" role="tablist" aria-label={t.hero.tabsAria}>
          {STAGES.map((stage, index) => (
            <button
              key={stage.id}
              ref={(el) => {
                tabRefs.current[index] = el
              }}
              type="button"
              role="tab"
              id={`stage-tab-${stage.id}`}
              aria-selected={index === active}
              aria-controls="stage-panel"
              tabIndex={index === active ? 0 : -1}
              className={cx('stage-tab', `tone-${stage.tone}`, index === active && 'is-active')}
              onClick={() => select(index)}
              onKeyDown={(event) => onTabKey(event, index)}
            >
              <Icon name={stage.icon} size={15} />
              <span>{t.hero.tabs[stage.id].label}</span>
            </button>
          ))}
        </div>
        <span className="stage-live">
          <span className="stage-live-dot" aria-hidden="true" />
          {t.hero.realTag}
        </span>
      </div>

      <div className="stage-screen" id="stage-panel" role="tabpanel" aria-labelledby={`stage-tab-${current.id}`}>
        {STAGES.map((stage, index) => (
          <img
            key={stage.id}
            src={SHOT_BY_ID[stage.shot].src}
            alt={index === active ? t.hero.tabs[stage.id].alt : ''}
            aria-hidden={index !== active}
            width={1600}
            height={1000}
            className={cx('stage-shot', index === active && 'is-active')}
            loading={index === 0 ? 'eager' : 'lazy'}
            decoding="async"
            draggable={false}
          />
        ))}
      </div>

      <div className="stage-foot">
        <p className="stage-caption" key={current.id}>
          <Icon name={current.icon} size={16} className={cx('stage-caption-icon', `tint-${current.tone}`)} />
          <span>{t.hero.tabs[current.id].caption}</span>
        </p>
        <div className="stage-dots" aria-hidden="true">
          {STAGES.map((stage, index) => (
            <span key={stage.id} className={cx('stage-dot', `tone-${stage.tone}`, index === active && 'is-active')} />
          ))}
        </div>
      </div>
      <span className="sr-only">{t.hero.stageNote}</span>
    </div>
  )
}
