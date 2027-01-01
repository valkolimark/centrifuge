'use client'

import Image from 'next/image'
import { InsideButton } from './InsideButton'
import { useRef, useState, useEffect } from 'react'
import type { Illustration } from '@/content/catalog'
import type { ShopPhoto } from '@/content/equipment'
import { machines, slideNames } from './names'
import s from './showcase.module.css'

export function MachinePreview({
  poster,
  model,
  alternate,
  image,
}: {
  poster?: string
  model: Illustration
  alternate?: Illustration
  image: ShopPhoto
}) {
  const [view, setView] = useState<Illustration | 'photo'>(model)
  const [ready, setReady] = useState(false)
  const [failed, setFailed] = useState(false)
  const canvas = useRef<HTMLCanvasElement>(null)
  const slider = useRef<HTMLInputElement>(null)
  const index = slideNames.indexOf(view)
  const label = index >= 0 ? String(machines[index][1]) : ''
  useEffect(() => {
    if (index < 0) return
    let disposed = false,
      cleanup: (() => void) | undefined
    import('./spin')
      .then(async ({ mountSpin, prepare }) => {
        await prepare(index)
        if (disposed || !canvas.current || !slider.current) return
        cleanup = mountSpin(canvas.current, index, slider.current)
        setReady(true)
      })
      .catch(() => {
        if (!disposed) setFailed(true)
      })
    return () => {
      disposed = true
      cleanup?.()
    }
  }, [index])
  const modes: (Illustration | 'photo')[] = alternate
    ? [model, alternate, 'photo']
    : [model, 'photo']
  const name = (kind: Illustration | 'photo') =>
    kind === 'photo'
      ? 'Photo'
      : !alternate
        ? '3D model'
        : {
            home: 'Decanter',
            'three-phase': 'Three-phase',
            'vertical-basket': 'Vertical',
            basket: 'Horizontal',
            peeler: 'Peeler',
            pusher: 'Pusher',
            'disc-stack': 'Disc stack',
          }[kind]
  const pose = view === model && !failed ? poster : undefined
  const showPhoto = view === 'photo' || !ready
  return (
    <div className={s.preview}>
      <div className={s.previewMedia}>
        {showPhoto && (
          <Image
            src={pose ?? image.src}
            alt={pose ? label + ' illustration' : image.alt}
            width={image.width}
            height={image.height}
            priority={!pose}
            loading={pose ? 'eager' : undefined}
            fetchPriority="high"
            decoding={pose ? 'sync' : 'async'}
            quality={view === 'photo' || failed ? 75 : 60}
            sizes="(max-width:900px) 90vw, 560px"
          />
        )}
        {view !== 'photo' && !failed && (
          <canvas
            key={index}
            ref={canvas}
            role="img"
            aria-label={'Illustrative 3D model of a ' + label.toLowerCase()}
          />
        )}
      </div>
      <div className={s.caption}>
        {showPhoto ? (
          <span>{pose ? label : image.caption}</span>
        ) : (
          <span>
            <svg
              stroke="currentColor"
              fill="none"
              viewBox="0 0 28 20"
              width="25"
              height="20"
              aria-hidden="true"
            >
              <path
                strokeWidth="1.5"
                d="M6 11C-5 5 8 2 14 2s19 3 8 9M2 7l4 4 1-6M26 7l-4 4-1-6M9 14q5 2 10 0"
              />
            </svg>
            Drag to rotate
          </span>
        )}
        <input
          className={s.angle}
          hidden={showPhoto}
          type="range"
          aria-label="Rotate machine"
          ref={slider}
          defaultValue={0}
          min="0"
          max="360"
        />
      </div>
      <div className={s.tools}>
        {!failed && (
          <div role="group" aria-label="Equipment view" className={s.tabs}>
            {modes.map((mode) => (
              <button
                type="button"
                key={mode}
                aria-pressed={view === mode}
                onClick={() => {
                  if (view !== mode) {
                    setReady(false)
                    setView(mode)
                  }
                }}
              >
                {name(mode)}
              </button>
            ))}
          </div>
        )}
        <InsideButton model={view === 'photo' ? model : view}>
          See inside <span aria-hidden="true">↗</span>
        </InsideButton>
      </div>
    </div>
  )
}
