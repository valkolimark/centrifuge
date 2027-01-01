import { PageSchema } from '@/components/PageSchema'
import type { Metadata } from 'next'
import { BrandDirectory } from '@/components/machines/BrandDirectory'
import { categories, photo } from '@/content/equipment'
import { profiles } from '@/content/oem-equipment'
import { brandDirectory } from '@/lib/brand-paths'
import { SiteShell } from '@/components/layout/SiteShell'
import { Section } from '@/components/ui/Section'
import { Breadcrumbs } from '@/components/layout/Breadcrumbs'
import { CTABanner } from '@/components/blocks/CTABanner'
import { brandBySlug } from '@/lib/site'
import { buildMetadata } from '@/lib/seo'

export const metadata: Metadata = buildMetadata(
  {
    title: 'Centrifuge Brands & Model Guide | Centrifuge World',
    description:
      'Find a centrifuge by manufacturer, model or nameplate. Compare industrial and laboratory equipment, view machine photos and request a service review.',
  },
  '/brands/',
)

export default function BrandsIndex() {
  const choices = brandDirectory.map((brand) => ({
    ...brand,
    aliases: brandBySlug(brand.slug)?.aliases ?? [],
    segment:
      profiles[brand.slug].equipment[0].kind === 'lab'
        ? 'Laboratory'
        : brandBySlug(brand.slug)?.guide === 'system'
          ? 'System'
          : 'Industrial',
    families: profiles[brand.slug].equipment.map((item) => ({
      kind: item.kind,
      image:
        item.context === 'archive' && !('reference' in photo(item.image))
          ? photo(item.image).src
          : null,
      label: categories[item.kind].label,
      series: item.series,
      threePhase: item.threePhase,
    })),
  }))
  return (
    <SiteShell>
      <PageSchema metadata={metadata} type="CollectionPage" items={brandDirectory.map(({name,slug}) => ({name,href:'/brands/'+slug+'/'}))} />
      <Breadcrumbs items={[{ name: 'Brands', url: '/brands/' }]} />
      <Section>
        <div className="max-w-2xl">
          <h1>Centrifuge repair by brand</h1>
          <p className="mt-3 text-steel-700">
            Search {choices.length} equipment guides using the name on the machine, a
            model number or an older brand name. Select a guide for photos, inspection
            details and service options.
          </p>
        </div>
        <BrandDirectory choices={choices} />
      </Section>
      <CTABanner />
    </SiteShell>
  )
}
