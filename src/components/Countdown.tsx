'use client'

import { useEffect, useState } from 'react'
import { useI18n } from './I18n'

/** Local Date for "YYYY-MM-DD" plus an optional "HH:MM" (start or end of `time` like "18:00–20:00"). */
function at(date: string, hm?: string) {
  const [y, m, d] = date.split('-').map(Number)
  const [h = 0, min = 0] = hm?.split(':').map(Number) ?? []
  return new Date(y, m - 1, d, h, min)
}

/**
 * "tomorrow", "in 3 days", "in 2 hours", "Happening now" — in the visitor's site language
 * (Intl.RelativeTimeFormat, so no dictionary entries are needed except "now"). Updates every 30 s.
 * Renders nothing on the server: the static build can't know the visitor's time.
 */
export default function Countdown({ date, time }: { date: string; time?: string }) {
  const { locale, t } = useI18n()
  const [now, setNow] = useState<Date>()
  useEffect(() => {
    setNow(new Date())
    const id = setInterval(() => setNow(new Date()), 30_000)
    return () => clearInterval(id)
  }, [])
  if (!now) return null

  const [startHm, endHm] = time?.match(/\d{1,2}:\d{2}/g) ?? []
  const start = at(date, startHm)
  const end = endHm ? at(date, endHm) : undefined
  const days = Math.round((at(date).getTime() - at(now.toLocaleDateString('sv')).getTime()) / 86_400_000) // calendar days, DST-safe
  const rtf = new Intl.RelativeTimeFormat(locale, { numeric: 'auto' })
  const mins = Math.ceil((start.getTime() - now.getTime()) / 60_000)

  let label: string | null = null
  let live = false
  if (days > 0) label = rtf.format(days, 'day')
  else if (days === 0 && !startHm) label = rtf.format(0, 'day')
  else if (days === 0 && mins > 0) label = mins < 60 ? rtf.format(mins, 'minute') : rtf.format(Math.round(mins / 60), 'hour')
  else if (days === 0 && end && now < end) { label = t('events.now'); live = true }
  if (!label) return null

  return (
    // key: the pill pops each time the text changes
    <span key={label} className={`pop-in inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-bold normal-case tracking-normal ${
      live ? 'bg-rose-500 text-white' : 'bg-amber-500/15 text-amber-700 dark:text-amber-300'}`}>
      {label}
    </span>
  )
}
