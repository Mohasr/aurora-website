import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react'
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
  const [reduce, setReduce] = useState(false)
  const hoverRef = useRef(false)
  const stageRef = useRef<HTMLDivElement>(null)
  const frameRef = useRef<number | null>(null)
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([])

  // Track the reduced-motion preference so rotation stops entirely for it.
  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)')
    const sync = () => setReduce(mq.matches)
    sync()
    mq.addEventListener('change', sync)
    return () => mq.removeEventListener('change', sync)
  }, [])

  // Gently rotate through the four workspaces until the visitor takes over.
  // Hovering pauses the cycle without restarting it (the progress rail pauses too).
  useEffect(() => {
    if (!auto || reduce) return
    const id = window.setInterval(() => {
      if (!hoverRef.current) setActive((i) => (i + 1) % STAGES.length)
    }, ROTATE_MS)
    return () => window.clearInterval(id)
  }, [auto, reduce])

  useEffect(() => {
    return () => {
      if (frameRef.current != null) cancelAnimationFrame(frameRef.current)
    }
  }, [])

  const select = (index: number) => {
    setActive(index)
    setAuto(false)
  }

  // Subtle pointer-driven tilt on precise pointers only (never for touch or reduced motion).
  const onPointerMove = (event: PointerEvent<HTMLDivElement>) => {
    if (event.pointerType !== 'mouse' || reduce) return
    if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return
    const node = stageRef.current
    if (!node) return
    const rect = node.getBoundingClientRect()
    const px = (event.clientX - rect.left) / rect.width - 0.5
    const py = (event.clientY - rect.top) / rect.height - 0.5
    if (frameRef.current != null) cancelAnimationFrame(frameRef.current)
    frameRef.current = requestAnimationFrame(() => {
      frameRef.current = null
      node.style.setProperty('--tilt-y', `${(px * 1.9).toFixed(2)}deg`)
      node.style.setProperty('--tilt-x', `${(-py * 1.25).toFixed(2)}deg`)
      node.style.setProperty('--spot-x', `${((px + 0.5) * 100).toFixed(1)}%`)
      node.style.setProperty('--spot-y', `${((py + 0.5) * 100).toFixed(1)}%`)
    })
  }

  const onPointerLeave = () => {
    hoverRef.current = false
    const node = stageRef.current
    if (!node) return
    if (frameRef.current != null) {
      cancelAnimationFrame(frameRef.current)
      frameRef.current = null
    }
    node.style.setProperty('--tilt-y', '0deg')
    node.style.setProperty('--tilt-x', '0deg')
    node.style.setProperty('--spot-x', '50%')
    node.style.setProperty('--spot-y', '0%')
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
  const rotating = auto && !reduce

  return (
    <div
      ref={stageRef}
      className={cx('stage', `tone-${current.tone}`, rotating && 'is-rotating')}
      onMouseEnter={() => {
        hoverRef.current = true
      }}
      onMouseLeave={onPointerLeave}
      onPointerMove={onPointerMove}
    >
      {/* Ambient light sampled from the active screenshot — the site echo of Aurora's ADUI. */}
      <div className="stage-ambient" aria-hidden="true">
        {STAGES.map((stage, index) => (
          <img
            key={stage.id}
            className={cx('stage-ambient-img', index === active && 'is-active')}
            src={SHOT_BY_ID[stage.shot].src}
            alt=""
            loading="lazy"
            decoding="async"
            draggable={false}
          />
        ))}
      </div>
      <div className="stage-plinth" aria-hidden="true" />

      <div className="stage-rig">
        <div className="stage-bar">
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
                <span className="stage-tab-progress" aria-hidden="true" />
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
          <span className="stage-sheen" aria-hidden="true" />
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
      </div>
      <span className="sr-only">{t.hero.stageNote}</span>
    </div>
  )
}
