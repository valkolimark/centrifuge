import Image from 'next/image'
import { InsideButton } from './InsideButton'

const machines = [
  {
    id: 'pusher',
    name: 'Pusher centrifuge',
    process: 'Continuous discharge',
    photo: '/images/shop/pusher-screen.webp',
    alt: 'Red and white inspection marks around a gap in a slotted pusher screen',
    caption: 'Pusher screen detail. The circle marks an opening for inspection.',
    description:
      'A plate moves back and forth, pushing the layer of solids along the screen with each stroke. Liquid drains through the slots.',
    action: 'Explore the pusher stroke',
  },
  {
    id: 'peeler',
    name: 'Horizontal peeler',
    process: 'Batch discharge',
    photo: '/images/shop/heinkel-filter.webp',
    alt: 'Stainless steel horizontal centrifuge with pipework and a round front cover',
    caption: 'Horizontal centrifuge with the front housing closed.',
    description:
      'Solids collect on the filter cloth inside the rotating basket. After washing and drying, a knife cuts the solids away in a layer called the filter cake.',
    action: 'Explore the peeler knife',
  },
]

export function FilterComparison() {
  return (
    <section id="compare" aria-labelledby="compare-heading" className="mt-12">
      <h2 id="compare-heading">How do pushers and peelers discharge solids?</h2>
      <div className="mt-6 grid gap-5 md:grid-cols-2">
        {machines.map((m) => (
          <article
            className="flex flex-col overflow-hidden rounded-card border border-steel-300 bg-white"
            key={m.id}
          >
            <figure>
              <Image
                src={m.photo}
                alt={m.alt}
                width={1600}
                height={1200}
                sizes="(max-width: 767px) 94vw, (max-width: 1280px) 46vw, 590px"
                className="aspect-[16/9] w-full object-cover"
              />
              <figcaption className="px-6 pt-3 text-sm text-steel-500">
                {m.caption}
              </figcaption>
            </figure>
            <div className="flex flex-1 flex-col p-6">
              <p className="cw-kicker">{m.process}</p>
              <h3 className="mt-3 text-2xl font-bold text-navy">{m.name}</h3>
              <p className="mb-5 mt-2 text-steel-700">{m.description}</p>
              <InsideButton
                model={m.id}
                className="mt-auto inline-flex min-h-11 items-center gap-2 font-semibold text-link hover:underline"
              >
                {m.action} in 3D <span aria-hidden="true">↗</span>
              </InsideButton>
            </div>
          </article>
        ))}
      </div>
    </section>
  )
}
