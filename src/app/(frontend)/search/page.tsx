import { Suspense } from 'react'
import { SiteShell } from '@/components/layout/SiteShell'
import { Breadcrumbs } from '@/components/layout/Breadcrumbs'
import { Results } from '@/components/search/Results'
import { buildMetadata } from '@/lib/seo'

export const metadata = {
  ...buildMetadata(
    {
      title: 'Search | Centrifuge World',
      description:
        'Find centrifuge manufacturers, equipment, inventory, repair services and technical guides.',
    },
    '/search/',
  ),
  robots: { index: false, follow: true },
}

export default function SearchPage() {
  return (
    <SiteShell>
      <Breadcrumbs items={[{ name: 'Search', url: '/search/' }]} />
      <section className="container-cw">
        <Suspense
          fallback={
            <p className="min-h-[60vh] py-16" role="status">
              Loading search…
            </p>
          }
        >
          <Results />
        </Suspense>
      </section>
    </SiteShell>
  )
}
