'use client'

import { InsideButton } from './InsideButton'
import { Blueprint } from '@/components/ui/Blueprint'
import Image from 'next/image'
import Link from 'next/link'
import { useEffect, useRef, useState } from 'react'
import { useRouter } from 'next/navigation'
import { TrackedButtonLink } from '@/components/ui/TrackedButtonLink'
import { emergencyPhone, telHref } from '@/lib/site'
import { useEquipmentSelection } from './EquipmentSelection'
import { symbol } from './names'
import type { viewerChoice } from '@/content/equipment'
import './viewer.css'

function Icon({ name }: { name: string }) {
  return (
    <i
      aria-hidden="true"
      data-symbol={name}
      dangerouslySetInnerHTML={{ __html: symbol(name) }}
    />
  )
}
interface StageProps {
  poster?: string
  name: string
  system: boolean
  slug: string
  answer: string
  disclosure: string
  equipment: ReturnType<typeof viewerChoice>[]
  choices: { name: string; slug: string }[]
}
export function BrandStage({
  poster,
  name,
  slug,
  system,
  equipment,
  answer,
  disclosure,
  choices,
}: StageProps) {
  const lab = equipment[0].kind === 'lab'
  const request = system
    ? 'Identify my separator'
    : lab
      ? 'Check availability'
      : 'Request a repair'
  const router = useRouter()
  const select = useEquipmentSelection()?.select
  const [selected, setSelected] = useState(0)
  const current = equipment[selected]
  const pose = selected === 0 ? poster : undefined
  const { spin: active, image } = current
  const [ready, setReady] = useState(false)
  useEffect(() => {
    const target = equipment.findIndex((item) => '#family-' + item.kind === location.hash)
    if (target !== -1) {
      setSelected(target)
      select?.(equipment[target].kind)
    }
  }, [equipment, select])
  const canvas = useRef<HTMLCanvasElement>(null)
  const slider = useRef<HTMLInputElement>(null)
  useEffect(() => {
    if (active === null) return
    let disposed = false
    let cleanup: (() => void) | undefined
    import('./spin')
      .then(async ({ mountSpin, prepare }) => {
        await prepare(active)
        if (disposed || !canvas.current || !slider.current) return
        cleanup = mountSpin(canvas.current, active, slider.current)
        setReady(true)
      })
      .catch(() => {
        if (!disposed) setReady(false)
      })
    return () => {
      disposed = true
      cleanup?.()
    }
  }, [active])
  return (
    <div className="cw-viewer cw-full cw-brand-stage">
      <section className="cw-oem-head">
        <Blueprint surface="light" />
        <div className="cw-bound cw-oem-top">
          <div className="cw-eyebrow">
            {system
              ? 'System identification'
              : lab
                ? 'Laboratory equipment'
                : 'OEM service & repair'}
          </div>
          <label className="cw-oem-select">
            <Icon name="factory" />
            Change brand
            <Icon name="down" />
            <select
              aria-label="Change OEM brand"
              value={slug}
              onChange={(e) => router.push('/brands/' + e.target.value + '/')}
            >
              {choices.map((b) => (
                <option key={b.slug} value={b.slug}>
                  {b.name}
                </option>
              ))}
            </select>
          </label>
        </div>
        <div className="cw-bound cw-oem-hero">
          <div className="cw-oem-intro">
            <h1>
              <span>{name}</span>
              <br />
              {system
                ? 'separator guide'
                : lab
                  ? 'centrifuge guide'
                  : /centrifuge$/i.test(name)
                    ? 'repair'
                    : 'centrifuge repair'}
              <span>.</span>
            </h1>
            <p>{answer}</p>
            <div className="cw-actions">
              <TrackedButtonLink
                href="#service-request"
                ctaLabel={request}
                ctaLocation="oem_hero"
                className="cw-action cw-primary"
              >
                {request} <Icon name="upRight" />
              </TrackedButtonLink>
              <TrackedButtonLink
                href={telHref('emergency')}
                phoneRole="emergency"
                phoneNumber={emergencyPhone.number}
                ctaLabel="24/7 Emergency"
                className="cw-link"
                variant="ghost"
              >
                <Icon name="phone" />
                24/7 Emergency
              </TrackedButtonLink>
            </div>
            <small className="cw-independent">{disclosure}</small>
          </div>
          <div className="cw-oem-product">
            <div className="cw-oem-rotor">
              {active === null && current.context !== 'archive' && (
                <span className="cw-photo-type">
                  {current.context === 'component'
                    ? 'Component only'
                    : current.context === 'shop'
                      ? 'Shop detail'
                      : 'Representative photo'}
                </span>
              )}
              {!ready && (
                <Image
                  src={pose ?? image.src}
                  alt={pose ? current.label + ' illustration' : image.alt}
                  fill
                  sizes="(max-width:700px) 94vw, 44vw"
                  priority={!pose}
                  loading={pose ? 'eager' : undefined}
                  fetchPriority="high"
                  decoding={pose ? 'sync' : 'async'}
                  quality={active === null ? 75 : 60}
                  className={pose ? 'object-contain' : 'object-contain p-5'}
                />
              )}
              {active !== null && (
                <canvas
                  key={active}
                  ref={canvas}
                  aria-label={current.label + ' assembly, illustrative view'}
                  role="img"
                />
              )}
            </div>
            <div className="cw-oem-caption">
              {active !== null && (
                <label className="cw-turn" hidden={!ready}>
                  <Icon name="left" /> Drag to rotate <Icon name="right" />
                  <input
                    ref={slider}
                    aria-label="Rotate equipment"
                    type="range"
                    min="0"
                    max="360"
                    defaultValue="0"
                  />
                </label>
              )}
              {current.inside ? (
                <InsideButton className="cw-link" model={current.inside}>
                  See inside <Icon name="upRight" />
                </InsideButton>
              ) : (
                <Link
                  className="cw-link"
                  href={'#family-' + current.kind}
                  prefetch={false}
                >
                  Identification guide <Icon name="down" />
                </Link>
              )}
            </div>
            <div
              className="cw-equipment-options"
              role="group"
              aria-label="Equipment family"
            >
              {equipment.map((item, i) => (
                <button
                  key={item.kind}
                  type="button"
                  aria-pressed={selected === i}
                  onClick={() => {
                    select?.(item.kind)
                    if (selected !== i) {
                      setReady(false)
                      setSelected(i)
                    }
                  }}
                >
                  <Image
                    src={item.image.src}
                    alt=""
                    width={64}
                    height={48}
                    sizes="64px"
                  />
                  {item.label}
                </button>
              ))}
            </div>
            <div className="cw-example-note" aria-live="polite">
              {ready || pose
                ? current.label + ' illustration. Details vary by model.'
                : image.caption}
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}
