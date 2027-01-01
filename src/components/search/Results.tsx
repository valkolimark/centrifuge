'use client'

import { Thumbnail } from './Thumbnail'
import Link from 'next/link'
import { useSearchParams } from 'next/navigation'
import { useState, useEffect, useRef } from 'react'
import { groups, type Group } from '@/lib/search/match'
import { popular, resultsUrl, useSearch } from './useSearch'
import { SearchIcon } from './SearchBox'
import styles from './search.module.css'

import { useResultView, ViewSwitcher } from '@/components/ui/ViewSwitcher'

export function Results() {
  const params = useSearchParams()
  const q = (params.get('q') ?? '').slice(0, 100)
  return <ResultsList initial={q} />
}

function ResultsList({ initial }: { initial: string }) {
  const [query, setQuery] = useState(initial)
  const [group, setGroup] = useState<Group | 'All'>('All')
  const [limit, setLimit] = useState(12)
  const [view, chooseView] = useResultView()
  const { results, approximate, loading, failed, retry } = useSearch(query)
  const filtered = group === 'All' ? results : results.filter((r) => r.group === group)
  function change(s: string) {
    setQuery(s)
    setGroup('All')
    setLimit(12)
  }
  // Only external navigations should reset a visitor's selected filter.
  const lastUrlQuery = useRef(initial)
  useEffect(() => {
    if (lastUrlQuery.current !== initial) {
      lastUrlQuery.current = initial
      change(initial)
    }
  }, [initial])
  useEffect(() => {
    if (query.trim() === initial) return
    const timer = window.setTimeout(() => save(query), 250)
    return () => window.clearTimeout(timer)
  }, [initial, query])
  function save(value: string) {
    lastUrlQuery.current = value.trim()
    const url = value.trim() ? resultsUrl(value) : '/search/'
    if (window.location.pathname + window.location.search !== url)
      window.history.replaceState(null, '', url)
  }
  return (
    <div className={styles.results}>
      <div className={styles.intro}>
        <p className="cw-kicker">Centrifuge World</p>
        <h1>{query.trim() ? 'Search results' : 'Site search'}</h1>
        <form
          role="search"
          action="/search/"
          aria-label="Search results"
          onSubmit={(e) => {
            e.preventDefault()
            save(query)
          }}
        >
          <SearchIcon />
          <input
            aria-label="Search brands, models, services and resources"
            type="search"
            autoComplete="off"
            name="q"
            value={query}
            maxLength={100}
            placeholder="Search by brand, model or service"
            onChange={(e) => change(e.target.value)}
          />
          <button type="submit">Search</button>
        </form>
      </div>
      {!query.trim() || (!loading && !results.length) ? (
        <div className={styles.empty}>
          {failed ? (
            <>
              <h2>Search couldn’t load</h2>
              <button type="button" className={styles.more} onClick={retry}>
                Try again
              </button>
            </>
          ) : query.trim() ? (
            <>
              <h2 role="status">No results for “{query.trim()}”</h2>
              <p>
                Try a shorter model number or a different spelling. You can also{' '}
                <Link href="/contact-cw/">ask our service team</Link>.
              </p>
            </>
          ) : (
            <h2>Popular searches</h2>
          )}
          <div className={styles.filters}>
            {popular.map((term) => (
              <button
                key={term}
                onClick={() => {
                  change(term)
                  save(term)
                }}
              >
                {term} ↗
              </button>
            ))}
          </div>
          <p>
            Browse <Link href="/brands/">all brands</Link>,{' '}
            <Link href="/services/">services</Link> or{' '}
            <Link href="/inventory/">available equipment</Link>.
          </p>
        </div>
      ) : loading ? (
        <p role="status">Searching…</p>
      ) : (
        <>
          <div className={styles.filters} role="group" aria-label="Filter results">
            {(['All', ...groups] as const).map((g) => {
              const count =
                g === 'All' ? results.length : results.filter((s) => s.group === g).length
              return (
                count > 0 && (
                  <button
                    key={g}
                    aria-pressed={g === group}
                    onClick={() => {
                      setGroup(g)
                      setLimit(12)
                    }}
                  >
                    {g} <span>{count}</span>
                  </button>
                )
              )
            })}
          </div>
          <div className={styles.toolbar}>
            <p role="status" className={styles.count}>
              {filtered.length} {approximate ? 'close ' : ''}
              {filtered.length === 1 ? 'result' : 'results'} for{' '}
              <strong>“{query.trim()}”</strong>
            </p>
            <ViewSwitcher
              label="Search results layout"
              view={view}
              onChange={chooseView}
            />
          </div>
          <ul className={styles.list} data-view={view}>
            {filtered.slice(0, limit).map((r) => (
              <li key={r.href}>
                <Link href={r.href} prefetch={false}>
                  <Thumbnail image={r.image} group={r.group} variant={view} />
                  <div>
                    <div className={styles.cardLabel}>
                      <span className={styles.label}>{r.group}</span>
                      <span aria-hidden="true">↗</span>
                    </div>
                    <h2>{r.title}</h2>
                    <p>{r.summary}</p>
                    {r.imageCaption && (
                      <span className={styles.caption}>
                        {r.imageCaption === 'Original listing photo'
                          ? r.imageCaption
                          : 'Photo · ' + r.imageCaption}
                      </span>
                    )}
                  </div>
                  <span className={styles.arrow} aria-hidden="true">
                    ↗
                  </span>
                </Link>
              </li>
            ))}
          </ul>
          {limit < filtered.length && (
            <button className={styles.more} onClick={() => setLimit(limit + 12)}>
              Show {Math.min(12, filtered.length - limit)} more results
            </button>
          )}
        </>
      )}
    </div>
  )
}
