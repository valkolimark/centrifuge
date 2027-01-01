'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useEffect, useRef, useState, type RefObject } from 'react'
import { suggestions } from '@/lib/search/match'
import { nextSuggestion, SuggestionList } from './SuggestionList'
import { popular, resultsUrl, useSearch, warmSearch } from './useSearch'
import styles from './search.module.css'

export function SearchIcon() {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      aria-hidden="true"
    >
      <circle cx="10" cy="10" r="7" />
      <path d="m15 15 6 6" strokeLinecap="round" />
    </svg>
  )
}

export function SearchBox({
  onOpen,
  inputRef: input,
}: {
  onOpen: () => void
  inputRef: RefObject<HTMLInputElement | null>
}) {
  const router = useRouter()
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState('')
  const [selected, setSelected] = useState(-1)
  const [shortcutLabel, setShortcutLabel] = useState('⌘ K')
  const [compact, setCompact] = useState(false)
  const box = useRef<HTMLFormElement>(null)
  const { results, approximate, loading, failed, retry } = useSearch(query, open)
  const typed = query.trim().length > 0
  const items = typed
    ? suggestions(results)
    : popular.map((title) => ({ title, href: resultsUrl(title), group: undefined }))

  function close() {
    setOpen(false)
    setSelected(-1)
  }

  useEffect(() => {
    const narrow = window.matchMedia('(max-width:699px)')
    const resize = () => setCompact(narrow.matches)
    resize()
    narrow.addEventListener('change', resize)
    if (!/Mac|iPhone|iPad/.test(navigator.platform)) setShortcutLabel('Ctrl K')
    function shortcut(e: KeyboardEvent) {
      if (
        (e.ctrlKey || e.metaKey) &&
        e.key.toLowerCase() === 'k' &&
        !document.querySelector('dialog[open]')
      ) {
        e.preventDefault()
        input.current?.focus()
        input.current?.select()
      }
    }
    window.addEventListener('keydown', shortcut)
    const idle =
      'requestIdleCallback' in window
        ? window.requestIdleCallback(warmSearch, { timeout: 2000 })
        : undefined
    return () => {
      narrow.removeEventListener('change', resize)
      window.removeEventListener('keydown', shortcut)
      if (idle !== undefined) window.cancelIdleCallback(idle)
    }
  }, [input])

  useEffect(() => {
    if (!open) return
    const dismiss = (event: PointerEvent) => {
      if (!box.current?.contains(event.target as Node)) close()
    }
    document.addEventListener('pointerdown', dismiss)
    return () => document.removeEventListener('pointerdown', dismiss)
  }, [open])

  function show() {
    if (open) return
    onOpen()
    setOpen(true)
    router.prefetch('/search/')
  }

  return (
    <form
      ref={box}
      action="/search/"
      role="search"
      aria-label="Site search"
      className={styles.quick}
      data-open={open}
      onPointerEnter={warmSearch}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) close()
      }}
      onKeyDown={(event) => {
        if (event.key === 'Escape' && open) {
          event.preventDefault()
          close()
          input.current?.blur()
        }
      }}
      onSubmit={(e) => {
        e.preventDefault()
        const href = items[selected]?.href || resultsUrl(query)
        close()
        input.current?.blur()
        router.push(href)
      }}
    >
      <div className={styles.field}>
        <button
          className={styles.magnifier}
          type="submit"
          aria-label="Search site"
          onClick={(e) => {
            if (!open || (!typed && selected < 0)) {
              e.preventDefault()
              input.current?.focus()
              show()
            }
          }}
        >
          <SearchIcon />
        </button>
        <input
          ref={input}
          name="q"
          type="search"
          role="combobox"
          maxLength={100}
          enterKeyHint="search"
          aria-expanded={open}
          aria-controls={open ? 'site-matches' : undefined}
          aria-autocomplete="list"
          aria-activedescendant={
            open && items[selected] ? 'site-matches-' + selected : undefined
          }
          autoComplete="off"
          autoCorrect="off"
          spellCheck={false}
          aria-label="Search Centrifuge World"
          placeholder={
            compact
              ? open
                ? 'Search brands, models, services…'
                : 'Search'
              : 'Search models…'
          }
          onFocus={show}
          onClick={show}
          value={compact && !open ? '' : query}
          onChange={(e) => {
            show()
            setSelected(-1)
            setQuery(e.target.value)
          }}
          onKeyDown={(e) => {
            if (
              e.nativeEvent.isComposing ||
              (e.key !== 'ArrowUp' && e.key !== 'ArrowDown')
            )
              return
            e.preventDefault()
            show()
            if (!items.length) return
            const next = nextSuggestion(selected, items.length, e.key)
            setSelected(next)
            document
              .getElementById('site-matches-' + next)
              ?.scrollIntoView({ block: 'nearest' })
          }}
        />
        {open ? (
          <button
            className={styles.clear}
            type="button"
            aria-label={typed ? 'Clear site search' : 'Close site search'}
            onClick={() => {
              if (typed) {
                setQuery('')
                setSelected(-1)
                input.current?.focus()
              } else {
                close()
                input.current?.blur()
              }
            }}
          >
            ×
          </button>
        ) : (
          <kbd aria-hidden="true">{shortcutLabel}</kbd>
        )}
      </div>
      {open && (
        <div className={styles.dropdown}>
          <div className={styles.label} role="status">
            {!typed
              ? 'Popular searches'
              : loading
                ? 'Searching…'
                : failed
                  ? 'Search unavailable'
                  : approximate
                    ? 'Closest matches'
                    : results.length
                      ? results.length + ' result' + (results.length === 1 ? '' : 's')
                      : 'No results'}
          </div>
          <SuggestionList
            id="site-matches"
            label="Search suggestions"
            items={items}
            selected={selected}
            onSelect={close}
          />
          {typed && !items.length && !loading && (
            <p className={styles.hint}>
              {failed ? (
                <button type="button" onClick={retry}>
                  Try loading search again
                </button>
              ) : (
                'Try a manufacturer, a shorter model number or a service.'
              )}
            </p>
          )}
          <Link
            prefetch={false}
            className={styles.all}
            href={typed ? resultsUrl(query) : '/search/'}
            onClick={close}
          >
            {typed ? 'View all results' : 'Browse site search'}{' '}
            <span aria-hidden="true">→</span>
          </Link>
        </div>
      )}
    </form>
  )
}
