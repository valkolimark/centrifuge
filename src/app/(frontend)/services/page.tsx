import { PageSchema } from '@/components/PageSchema'
import { serviceSummaries } from '@/content/service-summaries'
import { PhotoHero } from '@/components/machines/ShopGallery'
import type { Metadata } from 'next'
import { SiteShell } from '@/components/layout/SiteShell'
import { Section } from '@/components/ui/Section'
import { Breadcrumbs } from '@/components/layout/Breadcrumbs'
import { ServiceGrid, type ServiceCardItem } from '@/components/blocks/ServiceCard'
import { EmergencyCallout } from '@/components/blocks/EmergencyCallout'
import { CTABanner } from '@/components/blocks/CTABanner'
import { getServices } from '@/lib/content'
import { buildMetadata } from '@/lib/seo'

export const revalidate = 86400

export const metadata: Metadata = buildMetadata(
  {
    title: 'Centrifuge Repair & Rebuild Services | Centrifuge World',
    description:
      'Industrial centrifuge repair and rebuilds for 45+ brands. Get inspections, balancing, parts fabrication, gearbox work and 24/7 field service.',
  },
  '/services/',
)

async function getServiceCards(): Promise<ServiceCardItem[]> {
  const docs = await getServices()
  return docs.map((doc) => ({
    title: doc.title,
    href: `/services/${doc.slug}/`,
    description:
      serviceSummaries[doc.slug] ||
      doc.seo?.description ||
      doc.intro ||
      doc.answerBox ||
      '',
  }))
}

export default async function ServicesIndexPage() {
  const services = await getServiceCards()
  return (
    <SiteShell>
      <PageSchema metadata={metadata} type="CollectionPage" items={services.map(({title,href})=>({name:title,href}))} />
      <Breadcrumbs items={[{ name: 'Services', url: '/services/' }]} />
      <PhotoHero />
      <Section id="capabilities">
        <div className="max-w-2xl">
          <h2>How can we help?</h2>
          <p className="mt-3 text-steel-700">
            One shop for inspection, repair, rebuilds, balancing, parts fabrication,
            gearbox work, field service, and 24/7 emergency response — across 45+ OEM
            brands.
          </p>
        </div>
        <div className="mt-8">
          <ServiceGrid items={services} />
        </div>
      </Section>
      <EmergencyCallout />
      <CTABanner secondary={{ label: 'Talk to a specialist', href: '/contact-cw/' }} />
    </SiteShell>
  )
}
