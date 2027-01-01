import Link from 'next/link'
import Image from 'next/image'
import { TrackedButtonLink } from '@/components/ui/TrackedButtonLink'
import { emergencyPhone, telHref } from '@/lib/site'
import { Section } from '@/components/ui/Section'

export function PhotoHero({ about = false }: { about?: boolean }) {
  return (
    <section className="cw-photo-hero relative isolate overflow-hidden bg-[#071520] text-white">
      <Image
        fill
        src={
          '/images/shop/' +
          (about ? 'centrifuge-inspection' : 'decanter-rebuild') +
          '.webp'
        }
        alt={
          about
            ? 'A technician inspects a disassembled separator in the shop'
            : 'Decanter assemblies on the shop floor with polished rotors and drive guards'
        }
        className="-z-20 object-cover"
        sizes="100vw"
        priority
        fetchPriority="high"
      />
      <div className="container-cw relative py-16 md:py-24 xl:py-32">
        <div className="cw-kicker">
          {about ? 'About Centrifuge World' : 'Shop & field service'}
        </div>
        <h1 className="mt-6 max-w-[10em] text-balance text-white">
          {about ? (
            <>
              In the shop
              <br />
              since 1939
            </>
          ) : (
            <>
              Centrifuge
              <br />
              services
            </>
          )}
          <span className="text-blue-bright">.</span>
        </h1>
        <p className="my-7 max-w-md text-pretty text-lg text-white/95">
          {about
            ? 'Our machinists, welders and field technicians get industrial centrifuges back into production.'
            : 'From a worn bearing to a full rebuild, we inspect your machine and quote the work before repairs begin.'}
        </p>
        <div className="flex flex-wrap gap-3">
          <TrackedButtonLink
            href={about ? '#story' : '#capabilities'}
            ctaLabel={about ? 'Our story' : 'View services'}
          >
            {about ? 'Our story' : 'View services'} <span aria-hidden="true">↓</span>
          </TrackedButtonLink>
          {about ? (
            <TrackedButtonLink
              href="/locations/"
              ctaLabel="Our facilities"
              variant="outline-dark"
            >
              Our facilities ↗
            </TrackedButtonLink>
          ) : (
            <TrackedButtonLink
              href={telHref('emergency')}
              phoneRole="emergency"
              phoneNumber={emergencyPhone.number}
              ctaLabel="24/7 Emergency"
              variant="outline-dark"
            >
              24/7 Emergency
            </TrackedButtonLink>
          )}
        </div>
      </div>
    </section>
  )
}
const pictures = [
  [
    'decanter-bowl',
    'Polished decanter rotor and shaft on a shop stand',
    'Decanter rebuilds',
    'decanter-centrifuge-repair',
  ],
  [
    'separator-skid',
    'Stainless steel separator bowl on a blue drive skid',
    'Disc stack repair',
    'disc-stack-centrifuge-repair',
  ],
  [
    'perforated-basket',
    'Technician inspecting an open top-loading basket centrifuge',
    'Basket service',
    'basket-centrifuge-repair',
  ],
]
export function ShopGallery() {
  return (
    <Section className="cw-shop">
      <div className="cw-kicker">On the shop floor</div>
      <div className="mb-8 mt-4 flex flex-wrap items-center justify-between gap-4">
        <h2>
          Machines we service<span className="text-link">.</span>
        </h2>
        <Link href="/services/" className="font-semibold text-link hover:underline">
          All services →
        </Link>
      </div>
      <div className="grid gap-5 md:grid-cols-3">
        {pictures.map(([file, alt, label, slug]) => (
          <Link
            key={slug}
            href={'/services/' + slug + '/'}
            className="group relative isolate flex aspect-[1.25] items-end overflow-hidden rounded-card bg-[#061420] p-6 text-white"
          >
            <Image
              fill
              className="-z-20 object-cover motion-safe:transition-transform motion-safe:duration-500 group-hover:scale-105"
              src={'/images/shop/' + file + '.webp'}
              alt={alt}
              sizes="(min-width:768px) 31vw, 93vw"
            />
            <span
              aria-hidden="true"
              className="absolute inset-0 -z-10 bg-gradient-to-t from-[#031421] via-[#031421]/25 to-transparent"
            />
            <span className="flex w-full items-center justify-between gap-2 text-xl font-bold text-white">
              {label}
              <span className="text-2xl text-blue-bright" aria-hidden="true">
                ↗
              </span>
            </span>
          </Link>
        ))}
      </div>
    </Section>
  )
}
