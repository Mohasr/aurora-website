import { SHOT_BY_ID } from '../data/screenshots'
import { useLang } from '../i18n/LanguageContext'
import { Icon } from './Icon'
import { Reveal } from './Reveal'
import { SectionHead } from './ui'

const PRINCIPLE_ICONS = ['moon', 'palette', 'type', 'sparkles', 'sliders'] as const

export function DesignPhilosophy() {
  const { t } = useLang()
  const shot = SHOT_BY_ID['settings-templates']

  return (
    <section className="section design" id="design" aria-labelledby="design-title">
      <div className="container">
        <SectionHead titleId="design-title" eyebrow={t.design.eyebrow} title={t.design.title} lead={t.design.lead} />

        <div className="design-grid">
          <ol className="principles">
            {t.design.principles.map((principle, index) => (
              <Reveal as="li" className="principle" key={principle.title} delay={index * 60}>
                <span className="principle-icon" aria-hidden="true">
                  <Icon name={PRINCIPLE_ICONS[index] ?? 'sparkles'} size={20} />
                </span>
                <div>
                  <h3>
                    <span className="principle-num" aria-hidden="true">
                      {String(index + 1).padStart(2, '0')}
                    </span>
                    {principle.title}
                  </h3>
                  <p>{principle.body}</p>
                </div>
              </Reveal>
            ))}
          </ol>

          <Reveal className="design-visual" delay={120}>
            <figure className="shot-frame design-shot">
              <img
                src={shot.src}
                alt={t.gallery.shots['settings-templates'].caption}
                width={shot.width}
                height={shot.height}
                loading="lazy"
                decoding="async"
                draggable={false}
              />
            </figure>
            <p className="shot-note">
              <Icon name="info" size={14} />
              <span>{t.design.captureNote}</span>
            </p>

            <div className="spec-card">
              <div className="spec-block">
                <p className="spec-label">{t.design.swatchesLabel}</p>
                <ul className="swatches">
                  {t.design.swatches.map((swatch) => (
                    <li className="swatch" key={swatch.hex}>
                      <span className="swatch-dot" style={{ background: swatch.hex }} aria-hidden="true" />
                      <span className="swatch-name">{swatch.name}</span>
                      <span className="swatch-hex">{swatch.hex}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="spec-block">
                <p className="spec-label">{t.design.templatesLabel}</p>
                <ul className="template-chips">
                  {t.design.templates.map((name, index) => (
                    <li key={name} className={index === 2 ? 'is-current' : undefined}>
                      {name}
                    </li>
                  ))}
                </ul>
              </div>

              <div className="spec-block spec-motion">
                <p className="spec-label">{t.design.motionLabel}</p>
                <p className="spec-mono" dir="ltr">
                  {t.design.motionValue}
                </p>
              </div>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  )
}
