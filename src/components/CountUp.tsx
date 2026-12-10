'use client'

import { useEffect, useRef, useState } from 'react'

/**
 * A number that counts up from 0 the first time it scrolls into view.
 * The server HTML holds the real number (no JS, search engines, reduced motion all see it).
 */
export default function CountUp({ n, ms = 1200 }: { n: number; ms?: number }) {
  const [shown, setShown] = useState(n)
  const ref = useRef<HTMLSpanElement>(null)
  useEffect(() => {
    const el = ref.current
    if (!el || n < 2 || matchMedia('(prefers-reduced-motion: reduce)').matches) return
    let frame = 0
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return
      io.disconnect()
      const start = performance.now()
      const tick = (now: number) => {
        const p = Math.min(1, (now - start) / ms)
        setShown(Math.round(n * (1 - (1 - p) ** 3))) // ease-out
        if (p < 1) frame = requestAnimationFrame(tick)
      }
      setShown(0)
      frame = requestAnimationFrame(tick)
    })
    io.observe(el)
    return () => { io.disconnect(); cancelAnimationFrame(frame) }
  }, [n, ms])
  // tabular-nums: the width doesn't jitter while counting
  return <span ref={ref} className="tabular-nums">{shown}</span>
}
