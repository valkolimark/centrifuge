import { firstPose } from '@/lib/poster'
import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound, redirect } from 'next/navigation'
import { SiteShell } from '@/components/layout/SiteShell'
import { Section } from '@/components/ui/Section'
import { Breadcrumbs } from '@/components/layout/Breadcrumbs'
import { BrandStage } from '@/components/machines/BrandStage'
import { FamilyGrid } from '@/components/machines/FamilyGrid'
import { ShopPhotos } from '@/components/machines/EquipmentPhotos'
import { profiles } from '@/content/oem-equipment'
import { categories, imagePrefix, photo, viewerChoice } from '@/content/equipment'
import {
  equipmentFaqs,
  profileDescription,
  profileTitle,
  machineName,
} from '@/content/oem-guidance'
import { FAQAccordion } from '@/components/blocks/FAQAccordion'
import { RelatedLinks } from '@/components/blocks/RelatedLinks'
import { CTABanner } from '@/components/blocks/CTABanner'
import { VideoFacade } from '@/components/blocks/VideoFacade'
import { InventoryCard } from '@/components/blocks/InventoryCard'
import { ButtonLink } from '@/components/ui/Button'
import { LeadForm } from '@/components/forms/LeadForm'
import { EquipmentSelection } from '@/components/machines/EquipmentSelection'
import { getInventoryByBrand } from '@/lib/inventory'
import { JsonLd } from '@/components/JsonLd'
import { equipmentGuideSchema, serviceSchema, faqPageSchema } from '@/lib/schema'
import { buildMetadata } from '@/lib/seo'
import { brandDirectory, brandHref } from '@/lib/brand-paths'
import { SITE_URL, brands } from '@/lib/site'
import { brandStubBySlug } from '@/lib/stubs'
import { getBrandContent } from '@/lib/content'
import { BRAND_VIDEO } from '@/lib/page-media'
import { toVideoSource } from '@/lib/videos'

export const revalidate = 86400
const INVENTORY = '/inventory/'

export function generateStaticParams() {
  return brands.map((b) => ({ slug: b.slug }))
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>
}): Promise<Metadata> {
  const { slug } = await params
  const c = await getBrandContent(slug)
  const brand = brandStubBySlug(slug)
  const profile = profiles[slug]
  if (!brand) return { title: 'Not found', robots: { index: false } }
  return buildMetadata(
    {
      title: profile
        ? profileTitle(brand.name, profile, brand.guide)
        : c?.seoTitle || brand.name,
      description: profile
        ? profileDescription(brand.name, profile, brand.guide)
        : c?.seoDescription,
      // Publish (indexable) once we have real harvested content; stubs stay noindex.
      noindex: !c,
      ogImage:
        profile &&
        photo(
          profile.equipment.find((item) => item.context === 'archive')?.image ??
            profile.equipment[0].image,
        ).src,
    },
    `/brands/${brand.slug}/`,
  )
}

