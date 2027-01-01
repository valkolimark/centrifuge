'use client'

import { useActionState, useEffect, useState } from 'react'
import { usePathname } from 'next/navigation'
import { requestNewsletter, type SignupState } from '@/app/(frontend)/actions/newsletter'
import { trackEvent } from '@/lib/analytics'
import { Blueprint } from '@/components/ui/Blueprint'
import { Turnstile } from './Turnstile'
import { Honeypot } from './Honeypot'
import Link from 'next/link'

const empty: SignupState = { status: 'idle', message: '', attempts: 0 }
export function Newsletter() {
  const [state, send, pending] = useActionState(requestNewsletter, empty)
  const [active, setActive] = useState(false)
  const path = usePathname()
  useEffect(() => {
    if (state.status === 'saved')
      trackEvent({ event: 'form_submit', form_type: 'newsletter', page_source: path })
  }, [state, path])
  return (
    <section id="newsletter" aria-label="Newsletter" className="cw-newsletter text-white">
      <Blueprint surface="newsletter"/>
      <div className="container-cw relative grid items-center gap-7 py-10 md:grid-cols-2 lg:gap-20 lg:py-12">
        <div>
          <p className="cw-kicker" style={{ color: 'var(--color-blue-bright)' }}>
            Newsletter
          </p>
          <h2 className="mt-2 text-4xl tracking-tight text-white lg:text-5xl">
            Shop notes<span className="text-blue-bright">.</span>
          </h2>
          <p className="mt-3 max-w-sm text-white/85">
            Get centrifuge maintenance tips, rebuild stories and technical updates by
            email.
          </p>
        </div>
        <form action={send}>
          <Honeypot name="signup_time" />
          <input type="hidden" name="page" value={path} />
          {state.status !== 'saved' && (
            <>
              <div className="flex flex-wrap gap-2">
                <input
                  type="email"
                  required
                  autoComplete="email"
                  name="email"
                  placeholder="Your email address"
                  aria-label="Email for Shop notes"
                  onFocus={() => setActive(true)}
                  maxLength={254}
                  className="min-h-12 min-w-0 flex-[1_1_12rem] rounded-button border border-white/50 bg-white px-4 text-[#071925] placeholder:text-steel-500"
                />
                <button
                  disabled={pending}
                  type="submit"
                  className="min-h-12 grow cursor-pointer rounded-button bg-blue-bright px-6 font-bold text-[#041b2c] hover:bg-[#70daff] sm:grow-0"
                >
                  {pending ? 'Submitting…' : 'Subscribe →'}
                </button>
              </div>
              <p className="mt-3 text-sm text-white/75">
                By subscribing you agree to receive Shop notes.{' '}
                <Link href="/privacy-policy/" className="text-white underline">
                  Privacy policy
                </Link>
              </p>
              {active && <Turnstile resetSignal={state.attempts} />}
            </>
          )}
          <p role="status" className="mt-2 text-sm text-white">
            {state.message}
          </p>
        </form>
      </div>
    </section>
  )
}
