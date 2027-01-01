import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { SiteShell } from '@/components/layout/SiteShell'
import { Section } from '@/components/ui/Section'
import { Breadcrumbs } from '@/components/layout/Breadcrumbs'
import { EquipmentHero } from '@/components/machines/EquipmentHero'
import { usedShowcases } from '@/content/catalog'
import { InventoryCard } from '@/components/blocks/InventoryCard'
import { getInventory } from '@/lib/inventory'
import Link from 'next/link'
import { AnswerBox } from '@/components/blocks/AnswerBox'
import { ShopPhotos } from '@/components/machines/EquipmentPhotos'
import { photo } from '@/content/equipment'
import { FAQAccordion } from '@/components/blocks/FAQAccordion'
import { RelatedLinks } from '@/components/blocks/RelatedLinks'
import { CTABanner } from '@/components/blocks/CTABanner'
import { JsonLd } from '@/components/JsonLd'
import { serviceSchema, faqPageSchema } from '@/lib/schema'
import { buildMetadata } from '@/lib/seo'
import { SITE_URL } from '@/lib/site'
import { USED_CATEGORIES, getUsedCategory } from '@/content/used-centrifuges'

export const revalidate = 3600
const INVENTORY = '/inventory/'

export function generateStaticParams() {
  return USED_CATEGORIES.map((c) => ({ slug: c.slug }))
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>
}): Promise<Metadata> {
  const { slug } = await params
  const c = getUsedCategory(slug)
  if (!c) return { title: 'Not found', robots: { index: false } }
  return buildMetadata(
    { title: c.seoTitle, description: c.seoDescription, ogImage: photo(usedShowcases[slug].image).src },
    `/used-centrifuges/${slug}/`,
  )
}

export default async function UsedCategoryPage({
  params,
}: {
  params: Promise<{ slug: string }>
}) {
  const { slug } = await params
  const c = getUsedCategory(slug)
  if (!c) notFound()
  const url = `${SITE_URL}/used-centrifuges/${slug}/`
  const showcase = usedShowcases[slug]
  const stock = (await getInventory()).filter((item) =>
    showcase.types.includes(item.machineType),
  )
  const inventoryLinks = showcase.types.map((type) => ({
    label:
      showcase.types.length > 1
        ? 'View ' + type + 's'
        : 'View all ' +
          stock.length +
          ' ' +
          (stock.length === 1 ? 'listing' : 'listings'),
    href: INVENTORY + '?type=' + type,
  }))
  const schema = [
    serviceSchema({
      url,
      name: c.h1,
      serviceType: 'Used industrial centrifuge sales and purchasing',
      description: c.answerBox,
    }),
    faqPageSchema(c.faqs),
  ] as Record<string, unknown>[]

  return (
    <SiteShell>
      <JsonLd data={schema} />
      <Breadcrumbs
        items={[
          { name: 'Used Centrifuges', url: '/used-centrifuges/' },
          { name: c.h1, url: `/used-centrifuges/${slug}/` },
        ]}
      />

      <EquipmentHero
        eyebrow="Used equipment"
        title={c.h1}
        showcase={showcase}
        primary={
          stock.length
            ? { href: '#available', label: 'View inventory' }
            : { href: INVENTORY, label: 'Browse inventory' }
        }
        secondary={{ href: '/cw-ez-quote-for-sales/', label: 'Request a Quote' }}
      />

      <Section id="available">
        <div className="mb-7 flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="cw-kicker">Inventory</p>
            <h2 className="cw-section-title mt-3 mb-0!">
              {stock.length ? 'Current listings' : 'Looking for a machine?'}
            </h2>
          </div>
          {stock.length > 0 && (
            <div className="flex flex-wrap gap-5">
              {inventoryLinks.map((l) => (
                <Link
                  key={l.href}
                  className="inline-flex min-h-11 items-center gap-2 font-semibold hover:underline"
                  href={l.href}
                >
                  {l.label} <span aria-hidden="true">→</span>
                </Link>
              ))}
            </div>
          )}
        </div>
        {stock.length ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {stock.slice(0, 3).map((item) => (
              <InventoryCard key={item.id} item={item} />
            ))}
          </div>
        ) : (
          <p>
            We have no current listings in this category.{' '}
            <Link href="/cw-ez-quote-for-sales/" className="font-semibold underline">
              Tell us what you need
            </Link>{' '}
            and we’ll check availability.
          </p>
        )}
      </Section>

      <Section tone="subtle">
        <div className="grid items-start gap-8 lg:grid-cols-[.95fr_1.05fr] lg:gap-16">
          <div>
            <p className="cw-kicker">Buyer’s guide</p>
            <h2 className="cw-section-title mt-3">Choosing a machine</h2>
            <AnswerBox question={c.answerQuestion}>{c.answerBox}</AnswerBox>
            <Link
              href="/sell-your-centrifuge/"
              className="mt-6 inline-flex font-semibold hover:underline"
            >
              Have a machine to sell? →
            </Link>
          </div>
          <div className="space-y-4">
            {c.sections.map((s) => (
              <article className="cw-info-card p-6" key={s.heading}>
                <h3>{s.heading}</h3>
                {s.body.map((p, i) => (
                  <p className="mt-3 leading-relaxed" key={i}>
                    {p}
                  </p>
                ))}
              </article>
            ))}
          </div>
        </div>
      </Section>

      <Section id="gallery">
        <p className="cw-kicker">Shop photos</p>
        <h2 className="cw-section-title mt-3">Machines we recondition</h2>
        <ShopPhotos images={showcase.gallery.map(photo)} />
      </Section>

      <Section className="pt-0!">
        <div className="mx-auto max-w-3xl">
          <h2>FAQs</h2>
          <div className="mt-5">
            <FAQAccordion items={c.faqs} emitSchema={false} />
          </div>
        </div>
      </Section>

      <Section tone="subtle">
        <RelatedLinks
          groups={[
            { heading: 'Brands we handle', links: c.brands },
            { heading: 'Applications', links: c.applications },
            {
              heading: 'Equipment',
              links: [
                { label: 'All used centrifuges', href: '/used-centrifuges/' },
                { label: 'Sell your centrifuge', href: '/sell-your-centrifuge/' },
              ],
            },
          ]}
        />
      </Section>

      <CTABanner
        heading="Ready to buy or sell a centrifuge?"
        body="Tell us your process for a reconditioned match, or send details of the machine you're selling."
        primary={{ label: 'Request a Quote', href: '/cw-ez-quote-for-sales/' }}
        secondary={{ label: 'Browse inventory', href: INVENTORY }}
      />
    </SiteShell>
  )
}
