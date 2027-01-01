import { Blueprint } from '@/components/ui/Blueprint'
import type { ReactNode } from 'react'
import Image from 'next/image'
import { TrackedButtonLink } from '@/components/ui/TrackedButtonLink'
import { PhoneLink } from '@/components/ui/PhoneLink'
import { mainPhone } from '@/lib/site'
import { cn } from '@/lib/cn'

// Service-page hero: keyword H1, a lead paragraph, proof points, two CTAs (quote
// form + main line) and the 24/7 line above the fold, with an optional media
// column (shop photo or click-to-load video). Proof values are the CLAUDE.md
// business facts; phone numbers come from nap.json through lib/site.
const PROOF = [
  { value: 'Since 1939', label: 'Repairing centrifuges' },
  { value: '45+ brands', label: 'Centrifuge brands serviced' },
  { value: '3 US shops', label: 'Houston and Chicago area' },
  { value: '24/7', label: 'Emergency response' },
]

function Check() {
  return (
    <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true" className="mt-0.5 shrink-0 text-blue-bright">
      <circle cx="10" cy="10" r="9" stroke="currentColor" strokeWidth="1.5" />
      <path d="M6 10.5l2.6 2.6L14 7.6" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

export function ServiceHero({
  eyebrow,
  title,
  lead,
  points,
  image,
  media,
  mediaCaption,
  quoteHref = '#quote',
  location = 'service_hero',
}: {
  eyebrow: string
  title: ReactNode
  lead?: ReactNode
  points?: string[]
  /** Background photo, shown dimmed behind the overlay. */
  image?: { src: string; alt: string }
  /** Right-column media: a photo or a VideoFacade. */
  media?: ReactNode
  mediaCaption?: string
  quoteHref?: string
  /** GA4 cta_location for the hero buttons. */
  location?: string
}) {
  return (
    <section className="relative overflow-hidden bg-blue-deep text-white">
      {image ? (
        <div className="absolute inset-0">
          <Image
            src={image.src}
            alt={image.alt}
            fill
            priority
            fetchPriority="high"
            quality={45}
            sizes="100vw"
            className="object-cover opacity-30"
          />
        </div>
      ) : null}
      {/* Overlay keeps the text side dark; the glow lifts the media side. */}
      <div className="absolute inset-0 bg-gradient-to-r from-blue-deep via-blue-deep/90 to-blue-deep/60" aria-hidden="true" />
      <div
        className="absolute inset-0"
        style={{ background: 'radial-gradient(55% 70% at 88% 18%, rgb(0 184 255 / 0.20), transparent 70%)' }}
        aria-hidden="true"
      />

      {!image && <Blueprint surface="panel" />}
      <div className="container-cw relative pt-[var(--space-8)] pb-[var(--space-7)] lg:pt-[var(--space-9)]">
        <div className={cn(media ? 'grid items-center gap-10 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:gap-14' : '')}>
          <div className="flex max-w-2xl flex-col items-start">
            <p className="mb-4 inline-flex items-center gap-2 rounded-pill border border-white/20 bg-white/5 px-3 py-1 text-sm font-semibold tracking-wide text-white">
              <span className="h-2 w-2 rounded-pill bg-blue-bright" aria-hidden="true" />
              {eyebrow}
            </p>
            <h1 className="text-white">{title}</h1>
            {lead ? <p className="mt-5 text-lg text-white/90">{lead}</p> : null}

            {points?.length ? (
              <ul className="order-2 mt-7 space-y-2.5 lg:order-1 lg:mt-6">
                {points.map((p) => (
                  <li key={p} className="flex gap-3 text-white">
                    <Check />
                    <span>{p}</span>
                  </li>
                ))}
              </ul>
            ) : null}

            <div className="order-1 flex flex-col lg:order-2">
            <div className="mt-7 flex flex-wrap gap-3 lg:mt-8">
              <TrackedButtonLink href={quoteHref} variant="on-dark" size="lg" ctaLabel="Hero — Request a Quote" ctaLocation={location}>
                Request a Quote
              </TrackedButtonLink>
              <TrackedButtonLink
                href={`tel:${mainPhone.number}`}
                variant="outline-dark"
                size="lg"
                ctaLabel="Hero — Call main"
                ctaLocation={location}
                phoneRole="main"
                phoneNumber={mainPhone.number}
              >
                Call {mainPhone.display}
              </TrackedButtonLink>
            </div>

            <p className="mt-5 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-white">
              <span className="rounded-button bg-safety px-2 py-0.5 text-xs font-bold tracking-wide text-white">24/7</span>
              <span>Machine down now? Emergency line:</span>
              <PhoneLink role="emergency" className="text-white underline underline-offset-2 hover:text-white" />
            </p>
            </div>
          </div>

          {media ? (
            <figure className="w-full lg:justify-self-end">
              <div className="overflow-hidden rounded-card shadow-lg ring-1 ring-white/20">{media}</div>
              {mediaCaption ? <figcaption className="mt-3 text-sm text-white/80">{mediaCaption}</figcaption> : null}
            </figure>
          ) : null}
        </div>

        <dl className="mt-10 grid grid-cols-2 gap-x-6 gap-y-5 border-t border-white/15 pt-6 md:grid-cols-4">
          {PROOF.map((p) => (
            <div key={p.value}>
              <dt className="sr-only">{p.label}</dt>
              <dd>
                <span className="block font-heading text-xl font-bold text-white md:text-2xl">{p.value}</span>
                <span className="mt-0.5 block text-sm text-white/80">{p.label}</span>
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  )
}
