'use client'

import { useId, useState, type ReactNode } from 'react'
import s from './footer.module.css'

export function FooterColumn({
  title,
  children,
}: {
  title: string
  children: ReactNode
}) {
  const [expanded, setExpanded] = useState(false)
  const id = useId()
  return (
    <div className={s.column}>
      <h2>
        <span>{title}</span>
        <button
          type="button"
          aria-expanded={expanded}
          aria-controls={id}
          onClick={() => setExpanded(!expanded)}
        >
          {title}
          <svg
            aria-hidden="true"
            width="18"
            height="18"
            viewBox="0 0 18 18"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.75"
          >
            <path d="M2 9h14" />
            {!expanded && <path d="M9 2v14" />}
          </svg>
        </button>
      </h2>
      <ul id={id} data-expanded={expanded}>
        {children}
      </ul>
    </div>
  )
}
