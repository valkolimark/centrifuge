import { PageSchema } from '@/components/PageSchema'
import type { Metadata } from 'next'
import { EquipmentHero, PhotoDirectory } from '@/components/machines/EquipmentHero'
import { industryShowcases } from '@/content/catalog'
import { SiteShell } from '@/components/layout/SiteShell'
import { Section } from '@/components/ui/Section'
import { Breadcrumbs } from '@/components/layout/Breadcrumbs'
import { CTABanner } from '@/components/blocks/CTABanner'
import { INDUSTRIES } from '@/lib/stubs'
import { buildMetadata } from '@/lib/seo'

export const metadata: Metadata = buildMetadata(
  {
    title: 'Industries We Serve | Centrifuge World',
    description:
      'Centrifuge repair and rebuilds for rendering, wastewater, chemical, food & beverage, dairy, oil & gas, pharmaceutical, and mining operations.',
  },
  '/industries/',
)

export default function IndustriesIndex() {
  return (
    <SiteShell>
      <PageSchema metadata={metadata} type="CollectionPage" items={INDUSTRIES.map(({label,href})=>({name:label,href}))} />
      <Breadcrumbs items={[{ name: 'Industries', url: '/industries/' }]} />
      <EquipmentHero
        eyebrow="Industrial centrifuge service"
        title="Industries we serve"
        showcase={{
          model: 'disc-stack',
          image: 'separator-skid',
          lead: 'Find the equipment, wear points and repair options for your process, from dairy clarification to tailings dewatering.',
        }}
        primary={{ href: '#industries', label: 'Find your industry' }}
        secondary={{ href: '/contact-cw/', label: 'Contact us' }}
      />
      <Section id="industries">
        <h2 className="cw-section-title">Choose your industry</h2>
        <PhotoDirectory
          items={INDUSTRIES.map((i) => ({ ...i, showcase: industryShowcases[i.slug] }))}
        />
      </Section>
      <CTABanner />
    </SiteShell>
  )
}
