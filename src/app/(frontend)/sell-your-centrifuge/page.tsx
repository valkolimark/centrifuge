import { PageSchema } from '@/components/PageSchema'
import type { Metadata } from 'next'
import { SiteShell } from '@/components/layout/SiteShell'
import { Section } from '@/components/ui/Section'
import { Breadcrumbs } from '@/components/layout/Breadcrumbs'
import { EquipmentHero } from '@/components/machines/EquipmentHero'
import { EngineeringIcon } from '@/components/blocks/EngineeringIcon'
import { AnswerBox } from '@/components/blocks/AnswerBox'
import { QuoteForm } from '@/components/forms/QuoteForm'
import { CTABanner } from '@/components/blocks/CTABanner'
import { buildMetadata } from '@/lib/seo'

// Sell Your Centrifuge (legacy -2 slug already redirects here). Uses the native
// Sell form (condition + asking price, photo-forward).
export const metadata: Metadata = buildMetadata(
  {
    title: 'Sell Your Centrifuge | Centrifuge World',
    description:
      'Sell your used industrial centrifuge to Centrifuge World. Send machine details and photos for review.',
  },
  '/sell-your-centrifuge/',
)

export default function SellPage() {
  return (
    <SiteShell>
      <PageSchema metadata={metadata} />
      <Breadcrumbs
        items={[{ name: 'Sell Your Centrifuge', url: '/sell-your-centrifuge/' }]}
      />
      <EquipmentHero
        eyebrow="Used equipment"
        title="Sell your centrifuge"
        showcase={{
          model: 'vertical-basket',
          image: 'tolhurst-basket',
          lead: 'We buy industrial centrifuges in a range of conditions. Send a few photos and the details from your nameplate so we can review your machine.',
        }}
        primary={{ href: '#machine-details', label: 'Send machine details' }}
        secondary={{ href: '/inventory/', label: 'Browse inventory' }}
      />
      <Section id="sell-form">
        <div className="grid items-start gap-10 lg:grid-cols-[.82fr_1.18fr] lg:gap-16">
          <div>
            <p className="cw-kicker">Equipment review</p>
            <h2 className="cw-section-title mt-3">What to include</h2>
            <ul className="divide-y divide-steel-300">
              {(
                [
                  [
                    'guide',
                    'Make and model',
                    'Include the manufacturer, model and serial number if you can read the nameplate.',
                  ],
                  [
                    'inspect',
                    'Clear photos',
                    'Show the complete machine and nameplate, plus any visible wear or missing components.',
                  ],
                  [
                    'tool',
                    'Condition and history',
                    'Tell us when the machine last ran and what repairs or rebuilds it has had.',
                  ],
                ] as const
              ).map(([icon, heading, copy]) => (
                <li key={heading} className="flex items-start gap-4 py-5">
                  <span className="shrink-0 text-navy">
                    <EngineeringIcon name={icon} size={42} />
                  </span>
                  <div>
                    <h3 className="text-xl">{heading}</h3>
                    <p className="mt-1 text-steel-700">{copy}</p>
                  </div>
                </li>
              ))}
            </ul>
            <div className="mt-5">
              <AnswerBox question="Do you buy used centrifuges?">
                Yes. Centrifuge World buys used decanters, basket centrifuges, disc stack
                separators, pushers and peelers. We consider running machines, idle
                equipment and machines for parts.
              </AnswerBox>
            </div>
          </div>
          <div
            id="machine-details"
            className="min-w-0 rounded-card border border-steel-300 bg-steel-100 p-5 md:p-8"
          >
            <h2 className="cw-section-title">Machine details</h2>
            <QuoteForm type="sell_centrifuge" />
          </div>
        </div>
      </Section>
      <CTABanner
        heading="Looking for a replacement?"
        body="Browse used machines or talk to us about the equipment you need."
        primary={{ label: 'Browse inventory', href: '/inventory/' }}
        secondary={{ label: 'Contact us', href: '/contact-cw/' }}
      />
    </SiteShell>
  )
}
