import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { campaignPages } from '../campaign-pages.mjs'
import { campaignCspHeaders, lpSecurityHeaders } from '../security-headers.mjs'

// The campaign landing pages are static HTML, so nothing else checks their search tags at build time.
const text = (html: string) =>
  html
    .replace(/<(script|style)[\s\S]*?<\/\1>/g, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&rsquo;/g, '’')
    .replace(/&amp;/g, '&')
    .replace(/\s+/g, ' ')

describe.each(campaignPages)('/lp/$slug/', ({ slug, service }) => {
  const html = readFileSync(join(process.cwd(), 'public/lp', slug, 'index.html'), 'utf8')
  const url = `https://centrifuge.com/lp/${slug}/`

  it('is open to search, with its own title, description and canonical', () => {
    expect(html).not.toMatch(/noindex/)
    expect(html).toContain(`<link rel="canonical" href="${url}">`)
    expect(html.match(/<h1/g)).toHaveLength(1)
    const title = html.match(/<title>(.*?)<\/title>/)![1]
    const description = html.match(/<meta name="description" content="(.*?)">/)![1]
    expect(title.length).toBeLessThanOrEqual(60)
    expect(description.length).toBeLessThanOrEqual(155)
  })

  it('has valid JSON-LD that matches what the page shows', () => {
    const graph = JSON.parse(html.match(/<script type="application\/ld\+json">(.*?)<\/script>/)![1])['@graph']
    const byType = (t: string) => graph.find((n: { '@type': string }) => n['@type'] === t)
    expect(byType('Service').url).toBe(url)
    expect(byType('BreadcrumbList').itemListElement[2].item).toBe(`https://centrifuge.com/services/${service}/`)
    const page = text(html)
    for (const q of byType('FAQPage').mainEntity) {
      expect(page).toContain(q.name)
      expect(page).toContain(q.acceptedAnswer.text)
    }
    const words = byType('Service').description.split(/\s+/).length
    expect(words).toBeGreaterThanOrEqual(40)
    expect(words).toBeLessThanOrEqual(60)
  })
})

it('allows Cognito to render the form on campaign pages only', () => {
  const csp = (headers: { key: string; value: string }[]) => headers.find((h) => h.key === 'Content-Security-Policy')!.value
  expect(csp(campaignCspHeaders)).toContain("script-src 'self' 'unsafe-inline' 'unsafe-eval' https://www.cognitoforms.com")
  expect(csp(campaignCspHeaders)).toContain('https://static.cognitoforms.com')
  expect(csp(lpSecurityHeaders)).not.toContain('unsafe-eval')
})

it('has unique titles', () => {
  const titles = campaignPages.map(({ slug }) =>
    readFileSync(join(process.cwd(), 'public/lp', slug, 'index.html'), 'utf8').match(/<title>(.*?)<\/title>/)![1],
  )
  expect(new Set(titles).size).toBe(titles.length)
})
