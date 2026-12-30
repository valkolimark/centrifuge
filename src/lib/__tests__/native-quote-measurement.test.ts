import { afterEach, describe, expect, it, vi } from 'vitest'
import { trackFormSubmit, type FormType } from '../analytics'
import { publicMeasurementHeaders, securityHeaders, lpSecurityHeaders, campaignCspHeaders } from '../security-headers.mjs'

describe('native quote measurement', () => {
  afterEach(() => vi.unstubAllGlobals())

  it('emits a distinct quote event alongside the existing successful form event, without lead details', () => {
    const dataLayer: unknown[] = []
    vi.stubGlobal('window', { dataLayer })
    trackFormSubmit('request_quote', '/services/centrifuge-repair/')
    expect(dataLayer).toEqual([
      { event: 'form_submit', form_type: 'request_quote', page_source: '/services/centrifuge-repair/' },
      { event: 'cw_quote_submit' },
    ])
  })

  const otherTypes: Exclude<FormType, 'request_quote'>[] = [
    'emergency_service', 'free_inspection', 'sell_centrifuge', 'contact', 'send_photos',
  ]
  it.each(otherTypes)('does not classify %s as a quote request', (type) => {
    const dataLayer: unknown[] = []
    vi.stubGlobal('window', { dataLayer })
    trackFormSubmit(type, '/contact-cw/')
    expect(dataLayer).toEqual([{ event: 'form_submit', form_type: type, page_source: '/contact-cw/' }])
  })
})

describe('native public measurement CSP', () => {
  const csp = (headers: { key: string; value: string }[]) =>
    headers.find((header) => header.key === 'Content-Security-Policy')!.value
  const directive = (policy: string, name: string) =>
    policy.split('; ').find((entry) => entry.startsWith(name + ' '))!.split(' ').slice(1)

  it('allows documented Ads measurement endpoints only in the public native override', () => {
    const publicPolicy = csp(publicMeasurementHeaders)
    const legacyPolicy = csp(securityHeaders)
    const origins = directive(publicPolicy, 'connect-src')
    for (const host of ['https://ad.doubleclick.net', 'https://www.google.com', 'https://www.google.ca',
      'https://www.googleadservices.com', 'https://googleads.g.doubleclick.net', 'https://pagead2.googlesyndication.com',
      'https://analytics.google.com', 'https://stats.g.doubleclick.net']) {
      expect(origins).toContain(host)
      expect(directive(legacyPolicy, 'connect-src')).not.toContain(host)
      expect(directive(csp(lpSecurityHeaders), 'connect-src')).not.toContain(host)
      expect(directive(csp(campaignCspHeaders), 'connect-src')).not.toContain(host)
    }
    for (const host of ['https://www.googleadservices.com', 'https://googleads.g.doubleclick.net']) {
      expect(directive(publicPolicy, 'script-src')).toContain(host)
      expect(directive(legacyPolicy, 'script-src')).not.toContain(host)
      expect(directive(csp(lpSecurityHeaders), 'script-src')).not.toContain(host)
      expect(directive(csp(campaignCspHeaders), 'script-src')).not.toContain(host)
    }
    expect(directive(publicPolicy, 'frame-src')).toContain('https://www.googletagmanager.com')
    expect(directive(publicPolicy, 'object-src')).toEqual(["'none'"])
    expect(directive(publicPolicy, 'frame-ancestors')).toEqual(["'self'"])
    expect(directive(publicPolicy, 'form-action')).toEqual(["'self'"])
    expect(directive(publicPolicy, 'script-src').includes("'unsafe-eval'")).toBe(
      directive(legacyPolicy, 'script-src').includes("'unsafe-eval'"),
    )
  })
})