export default async function BrandPage({
  params,
}: {
  params: Promise<{ slug: string }>
}) {
  const { slug } = await params
  const brand = brandStubBySlug(slug)
  if (!brand) notFound()
  const c = await getBrandContent(slug)
  // Merge decision (e.g. alfa-laval-sharples → alfa-laval): redirect to the target.
  if (c?.mergeInto) redirect(`/brands/${c.mergeInto}/`)
  const name = brand.name
  const profile = profiles[slug]
  if (!profile) notFound()
  const url = `${SITE_URL}/brands/${slug}/`
  const lab = profile.equipment[0].kind === 'lab'
  const system = brand.guide === 'system'
  const inquiryOnly = lab || system
  const stock = inquiryOnly ? { total: 0, items: [] } : await getInventoryByBrand(name)

  const answerBox = profile.introduction
  const equipment = profile.equipment.map(viewerChoice)
  const used = new Map(
    profile.equipment.flatMap(({ kind }) => {
      const { used, label } = categories[kind]
      return used ? [[used, label] as const] : []
    }),
  )
  const disclosure =
    c?.disclosure ||
    'Centrifuge World is an independent repair specialist and is not affiliated with ' +
      name +
      '.'
  const faqs = equipmentFaqs(name, profile, brand.guide)
  const gallery = profile.gallery.map(photo)
  const images = profile.equipment.flatMap((m) => {
    const p = photo(m.image)
    const primary = { ...p, caption: imagePrefix[m.context] + p.caption }
    return m.detailImage ? [primary, photo(m.detailImage)] : [primary]
  })
  const familiesByBrand = Object.fromEntries(
    brands.map((b) => {
      const target = brandHref('/brands/' + b.slug + '/').split('/')[2]
      return [b.slug, profiles[target].equipment.map((m) => m.kind)]
    }),
  )
  const serviceLinks = new Map(
    equipment.map((e) => [
      e.service,
      e.service.includes('pusher-peeler')
        ? 'Pusher and peeler repair'
        : e.service === '/services/centrifuge-repair/'
          ? 'Centrifuge repair'
          : e.label + ' repair',
    ]),
  )
  serviceLinks.set('/services/centrifuge-inspections/', 'Centrifuge inspections')
  serviceLinks.set('/services/centrifuge-rebuilds/', 'Centrifuge rebuilds')
  if (lab) {
    serviceLinks.clear()
    serviceLinks.set('/contact-cw/', 'Contact the service team')
    serviceLinks.set('/brands/', 'Find another manufacturer')
  }
  const videoId = BRAND_VIDEO[slug]

  // Cross-reference related nameplates in both directions, resolving retired URLs.
  const moreBrands = new Map<string, string>()
  for (const link of c?.relatedBrands ?? [])
    moreBrands.set(brandHref(link.href), link.label)
  for (const other of brandDirectory) {
    const editorial = brands.find((b) => b.slug === other.slug)?.related
    const sameSeries =
      other.slug === 'contrubex' && ['siebtechnik', 'tema'].includes(slug)
    if (editorial?.includes(slug) || sameSeries)
      moreBrands.set('/brands/' + other.slug + '/', other.name)
  }
  moreBrands.delete('/brands/' + slug + '/')
  moreBrands.set('/brands/', 'All brand pages')
  const relatedGroups = [
    {
      heading: 'Services',
      links: Array.from(serviceLinks, ([href, label]) => ({ href, label })),
    },
    {
      heading: 'Related brand guides',
      links: Array.from(moreBrands, ([href, label]) => ({ href, label })),
    },
    c?.relatedIndustries?.length
      ? { heading: 'Industries', links: c.relatedIndustries }
      : null,
  ].filter(Boolean) as { heading: string; links: { label: string; href: string }[] }[]

  const schema = [
    equipmentGuideSchema({
      url,
      name: profileTitle(name, profile, brand.guide),
      manufacturer: name,
      description: answerBox,
      equipment: profile.equipment.map((m) => ({
        ...m,
        label: categories[m.kind].label,
      })),
    }),
    serviceSchema({
      url,
      name: system
        ? name + ' separator identification'
        : lab
          ? name + ' centrifuge service inquiry'
          : machineName(name).replace(/ centrifuge$/, ' Centrifuge') + ' Repair',
      serviceType: system
        ? 'Centrifuge identification for oil purification skids'
        : lab
          ? 'Laboratory centrifuge identification and service inquiries'
          : machineName(name) + ' repair and rebuilding',
      description: answerBox,
      images: [...images, ...gallery],
    }),
    faqs.length ? faqPageSchema(faqs) : null,
  ].filter(Boolean) as Record<string, unknown>[]

  return (
    <SiteShell>
      <JsonLd data={schema} />
      <Breadcrumbs
        items={[
          { name: 'Brands', url: '/brands/' },
          { name, url: `/brands/${slug}/` },
        ]}
      />

      <EquipmentSelection
        key={slug}
        initial={equipment.length === 1 ? equipment[0].kind : undefined}
      >
        <BrandStage
          poster={firstPose(equipment[0].spin)}
          key={slug}
          name={name}
          slug={slug}
          equipment={equipment}
          system={system}
          answer={answerBox}
          choices={brandDirectory}
          disclosure={disclosure}
        />
        <FamilyGrid name={name} items={profile.equipment} />

        <Section tone="subtle">
          <h2>
            {lab ? 'Laboratory equipment examples' : 'Inside the Centrifuge World shop'}
          </h2>
          <p className="mt-3 max-w-3xl text-steel-700">
            {lab
              ? 'These reference photos show different instrument and rotor layouts. Match your unit by the model and rotor codes on its labels.'
              : 'These photos show equipment and components from across our shop. Your ' +
                name +
                ' machine may have a different configuration.'}
          </p>
          <ShopPhotos images={gallery} />
        </Section>

        <Section>
          <div className="mx-auto max-w-3xl">
            <h2>
              {system
                ? name + ' skid identification'
                : machineName(name) + (lab ? ' identification' : ' repair')}{' '}
              FAQs
            </h2>
            <div className="mt-5">
              <FAQAccordion items={faqs} emitSchema={false} />
            </div>
          </div>
        </Section>

        {!inquiryOnly && (
          <>
            <Section tone="subtle">
              <div className="mx-auto max-w-3xl">
                <h2>Buy or sell a used {machineName(name)}</h2>
                <p className="mt-3 text-steel-700">
                  Looking for a replacement or selling a machine? Check current inventory
                  or send the model and condition to our equipment team.
                </p>
                {used.size > 0 && (
                  <div className="mt-4 flex flex-wrap gap-x-6 gap-y-2 text-sm font-semibold text-link">
                    {Array.from(used, ([path, label]) => (
                      <Link key={path} href={'/used-centrifuges/' + path + '/'}>
                        Used{' '}
                        {path.startsWith('pusher-')
                          ? 'pushers and peelers'
                          : label.toLowerCase() + ' equipment'}{' '}
                        →
                      </Link>
                    ))}
                  </div>
                )}
                <div className="mt-5 flex flex-wrap gap-3">
                  <ButtonLink href={INVENTORY}>Browse inventory</ButtonLink>
                  <ButtonLink href="/cw-ez-quote-for-sales/" variant="secondary">
                    Request a Quote
                  </ButtonLink>
                  <ButtonLink href="/sell-your-centrifuge/" variant="ghost">
                    Sell your {name} centrifuge
                  </ButtonLink>
                </div>
              </div>
            </Section>

            <Section>
              <div className="mb-6 flex flex-wrap items-baseline justify-between gap-4">
                <h2>
                  {name}{' '}
                  {stock.total
                    ? `machines in stock (${stock.total})`
                    : 'machine availability'}
                </h2>
                <Link
                  href={INVENTORY}
                  className="whitespace-nowrap text-sm font-semibold text-link"
                >
                  Browse all machines →
                </Link>
              </div>
              {stock.items.length ? (
                <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                  {stock.items.map((item) => (
                    <InventoryCard key={item.id} item={item} />
                  ))}
                </div>
              ) : (
                <p className="text-steel-700">
                  For current {name} availability,{' '}
                  <Link href={INVENTORY} className="text-link underline">
                    browse all inventory
                  </Link>{' '}
                  or{' '}
                  <Link href="/cw-ez-quote-for-sales/" className="text-link underline">
                    request a quote
                  </Link>{' '}
                  and we&apos;ll help you source a machine.
                </p>
              )}
            </Section>
          </>
        )}
        {videoId ? (
          <Section tone={undefined}>
            <div className="mx-auto max-w-3xl">
              <h2>{name} repair in the shop</h2>
              <div className="mt-5">
                <VideoFacade
                  video={toVideoSource({
                    id: videoId,
                    title: `${name} centrifuge repair`,
                  })}
                />
              </div>
            </div>
          </Section>
        ) : null}

        <Section tone="subtle">
          <RelatedLinks groups={relatedGroups} />
        </Section>

        <Section id="service-request" className="scroll-mt-24">
          <div className="mx-auto max-w-2xl">
            <h2>
              {system
                ? 'Identify the separator on your skid'
                : lab
                  ? 'Check service availability for ' + name
                  : 'Get a quote for ' + machineName(name) + ' service'}
            </h2>
            <p className="mt-2 text-steel-700">
              {system
                ? 'Include the skid number and the maker, model and serial number on the separator. We’ll use both plates to check service availability.'
                : lab
                  ? 'Include the instrument model, rotor number and fault message. Leave patient information out of photos. Please confirm service availability before shipping.'
                  : 'Send your machine details and our team will follow up.'}
            </p>
            <div className="mt-6">
              <LeadForm
                type="request_quote"
                prefill={{ brand: slug }}
                familiesByBrand={familiesByBrand}
              />
            </div>
          </div>
        </Section>
      </EquipmentSelection>
      {!inquiryOnly && (
        <CTABanner
          secondary={{
            label: 'Call the 24/7 line',
            href: '/services/emergency-centrifuge-service/',
          }}
        />
      )}
    </SiteShell>
  )
}
