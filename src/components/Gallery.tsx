import { useMemo, useState, type CSSProperties } from 'react'
import { FILTERS, SHOTS, type GalleryFilter } from '../data/screenshots'
import { CATEGORY_TONE } from '../data/tones'
import { useLang } from '../i18n/LanguageContext'
import { cx } from '../lib/cx'
import { Icon } from './Icon'
import { Lightbox } from './Lightbox'
import { Reveal } from './Reveal'
import { SectionHead } from './ui'

export function Gallery() {
  const { t } = useLang()
  const [filter, setFilter] = useState<GalleryFilter>('all')
  const [openIndex, setOpenIndex] = useState<number | null>(null)

  const items = useMemo(() => (filter === 'all' ? SHOTS : SHOTS.filter((shot) => shot.category === filter)), [filter])

  const changeFilter = (next: GalleryFilter) => {
    setOpenIndex(null)
    setFilter(next)
  }

  return (
    <section className="section gallery" id="gallery" aria-labelledby="gallery-title">
      <div className="container">
        <div className="gallery-head">
          <SectionHead titleId="gallery-title" eyebrow={t.gallery.eyebrow} title={t.gallery.title} lead={t.gallery.lead} />
          <Reveal delay={160}>
            <p className="gallery-note">
              <Icon name="eye" size={15} />
              <span>{t.gallery.note}</span>
            </p>
          </Reveal>
        </div>

        <Reveal>
          <div className="gallery-filters" role="group" aria-label={t.gallery.filterAria}>
            {FILTERS.map((id) => (
              <button
                key={id}
                type="button"
                className={cx('filter-chip', filter === id && 'is-active')}
                aria-pressed={filter === id}
                onClick={() => changeFilter(id)}
              >
                {t.gallery.filters[id]}
                <span className="filter-count">
                  {id === 'all' ? SHOTS.length : SHOTS.filter((shot) => shot.category === id).length}
                </span>
              </button>
            ))}
          </div>
        </Reveal>

        <div className="gallery-grid" key={filter}>
          {items.map((shot, index) => {
            const copy = t.gallery.shots[shot.id]
            const tone = CATEGORY_TONE[shot.category]
            return (
              <button
                key={shot.id}
                type="button"
                className={cx('shot-card', `tone-${tone}`, filter === 'all' && index === 0 && 'is-featured')}
                style={{ '--i': index } as CSSProperties}
                onClick={() => setOpenIndex(index)}
                aria-label={`${t.gallery.lightbox.open} ${copy.title}`}
              >
                <span className="shot-media">
                  <img
                    src={shot.src}
                    alt={`${copy.title} — ${copy.caption}`}
                    width={shot.width}
                    height={shot.height}
                    loading="lazy"
                    decoding="async"
                    draggable={false}
                  />
                  <span className="shot-open" aria-hidden="true">
                    <Icon name="eye" size={16} />
                  </span>
                </span>
                <span className="shot-body">
                  <span className="shot-meta">
                    <span className={cx('tag', `tone-${tone}`)}>{t.gallery.filters[shot.category]}</span>
                  </span>
                  <span className="shot-title">{copy.title}</span>
                  <span className="shot-caption">{copy.caption}</span>
                </span>
              </button>
            )
          })}
        </div>
        {items.length === 0 ? <p className="gallery-empty">{t.gallery.empty}</p> : null}
      </div>

      {openIndex !== null && items[openIndex] ? (
        <Lightbox items={items} index={openIndex} onIndex={setOpenIndex} onClose={() => setOpenIndex(null)} />
      ) : null}
    </section>
  )
}
