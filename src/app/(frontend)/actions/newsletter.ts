'use server'

import { z } from 'zod'
import { getPayloadClient } from '@/lib/payload'
import { verifyTurnstile } from '@/lib/forms/turnstile'

export type SignupState = {
  status: 'idle' | 'error' | 'saved' | 'preview'
  message: string
  attempts: number
}
const emailSchema = z.string().trim().email().max(254).toLowerCase()

/** Collect only an explicit newsletter request. Never enqueue a sales lead or send mail. */
export async function requestNewsletter(
  previous: SignupState,
  form: FormData,
): Promise<SignupState> {
  const attempts = previous.attempts + 1
  const email = emailSchema.safeParse(form.get('email'))
  if (!email.success || form.get('signup_time')) {
    return { status: 'error', message: 'Enter a valid email address.', attempts }
  }
  if (process.env.CW_SNAPSHOT_PREVIEW === '1') {
    return {
      status: 'preview',
      message: 'Preview only. Your email address was not saved.',
      attempts,
    }
  }
  if (!(await verifyTurnstile(String(form.get('cf-turnstile-response') || '')))) {
    return {
      status: 'error',
      message: 'Please complete the verification and try again.',
      attempts,
    }
  }
  const page = String(form.get('page') || '/')
  const pageSource = /^\/[a-z0-9/-]{0,180}$/.test(page) ? page : '/'
  const details = 'Newsletter signup for Shop notes'
  try {
    const payload = await getPayloadClient()
    const existing = await payload.find({
      collection: 'form-submissions',
      limit: 1,
      depth: 0,
      where: {
        and: [{ email: { equals: email.data } }, { details: { equals: details } }],
      },
    })
    if (!existing.docs.length) {
      await payload.create({
        collection: 'form-submissions',
        data: {
          type: 'contact',
          email: email.data,
          pageSource,
          details,
          payload: {
            formType: 'newsletter',
            consent: 'Shop notes',
            requestedAt: new Date().toISOString(),
          },
        },
      })
    }
    return {
      status: 'saved',
      message: 'Thanks. We received your Shop notes signup.',
      attempts,
    }
  } catch {
    return {
      status: 'error',
      message: 'We couldn’t save your signup. Please try again.',
      attempts,
    }
  }
}
