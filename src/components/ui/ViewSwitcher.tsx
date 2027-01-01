'use client'

import { useState, useEffect } from 'react'
import styles from './ViewSwitcher.module.css'

type View = 'grid' | 'list'
const viewKey = 'cw.search.view'

export function ViewSwitcher({
  view,
  onChange,
  label,
}: {
  label: string
  view: View
  onChange: (view: View) => void
}) {
  return (
    <div className={styles.views} role="group" aria-label={label}>
      {(['grid', 'list'] as const).map((mode) => {
        const name = mode === 'grid' ? 'Grid' : 'List'
        return (
          <button
            type="button"
            key={mode}
            aria-label={name + ' view'}
            title={name + ' view'}
            aria-pressed={view === mode}
            onClick={() => onChange(mode)}
          >
            <svg
              width="19"
              height="19"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.9"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path
                d={
                  mode === 'grid'
                    ? 'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z'
                    : 'M3 5h2m4 0h12M3 12h2m4 0h12M3 19h2m4 0h12'
                }
              />
            </svg>
            <span>{name}</span>
          </button>
        )
      })}
    </div>
  )
}

// Keep existing search preferences when browsing inventory and vice versa.
export function useResultView() {
  const [view, setView] = useState<View>('grid')
  useEffect(() => {
    try {
      if (localStorage.getItem(viewKey) === 'list') setView('list')
    } catch {
      // Private browsing can restrict local storage.
    }
  }, [])
  function chooseView(next: View) {
    setView(next)
    try {
      localStorage.setItem(viewKey, next)
    } catch {
      // Switching still works for this page.
    }
  }
  return [view, chooseView] as const
}
