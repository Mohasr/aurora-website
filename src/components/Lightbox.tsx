import { useCallback, useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import type { Shot } from '../data/screenshots'
import { CATEGORY_TONE } from '../data/tones'
import { useLang } from '../i18n/LanguageContext'
import { cx } from '../lib/cx'
import { Icon } from './Icon'

interface LightboxProps {
  items: Shot[]
  index: number
  onClose: () => void
  onIndex: (next: number) => void
}

export function Lightbox({ items, index, onClose, onIndex }: LightboxProps) {
  const { t } = useLang()
  const dialogRef = useRef<HTMLDivElement | null>(null)
  const stageRef = useRef<HTMLDivElement | null>(null)
  const [zoomed, setZoomed] = useState(false)

  const toggleZoom = useCallback(() => setZoomed((value) => !value), [])

  const stateRef = useRef({ index, count: items.length, onClose, onIndex, toggleZoom })
  stateRef.current = { index, count: items.length, onClose, onIndex, toggleZoom }

  // Zoom is per-screenshot: navigating to another frame returns to the fitted view.
  useEffect(() => {
    setZoomed(false)
  }, [index])

  // When zoomed, start centred on the middle of the app window so the first
  // thing a visitor sees is useful content, not an empty corner.
  useEffect(() => {
    if (!zoomed) return
    const node = stageRef.current
    if (!node) return
    const raf = requestAnimationFrame(() => {
      const rtl = getComputedStyle(node).direction === 'rtl'
      const maxX = Math.max(0, node.scrollWidth - node.clientWidth)
      const maxY = Math.max(0, node.scrollHeight - node.clientHeight)
      node.scrollTo({ left: rtl ? -maxX / 2 : maxX / 2, top: maxY / 2, behavior: 'auto' })
    })
    return () => cancelAnimationFrame(raf)
  }, [zoomed, index])

  // Mount-only wiring: focus management, scroll lock, keyboard shortcuts + focus trap.
  useEffect(() => {
    const previous = document.activeElement as HTMLElement | null
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    dialogRef.current?.focus()

    const onKey = (event: KeyboardEvent) => {
      const state = stateRef.current
      if (event.key === 'Escape') {
        event.preventDefault()
        state.onClose()
        return
      }
      if (event.key === 'ArrowRight') {
        event.preventDefault()
        state.onIndex((state.index + 1) % state.count)
        return
      }
      if (event.key === 'ArrowLeft') {
        event.preventDefault()
        state.onIndex((state.index - 1 + state.count) % state.count)
        return
      }
      if ((event.key === 'z' || event.key === 'Z') && !event.ctrlKey && !event.metaKey && !event.altKey) {
        event.preventDefault()
        state.toggleZoom()
        return
      }
      if (event.key === 'Tab') {
        const root = dialogRef.current
        if (!root) return
        const focusables = Array.from(root.querySelectorAll<HTMLElement>('button:not([disabled])'))
        if (focusables.length === 0) {
          event.preventDefault()
          root.focus()
          return
        }
        const first = focusables[0]
        const last = focusables[focusables.length - 1]
        const activeEl = document.activeElement
        if (event.shiftKey && (activeEl === first || activeEl === root)) {
          event.preventDefault()
          last.focus()
        } else if (!event.shiftKey && activeEl === last) {
          event.preventDefault()
          first.focus()
        }
      }
    }

    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = previousOverflow
      previous?.focus?.()
    }
  }, [])

  const shot = items[index]
  if (!shot) return null
  const copy = t.gallery.shots[shot.id]
  const total = items.length
  const tone = CATEGORY_TONE[shot.category]

  return createPortal(
    <div
      className={cx('lightbox', `tone-${tone}`)}
      role="presentation"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose()
      }}
    >
      <div className="lightbox-dialog" role="dialog" aria-modal="true" aria-label={copy.title} tabIndex={-1} ref={dialogRef}>
        <div className="lightbox-top">
          <div className="lightbox-meta">
            <span className={cx('tag', `tone-${tone}`)}>{t.gallery.filters[shot.category]}</span>
            <span className="lightbox-counter" aria-live="polite">
              {String(index + 1).padStart(2, '0')} <i>/</i> {String(total).padStart(2, '0')}
            </span>
          </div>
          <div className="lightbox-tools">
            <button
              type="button"
              className={cx('lightbox-tool', zoomed && 'is-active')}
              onClick={toggleZoom}
              aria-pressed={zoomed}
              aria-label={zoomed ? t.gallery.lightbox.zoomOut : t.gallery.lightbox.zoomIn}
            >
              <Icon name={zoomed ? 'zoomOut' : 'zoomIn'} size={16} />
              <span>{zoomed ? t.gallery.lightbox.zoomOut : t.gallery.lightbox.zoomIn}</span>
            </button>
            <button type="button" className="icon-btn lightbox-close" onClick={onClose} aria-label={t.gallery.lightbox.close}>
              <Icon name="close" size={20} />
            </button>
          </div>
        </div>

        <figure className="lightbox-figure">
          <div className="lightbox-viewport">
            <button
              type="button"
              className="icon-btn lightbox-nav lightbox-prev"
              onClick={() => onIndex((index - 1 + total) % total)}
              aria-label={t.gallery.lightbox.prev}
            >
              <Icon name="chevronLeft" size={22} className="icon-directional" />
            </button>
            <div
              ref={stageRef}
              className={cx('lightbox-stage', zoomed && 'is-zoomed')}
              onDoubleClick={toggleZoom}
              title={zoomed ? t.gallery.lightbox.zoomOut : t.gallery.lightbox.zoomIn}
            >
              <img
                key={shot.id}
                className={cx('lightbox-img', zoomed && 'is-zoomed')}
                src={shot.src}
                alt={`${copy.title} — ${copy.caption}`}
                width={shot.width}
                height={shot.height}
                draggable={false}
              />
            </div>
            <button
              type="button"
              className="icon-btn lightbox-nav lightbox-next"
              onClick={() => onIndex((index + 1) % total)}
              aria-label={t.gallery.lightbox.next}
            >
              <Icon name="chevronRight" size={22} className="icon-directional" />
            </button>
          </div>
          <figcaption className="lightbox-caption">
            <h3>{copy.title}</h3>
            <p>{copy.caption}</p>
          </figcaption>
        </figure>

        {total > 1 ? (
          <div className="lightbox-thumbs" role="group" aria-label={t.gallery.lightbox.thumbsAria}>
            {items.map((item, itemIndex) => (
              <button
                key={item.id}
                type="button"
                className={cx('lightbox-thumb', `tone-${CATEGORY_TONE[item.category]}`, itemIndex === index && 'is-active')}
                onClick={() => onIndex(itemIndex)}
                aria-label={`${t.gallery.lightbox.goTo}: ${t.gallery.shots[item.id].title}`}
                aria-current={itemIndex === index ? 'true' : undefined}
                tabIndex={itemIndex === index ? 0 : -1}
              >
                <img src={item.src} alt="" loading="lazy" decoding="async" draggable={false} />
              </button>
            ))}
          </div>
        ) : null}

        <p className="lightbox-hint">{t.gallery.lightbox.hint}</p>
      </div>
    </div>,
    document.body
  )
}
