'use client'

import { useRef, useState } from 'react'
import Image from 'next/image'
import type { ShopPhoto } from '@/content/equipment'

type Props = {
  image: ShopPhoto
  caption?: string
  sizes?: string
  priority?: boolean
  fit?: 'contain' | 'cover'
}

export function PhotoZoom({
  image,
  caption = image.caption,
  priority,
  sizes = '(max-width: 639px) 95vw, (max-width: 1024px) 46vw, 410px',
  fit,
}: Props) {
  const [opened, setOpened] = useState(false)
  const dialog = useRef<HTMLDialogElement>(null)
  const contain =
    fit === 'contain' ||
    (fit !== 'cover' &&
      (image.width / image.height > 2.25 || image.height > image.width * 1.1))
  return (
    <figure className="w-full">
      <button
        type="button"
        onClick={() => {
          setOpened(true)
          dialog.current?.showModal()
        }}
        className="group relative block aspect-[16/9] w-full cursor-zoom-in overflow-hidden rounded-card bg-steel-100 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue"
        aria-label={'Enlarge photo of ' + image.caption}
        aria-haspopup="dialog"
      >
        <Image
          src={image.src}
          alt={image.alt}
          width={image.width}
          height={image.height}
          sizes={sizes}
          priority={priority}
          className={
            'h-full w-full motion-safe:transition-transform motion-safe:duration-500 motion-safe:group-hover:scale-[1.035] ' +
            (contain ? 'object-contain' : 'object-cover')
          }
        />
        <span
          aria-hidden="true"
          className="absolute right-3 bottom-3 grid h-9 w-9 place-items-center rounded-full bg-navy/90 text-white group-hover:bg-blue"
        >
          <svg
            viewBox="0 0 24 24"
            className="h-5 w-5"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
          >
            <circle cx="10" cy="10" r="6.5" />
            <path d="m15 15 6 6M7 10h6m-3-3v6" />
          </svg>
        </span>
      </button>
      <figcaption className="mt-2 text-sm text-steel-700">
        {caption}
        {'sourceUrl' in image ? (
          <a
            href={image.sourceUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-1 inline-block text-xs font-semibold text-link underline underline-offset-2"
          >
            Image source · {image.reference} <span aria-hidden="true">↗</span>
            <span className="sr-only"> (opens in a new tab)</span>
          </a>
        ) : 'reference' in image ? (
          <span className="mt-1 block text-xs">Image source · {image.reference}</span>
        ) : null}
        {'credit' in image && (
          <span className="block text-xs mt-1">Photo by {image.credit}</span>
        )}
      </figcaption>
      <dialog
        ref={dialog}
        className="fixed inset-0 m-auto w-fit max-w-[94vw] rounded-card bg-navy p-0 text-white backdrop:bg-black/80"
        aria-label={caption}
        onClick={(e) => {
          if (e.target === e.currentTarget) e.currentTarget.close()
        }}
      >
        <div className="flex items-center justify-between gap-5 px-5 py-3">
          <span>{caption}</span>
          <form method="dialog">
            <button
              type="submit"
              className="rounded-button border border-white/50 px-4 py-2 text-sm font-semibold text-white"
            >
              Close
            </button>
          </form>
        </div>
        {opened && (
          <Image
            src={image.src}
            alt={image.alt}
            width={image.width}
            height={image.height}
            unoptimized
            loading="eager"
            className="mx-auto max-h-[72dvh] w-auto max-w-full object-contain"
          />
        )}
      </dialog>
    </figure>
  )
}

export function ShopPhotos({ images }: { images: ShopPhoto[] }) {
  return (
    <div
      className={
        'mt-6 grid items-start gap-5 sm:grid-cols-2 ' +
        (images.length === 3 ? 'lg:grid-cols-3' : '')
      }
    >
      {images.map((image) => (
        <PhotoZoom
          key={image.src}
          image={image}
          sizes={images.length < 3 ? '(max-width: 639px) 92vw, 510px' : undefined}
        />
      ))}
    </div>
  )
}
