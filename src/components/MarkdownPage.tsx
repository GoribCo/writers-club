import Link from 'next/link'
import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import { getPage } from '@/lib/content'
import JsonLd from './JsonLd'
import PageHeader, { READING } from './PageHeader'

/** Split Markdown at its `## ` headings: the text before the first one, then one {q, a} per heading. */
function sections(body: string) {
  const [intro, ...rest] = body.split(/^## /m)
  return { intro, items: rest.map(s => { const [q, ...a] = s.split('\n'); return { q: q.trim(), a: a.join('\n').trim() } }) }
}

/**
 * Page + metadata for contents/pages/{slug}.md, served at /{slug}/. `Extra` renders below the text (full width).
 * `accordion`: each `## Heading` section becomes a collapsible item.
 * `faqData`: also emit FAQPage structured data (only where the headings are real questions).
 */
export function markdownPage(slug: string, Extra?: (() => React.ReactNode) | null, { accordion = false, faqData = false } = {}) {
  return {
    generateMetadata(): Metadata {
      const p = getPage(slug)
      return { title: p?.title, description: p?.description, alternates: { canonical: `/${slug}/` } }
    },
    Page() {
      const p = getPage(slug)
      if (!p) notFound()
      const md = (text: string) => <ReactMarkdown remarkPlugins={[remarkGfm]}
        // internal links through next/link so they get the basePath
        components={{ a: ({ href = '', children }) => href.startsWith('/') ? <Link href={href}>{children}</Link> : <a href={href}>{children}</a> }}>
        {text}
      </ReactMarkdown>
      const faq = accordion ? sections(p.body) : null
      return (
        <div>
        <PageHeader title={p.title} intro={p.description} />
        {/* Full width; only running text is capped at READING */}
        <div>
          {faq ? <>
            {faq.intro.trim() && <div className={`prose ${READING} mb-6`}>{md(faq.intro)}</div>}
            {faqData && <JsonLd data={{
              '@context': 'https://schema.org', '@type': 'FAQPage',
              mainEntity: faq.items.map(i => ({ '@type': 'Question', name: i.q, acceptedAnswer: { '@type': 'Answer', text: i.a } })),
            }} />}
            <div className="space-y-3">
              {faq.items.map(i => (
                <details key={i.q} className="accordion group reveal rounded-2xl bg-white dark:bg-gray-800/80 ring-1 ring-gray-200/70 dark:ring-gray-700/60 open:ring-indigo-300 dark:open:ring-indigo-800 transition-shadow open:shadow-md">
                  <summary className="flex cursor-pointer list-none items-center gap-3 px-5 py-4 font-semibold text-gray-900 dark:text-white [&::-webkit-details-marker]:hidden">
                    <span dir="auto" className="flex-1">{i.q}</span>
                    <span aria-hidden className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-gray-100 dark:bg-gray-700 text-gray-500 dark:text-gray-300 transition-transform duration-300 group-open:rotate-45 group-open:bg-indigo-600 group-open:text-white">+</span>
                  </summary>
                  <div dir="auto" className={`prose ${READING} px-5 pb-1`}>{md(i.a)}</div>
                </details>
              ))}
            </div>
          </> : <div className={`prose ${READING}`}>{md(p.body)}</div>}
        </div>
        {Extra && <div className="mt-10"><Extra /></div>}
        </div>
      )
    },
  }
}
