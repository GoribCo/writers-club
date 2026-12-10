import { markdownPage } from '@/components/MarkdownPage'

export const dynamic = 'force-static'
const { Page, generateMetadata } = markdownPage('faq', null, { accordion: true, faqData: true })
export { generateMetadata }
export default Page
