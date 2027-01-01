'use client'
import { useEffect, useMemo, useState } from 'react'
import {
  findMatches,
  prepareSearch,
  type Entry,
  type SearchIndex,
} from '@/lib/search/match'

let cache: SearchIndex | undefined
let loaded = 0
let pending: Promise<SearchIndex> | undefined

function loadIndex() {
  if (cache && Date.now() - loaded < 3600000) return Promise.resolve(cache)
  if (!pending)
    // Bump when replacing a previously cached model example with a recovered gallery.
    pending = fetch('/search-index/?v=3')
      .then(async (response) => {
        if (!response.ok) throw new Error('Search index unavailable')
        const entries: Entry[] = await response.json()
        if (!Array.isArray(entries) || !entries.length) throw new Error('Empty index')
        cache = prepareSearch(entries)
        loaded = Date.now()
        return cache
      })
      .finally(() => {
        pending = undefined
      })
  return pending
}

export function warmSearch() {
  void loadIndex().catch(() => {})
}

export const popular = [
  'Decanter repair',
  'Alfa Laval',
  'Gearbox repair',
  'Used centrifuges',
]
export const resultsUrl = (q: string) =>
  '/search/?q=' + encodeURIComponent(q.trim().slice(0, 100))

export function useSearch(query: string, enabled = true) {
  const [index, setIndex] = useState<SearchIndex>()
  const [failure, setFailure] = useState(false)
  const [attempt, retry] = useState(0)
  useEffect(() => {
    if (!enabled) return
    let active = true
    setFailure(false)
    loadIndex()
      .then((data) => {
        if (active) setIndex(data)
      })
      .catch(() => {
        if (active) setFailure(true)
      })
    return () => {
      active = false
    }
  }, [enabled, attempt])
  const current = enabled ? (index ?? cache) : undefined
  const matches = useMemo(
    () =>
      current && query.trim()
        ? findMatches(current, query)
        : { results: [], approximate: false },
    [current, query],
  )
  return {
    ...matches,
    loading: !current && !failure,
    failed: failure && !current,
    retry: () => retry((n) => n + 1),
  }
}
