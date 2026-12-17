'use client'

import { useRef, useState } from 'react'
import Image from 'next/image'
import { trackCtaClick } from '@/lib/analytics'
import type { Interactive } from '@/lib/interactives'

// Click-to-load facade for a same-origin interactive simulator (same pattern as
// VideoFacade): the page ships only the poster, and the ~850 KB simulator page is
// fetched after the visitor clicks, so it costs nothing against the Lighthouse budget.
// The simulator lays out a 1600 × 900 console, which is unreadable in a phone-width
// frame, so below the md breakpoint the button opens it full screen instead.
export function InteractiveFacade({
  item,
  location,
  priority,
  className,
}: {
  item: Interactive
  location: string
  /** Set when the facade sits in the first screen, so the poster is not lazy-loaded (LCP). */
  priority?: boolean
  className?: string
}) {
  const [active, setActive] = useState(false)
  const frame = useRef<HTMLIFrameElement>(null)

  const launch = () => {
    trackCtaClick(item.ctaLabel, location)
    if (window.matchMedia('(max-width: 767px)').matches) {
      window.location.assign(item.src)
      return
    }
    setActive(true)
  }

  return (
    <div className={className}>
      <div className="relative aspect-[16/9] overflow-hidden rounded-card border border-steel-300 bg-steel-100">
        {active ? (
          <iframe
            ref={frame}
            src={item.src}
            title={item.title}
            className="absolute inset-0 h-full w-full"
            allow="fullscreen"
            allowFullScreen
          />
        ) : (
          <button
            type="button"
            onClick={launch}
            className="group absolute inset-0 h-full w-full cursor-pointer"
            aria-label={`Launch: ${item.title}`}
          >
            <Image
              src={item.poster.src}
              alt={item.poster.alt}
              fill
              priority={priority}
              sizes="(max-width: 1280px) 100vw, 1152px"
              className="object-cover"
            />
            <span className="absolute inset-0 bg-blue-deep/20 transition-colors group-hover:bg-blue-deep/10" />
            <span className="absolute left-1/2 top-1/2 inline-flex -translate-x-1/2 -translate-y-1/2 items-center gap-2 whitespace-nowrap rounded-pill bg-blue px-4 py-2 text-sm font-semibold text-white sm:px-5 sm:py-3 sm:text-base shadow-lg transition-transform group-hover:scale-105">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <path d="M8 5v14l11-7z" />
              </svg>
              <span className="sm:hidden">Launch 3D model</span>
              <span className="hidden sm:inline">Launch interactive 3D model</span>
            </span>
          </button>
        )}
      </div>
      <div className="mt-3 flex flex-wrap items-center justify-between gap-3 text-sm text-steel-700">
        <p>
          {active
            ? 'Drag to orbit. Ctrl or ⌘ + scroll to zoom. Hover any part to name it.'
            : 'Loads a 3D simulator (about 850 KB) when you click. Works best on a laptop or desktop.'}
        </p>
        <div className="flex gap-4">
          {active ? (
            <button
              type="button"
              onClick={() => frame.current?.requestFullscreen?.()}
              className="font-semibold text-blue underline-offset-4 hover:underline"
            >
              Full screen
            </button>
          ) : null}
          <a href={item.src} target="_blank" rel="noopener" className="font-semibold text-blue underline-offset-4 hover:underline">
            Open in a new tab
          </a>
        </div>
      </div>
    </div>
  )
}
