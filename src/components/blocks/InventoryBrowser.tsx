'use client'

import Link from 'next/link'
import { useEffect, useRef, useState, type ReactNode } from 'react'
import {
  filterStock,
  readFilters,
  inventoryUrl,
  noFilters,
  type InventoryMatch,
  type InventoryFilters,
} from '@/lib/inventory-filters'
import { InventorySearch } from './InventorySearch'
import { useResultView, ViewSwitcher } from '@/components/ui/ViewSwitcher'
import styles from './inventory.module.css'

type Listing = InventoryMatch & { id: string; card: ReactNode }

export function InventoryBrowser({ items }: { items: Listing[] }) {
  const [view, chooseView] = useResultView()
  const [filters, setFilters] = useState(noFilters)
  const pending = useRef<number | undefined>(undefined)
  const browser = useRef<HTMLDivElement>(null)

  // Keep the full server-rendered inventory in the initial HTML, including all
  // the detail links. Only the controls and visibility of cards change locally.
  useEffect(() => {
    const restore = () => {
      window.clearTimeout(pending.current)
      setFilters(readFilters(window.location.search))
    }
    restore()
    window.addEventListener('popstate', restore)
    return () => {
      window.clearTimeout(pending.current)
      window.removeEventListener('popstate', restore)
    }
  }, [])

  function save(next: InventoryFilters) {
    window.clearTimeout(pending.current)
    const { href, pathname, search, hash } = window.location
    const url = inventoryUrl(href, next)
    if (url !== pathname + search + hash) window.history.replaceState(null, '', url)
  }
  function update(next: InventoryFilters, typing = false) {
    setFilters(next)
    // Only the URL update waits. The results and both counts change immediately.
    if (typing) {
      window.clearTimeout(pending.current)
      pending.current = window.setTimeout(() => save(next), 200)
    } else save(next)
  }
  const { matches, manufacturers, types } = filterStock(items, filters)
  const applied = Boolean(filters.manufacturer || filters.type || filters.q)
  const count = matches.length

  return (
    <div ref={browser} id="inventory-results">
      <div className={styles.top}>
        <h2 aria-live="polite" aria-atomic="true">
          {applied ? (
            <>
              {count} of {items.length} machines
            </>
          ) : (
            <>
              {count} {count === 1 ? 'machine' : 'machines'} available
            </>
          )}
        </h2>
        <ViewSwitcher label="Inventory layout" view={view} onChange={chooseView} />
      </div>
      <div className={styles.filters} role="group" aria-label="Filter inventory">
        <InventorySearch
          query={filters.q}
          matches={matches}
          onChange={(q) => update({ ...filters, q }, Boolean(q))}
          onCommit={() => save(filters)}
          onShowResults={() => browser.current?.scrollIntoView({ block: 'start' })}
        />
        <label>
          Manufacturer
          <select
            name="manufacturer"
            aria-controls="inventory-machines"
            value={filters.manufacturer}
            onChange={(event) => update({ ...filters, manufacturer: event.target.value })}
          >
            <option value="">All manufacturers</option>
            {manufacturers.map(({ value, label, count }) => (
              <option key={value} value={value}>
                {label} ({count})
              </option>
            ))}
          </select>
        </label>
        <label>
          Centrifuge type
          <select
            name="type"
            aria-controls="inventory-machines"
            value={filters.type}
            onChange={(event) => update({ ...filters, type: event.target.value })}
          >
            <option value="">All types</option>
            {types.map(({ value, label, count }) => (
              <option key={value} value={value}>
                {label} ({count})
              </option>
            ))}
          </select>
        </label>
        <div className={styles.extras}>
          <button type="button" disabled={!applied} onClick={() => update(noFilters)}>
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              aria-hidden="true"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M3 4v6h6m-6 0a9 9 0 1 1 2 8" />
            </svg>
            Clear filters
          </button>
          <Link prefetch={false} href="/used-centrifuges/">
            Shop by type <span aria-hidden="true">→</span>
          </Link>
        </div>
      </div>
      <div id="inventory-machines" className={styles.cards} data-view={view}>
        {matches.map((item) => (
          <div key={item.id}>{item.card}</div>
        ))}
      </div>
      {!count && (
        <div className={styles.empty}>
          <h3>
            {filters.q.trim() ? (
              <>No machines match “{filters.q.trim()}”</>
            ) : (
              'No machines match these filters'
            )}
          </h3>
          <p>
            {filters.q.trim()
              ? 'Check the model number, clear a filter or '
              : 'Try another manufacturer or type, or '}
            <Link prefetch={false} href="/cw-ez-quote-for-sales/">request a machine</Link>.
          </p>
        </div>
      )}
    </div>
  )
}
