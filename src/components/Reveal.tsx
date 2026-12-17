import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { cx } from '../lib/cx'

/**
 * Scroll-reveal wrapper. Becomes visible the first time it enters the viewport.
 * Visibility lives in React state (not an imperative class) so later className
 * changes — e.g. a tone change while switching tabs — can never hide it again.
 * Without JavaScript support or with reduced motion, content is simply shown.
 */
export function Reveal({
  children,
  className,
  delay = 0,
  id,
  as: Tag = 'div'
}: {
  children: ReactNode
  className?: string
  delay?: number
  id?: string
  as?: 'div' | 'section' | 'li' | 'article' | 'figure'
}) {
  const ref = useRef<HTMLElement | null>(null)
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reduce || typeof IntersectionObserver === 'undefined') {
      setVisible(true)
      return
    }
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setVisible(true)
            io.disconnect()
          }
        }
      },
      { rootMargin: '0px 0px -6% 0px', threshold: 0.06 }
    )
    io.observe(el)
    return () => io.disconnect()
  }, [])

  return (
    <Tag
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      ref={ref as any}
      id={id}
      className={cx('reveal', visible && 'is-visible', className)}
      style={{ '--reveal-delay': `${delay}ms` } as CSSProperties}
    >
      {children}
    </Tag>
  )
}
