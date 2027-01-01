import { Blueprint } from '@/components/ui/Blueprint'
import type { ReactNode } from 'react'
import Image from 'next/image'
import { cn } from '@/lib/cn'

type Variant = 'home' | 'interior' | 'emergency'

// Hero block, three variants. Emergency uses the emergency-red treatment.
// Pass an optional next/image (with explicit dims + alt) as `image`; when it is
// the LCP element the caller sets priority on it.
export function Hero({
  variant = 'interior',
  eyebrow,
  title,
  subtitle,
  actions,
  image,
  media,
  compact = false,
}: {
  variant?: Variant
  compact?: boolean
  eyebrow?: string
  title: ReactNode
  subtitle?: ReactNode
  actions?: ReactNode
  image?: {
    src: string
    alt: string
    width: number
    height: number
    priority?: boolean
    inlineAvif?: string
  }
  /** Optional media (e.g. a video) rendered in a right column, top-aligned. */
  media?: ReactNode
}) {
  // Any hero with a background image sits on a dark overlay, so its text must be
  // white regardless of variant (fixes dark-navy text on a dark image = unreadable).
  const dark = variant !== 'interior' || !!image
  return (
    <section
      className={cn(
        'relative isolate overflow-hidden',
        variant === 'home' && 'bg-blue-deep text-white',
        variant === 'emergency' && 'bg-safety text-white',
        variant === 'interior' && !image && 'bg-steel-100 text-body',
        variant === 'interior' && image && 'bg-blue-deep text-white',
      )}
    >
      {image ? (
        <div className="absolute inset-0">
          <picture>
            {image.inlineAvif && <source type="image/avif" srcSet={image.inlineAvif} />}
            <Image
              src={image.src}
              alt={image.alt}
              unoptimized={!!image.inlineAvif}
              fill
              // Avoid downloading the fallback as well as the selected picture source.
              priority={!image.inlineAvif && (image.priority ?? true)}
              loading={image.inlineAvif ? 'eager' : undefined}
              decoding={image.inlineAvif ? 'sync' : 'async'}
              fetchPriority="high"
              // The hero image sits at 40% opacity behind a dark overlay, so a low
              // quality is invisible but meaningfully lighter for LCP.
              quality={45}
              sizes="100vw"
              className="object-cover opacity-40"
            />
          </picture>
          <div
            className={cn(
              'absolute inset-0',
              variant === 'emergency'
                ? 'bg-safety/80'
                : 'bg-gradient-to-r from-blue-deep/90 via-blue-deep/75 to-blue-deep/55',
            )}
          />
        </div>
      ) : null}

      {!image && variant !== 'emergency' && (
        <Blueprint surface={dark ? 'panel' : 'light'} />
      )}
      <div
        className={cn(
          'container-cw relative',
          compact ? 'py-7 md:py-10' : 'py-[var(--space-9)]',
        )}
      >
        <div
          className={cn(media ? 'grid items-start gap-8 lg:grid-cols-2 lg:gap-12' : '')}
        >
          <div className={compact ? 'max-w-4xl' : 'max-w-2xl'}>
            {eyebrow ? (
              <p
                className={cn(
                  'mb-3 text-sm font-semibold uppercase tracking-wide',
                  dark ? 'text-white/85' : 'text-blue',
                )}
              >
                {eyebrow}
              </p>
            ) : null}
            <h1
              className={cn(
                dark && 'text-white',
                compact && 'text-[clamp(2rem,4.1vw,3.75rem)] tracking-tight',
              )}
            >
              {title}
            </h1>
            {subtitle ? (
              <p
                className={cn(
                  compact ? 'mt-3 text-base' : 'mt-4 text-lg',
                  dark ? 'text-white/90' : 'text-steel-700',
                )}
              >
                {subtitle}
              </p>
            ) : null}
            {actions ? (
              <div
                className={cn(
                  'flex flex-wrap',
                  compact
                    ? 'mt-5 gap-2 [&>a]:px-3 [&>a]:text-sm sm:[&>a]:px-5'
                    : 'mt-7 gap-3',
                )}
              >
                {actions}
              </div>
            ) : null}
          </div>
          {media ? <div className="w-full lg:justify-self-end">{media}</div> : null}
        </div>
      </div>
    </section>
  )
}
