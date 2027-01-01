'use client'

import { Blueprint } from '@/components/ui/Blueprint'
import { useEffect, useRef } from 'react'
import Image from 'next/image'
import { TrackedButtonLink } from '@/components/ui/TrackedButtonLink'
import { telHref, emergencyPhone } from '@/lib/site'
import { ExplodedView, PartDialog } from './TourControls'
import { symbol, slideNames } from './names'
import './viewer.css'

type TrustItem = { value: string; label: string }
const defaults = [
  { value: '1939', label: 'Serving industry since' },
  { value: '45+', label: 'OEM brands serviced' },
  { value: '3', label: 'U.S. facilities' },
  { value: '24/7', label: 'Emergency service' },
]
function statIcon({ value, label }: TrustItem) {
  const text = value + ' ' + label
  if (/emergency|24\/7/i.test(text)) return 'clock'
  if (/facilit/i.test(text)) return 'factory'
  if (/brands|OEM/i.test(text)) return 'gear'
  return 'award'
}
export function MachineTour({
  poster,
  trustBar = defaults,
}: {
  poster?: string
  trustBar?: TrustItem[]
}) {
  const root = useRef<HTMLDivElement>(null)
  useEffect(() => {
    let disposed = false
    let cleanup: (() => void) | undefined
    import('./tour')
      .then(async ({ mountTour, prepare }) => {
        const slide = location.hash.slice(1).split('/')[0]
        await prepare(Math.max(0, slideNames.indexOf(slide)))
        if (!disposed && root.current) cleanup = mountTour(root.current)
      })
      .catch(() => {
        if (!disposed) root.current?.classList.add('cw-still')
      })
    return () => {
      disposed = true
      cleanup?.()
    }
  }, [])
  return (
    <div ref={root} className="cw-viewer cw-full cw-home-tour">
      <div className="cw-run">
        <div className="cw-frame">
          <section className="cw-hero" aria-label="Industrial centrifuges">
            <Blueprint surface="tour" />
            <canvas
              className="cw-model"
              role="img"
              aria-label="Decanter centrifuge rotating assembly, shown in cutaway"
            ></canvas>
            <div className="cw-machine" role="group" aria-label="Explore the machine">
              <Image
                src={poster || '/images/decanter-3d/first-frame.webp'}
                loading="eager"
                fetchPriority="high"
                decoding={poster ? 'sync' : 'async'}
                unoptimized
                fill
                className="cw-equipment-image"
                alt="Cutaway of a decanter centrifuge showing the bowl and scroll conveyor"
              />
              <div className="cw-spots"></div>
            </div>
            <div className="cw-bound cw-stage">
              <div className="cw-intro">
                <h1>
                  <span className="cw-eyebrow">Industrial centrifuge repair</span>{' '}
                  Precision
                  <br />
                  in motion<span>.</span>
                </h1>
                <p>
                  Centrifuge World repairs and rebuilds industrial centrifuges across 45+
                  brands, with field service and 24/7 emergency support.
                </p>
                <div className="cw-actions">
                  <TrackedButtonLink
                    href="/services/"
                    ctaLabel="Explore Services"
                    ctaLocation="home_hero"
                    className="cw-action cw-primary"
                  >
                    Explore Services{' '}
                    <i
                      aria-hidden="true"
                      data-symbol="right"
                      dangerouslySetInnerHTML={{ __html: symbol('right') }}
                    />
                  </TrackedButtonLink>
                  <TrackedButtonLink
                    href={telHref('emergency')}
                    ctaLabel="24/7 Emergency"
                    ctaLocation="home_hero"
                    phoneRole="emergency"
                    phoneNumber={emergencyPhone.number}
                    className="cw-action cw-ghost"
                  >
                    <i
                      aria-hidden="true"
                      data-symbol="phone"
                      dangerouslySetInnerHTML={{ __html: symbol('phone') }}
                    />{' '}
                    24/7 Emergency
                  </TrackedButtonLink>
                </div>
              </div>
              <div className="cw-hero-foot cw-row">
                <button className="cw-scroll cw-mono" data-explode="">
                  <i
                    aria-hidden="true"
                    data-symbol="scroll"
                    dangerouslySetInnerHTML={{ __html: symbol('scroll') }}
                  />{' '}
                  Scroll to disassemble
                </button>
                <div className="cw-pager" aria-label="Equipment gallery">
                  <label className="cw-caption cw-mono">
                    <strong>01</strong>
                    <span></span>
                    <b aria-live="polite">Decanter centrifuge</b>
                    <i
                      aria-hidden="true"
                      data-symbol="down"
                      dangerouslySetInnerHTML={{ __html: symbol('down') }}
                    />
                    <select aria-label="Choose equipment"></select>
                  </label>
                  <button
                    className="cw-circle"
                    data-slide="-1"
                    aria-label="Previous machine"
                  >
                    <i
                      aria-hidden="true"
                      data-symbol="left"
                      dangerouslySetInnerHTML={{ __html: symbol('left') }}
                    />
                  </button>
                  <button className="cw-circle" data-slide="1" aria-label="Next machine">
                    <i
                      aria-hidden="true"
                      data-symbol="right"
                      dangerouslySetInnerHTML={{ __html: symbol('right') }}
                    />
                  </button>
                </div>
              </div>
            </div>
            <button
              className="cw-open-mobile"
              data-explode=""
              aria-label="Take the centrifuge apart"
            >
              <i
                aria-hidden="true"
                data-symbol="down"
                dangerouslySetInnerHTML={{ __html: symbol('down') }}
              />
              See inside
            </button>
            <div className="cw-exploded" inert={true}>
              <div className="cw-tour-title cw-bound">
                <div>
                  <div className="cw-eyebrow">Rotating assembly</div>
                  <h2>
                    Inside a decanter<span>.</span>
                  </h2>
                </div>
                <div className="cw-view-actions">
                  <button className="cw-reset" data-panel="train" hidden>
                    <i
                      aria-hidden="true"
                      data-symbol="gear"
                      dangerouslySetInnerHTML={{ __html: symbol('gear') }}
                    />
                    Gear train
                  </button>
                  <button className="cw-reset" data-assemble="">
                    <i
                      aria-hidden="true"
                      data-symbol="up"
                      dangerouslySetInnerHTML={{ __html: symbol('up') }}
                    />{' '}
                    Reassemble
                  </button>
                </div>
              </div>
              <svg className="cw-leaders" aria-hidden="true"></svg>
              <div
                className="cw-callouts"
                role="group"
                aria-label="Select a component"
              ></div>
              <div className="cw-readout cw-bound">
                <div className="cw-readout-copy" aria-live="polite">
                  <h3></h3>
                  <p></p>
                </div>
                <button className="cw-inspect cw-action cw-ghost" data-panel="parts">
                  Inspect parts{' '}
                  <i
                    aria-hidden="true"
                    data-symbol="upRight"
                    dangerouslySetInnerHTML={{ __html: symbol('upRight') }}
                  />
                </button>
              </div>
            </div>
            <div className="cw-travel"></div>
          </section>
          <section className="cw-stats" aria-label="Centrifuge World at a glance">
            <div className="cw-bound">
              {trustBar.map((item) => (
                <div key={item.value + item.label}>
                  <i
                    aria-hidden="true"
                    data-symbol={statIcon(item)}
                    dangerouslySetInnerHTML={{ __html: symbol(statIcon(item)) }}
                  />
                  <div>
                    <b className={item.value.length > 6 ? 'cw-long-stat' : undefined}>
                      {item.value.endsWith('+') ? (
                        <>
                          {item.value.slice(0, -1)}
                          <span>+</span>
                        </>
                      ) : (
                        item.value
                      )}
                    </b>
                    <small>{item.label}</small>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>
      </div>

      <PartDialog />
    </div>
  )
}
