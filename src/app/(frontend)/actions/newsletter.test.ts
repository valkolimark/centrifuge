import { afterEach, describe, expect, it, vi } from 'vitest'
import { requestNewsletter, type SignupState } from './newsletter'

const db = vi.hoisted(() => ({ find: vi.fn(), create: vi.fn() }))
const verify = vi.hoisted(() => vi.fn())
vi.mock('@/lib/payload', () => ({ getPayloadClient: async () => db }))
vi.mock('@/lib/forms/turnstile', () => ({ verifyTurnstile: verify }))
const initial: SignupState = { status: 'idle', attempts: 0, message: '' }
function signup(email = 'Consulting@example.com', honeypot = '') {
  const data = new FormData()
  data.set('email', email)
  data.set('signup_time', honeypot)
  data.set('page', '/brands/alfa-laval/')
  return requestNewsletter(initial, data)
}
describe('Shop notes signup', () => {
  afterEach(() => {
    vi.unstubAllEnvs()
    vi.resetAllMocks()
  })
  it('never writes preview submissions', async () => {
    vi.stubEnv('CW_SNAPSHOT_PREVIEW', '1')
    expect((await signup()).status).toBe('preview')
    expect(db.find).not.toHaveBeenCalled()
    expect(db.create).not.toHaveBeenCalled()
  })
  it('rejects invalid email, bot submissions and failed verification', async () => {
    vi.stubEnv('CW_SNAPSHOT_PREVIEW', '0')
    verify.mockResolvedValue(false)
    expect((await signup('wrong')).status).toBe('error')
    expect((await signup(undefined, 'bot')).status).toBe('error')
    expect((await signup()).status).toBe('error')
    expect(verify).toHaveBeenCalledTimes(1)
    expect(db.create).not.toHaveBeenCalled()
  })
  it('records consent and ignores repeat requests for the same list', async () => {
    vi.stubEnv('CW_SNAPSHOT_PREVIEW', '0')
    verify.mockResolvedValue(true)
    db.find
      .mockResolvedValueOnce({ docs: [] })
      .mockResolvedValueOnce({ docs: [{ id: 1 }] })
    expect((await signup()).status).toBe('saved')
    expect((await signup()).status).toBe('saved')
    expect(db.create).toHaveBeenCalledTimes(1)
    expect(db.create.mock.calls[0][0]).toMatchObject({
      collection: 'form-submissions',
      data: {
        email: 'consulting@example.com',
        pageSource: '/brands/alfa-laval/',
        payload: { formType: 'newsletter', consent: 'Shop notes' },
      },
    })
  })
})
