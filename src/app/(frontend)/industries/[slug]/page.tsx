import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { SiteShell } from '@/components/layout/SiteShell'
import { Section } from '@/components/ui/Section'
import { Breadcrumbs } from '@/components/layout/Breadcrumbs'
import { EquipmentHero } from '@/components/machines/EquipmentHero'
import { PhotoZoom } from '@/components/machines/EquipmentPhotos'
import { EngineeringIcon, capabilityIcon } from '@/components/blocks/EngineeringIcon'
import { industryShowcases } from '@/content/catalog'
import { photo } from '@/content/equipment'
import { brandHref } from '@/lib/brand-paths'
import { AnswerBox } from '@/components/blocks/AnswerBox'
import { FAQAccordion } from '@/components/blocks/FAQAccordion'
import { RelatedLinks } from '@/components/blocks/RelatedLinks'
import { CTABanner } from '@/components/blocks/CTABanner'
import { QuoteForm } from '@/components/forms/QuoteForm'
import { JsonLd } from '@/components/JsonLd'
import { serviceSchema, faqPageSchema } from '@/lib/schema'
import { buildMetadata } from '@/lib/seo'
import { SITE_URL } from '@/lib/site'
import { INDUSTRIES, industryBySlug } from '@/lib/stubs'
import { getIndustry } from '@/lib/content'

export const revalidate = 86400

export function generateStaticParams() {
  return INDUSTRIES.map((i) => ({ slug: i.slug }))
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>
}): Promise<Metadata> {
  const { slug } = await params
  const ind = industryBySlug(slug)
  const c = await getIndustry(slug)
  if (!ind) return { title: 'Not found', robots: { index: false } }
  return buildMetadata(
    {
      title: c?.seoTitle || `Centrifuge Service for ${ind.label} | Centrifuge World`,
      description:
        c?.seoDescription ||
        `Centrifuge repair, rebuilds, and 24/7 service for ${ind.label.toLowerCase()} operations.`,
      noindex: !c,
      ogImage: photo(industryShowcases[slug].image).src,
    },
    `/industries/${ind.slug}/`,
  )
}

export default async function IndustryPage({
  params,
}: {
  params: Promise<{ slug: string }>
}) {
  const { slug } = await params
  const ind = industryBySlug(slug)
  if (!ind) notFound()
  const c = await getIndustry(slug)
  const name = c?.name || ind.label
  const showcase = industryShowcases[slug]
  const url = `${SITE_URL}/industries/${slug}/`
  const faqs = (c?.faqs ?? []).filter((f) => f.question && f.answer)

  const answerBox =
    c?.answerBox ||
    `Centrifuge World services the centrifuges that ${name.toLowerCase()} operations rely on — with repair, rebuilds, balancing, parts fabrication, field service, and a 24/7 emergency line, across 45+ OEM brands.`

  const schema = [
    serviceSchema({
      url,
      name: `Centrifuge service for ${name}`,
      serviceType: `Industrial centrifuge repair for ${name}`,
      description: answerBox,
    }),
    faqs.length ? faqPageSchema(faqs) : null,
  ].filter(Boolean) as Record<string, unknown>[]

  const relatedGroups = [
    c?.relevantServices?.length
      ? { heading: 'Services', links: c.relevantServices }
      : null,
    c?.relatedBrands?.length
      ? { heading: 'Brands we service', links: c.relatedBrands }
      : null,
  ].filter(Boolean) as { heading: string; links: { label: string; href: string }[] }[]

  return (
    <SiteShell>
      <JsonLd data={schema} />
      <Breadcrumbs
        items={[
          { name: 'Industries', url: '/industries/' },
          { name, url: `/industries/${slug}/` },
        ]}
      />

      <EquipmentHero
        eyebrow="Industries"
        title={name + ' centrifuge repair'}
        showcase={showcase}
        primary={{ href: '#quote', label: 'Request a Quote' }}
        secondary={{ href: '#equipment', label: 'View equipment' }}
      />

      <Section id="equipment">
        <div className="grid items-start gap-7 lg:grid-cols-[.92fr_1.08fr] lg:gap-14">
          <div>
            <p className="cw-kicker">{name}</p>
            <h2 className="cw-section-title mt-3">Equipment we service</h2>
            <PhotoZoom
              image={photo(showcase.image)}
              sizes="(max-width:1023px) 93vw, 565px"
            />
          </div>
          <div>
            <AnswerBox
              question={'Who repairs centrifuges for ' + name.toLowerCase() + ' plants?'}
            >
              {answerBox}
            </AnswerBox>
            {c?.typicalEquipment?.length ? (
              <ul className="mt-3 divide-y divide-steel-300">
                {c.typicalEquipment.map((eq, i) => (
                  <li key={eq.text} className="flex gap-4 py-5">
                    <span className="shrink-0 text-navy">
                      <EngineeringIcon
                        name={i === 2 ? 'plant' : capabilityIcon(eq.text)}
                        size={37}
                      />
                    </span>
                    <div>
                      <p className="font-semibold leading-snug text-steel-700">
                        {eq.text}
                      </p>
                      {!!eq.links?.length && (
                        <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1">
                          {eq.links.map((l) => (
                            <Link
                              prefetch={false}
                              key={l.href}
                              href={brandHref(l.href)}
                              className="inline-flex items-center gap-1 py-1 text-sm font-semibold hover:underline"
                            >
                              {l.label} <span aria-hidden="true">↗</span>
                            </Link>
                          ))}
                        </div>
                      )}
                    </div>
                  </li>
                ))}
              </ul>
            ) : null}
          </div>
        </div>
      </Section>
      {c?.failureModes?.length ? (
        <Section tone="deep">
          <div className="grid gap-9 lg:grid-cols-[.92fr_1.08fr] lg:gap-14">
            <div>
              <p className="cw-kicker text-blue-bright!">Repair &amp; maintenance</p>
              <h2 className="cw-section-title mt-4 text-white!">Common service needs</h2>
              {c.intro && (
                <p className="max-w-prose text-base leading-relaxed text-white/85">
                  {c.intro}
                </p>
              )}
            </div>
            <ol className="divide-y divide-white/20 border-y border-white/20">
              {c.failureModes.map((f, i) => (
                <li key={f} className="flex items-center gap-5 py-5 font-medium">
                  <span
                    aria-hidden="true"
                    className="font-mono text-sm tracking-wider text-[#62d4ff]"
                  >
                    {String(i + 1).padStart(2, '0')}
                  </span>
                  {f}
                </li>
              ))}
            </ol>
          </div>
        </Section>
      ) : null}

      {faqs.length ? (
        <Section tone="subtle">
          <div className="mx-auto max-w-3xl">
            <h2>{name} centrifuge FAQs</h2>
            <div className="mt-5">
              <FAQAccordion items={faqs} emitSchema={false} />
            </div>
          </div>
        </Section>
      ) : null}

      {relatedGroups.length ? (
        <Section>
          <RelatedLinks groups={relatedGroups} />
        </Section>
      ) : null}

      <Section id="quote" tone="subtle">
        <div className="mx-auto max-w-2xl">
          <h2>Get a quote for your {name.toLowerCase()} centrifuge</h2>
          <p className="mt-2 text-steel-700">Tell us about your machine and process.</p>
          <div className="mt-6">
            <QuoteForm />
          </div>
        </div>
      </Section>

      <CTABanner
        secondary={{
          label: 'Call the 24/7 line',
          href: '/services/emergency-centrifuge-service/',
        }}
      />
    </SiteShell>
  )
}
