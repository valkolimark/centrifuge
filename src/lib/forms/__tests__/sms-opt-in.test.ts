import { describe, expect, it } from 'vitest'
import { SMS_OPT_IN, smsOptInValue } from '../config'
import { validateSubmission } from '../schema'

describe('text message opt-in', () => {
  it('counts only a checked box as consent', () => {
    expect(smsOptInValue('yes')).toBe('Yes')
    for (const v of [undefined, '', 'no', 'on', 'true']) expect(smsOptInValue(v)).toBe('No')
  })

  it('names the company, the opt-out, and that consent is not required', () => {
    expect(SMS_OPT_IN.terms).toContain('Centrifuge World')
    expect(SMS_OPT_IN.terms).toContain('Reply STOP')
    expect(SMS_OPT_IN.terms).toContain('not a condition of purchase')
  })

  it('never blocks a submission and survives validation', () => {
    const lead = { name: 'Pat', email: 'pat@example.com', phone: '281-555-0142' }
    expect(validateSubmission('contact', lead).ok).toBe(true)
    expect(validateSubmission('contact', { ...lead, smsOptIn: 'No' }).data?.smsOptIn).toBe('No')
  })
})
