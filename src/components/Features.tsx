import { SHOT_BY_ID, type ShotId } from '../data/screenshots'
import { useLang } from '../i18n/LanguageContext'
import type { StageId } from '../i18n/copy'
import { cx } from '../lib/cx'
import { Icon } from './Icon'
import { Reveal } from './Reveal'
import { SectionHead } from './ui'

/** Each workspace chapter shows a screenshot that is not already the hero's default frame. */
const CHAPTER_SHOT: Record<StageId, ShotId> = {
  games: 'library',
  music: 'music-fullscreen',
  podcasts: 'podcasts',
  books: 'book-reader'
}

export function Features() {
  const { t } = useLang()
  const f = t.features

  return (
    <section className="section features" id="features" aria-labelledby="features-title">
      <div className="container">
        <SectionHead titleId="features-title" eyebrow={f.eyebrow} title={f.title} lead={f.lead} />

        <div className="chapters">
          {f.chapters.map((chapter, index) => {
            const shot = SHOT_BY_ID[CHAPTER_SHOT[chapter.id]]
            return (
              <Reveal
                as="article"
                key={chapter.id}
                delay={30}
                className={cx('chapter', `tone-${chapter.tone}`, index % 2 === 1 && 'is-flipped')}
              >
                <div className="chapter-copy">
                  <p className="chapter-kicker">
                    <span className="chapter-dot" aria-hidden="true" />
                    <Icon name={chapter.icon} size={15} />
                    <span>{chapter.kicker}</span>
                    <span className="chapter-num" aria-hidden="true">
                      {String(index + 1).padStart(2, '0')} / {String(f.chapters.length).padStart(2, '0')}
                    </span>
                  </p>
                  <h3>{chapter.title}</h3>
                  <p className="chapter-body">{chapter.body}</p>
                  <ul className="chapter-list">
                    {chapter.bullets.map((bullet) => (
                      <li key={bullet.title}>
                        <span className="chapter-li-icon" aria-hidden="true">
                          <Icon name={bullet.icon} size={17} />
                        </span>
                        <div>
                          <h4>{bullet.title}</h4>
                          <p>{bullet.text}</p>
                        </div>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="chapter-visual">
                  <div className="chapter-glow" aria-hidden="true" />
                  <figure className="shot-frame chapter-shot">
                    <img
                      src={shot.src}
                      alt={chapter.alt}
                      width={shot.width}
                      height={shot.height}
                      loading="lazy"
                      decoding="async"
                      draggable={false}
                    />
                  </figure>
                  <p className="shot-note">
                    <Icon name="info" size={14} />
                    <span>{chapter.note}</span>
                  </p>
                </div>
              </Reveal>
            )
          })}
        </div>

        <div className="extras">
          <Reveal>
            <h3 className="extras-title">{f.extrasTitle}</h3>
          </Reveal>
          <div className="extras-grid">
            {f.extras.map((card, index) => (
              <Reveal as="article" key={card.id} delay={index * 80} className={cx('feature-card', `tone-${card.tint}`)}>
                <div className="feature-card-glow" aria-hidden="true" />
                <div className="feature-card-top">
                  <span className="feature-icon" aria-hidden="true">
                    <Icon name={card.icon} size={22} />
                  </span>
                  <span className="feature-index" aria-hidden="true">
                    {String(index + 1).padStart(2, '0')}
                  </span>
                </div>
                <h4>{card.title}</h4>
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
        </div>

        <Reveal className="also" delay={60}>
          <h3 className="also-title">{f.alsoTitle}</h3>
          <ul className="also-list">
            {f.also.map((item) => (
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
