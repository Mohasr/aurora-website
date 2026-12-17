import { useState } from 'react'
import { GITHUB_URL } from '../i18n/copy'
import { useLang } from '../i18n/LanguageContext'
import { cx } from '../lib/cx'
import { Icon } from './Icon'
import { Reveal } from './Reveal'
import { SectionHead } from './ui'

export function Faq() {
  const { t } = useLang()
  const [open, setOpen] = useState<number | null>(0)

  return (
    <section className="section faq" id="faq" aria-labelledby="faq-title">
      <div className="container">
        <div className="faq-grid">
          <div className="faq-intro">
            <SectionHead titleId="faq-title" eyebrow={t.faq.eyebrow} title={t.faq.title} lead={t.faq.lead} />
            <Reveal delay={160}>
              <a className="btn btn-ghost faq-github" href={GITHUB_URL} target="_blank" rel="noopener noreferrer">
                <Icon name="github" size={17} />
                <span>{t.faq.githubCta}</span>
                <Icon name="arrowUpRight" size={15} className="icon-directional" />
              </a>
            </Reveal>
          </div>

          <Reveal className="faq-list" delay={80}>
            {t.faq.items.map((item, index) => {
              const isOpen = open === index
              const buttonId = `faq-button-${index}`
              const panelId = `faq-panel-${index}`
              return (
                <div className={cx('faq-item', isOpen && 'is-open')} key={item.q}>
                  <h3 className="faq-q">
                    <button
                      type="button"
                      id={buttonId}
                      aria-expanded={isOpen}
                      aria-controls={panelId}
                      onClick={() => setOpen(isOpen ? null : index)}
                    >
                      <span className="faq-q-text">{item.q}</span>
                      <span className="faq-q-icon" aria-hidden="true">
                        <Icon name="chevronDown" size={18} />
                      </span>
                    </button>
                  </h3>
                  <div className="faq-panel" id={panelId} role="region" aria-labelledby={buttonId}>
                    <div className="faq-panel-inner">
                      <p>{item.a}</p>
                    </div>
                  </div>
                </div>
              )
            })}
          </Reveal>
        </div>
      </div>
    </section>
  )
}
