import { useLang } from '../i18n/LanguageContext'

/** Decorative capability ticker between the hero and the About section. */
export function Ticker() {
  const { t } = useLang()
  const items = t.ticker

  return (
    <div className="ticker" aria-hidden="true">
      <div className="ticker-track" dir="ltr">
        {[0, 1].map((copy) => (
          <div className="ticker-group" key={copy}>
            {items.map((item) => (
              <span className="ticker-item" key={`${copy}-${item}`} dir="auto">
                <span className="ticker-spark" />
                {item}
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
  )
}
