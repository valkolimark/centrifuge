import { InsideButton } from './InsideButton'
import Link from 'next/link'
import { Section } from '@/components/ui/Section'
import {
  categories,
  imagePrefix,
  photo,
  viewerChoice,
  type Equipment,
} from '@/content/equipment'
import { PhotoZoom } from './EquipmentPhotos'

export function FamilyGrid({ name, items }: { name: string; items: Equipment[] }) {
  const solo = items.length === 1
  return (
    <Section id="equipment" className="scroll-mt-28">
      <p className="cw-kicker">Equipment guide</p>
      <h2 className="mt-3">
        {solo
          ? 'Identify your ' + name + ' equipment'
          : 'Which ' + name + ' centrifuge do you have?'}
      </h2>
      <div
        className={
          'mt-7 grid gap-x-7 gap-y-11 ' +
          (solo ? '' : items.length === 3 ? 'md:grid-cols-3' : 'md:grid-cols-2')
        }
      >
        {items.map((item) => {
          const { label, inside, kind, service } = viewerChoice(item)
          const image = photo(item.image)
          const prefix = imagePrefix[item.context]
          return (
            <article
              key={kind}
              data-family={kind}
              id={'family-' + kind}
              className={
                solo
                  ? 'cw-family-card grid scroll-mt-28 items-center gap-5 md:grid-cols-2'
                  : 'cw-family-card flex scroll-mt-28 flex-col gap-4'
              }
            >
              <PhotoZoom
                image={image}
                fit={'reference' in image ? 'contain' : undefined}
                caption={prefix + image.caption}
                sizes={
                  items.length === 3
                    ? '(max-width: 767px) 95vw, 390px'
                    : '(max-width: 767px) 95vw, 595px'
                }
              />
              <div className="flex flex-1 flex-col">
                <h3 className="text-2xl font-bold text-navy">
                  {name} {label.toLowerCase()}
                </h3>
                <p className="mt-2 text-sm font-semibold leading-6 text-link">
                  {item.series}
                </p>
                <p className="mt-3 mb-5 max-w-prose text-steel-700">{item.detail}</p>
                {item.detailImage && (
                  <details className="mb-4 text-sm">
                    <summary className="cursor-pointer font-semibold text-link">
                      {photo(item.detailImage).caption}
                    </summary>
                    <div className="mt-3">
                      <PhotoZoom image={photo(item.detailImage)} fit="contain" />
                    </div>
                  </details>
                )}
                <div className="mt-auto flex flex-wrap gap-x-6 gap-y-3 border-t border-steel-300 pt-4 text-sm font-semibold text-link">
                  {inside && (
                    <InsideButton
                      model={inside}
                      aria-label={'See inside a ' + label.toLowerCase() + ' in 3D'}
                    >
                      Explore in 3D ↗
                    </InsideButton>
                  )}
                  {item.threePhase && (
                    <InsideButton model="three-phase">Three-phase view ↗</InsideButton>
                  )}
                  <Link href={kind === 'lab' ? '#service-request' : service}>
                    {kind === 'lab'
                      ? 'Check service availability'
                      : categories[kind].used
                        ? label + ' repair'
                        : 'Repair process'}{' '}
                    →
                  </Link>
                </div>
              </div>
            </article>
          )
        })}
      </div>
    </Section>
  )
}
