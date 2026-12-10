import { markdownPage } from '@/components/MarkdownPage'

export const dynamic = 'force-static'
const { Page, generateMetadata } = markdownPage('help', null, { accordion: true })
export { generateMetadata }
export default Page
