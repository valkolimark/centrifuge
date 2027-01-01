import { firstPose } from '@/lib/poster'
import { slideNames } from './names'
import Link from 'next/link'
import Image from 'next/image'
import { Blueprint } from '@/components/ui/Blueprint'
import { photo } from '@/content/equipment'
import type { Showcase, Illustration } from '@/content/catalog'
import { MachinePreview } from './MachinePreview'
import s from './showcase.module.css'

type Action = { href: string; label: string }

export function EquipmentHero({
  eyebrow,
  title,
  showcase,
  primary,
  secondary,
}: {
  eyebrow: string
  title: string
  showcase: Showcase & { alternate?: Illustration }
  primary: Action
  secondary: Action
}) {
  return (
    <section className={s.hero}>
      <Blueprint surface="machine" />
      <div className={'container-cw ' + s.layout}>
        <div className={s.copy}>
          <p className="cw-kicker">{eyebrow}</p>
          <h1>
            {title}
            <span aria-hidden="true">.</span>
          </h1>
          <p>{showcase.lead}</p>
          <div className={s.actions}>
            <Link prefetch={false} href={primary.href}>
              {primary.label}{' '}
              <span aria-hidden="true">{primary.href.startsWith('#') ? '↓' : '→'}</span>
            </Link>
            <Link prefetch={false} href={secondary.href}>
              {secondary.label}
            </Link>
          </div>
        </div>
        <MachinePreview
          poster={firstPose(slideNames.indexOf(showcase.model))}
          model={showcase.model}
          alternate={showcase.alternate}
          image={photo(showcase.image)}
        />
      </div>
    </section>
  )
}

export function PhotoDirectory({
  items,
}: {
  items: (Action & { showcase: Showcase })[]
}) {
  return (
    <ul className={s.directory}>
      {items.map(({ label, href, showcase }) => {
        const image = photo(showcase.image)
        return (
          <li key={href}>
            <Link href={href} prefetch={false}>
              <div className={s.thumb}>
                <Image
                  width={image.width}
                  height={image.height}
                  alt={image.alt}
                  src={image.src}
                  sizes="(max-width:680px) 94vw, (max-width:1024px) 46vw, 310px"
                />
              </div>
              <h3>
                {label}
                <span aria-hidden="true">↗</span>
              </h3>
            </Link>
          </li>
        )
      })}
    </ul>
  )
}
