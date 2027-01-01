'use client'

import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { useRouter } from 'next/navigation'
import {
  inventorySuggestions,
  queryLimit,
  type InventoryMatch,
} from '@/lib/inventory-filters'
import { SearchIcon } from '@/components/search/SearchBox'
import { nextSuggestion, SuggestionList } from '@/components/search/SuggestionList'
import suggestions from '@/components/search/search.module.css'
import styles from './inventory.module.css'

interface Props {
  query: string
  matches: InventoryMatch[]
  onChange: (value: string) => void
  onCommit: () => void
  onShowResults: () => void
}

const listId = 'inventory-suggestions'

export function InventorySearch({
  query,
  matches,
  onChange,
  onCommit,
  onShowResults,
}: Props) {
  const router = useRouter()
  const input = useRef<HTMLInputElement>(null)
  const form = useRef<HTMLFormElement>(null)
  const popup = useRef<HTMLDivElement>(null)
  const [show, setShow] = useState(false)
  const [selected, setSelected] = useState(-1)
  const open = show && Boolean(query.trim()) && matches.length > 0
  const items = open ? inventorySuggestions(matches) : []
  const active = items[selected]

  function close() {
    setShow(false)
    setSelected(-1)
  }
  function clear() {
    close()
    onChange('')
    input.current?.focus()
  }
  function commit() {
    close()
    onCommit()
  }
  function showResults() {
    commit()
    input.current?.blur()
    onShowResults()
  }

  useEffect(() => {
    if (!open) return
    function outside(event: PointerEvent) {
      if (!form.current?.contains(event.target as Node)) close()
    }
    document.addEventListener('pointerdown', outside)
    return () => document.removeEventListener('pointerdown', outside)
  }, [open])

  // The inventory field may be near the bottom of the page when typing starts.
  // Reserve space for the sticky header and the phone's on-screen keyboard.
  useLayoutEffect(() => {
    if (!open) return
    const viewport = window.visualViewport
    function fit() {
      const panel = popup.current
      if (!panel) return
      const height = viewport?.height ?? window.innerHeight
      panel.style.setProperty('--visible-height', height + 'px')
      const overflow =
        panel.getBoundingClientRect().bottom + 10 - height - (viewport?.offsetTop ?? 0)
      if (overflow > 0) window.scrollBy({ top: overflow, behavior: 'instant' })
    }
    fit()
    viewport?.addEventListener('resize', fit)
    return () => viewport?.removeEventListener('resize', fit)
  }, [open])

  useLayoutEffect(() => {
    if (!open) return
    const list = document.getElementById(listId)
    if (!list) return
    if (selected === -1) list.scrollTop = 0
    else
      list.children[selected]?.scrollIntoView({ block: 'nearest', behavior: 'instant' })
  }, [open, query, selected])

  return (
    <form
      role="search"
      aria-label="Inventory search"
      className={styles.search}
      ref={form}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) close()
      }}
      onKeyDown={(event) => {
        if (event.key === 'Escape' && !event.nativeEvent.isComposing) {
          event.preventDefault()
          if (open) close()
          else if (query) clear()
        }
      }}
      onSubmit={(event) => {
        event.preventDefault()
        if (active) {
          commit()
          router.push(active.href)
        } else showResults()
      }}
    >
      <label htmlFor="inventory-query">Search inventory</label>
      <div className={styles.field}>
        <button type="submit" aria-label="Search inventory">
          <SearchIcon />
        </button>
        <input
          ref={input}
          id="inventory-query"
          type="search"
          name="q"
          role="combobox"
          aria-controls={open ? listId : undefined}
          aria-expanded={open}
          aria-autocomplete="list"
          aria-activedescendant={active ? listId + '-' + selected : undefined}
          placeholder="Make or model"
          autoComplete="off"
          spellCheck={false}
          autoCorrect="off"
          enterKeyHint="search"
          maxLength={queryLimit}
          value={query}
          onFocus={() => setShow(true)}
          onClick={() => setShow(true)}
          onChange={(event) => {
            setShow(true)
            setSelected(-1)
            onChange(event.target.value)
          }}
          onBlur={onCommit}
          onKeyDown={(event) => {
            if (
              event.nativeEvent.isComposing ||
              (event.key !== 'ArrowDown' && event.key !== 'ArrowUp')
            )
              return
            if (!query.trim() || !matches.length) return
            event.preventDefault()
            setShow(true)
            setSelected(
              nextSuggestion(
                selected,
                open ? items.length : inventorySuggestions(matches).length,
                event.key,
              ),
            )
          }}
        />
        {query && (
          <button type="button" aria-label="Clear inventory search" onClick={clear}>
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              aria-hidden="true"
            >
              <path d="m6 6 12 12M18 6 6 18" />
            </svg>
          </button>
        )}
      </div>
      {open && (
        <div ref={popup} className={suggestions.dropdown + ' ' + styles.matches}>
          <div className={suggestions.label}>
            {matches.length} matching {matches.length === 1 ? 'machine' : 'machines'}
          </div>
          <SuggestionList
            id={listId}
            label="Matching inventory"
            items={items}
            selected={selected}
            onSelect={commit}
          />
          <button
            className={suggestions.all}
            type="button"
            onMouseDown={(event) => event.preventDefault()}
            onClick={showResults}
          >
            {matches.length === 1
              ? 'View result'
              : 'View all ' + matches.length + ' results'}{' '}
            <span aria-hidden="true">→</span>
          </button>
        </div>
      )}
    </form>
  )
}
