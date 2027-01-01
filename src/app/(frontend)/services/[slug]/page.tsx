import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { SiteShell } from '@/components/layout/SiteShell'
import { Section } from '@/components/ui/Section'
import { TrackedButtonLink } from '@/components/ui/TrackedButtonLink'
import { PhoneLink } from '@/components/ui/PhoneLink'
import { Breadcrumbs } from '@/components/layout/Breadcrumbs'
import { Hero } from '@/components/blocks/Hero'
import { InsideButton } from '@/components/machines/InsideButton'
import { FilterComparison } from '@/components/machines/FilterComparison'
import { ServiceHero } from '@/components/blocks/ServiceHero'
import { AnswerBox } from '@/components/blocks/AnswerBox'
import { ServiceCapabilities } from '@/components/blocks/ServiceCapabilities'
import { ProcessSteps } from '@/components/blocks/ProcessSteps'
import { EmergencyCallout } from '@/components/blocks/EmergencyCallout'
import { FAQAccordion } from '@/components/blocks/FAQAccordion'
import { RelatedDirectory } from '@/components/blocks/RelatedDirectory'
import { RelatedLinks } from '@/components/blocks/RelatedLinks'
import { campaignPages } from '@/lib/campaign-pages.mjs'
import { CTABanner } from '@/components/blocks/CTABanner'
import { QuoteForm } from '@/components/forms/QuoteForm'
import { VideoFacade, type VideoSource } from '@/components/blocks/VideoFacade'
import { FlyApartSection } from '@/components/blocks/FlyApartSection'
import type { FlyApartModelKey } from '@/lib/flyapart-models'
import { SERVICE_VIDEO } from '@/lib/page-media'
import { categories, photo, servicePhotos } from '@/content/equipment'
import { profiles } from '@/content/oem-equipment'
import { brandDirectory } from '@/lib/brand-paths'
import { ShopPhotos } from '@/components/machines/EquipmentPhotos'
import { toVideoSource } from '@/lib/videos'
import { JsonLd } from '@/components/JsonLd'
import { getService, getServices, stripTodo } from '@/lib/content'
import { SERVICE_PAGE_EXTRAS, type ServiceImage } from '@/content/service-pages'
import { INDUSTRIES } from '@/lib/stubs'
import { buildMetadata } from '@/lib/seo'
import { SITE_URL, brandBySlug, mainPhone } from '@/lib/site'
import { serviceSchema, faqPageSchema } from '@/lib/schema'

// ISR: rebuilt on publish via the collection's revalidate hook.
export const revalidate = 86400
export const dynamicParams = true

interface LinkItem { label: string; href: string }

// Interactive 3D fly-apart models, by service slug. The decanter anchor is linked from
// the homepage feature bands (see FlyApartFeature) — keep its id stable.
const FLYAPART_BY_SLUG: Record<string, { model: FlyApartModelKey; id: string; heading: string; intro: string }> = {
  'decanter-centrifuge-repair': {
    model: 'decanter',
    id: 'rotating-assembly',
    heading: 'Inside a decanter rotating assembly',
    intro:
      'Rotate the assembly, fly it apart, and point at any part to see what it does: the bowl, scroll conveyor, gearbox, and bearings we restore and balance in a decanter repair.',
  },
  'basket-centrifuge-repair': {
    model: 'basket',
    id: 'inside-the-machine',
    heading: 'Inside a basket centrifuge',
    intro:
      'Rotate the machine, fly it apart, and click any part to see what it does, from the top drive and spindle bearings down to the basket, plow, and discharge chute.',
  },
  'disc-stack-centrifuge-repair': {
    model: 'discstack',
    id: 'inside-the-machine',
    heading: 'Inside a disc stack centrifuge',
    intro:
      'Rotate the machine, fly it apart, and click any part to see what it does: the bowl, disc stack, sliding piston, paring disc, and operating-water parts, down to the spindle bearings and drive.',
  },
}

// Hero videos use the 16:9 maxres poster (the default hqdefault poster is 4:3 with bars).
function heroVideo(id: string, title: string): VideoSource {
  return {
    provider: 'youtube',
    id,
    title,
    poster: {
      src: `https://i.ytimg.com/vi/${id}/maxresdefault.jpg`,
      alt: `${title} — Centrifuge World`,
      width: 1280,
      height: 720,
    },
  }
}

function CheckIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true" className="mt-0.5 shrink-0 text-blue">
      <circle cx="10" cy="10" r="9" stroke="currentColor" strokeWidth="1.5" />
      <path d="M6 10.5l2.6 2.6L14 7.6" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

function Photo({ image, caption, badge, wide }: { image: ServiceImage; caption?: string; badge?: string; wide?: boolean }) {
  return (
    <figure className="overflow-hidden rounded-card border border-steel-300 bg-white">
      <div className="relative">
        <Image
          src={image.src}
          alt={image.alt}
          width={image.width}
          height={image.height}
          sizes="(max-width: 1024px) 100vw, 560px"
          quality={60}
          className={`${wide ? 'aspect-[2/1]' : 'aspect-[4/3]'} w-full object-cover`}
        />
        {badge ? (
          <span className="absolute left-3 top-3 rounded-button bg-navy px-2.5 py-1 text-xs font-bold uppercase tracking-wide text-white">
            {badge}
          </span>
        ) : null}
      </div>
      {caption ? <figcaption className="px-4 py-3 text-sm text-steel-500">{caption}</figcaption> : null}
    </figure>
  )
}

export async function generateStaticParams() {
  return (await getServices()).map((s) => ({ slug: s.slug }))
}

const serviceIntake: Record<string,string> = {
  'field-service': 'Include your location and the machine model when requesting a visit.',
  'emergency-centrifuge-service': 'Have your location, model and fault message ready if available.',
  'centrifuge-rentals': 'Include the material, expected flow rate and rental dates.',
  'decanter-centrifuge-repair': 'Include the model, feed material and changes in solids or centrate.',
  'preventive-maintenance': 'Share operating hours, past inspections and your next planned shutdown.',
  'gearbox-repair': 'A photo of the gearbox plate helps identify the ratio and model.',
}
const conciseDescriptions: Record<string,string> = {
  'centrifuge-rebuilds': 'Get a centrifuge rebuild with bowl and scroll restoration, new bearings and seals, dynamic balancing and a documented test run.',
  'decanter-centrifuge-repair': 'Centrifuge World repairs decanter bowls, scrolls, gearboxes and bearings. Request an inspection, balancing and a test run for your decanter.',
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params
  const service = await getService(slug)
  if (!service) return { title: 'Service not found', robots: { index: false } }
  return buildMetadata(
    {
      title: service.seo?.title || `${service.title} | Centrifuge World`,
      description: (service.seo?.description?.length ?? 0) <= 155 && /[.?!]$/.test(service.seo?.description || '')
        ? service.seo?.description
        : conciseDescriptions[slug] || service.seo?.description || service.answerBox,
      noindex: service.seo?.noindex,
      ogImage: servicePhotos[slug]?.length ? photo(servicePhotos[slug][0]).src : undefined,
      canonicalOverride: service.seo?.canonicalOverride,
    },
    `/services/${service.slug}/`,
  )
}

