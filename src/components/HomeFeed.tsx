'use client'

import { useLayoutEffect, useRef, useState } from 'react'
import WritingCard from './WritingCard'
import { useI18n } from './I18n'
import type { Genre, Language, Writing } from '@/lib/types'

type Item = { writing: Writing; langs: string[] }

/** Content-type menu (All / Stories / Poems …) + filtered feed. Featured = newest of the selection. */
export default function HomeFeed({ items, genres, languages }: { items: Item[]; genres: Genre[]; languages: Language[] }) {
  const [genre, setGenre] = useState('')
  const { locale, t } = useI18n()
  // Sliding pill behind the active tab. Until measured (server HTML, first paint) the active tab paints its own background.
  const tabRefs = useRef<Record<string, HTMLButtonElement | null>>({})
  const [pill, setPill] = useState<{ left: number; width: number } | null>(null)
  useLayoutEffect(() => {
    const measure = () => {
      const el = tabRefs.current[genre]
      if (el) setPill({ left: el.offsetLeft, width: el.offsetWidth })
    }
    measure()
    addEventListener('resize', measure)
    return () => removeEventListener('resize', measure)
  }, [genre, locale])
  const byCode = Object.fromEntries(languages.map(l => [l.code, l]))
  const shown = genre ? items.filter(i => i.writing.genre === genre) : items
  const [first, ...rest] = shown
  // Count the merged feed items, not per-language files, so tab numbers match what is shown
  const tabs = [{ slug: '', label: t('feed.all'), icon: '✨', count: items.length },
    ...genres.map(g => ({ ...g, label: g.names?.[locale] ?? g.label, count: items.filter(i => i.writing.genre === g.slug).length }))]
  const card = (i: Item, featured = false) => (
    <WritingCard key={i.writing.url} writing={i.writing} featured={featured}
      languages={i.langs.map(c => byCode[c]).filter(Boolean)} />
  )

  return (
    <section aria-labelledby="feed-title">
      <div className="sticky top-[calc(3.5rem+env(safe-area-inset-top))] z-30 -mx-4 sm:-mx-6 px-4 sm:px-6 py-3 mb-6 bg-gray-50/90 dark:bg-slate-900/90 backdrop-blur-md">
        <h2 id="feed-title" className="sr-only">{t('feed.title')}</h2>
        <div role="tablist" aria-label={t('feed.contentTypes')} className="relative flex gap-2 overflow-x-auto [scrollbar-width:none]">
          {pill && (
            <span aria-hidden style={{ left: pill.left, width: pill.width }}
              className="absolute inset-y-0 rounded-full bg-gray-900 dark:bg-white shadow-md transition-[left,width] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]" />
          )}
          {tabs.map(t => (
            <button
              key={t.slug}
              ref={el => { tabRefs.current[t.slug] = el }}
              role="tab"
              aria-selected={genre === t.slug}
              onClick={() => setGenre(t.slug)}
              className={`relative shrink-0 flex items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold transition-colors ${
                genre === t.slug
                  ? `text-white dark:text-gray-900 ${pill ? '' : 'bg-gray-900 dark:bg-white shadow-md'}`
                  : 'bg-white dark:bg-gray-800 text-gray-600 dark:text-gray-300 ring-1 ring-gray-200 dark:ring-gray-700 hover:ring-gray-400'
              }`}
            >
              <span aria-hidden>{t.icon}</span>{t.label}
              <span className={`text-xs ${genre === t.slug ? 'opacity-70' : 'text-gray-400'}`}>{t.count}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Keyed by genre: switching tabs re-mounts the feed, which fades it in */}
      <div key={genre} className="page-enter">
        {first && <div className="mb-6">{card(first, true)}</div>}
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{rest.map(i => card(i))}</div>
      </div>
    </section>
  )
}
