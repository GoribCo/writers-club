import type { Metadata } from 'next'
import { getCollections } from '@/lib/content'
import CollectionCard from '@/components/CollectionCard'
import { T } from '@/components/I18n'
import { markdownPage } from '@/components/MarkdownPage'
import PageHeader from '@/components/PageHeader'

export const dynamic = 'force-static'
export const metadata: Metadata = markdownPage('collections').generateMetadata()

export default function CollectionsPage() {
  return (
    <div>
      <PageHeader title={<T k="collections.title" />} />
      <div className="grid gap-5 sm:grid-cols-2">
        {getCollections().map(c => <CollectionCard key={c.slug} c={c} />)}
      </div>
    </div>
  )
}

