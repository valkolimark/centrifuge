'use client'

import Image from 'next/image'
import { useState } from 'react'
import type { Group } from '@/lib/search/match'
import styles from './search.module.css'

const symbols: Record<Group, string> = {
  Equipment:
    'M2 18h20M4 18v3m16-3v3M5 15V8l4-3h9v10H5ZM9 5v10m9-7h4v5h-4M5 10H2v3h3m7-5h3m-3 3h3',
  Brands: 'M3 3h9l9 9-9 9-9-9ZM9 7.5A1.5 1.5 0 1 1 6 7.5a1.5 1.5 0 1 1 3 0',
  Services:
    'M14 3a6 6 0 0 0-4 8L3 18a2 2 0 1 0 3 3l7-7a6 6 0 0 0 8-7l-4 4-4-4 4-4a6 6 0 0 0-3 0Z',
  Resources: 'M5 2h9l5 5v15H5ZM13 2v6h6M9 12h6m-6 4h5',
  Industries: 'M2 21V10l6-4v5l6-4v5l3-2 .5-7h3L22 21ZM6 16h1m4 0h1m4 0h1',
  Locations:
    'M12 22s8-8 8-12a8 8 0 0 0-16 0c0 4 8 12 8 12ZM15 10a3 3 0 1 0-6 0 3 3 0 1 0 6 0',
  Company: 'M2 21h20M5 21V3h14v18M9 7h1m4 0h1m-6 4h1m4 0h1m-5 10v-6h4v6',
}

export function Thumbnail({
  image,
  group,
  variant,
}: {
  image?: string
  group: Group
  variant: 'suggestion' | 'list' | 'grid'
}) {
  const [failed, setFailed] = useState<string>()
  const compact = variant === 'suggestion'
  const grid = variant === 'grid'
  const width = compact ? 80 : grid ? 384 : 128
  return (
    <span aria-hidden="true" className={compact ? styles.preview : styles.tile}>
      {image && failed !== image ? (
        <Image
          key={image}
          src={image}
          alt=""
          width={width}
          height={compact ? 56 : grid ? 240 : 86}
          sizes={
            grid
              ? '(max-width: 359px) 92vw, (max-width: 959px) 46vw, (max-width: 1180px) 31vw, 360px'
              : width + 'px'
          }
          loading={compact ? 'eager' : 'lazy'}
          onError={() => setFailed(image)}
        />
      ) : (
        <svg
          width={compact ? 25 : 36}
          height={compact ? 25 : 36}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d={symbols[group]} />
        </svg>
      )}
    </span>
  )
}
