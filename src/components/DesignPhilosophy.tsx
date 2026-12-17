import { SHOT_BY_ID } from '../data/screenshots'
import { useLang } from '../i18n/LanguageContext'
import { cx } from '../lib/cx'
import { Icon } from './Icon'
import { Reveal } from './Reveal'
import { SectionHead } from './ui'

const PRINCIPLE_ICONS = ['moon', 'palette', 'type', 'sparkles', 'sliders'] as const

/**
 * Decorative miniatures of the app's eight appearance templates, in the same
 * order as the names in copy.design.templates (OLED is index 2 — the active one).
 */
const TEMPLATE_PREVIEWS = [
  { bg: 'linear-gradient(135deg,#1b1533 0%,#0a0914 72%)', side: 'rgba(139,124,246,.32)', bar: '#c4b5fd', barSoft: 'rgba(196,181,253,.42)', accent: '#8b7cf6' },
  { bg: 'linear-gradient(135deg,#0c1d3c 0%,#070b16 72%)', side: 'rgba(56,189,248,.26)', bar: '#7dd3fc', barSoft: 'rgba(125,211,252,.38)', accent: '#38bdf8' },
  { bg: 'linear-gradient(135deg,#07130f 0%,#020504 72%)', side: 'rgba(52,211,153,.26)', bar: '#6ee7b7', barSoft: 'rgba(110,231,183,.38)', accent: '#34d399' },
  { bg: 'linear-gradient(135deg,#16294a 0%,#0a1322 72%)', side: 'rgba(147,197,253,.28)', bar: '#93c5fd', barSoft: 'rgba(147,197,253,.4)', accent: '#60a5fa' },
  { bg: 'linear-gradient(135deg,#161c33 0%,#0a0d18 72%)', side: 'rgba(129,140,248,.24)', bar: '#a5b4fc', barSoft: 'rgba(165,180,252,.36)', accent: '#818cf8' },
  { bg: 'linear-gradient(135deg,#2c1e0d 0%,#120c05 72%)', side: 'rgba(232,176,75,.28)', bar: '#f6d58a', barSoft: 'rgba(246,213,138,.4)', accent: '#e8b04b' },
  { bg: 'linear-gradient(135deg,#11203a 0%,#070c16 72%)', side: 'rgba(125,211,252,.22)', bar: '#bae6fd', barSoft: 'rgba(186,230,253,.34)', accent: '#7dd3fc' },
  { bg: 'linear-gradient(135deg,#1e1538 0%,#0d0a18 72%)', side: 'rgba(167,139,250,.26)', bar: '#c4b5fd', barSoft: 'rgba(196,181,253,.38)', accent: '#a78bfa' }
]

const ACTIVE_TEMPLATE = 2

export function DesignPhilosophy() {
  const { t } = useLang()
  const d = t.design
  const shot = SHOT_BY_ID['settings-templates']

  return (
    <section className="section design" id="design" aria-labelledby="design-title">
      <div className="container">
        <SectionHead titleId="design-title" eyebrow={d.eyebrow} title={d.title} lead={d.lead} />

        <div className="design-grid">
          <ol className="principles">
            {d.principles.map((principle, index) => (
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
              <span>{d.captureNote}</span>
            </p>

            <div className="spec-card">
              <div className="spec-head">
                <p className="spec-title">{d.panelTitle}</p>
                <span className="spec-active">
                  <span className="spec-active-dot" aria-hidden="true" />
                  {d.templates[ACTIVE_TEMPLATE]} · {d.swatches[0].name}
                </span>
              </div>

              <div className="spec-block">
                <p className="spec-label">{d.typographyLabel}</p>
                <ul className="type-specimens">
                  <li className="specimen">
                    <span className="specimen-glyph specimen-glyph-display" aria-hidden="true">
                      Aa
                    </span>
                    <div className="specimen-info">
                      <p className="specimen-name">
                        {d.typeDisplayName}
                        <span>{d.typeDisplayRole}</span>
                      </p>
                      <p className="specimen-sample specimen-sample-display">{d.typeDisplaySample}</p>
                    </div>
                  </li>
                  <li className="specimen">
                    <span className="specimen-glyph specimen-glyph-body" aria-hidden="true">
                      Aa
                    </span>
                    <div className="specimen-info">
                      <p className="specimen-name">
                        {d.typeBodyName}
                        <span>{d.typeBodyRole}</span>
                      </p>
                      <p className="specimen-sample">{d.typeBodySample}</p>
                    </div>
                  </li>
                  <li className="specimen">
                    <span className="specimen-glyph specimen-glyph-arabic" aria-hidden="true">
                      أب
                    </span>
                    <div className="specimen-info">
                      <p className="specimen-name">
                        {d.typeArabicName}
                        <span>{d.typeArabicRole}</span>
                      </p>
                      <p className="specimen-sample specimen-sample-arabic" lang="ar" dir="rtl">
                        {d.typeArabicSample}
                      </p>
                    </div>
                  </li>
                </ul>
              </div>

              <div className="spec-block">
                <p className="spec-label">{d.swatchesLabel}</p>
                <ul className="swatches">
                  {d.swatches.map((swatch) => (
                    <li className="swatch" key={swatch.hex}>
                      <span className="swatch-dot" style={{ background: swatch.hex }} aria-hidden="true" />
                      <span className="swatch-text">
                        <span className="swatch-name">{swatch.name}</span>
                        <span className="swatch-hex">{swatch.hex}</span>
                      </span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="spec-block">
                <p className="spec-label">{d.templatesLabel}</p>
                <ul className="template-grid">
                  {d.templates.map((name, index) => {
                    const preview = TEMPLATE_PREVIEWS[index] ?? TEMPLATE_PREVIEWS[0]
                    return (
                      <li key={name} className={cx('template-tile', index === ACTIVE_TEMPLATE && 'is-current')}>
                        <span className="template-thumb" style={{ background: preview.bg }} aria-hidden="true">
                          <span className="template-thumb-side" style={{ background: preview.side }} />
                          <span className="template-thumb-line" style={{ background: preview.bar }} />
                          <span className="template-thumb-line is-short" style={{ background: preview.barSoft }} />
                          <span className="template-thumb-dot" style={{ background: preview.accent }} />
                        </span>
                        <span className="template-name">{name}</span>
                      </li>
                    )
                  })}
                </ul>
              </div>

              <div className="spec-block spec-motion">
                <div className="spec-motion-info">
                  <p className="spec-label">{d.motionLabel}</p>
                  <p className="spec-mono" dir="ltr">
                    {d.motionValue}
                  </p>
                </div>
                <svg className="motion-graph" viewBox="0 0 136 70" role="img" aria-label={d.motionCurveAria}>
                  <path className="motion-grid" d="M8 64H128M8 8V64M8 36H128M48 8V64M88 8V64" />
                  <path className="motion-axis" d="M8 8V64H128" />
                  <path className="motion-curve" d="M8 64 C 34.6 8, 52.1 8, 128 8" />
                  <circle className="motion-dot" cx="8" cy="64" r="3" />
                  <circle className="motion-dot" cx="128" cy="8" r="3" />
                </svg>
              </div>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  )
}
