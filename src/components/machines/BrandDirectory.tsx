'use client'

import { useEffect, useState } from 'react'
import Image from 'next/image'
import { EngineeringIcon, capabilityIcon } from '@/components/blocks/EngineeringIcon'
import Link from 'next/link'

type Choice = {
  slug: string
  name: string
  aliases: string[]
  segment: string
  families: {
    kind: string
    image: string | null
    label: string
    series: string
    threePhase: boolean
  }[]
}
const normalize = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, '')

export function BrandDirectory({ choices }: { choices: Choice[] }) {
  const [segment, setSegment] = useState('All')
  const [family, setFamily] = useState('')
  const families = Array.from(
    new Set(choices.flatMap((b) => b.families.map((f) => f.label))),
  ).sort()
  const [query, setQuery] = useState('')
  // Start with every canonical link in the server HTML.
  useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    setQuery(params.get('q') || '')
    if (params.get('group') === 'lab') setSegment('Laboratory')
    if (params.get('group') === 'industrial') setSegment('Industrial')
  }, [])
  const term = normalize(query)
  const matches = (b: Choice, f: Choice['families'][number]) => {
    if (
      segment !== 'All' &&
      segment !== (b.segment === 'System' ? 'Industrial' : b.segment)
    )
      return false
    if (family && family !== f.label && !(family === 'Three-phase' && f.threePhase))
      return false
    const key = [
      b.name,
      b.slug,
      ...b.aliases,
      f.label,
      f.series,
      f.threePhase ? 'three-phase 3 phase' : '',
    ].join(' ')
    return (
      normalize(key).includes(term) ||
      query
        .trim()
        .toLowerCase()
        .split(/\s+/)
        .every((word) =>
          normalize(key).includes(normalize(word).replace(/([a-z]{4,})s$/, '$1')),
        )
    )
  }
  const results = choices.filter((b) => b.families.some((f) => matches(b, f)))
  function destination(b: Choice, match: Choice['families']) {
    const target =
      (family || term) && match.length === 1 && b.families.length > 1
        ? '#family-' + match[0].kind
        : ''
    return '/brands/' + b.slug + '/' + target
  }
  return (
    <>
      <div
        className="mt-8 flex flex-wrap gap-2"
        role="group"
        aria-label="Equipment sector"
      >
        {['All', 'Industrial', 'Laboratory'].map((group) => (
          <button
            key={group}
            type="button"
            aria-pressed={group === segment}
            className="rounded-button border border-steel-300 px-4 py-2 text-sm font-semibold text-navy hover:border-blue aria-pressed:border-navy aria-pressed:bg-navy aria-pressed:text-white"
            onClick={() => {
              setSegment(group)
              setFamily('')
            }}
          >
            {group}
          </button>
        ))}
      </div>
      <div className="mt-4 flex flex-wrap items-center gap-4">
        <label className="relative block w-full max-w-xl">
          <span className="sr-only">Search by brand, equipment or model</span>
          <svg
            viewBox="0 0 24 24"
            aria-hidden="true"
            className="pointer-events-none absolute left-4 top-4 h-5 w-5 text-link"
            stroke="currentColor"
            strokeWidth="2"
            fill="none"
          >
            <circle cx="10" cy="10" r="7" />
            <path d="m15 15 6 6" />
          </svg>
          <input
            type="search"
            name="q"
            autoComplete="off"
            placeholder="Search by brand, equipment or model"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="w-full rounded-button border border-steel-300 bg-white py-3 pl-12 pr-4 text-navy"
          />
        </label>
        {segment !== 'Laboratory' && (
          <select
            className="min-w-0 rounded-button border border-steel-300 bg-white px-4 py-3 text-navy"
            aria-label="Filter by equipment"
            value={family}
            onChange={(e) => setFamily(e.target.value)}
          >
            <option value="">All equipment</option>
            {families
              .filter((label) => segment === 'All' || label !== 'Laboratory rotor')
              .map((label) => (
                <option key={label}>{label}</option>
              ))}
            <option>Three-phase</option>
          </select>
        )}
        <span className="text-sm text-steel-700" role="status">
          {results.length} {results.length === 1 ? 'guide' : 'guides'}
        </span>
        {(query || family || segment !== 'All') && (
          <button
            type="button"
            className="font-semibold text-link"
            onClick={() => {
              setSegment('All')
              setQuery('')
              setFamily('')
            }}
          >
            Show all
          </button>
        )}
      </div>
      {results.length === 0 && (
        <p className="mt-6">
          Can’t find the name on your machine?{' '}
          <Link className="text-link underline" href="/contact-cw/">
            Ask our service team
          </Link>
          .
        </p>
      )}
      <ul className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {results.map((b) => {
          const match = b.families.filter((f) => matches(b, f))
          const featured = match.find((f) => f.image) ?? match[0]
          return (
            <li key={b.slug}>
              <Link
                href={destination(b, match)}
                prefetch={false}
                className="cw-brand-card"
              >
                <span className="cw-brand-thumb">
                  {featured.image ? (
                    <Image
                      src={featured.image}
                      width={96}
                      height={80}
                      alt=""
                      sizes="96px"
                    />
                  ) : (
                    <EngineeringIcon name={capabilityIcon(featured.label)} />
                  )}
                </span>
                <span className="min-w-0">
                  <span className="block text-lg font-semibold">{b.name}</span>
                  <span className="mt-1 block text-sm text-steel-700">
                    {b.segment === 'System' ? 'System identification · ' : ''}
                    {b.segment === 'Laboratory'
                      ? b.families[0].series
                      : b.families.map((f) => f.label).join(' · ')}
                  </span>
                  {term &&
                    b.aliases.some((a) => normalize(a).includes(term)) &&
                    !normalize(b.name).includes(term) && (
                      <span className="mt-1 block text-sm text-link">
                        {b.aliases.find((a) => normalize(a).includes(term))}
                      </span>
                    )}
                  {term &&
                    b.segment !== 'Laboratory' &&
                    b.families
                      .filter((f) => normalize(f.series).includes(term))
                      .map((f) => (
                        <span key={f.label} className="mt-1 block text-sm text-link">
                          {f.series}
                        </span>
                      ))}
                </span>
                <span aria-hidden="true" className="text-link">
                  ↗
                </span>
              </Link>
            </li>
          )
        })}
      </ul>
    </>
  )
}
