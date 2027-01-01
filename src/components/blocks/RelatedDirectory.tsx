'use client'

import { useId, useState } from 'react'
import Link from 'next/link'
import type { LinkGroup } from './RelatedLinks'
import s from './cards.module.css'

function normalize(text: string) {
  return text
    .normalize('NFKD')
    .toLowerCase()
    .replace(/[^a-z0-9]/g, '')
}

export function RelatedDirectory({ group }: { group: LinkGroup }) {
  const [query, setQuery] = useState('')
  const term = normalize(query)
  const id = useId()
  const brands = group.links.every((l) => l.href.startsWith('/brands/'))
  const matches = term
    ? group.links.filter((l) => normalize(l.label).includes(term))
    : group.links
  const initial = 12
  const list = (items: LinkGroup['links']) => (
    <ul>
      {items.map((l) => (
        <li key={l.href}>
          <Link prefetch={false} href={l.href}>
            {l.label}
            <span aria-hidden="true">↗</span>
          </Link>
        </li>
      ))}
    </ul>
  )
  const collapsed = matches.length > initial && !term
  return (
    <section className={s.directory} aria-labelledby={id}>
      <div className={s.directoryHead}>
        <h3 id={id}>
          {group.heading} <span aria-live="polite">{matches.length}</span>
        </h3>
        {group.links.length > initial && (
          <label>
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              width="19"
              height="19"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            >
              <circle cx="10" cy="10" r="7" />
              <path d="m15 15 6 6" />
            </svg>
            <input
              type="search"
              aria-label={'Filter ' + group.heading}
              placeholder={brands ? 'Find a brand' : 'Filter links'}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </label>
        )}
      </div>
      {matches.length ? (
        list(collapsed ? matches.slice(0, initial) : matches)
      ) : (
        <p role="status">
          No matches.{' '}
          <button type="button" onClick={() => setQuery('')}>
            Clear search
          </button>
        </p>
      )}
      {collapsed && (
        <details>
          <summary>
            <span>
              Show all {matches.length} {brands ? 'brands' : 'links'}
            </span>
            <span>Show fewer</span>
            <svg
              width="16"
              height="16"
              viewBox="0 0 16 16"
              stroke="currentColor"
              strokeWidth="1.6"
              fill="none"
              aria-hidden="true"
            >
              <path d="m3 6 5 5 5-5" />
            </svg>
          </summary>
          {list(matches.slice(initial))}
        </details>
      )}
    </section>
  )
}
