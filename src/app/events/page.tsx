import type { Metadata } from 'next'
import { getSite, getEvents } from '@/lib/content'
import EventList from '@/components/EventList'
import JsonLd from '@/components/JsonLd'
import { T } from '@/components/I18n'
import { absUrl } from '@/lib/url'
import { markdownPage } from '@/components/MarkdownPage'
import PageHeader from '@/components/PageHeader'

const site = getSite()

export const dynamic = 'force-static'
export const metadata: Metadata = markdownPage('events').generateMetadata()

export default function EventsPage() {
  const events = getEvents()
  return (
    <div>
      <JsonLd data={events.map(e => ({
        '@context': 'https://schema.org', '@type': 'Event', name: e.title, description: e.description,
        startDate: e.date, eventAttendanceMode: 'https://schema.org/OfflineEventAttendanceMode',
        location: { '@type': 'Place', name: e.place || site.name },
        organizer: { '@type': 'Organization', name: site.name, url: absUrl('/') },
        url: absUrl(`/events/#${e.slug}`),
      }))} />
      <PageHeader title={<T k="events.title" />} intro={<T k="events.intro" />} />
      {/* Event cards read best at a text width */}
      <div className="max-w-3xl"><EventList events={events} /></div>
    </div>
  )
}