export default async function ServicePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const service = await getService(slug)
  if (!service) notFound()

  const images = (servicePhotos[slug] ?? []).map(photo)
  const matchedBrands = brandDirectory.flatMap(brand => {
    if (brandBySlug(brand.slug)?.guide === 'system') return []
    const matches = profiles[brand.slug]?.equipment.filter(({ kind }) =>
      categories[kind].used && categories[kind].service === '/services/' + slug + '/')
    if (!matches?.length) return []
    const anchor = matches.length === 1 ? '#family-' + matches[0].kind : '#equipment'
    return [{ ...brand, href: '/brands/' + brand.slug + '/' + anchor }]
  })
  const url = `${SITE_URL}/services/${service.slug}/`
  const h1 = service.h1 || service.title
  const answer = service.answerBox ? stripTodo(service.answerBox).trim() : undefined
  const answerBox = answer && answer.split(/\s+/).length < 40 && serviceIntake[slug]
    ? answer + ' ' + serviceIntake[slug] : answer
  const intro = service.intro ? stripTodo(service.intro) : undefined
  const faqs = (service.faqs ?? [])
    .filter((f) => f.question && f.answer)
    .map((f) => ({ question: f.question, answer: stripTodo(f.answer) }))
  const guides = campaignPages.filter((p) => p.service === service.slug).map((p) => ({ label: p.label, href: `/lp/${p.slug}/` }))
  const relatedGroups = [
    guides.length ? { heading: 'Repair guides', links: guides } : null,
    service.relatedServices?.length ? { heading: 'Related services', links: service.relatedServices } : null,
    matchedBrands.length ? (slug === 'decanter-centrifuge-repair' ? {
      heading: 'Decanter brands', links: matchedBrands.map(({ name, href }) => ({ label: name, href })),
    } : null) : service.relatedBrands?.length ? { heading: 'Brands we service', links: service.relatedBrands } : null,
    service.relatedIndustries?.length ? { heading: 'Industries', links: service.relatedIndustries } : null,
  ].filter(Boolean) as { heading: string; links: LinkItem[] }[]

  // Long-form sections for the repair pages (src/content/service-pages.ts).
  const extras = SERVICE_PAGE_EXTRAS[service.slug]
  const industry = (s: string) => INDUSTRIES.find((i) => i.slug === s)
  const industryCards = (extras?.industries.items ?? []).flatMap((it) => {
    const found = industry(it.slug)
    return found ? [{ ...found, detail: it.detail }] : []
  })
  const industryAlso = (extras?.industries.also ?? []).flatMap((s) => industry(s) ?? [])
  // Brand names always come from data/oem-brands.json (CLAUDE.md rule 4).
  const brandChips = matchedBrands.length ? matchedBrands : (extras?.brands.slugs ?? []).flatMap((slug) => {
    const brand = brandBySlug(slug)
    return brand ? [{ ...brand, href: '/brands/' + slug + '/' }] : []
  })

  const heroMedia = extras?.heroMedia
  const heroPhoto = !heroMedia && !service.emergencyVariant ? images[0] : undefined
  const detailPhotos = heroPhoto ? images.slice(1) : images
  const lowerVideo =
    extras?.lowerVideo === false
      ? null
      : extras?.lowerVideo ??
        (SERVICE_VIDEO[service.slug]
          ? { videoId: SERVICE_VIDEO[service.slug], title: `${service.title} — Centrifuge World`, heading: 'See this work in the shop' }
          : null)
  const wide = extras ? 'max-w-5xl' : 'max-w-3xl'

  // Alternate white / steel section backgrounds in render order; a full-bleed colored
  // band (3D explorer, emergency callout) restarts the sequence on white.
  let flip = false
  const tone = () => ((flip = !flip) ? 'default' : 'subtle') as 'default' | 'subtle'
  const resetTone = () => {
    flip = false
    return null
  }

  // BreadcrumbList is emitted by <Breadcrumbs> and FAQPage only here, so each type
  // appears once on the page.
  const schema = [
    serviceSchema({ url, name: service.title, serviceType: `${service.title} — industrial centrifuges`, description: answerBox, images }),
    faqs.length ? faqPageSchema(faqs) : null,
  ].filter(Boolean) as Record<string, unknown>[]

  return (
    <SiteShell>
      <JsonLd data={schema} />
      <Breadcrumbs items={[{ name: 'Services', url: '/services/' }, { name: service.title, url: `/services/${service.slug}/` }]} />

      {service.emergencyVariant ? (
        <Hero variant="emergency" eyebrow="Centrifuge service" title={h1} subtitle={intro} />
      ) : (
        <ServiceHero
          eyebrow={extras?.heroEyebrow ?? 'Centrifuge service'}
          title={h1}
          lead={intro}
          points={extras?.heroPoints}
          location={`service_hero_${service.slug}`}
          mediaCaption={heroMedia?.caption ?? heroPhoto?.caption}
          media={
            heroMedia?.kind === 'video' ? (
              <VideoFacade video={heroVideo(heroMedia.videoId, heroMedia.title)} className="rounded-none border-0" />
            ) : heroMedia?.kind === 'image' ? (
              <Image
                src={heroMedia.image.src}
                alt={heroMedia.image.alt}
                width={heroMedia.image.width}
                height={heroMedia.image.height}
                sizes="(max-width: 1024px) 100vw, 520px"
                quality={75}
                loading="eager"
                className="aspect-[4/3] w-full object-cover"
              />
            ) : heroPhoto ? (
              <Image src={heroPhoto.src} alt={heroPhoto.alt} width={heroPhoto.width} height={heroPhoto.height}
                priority sizes="(max-width:1023px) 94vw, 520px" className="aspect-[4/3] w-full object-cover" />
            ) : undefined
          }
        />
      )}

      <Section tone={tone()}>
        <div className={`mx-auto ${wide}`}>
          {answerBox ? (
            <div className="max-w-3xl">
              <AnswerBox question={service.answerBoxQuestion || `About ${service.title}`}>
                {answerBox}
              </AnswerBox>
            </div>
          ) : null}

          {detailPhotos.length > 0 && (
            <section className="mt-10" aria-label="Shop photos">
              <h2 className="text-2xl">{service.slug === 'centrifuge-rentals' ? 'Equipment examples' : 'Photos from the shop and field'}</h2>
              <ShopPhotos images={detailPhotos} />
            </section>
          )}

          {service.slug === 'pusher-peeler-centrifuge-repair' && <FilterComparison />}

        </div>
        {service.capabilities?.length ? (
          <section className="mt-14" aria-labelledby="service-capabilities">
            <h2 id="service-capabilities" className="cw-section-title">{service.capabilitiesHeading || 'What we do'}</h2>
            <ServiceCapabilities slug={service.slug} items={service.capabilities} />
          </section>
        ) : null}
      </Section>

      {extras ? (
        <Section tone={tone()}>
          <div className={`mx-auto ${wide}`}>
            <div className="max-w-3xl">
              <h2>{extras.symptoms.heading}</h2>
              <p className="mt-2 text-steel-700">{extras.symptoms.intro}</p>
            </div>
            <ul className="mt-6 grid gap-4 md:grid-cols-2">
              {extras.symptoms.rows.map((row) => (
                <li key={row.symptom} className="cw-info-card rounded-card border border-steel-300 bg-white p-5">
                  <h3 className="text-[1.0625rem] tracking-normal text-navy">{row.symptom}</h3>
                  <dl className="mt-3 space-y-2 text-sm">
                    <div>
                      <dt className="font-semibold text-steel-700">Likely cause</dt>
                      <dd className="text-steel-700">{row.cause}</dd>
                    </div>
                    <div>
                      <dt className="font-semibold text-steel-700">What we do</dt>
                      <dd className="text-steel-700">{row.action}</dd>
                    </div>
                  </dl>
                </li>
              ))}
            </ul>

            <div className="mt-8 flex flex-col items-start gap-5 rounded-card bg-navy p-6 text-white md:flex-row md:items-center md:justify-between">
              <div className="max-w-2xl">
                <p className="font-heading text-xl font-bold text-white">{extras.midCta.heading}</p>
                <p className="mt-1 text-white/90">{extras.midCta.body}</p>
              </div>
              <div className="flex shrink-0 flex-wrap gap-3">
                <TrackedButtonLink href="#quote" variant="on-dark" ctaLabel="Symptoms — Request a Quote" ctaLocation={`service_symptoms_${service.slug}`}>
                  Request a Quote
                </TrackedButtonLink>
                <TrackedButtonLink
                  href={`tel:${mainPhone.number}`}
                  variant="outline-dark"
                  ctaLabel="Symptoms — Call main"
                  ctaLocation={`service_symptoms_${service.slug}`}
                  phoneRole="main"
                  phoneNumber={mainPhone.number}
                >
                  Call {mainPhone.display}
                </TrackedButtonLink>
              </div>
            </div>
          </div>
        </Section>
      ) : null}

      {extras?.sections.length ? (
        <Section tone={tone()}>
          <div className={`mx-auto grid ${wide} gap-10 lg:grid-cols-[minmax(0,1fr)_18rem] lg:gap-12`}>
            <div className="space-y-14">
            {extras.sections.map((sec) => (
              <div key={sec.heading}>
                <div>
                  <h2>{sec.heading}</h2>
                  <div className="mt-3 space-y-4 text-steel-700">
                    {sec.body.map((p) => (
                      <p key={p}>{p}</p>
                    ))}
                  </div>
                  {sec.list?.length ? (
                    <dl className="mt-5 grid gap-x-8 gap-y-4 sm:grid-cols-2">
                      {sec.list.map((it) => (
                        <div key={it.term} className="border-l-2 border-blue pl-4">
                          <dt className="font-semibold text-navy">{it.term}</dt>
                          <dd className="mt-0.5 text-sm text-steel-700">{it.detail}</dd>
                        </div>
                      ))}
                    </dl>
                  ) : null}
                  {sec.links?.length ? (
                    <ul className="mt-5 flex flex-wrap gap-x-5 gap-y-2 text-sm font-semibold">
                      {sec.links.map((l) => (
                        <li key={l.label}>
                          {'assembly' in l ? (
                            <InsideButton model={l.assembly} className="text-link hover:text-navy">
                              {l.label} ↗
                            </InsideButton>
                          ) : (
                            <Link href={l.href} className="text-link hover:text-navy">
                              {l.label} →
                            </Link>
                          )}
                        </li>
                      ))}
                    </ul>
                  ) : null}
                </div>
                {sec.figure ? (
                  <div className="mt-6">
                    <Photo image={sec.figure} caption={sec.figure.caption} wide />
                  </div>
                ) : null}
              </div>
            ))}
            </div>

            <aside aria-label="Request service" className="lg:sticky lg:top-28 lg:self-start">
              <div className="rounded-card border border-steel-300 bg-steel-100 p-5">
                <p className="font-heading text-lg font-bold text-navy">Talk to a centrifuge specialist</p>
                <p className="mt-2 text-sm text-steel-700">
                  Tell us the brand, the model, and what the machine is doing. Quotes are inspection-first.
                </p>
                <div className="mt-4 flex flex-col gap-2.5">
                  <TrackedButtonLink href="#quote" ctaLabel="Sidebar — Request a Quote" ctaLocation={`service_sidebar_${service.slug}`}>
                    Request a Quote
                  </TrackedButtonLink>
                  <TrackedButtonLink
                    href={`tel:${mainPhone.number}`}
                    variant="secondary"
                    ctaLabel="Sidebar — Call main"
                    ctaLocation={`service_sidebar_${service.slug}`}
                    phoneRole="main"
                    phoneNumber={mainPhone.number}
                  >
                    Call {mainPhone.display}
                  </TrackedButtonLink>
                </div>
                <p className="mt-4 border-t border-steel-300 pt-4 text-sm text-steel-700">
                  <span className="mr-2 rounded-button bg-safety px-2 py-0.5 text-xs font-bold tracking-wide text-white">24/7</span>
                  Machine down? <PhoneLink role="emergency" className="whitespace-nowrap text-link hover:text-navy" />
                </p>
              </div>
            </aside>
          </div>
        </Section>
      ) : null}

      {extras?.beforeAfter ? (
        <Section tone={tone()}>
          <div className={`mx-auto ${wide}`}>
            <div className="max-w-3xl">
              <h2>{extras.beforeAfter.heading}</h2>
              <p className="mt-2 text-steel-700">{extras.beforeAfter.intro}</p>
            </div>
            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              <Photo image={extras.beforeAfter.before} badge="Before" />
              <Photo image={extras.beforeAfter.after} badge="After" />
            </div>
          </div>
        </Section>
      ) : null}

      {service.process?.length ? (
        <Section tone={tone()}>
          <div>
            <h2 id="repair-process" className="cw-section-title">{service.processHeading || 'How it works'}</h2>
            <div className="mt-5">
              <ProcessSteps steps={service.process} />
            </div>
          </div>
        </Section>
      ) : null}

      {FLYAPART_BY_SLUG[service.slug] ? (
        <>
          <FlyApartSection {...FLYAPART_BY_SLUG[service.slug]} />
          {resetTone()}
        </>
      ) : null}

      {extras && industryCards.length ? (
        <Section tone={tone()}>
          <div className={`mx-auto ${wide}`}>
            <div className="max-w-3xl">
              <h2>{extras.industries.heading}</h2>
              <p className="mt-2 text-steel-700">{extras.industries.intro}</p>
            </div>
            <ul className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {industryCards.map((i) => (
                <li key={i.slug}>
                  <Link
                    href={i.href}
                    className="cw-link-card block h-full rounded-card border border-steel-300 bg-white p-4 transition-colors duration-150 hover:border-blue"
                  >
                    <span className="block font-semibold text-navy">{i.label}</span>
                    <span className="mt-1 block text-sm text-steel-700">{i.detail}</span>
                  </Link>
                </li>
              ))}
            </ul>
            {industryAlso.length ? (
              <p className="mt-5 flex flex-wrap items-center gap-2 text-sm text-steel-700">
                <span className="font-semibold">Also serving:</span>
                {industryAlso.map((i) => (
                  <Link
                    key={i.slug}
                    href={i.href}
                    className="inline-flex items-center rounded-pill border border-steel-300 bg-white px-3 py-1 font-medium text-navy hover:border-blue hover:text-blue"
                  >
                    {i.label}
                  </Link>
                ))}
              </p>
            ) : null}
            <p className="mt-5 max-w-3xl text-steel-700">{extras.industries.note}</p>
          </div>
        </Section>
      ) : null}

      {extras && brandChips.length ? (
        <Section tone={tone()}>
          <div className={`mx-auto ${wide}`}>
            <div className="max-w-3xl">
              <h2>{extras.brands.heading}</h2>
              <p className="mt-2 text-steel-700">{extras.brands.intro}</p>
            </div>
            <div className="mt-6">
              <RelatedDirectory group={{ heading: 'Manufacturers', links: brandChips.map(({ name, href }) => ({ label: name, href })) }} />
            </div>
            <Link href="/brands/" className="mt-4 inline-flex font-semibold text-link hover:underline">
              View all brands →
            </Link>
            <p className="mt-5 max-w-3xl text-sm text-steel-500">
              Centrifuge World is a repair and rebuild specialist and is not affiliated with these
              manufacturers. Brand names identify the equipment we service.
            </p>
          </div>
        </Section>
      ) : null}

      {lowerVideo ? (
        <Section tone={tone()}>
          <div className="mx-auto max-w-3xl">
            <h2>{lowerVideo.heading}</h2>
            <div className="mt-5">
              <VideoFacade video={toVideoSource({ id: lowerVideo.videoId, title: lowerVideo.title })} />
            </div>
          </div>
        </Section>
      ) : null}

      <EmergencyCallout />
      {resetTone()}

      {faqs.length ? (
        <Section tone={tone()}>
          <div className="mx-auto max-w-3xl">
            <h2>Frequently asked questions</h2>
            <div className="mt-5">
              {/* FAQPage JSON-LD is emitted once, in the page schema above. */}
              <FAQAccordion items={faqs} emitSchema={false} />
            </div>
          </div>
        </Section>
      ) : null}

      {relatedGroups.length ? (
        <Section tone={tone()}>
          <RelatedLinks groups={relatedGroups} />
        </Section>
      ) : null}

      <Section tone={tone()} id="quote" className="scroll-mt-24">
        {extras ? (
          <div className={`mx-auto grid ${wide} gap-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]`}>
            <div>
              <h2>{extras.quote.heading}</h2>
              <p className="mt-2 text-steel-700">{extras.quote.intro}</p>
              <p className="mt-6 font-semibold text-navy">Helpful to have ready</p>
              <ul className="mt-3 space-y-2.5">
                {extras.quote.checklist.map((c) => (
                  <li key={c} className="flex gap-3 text-steel-700">
                    <CheckIcon />
                    <span>{c}</span>
                  </li>
                ))}
              </ul>
              <div className="mt-8 rounded-card border border-steel-300 bg-white p-5">
                <p className="font-semibold text-navy">Prefer to talk it through?</p>
                <p className="mt-2 text-steel-700">
                  Call <PhoneLink role="main" className="text-link hover:text-navy" /> during shop hours.
                </p>
                <p className="mt-1 text-steel-700">
                  Machine down now? The 24/7 emergency line is{' '}
                  <PhoneLink role="emergency" className="text-link hover:text-navy" />.
                </p>
              </div>
            </div>
            <div>
              <QuoteForm prefill={extras.quote.equipment ? { equipment: extras.quote.equipment } : undefined} />
            </div>
          </div>
        ) : (
          <div className="mx-auto max-w-2xl">
            <h2>Get a quote for {service.title.toLowerCase()}</h2>
            <p className="mt-2 text-steel-700">Send your machine details for an inspection-first quote.</p>
            <div className="mt-6">
              <QuoteForm />
            </div>
          </div>
        )}
      </Section>

      <CTABanner
        heading={extras?.closingCta.heading}
        body={extras?.closingCta.body}
        secondary={{ label: 'Talk to a specialist', href: '/contact-cw/' }}
      />
    </SiteShell>
  )
}
