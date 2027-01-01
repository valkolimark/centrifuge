import previews from '@/content/stock-previews.json'
import { PageSchema } from '@/components/PageSchema'
import type { Metadata } from 'next'
import { SiteShell } from '@/components/layout/SiteShell'
import { Section } from '@/components/ui/Section'
import { Breadcrumbs } from '@/components/layout/Breadcrumbs'
import { Hero } from '@/components/blocks/Hero'
import { CTABanner } from '@/components/blocks/CTABanner'
import { ButtonLink } from '@/components/ui/Button'
import { buildMetadata } from '@/lib/seo'
import { getInventory, inventoryPhoto, MACHINE_TYPE_LABELS } from '@/lib/inventory'
import { manufacturerKey } from '@/lib/inventory-filters'
import { brands } from '@/lib/site'
import { InventoryBrowser } from '@/components/blocks/InventoryBrowser'
import { InventoryCard } from '@/components/blocks/InventoryCard'

// 6h, not 5min: the inventory collection now triggers on-demand revalidation of this
// route on every publish/delete (payload/hooks/revalidate.ts), so listings still update
// the moment stock changes. The timer is only a backstop — at 300s these 46 routes were
// generating ~550 Payload queries an hour and the bulk of the site's database load.
export const revalidate = 21600
const manufacturerNames = new Map(
  brands.map((brand) => [manufacturerKey(brand.name), brand.name]),
)
const HERO = '/images/shop/sanborn-basket.webp'

export const metadata: Metadata = buildMetadata(
  {
    ogImage: HERO,
    title: 'Used Centrifuges in Stock | Inventory | Centrifuge World',
    description:
      'Search used and reconditioned centrifuges by make and model. Filter in-stock decanters, baskets, disc-stack separators, pushers and peelers.',
  },
  '/inventory/',
)

export default async function InventoryPage() {
  const items = await getInventory()

  return (
    <SiteShell>
      <PageSchema metadata={metadata} type="CollectionPage" items={items.map(({title,slug})=>({name:title,href:'/inventory/'+slug+'/'}))} />
      <Breadcrumbs items={[{ name: 'Inventory', url: '/inventory/' }]} />

      <Hero
        variant="interior"
        compact
        eyebrow="Equipment inventory"
        title="Used centrifuges in stock"
        subtitle="Compare used and reconditioned machines by manufacturer, type and condition."
        image={{
          src: HERO,
          alt: 'Sanborn basket centrifuge',
          width: 560,
          height: 315,
          inlineAvif: previews[HERO],
        }}
        actions={
          <>
            <ButtonLink href="/cw-ez-quote-for-sales/" variant="on-dark">
              Request a machine
            </ButtonLink>
            <ButtonLink href="/sell-your-centrifuge/" variant="outline-dark">
              Sell your centrifuge
            </ButtonLink>
          </>
        }
      />

      <Section className="pt-8">
        {items.length ? (
          <InventoryBrowser
            items={items.map((item) => {
              const name = item.brand?.trim() ?? ''
              const manufacturer = manufacturerKey(name)
              return {
                id: item.id,
                title: item.title,
                href: '/inventory/' + item.slug + '/',
                image: inventoryPhoto(item.images),
                model: item.model,
                manufacturer: manufacturer || 'unspecified',
                manufacturerLabel:
                  manufacturerNames.get(manufacturer) || name || 'Not specified',
                type: item.machineType,
                typeLabel:
                  item.machineType === 'other'
                    ? 'Other equipment'
                    : (MACHINE_TYPE_LABELS[item.machineType] ?? item.machineType),
                card: <InventoryCard item={item} />,
              }
            })}
          />
        ) : (
          <div className="mx-auto max-w-2xl rounded-card border border-steel-300 bg-steel-100 p-8 text-center">
            <h2>Tell us what you&apos;re looking for</h2>
            <p className="mt-3 text-steel-700">
              Our stock of reconditioned centrifuges turns over quickly and we source from
              a nationwide buy network. Send your process details and we&apos;ll match a
              machine — decanter, basket, disc-stack, pusher, or peeler.
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <ButtonLink href="/cw-ez-quote-for-sales/">Request a machine</ButtonLink>
              <ButtonLink href="/used-centrifuges/" variant="secondary">
                Shop by type
              </ButtonLink>
            </div>
          </div>
        )}
      </Section>

      <CTABanner
        heading="Have a machine to sell?"
        body="We buy used centrifuges of most brands and conditions — running or not."
        primary={{ label: 'Sell your centrifuge', href: '/sell-your-centrifuge/' }}
        secondary={{ label: 'Request a Quote', href: '/cw-ez-quote-for-sales/' }}
      />
    </SiteShell>
  )
}
