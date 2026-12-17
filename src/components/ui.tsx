import type { ReactNode } from 'react'
import { cx } from '../lib/cx'
import { Reveal } from './Reveal'

export const BRAND_ICON = `${import.meta.env.BASE_URL}icon-512.png`

/** The real Aurora app icon, used as the site's brand mark. */
export function BrandMark({ size = 34 }: { size?: number }) {
  return (
    <img
      src={BRAND_ICON}
      alt=""
      width={size}
      height={size}
      className="brand-mark"
      draggable={false}
      aria-hidden="true"
    />
  )
}

export function SectionHead({
  eyebrow,
  title,
  lead,
  align = 'start',
  titleId
}: {
  eyebrow: string
  title: ReactNode
  lead?: string
  align?: 'start' | 'center'
  titleId?: string
}) {
  return (
    <div className={cx('section-head', align === 'center' && 'is-center')}>
      <Reveal>
        <p className="eyebrow">{eyebrow}</p>
      </Reveal>
      <Reveal delay={70}>
        <h2 className="section-title" id={titleId}>
          {title}
        </h2>
      </Reveal>
      {lead ? (
        <Reveal delay={140}>
          <p className="section-lead">{lead}</p>
        </Reveal>
      ) : null}
    </div>
  )
}

/** Decorative concentric "lens" rings borrowed from the Aurora icon shape. */
export function LensRings({ className, size = 560 }: { className?: string; size?: number }) {
  return (
    <svg
      className={cx('lens-rings', className)}
      viewBox="0 0 560 560"
      width={size}
      height={size}
      fill="none"
      aria-hidden="true"
    >
      <circle cx="280" cy="280" r="278" stroke="currentColor" strokeOpacity="0.16" />
      <circle cx="280" cy="280" r="214" stroke="currentColor" strokeOpacity="0.22" strokeWidth="1.5" />
      <circle cx="280" cy="280" r="152" stroke="currentColor" strokeOpacity="0.35" strokeWidth="22" strokeDasharray="955" strokeDashoffset="0" />
      <circle cx="280" cy="280" r="86" stroke="currentColor" strokeOpacity="0.28" strokeWidth="1.5" />
      <circle cx="280" cy="280" r="7" fill="currentColor" fillOpacity="0.55" />
    </svg>
  )
}
