import { useEffect, useRef } from 'react'
import { createPortal } from 'react-dom'
import type { Shot } from '../data/screenshots'
import { useLang } from '../i18n/LanguageContext'
import { CATEGORY_TONE } from '../data/tones'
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
  const stateRef = useRef({ index, count: items.length, onClose, onIndex })
  stateRef.current = { index, count: items.length, onClose, onIndex }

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

  return createPortal(
    <div
      className="lightbox"
      role="presentation"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose()
      }}
    >
      <div className="lightbox-dialog" role="dialog" aria-modal="true" aria-label={copy.title} tabIndex={-1} ref={dialogRef}>
        <button type="button" className="icon-btn lightbox-close" onClick={onClose} aria-label={t.gallery.lightbox.close}>
          <Icon name="close" size={20} />
        </button>
        <button
          type="button"
          className="icon-btn lightbox-nav lightbox-prev"
          onClick={() => onIndex((index - 1 + total) % total)}
          aria-label={t.gallery.lightbox.prev}
        >
          <Icon name="chevronLeft" size={22} className="icon-directional" />
        </button>

        <figure className="lightbox-figure">
          <img
            key={shot.id}
            className="lightbox-img"
            src={shot.src}
            alt={`${copy.title} — ${copy.caption}`}
            width={shot.width}
            height={shot.height}
            draggable={false}
          />
          <figcaption className="lightbox-caption">
            <div className="lightbox-meta">
              <span className={cx('tag', `tone-${CATEGORY_TONE[shot.category]}`)}>{t.gallery.filters[shot.category]}</span>
              <span className="lightbox-counter" aria-live="polite">
                {index + 1} / {total}
              </span>
            </div>
            <h3>{copy.title}</h3>
            <p>{copy.caption}</p>
          </figcaption>
        </figure>

        <button
          type="button"
          className="icon-btn lightbox-nav lightbox-next"
          onClick={() => onIndex((index + 1) % total)}
          aria-label={t.gallery.lightbox.next}
        >
          <Icon name="chevronRight" size={22} className="icon-directional" />
        </button>
        <p className="lightbox-hint">{t.gallery.lightbox.hint}</p>
      </div>
    </div>,
    document.body
  )
}
