import Link from 'next/link'
import type { Result } from '@/lib/search/match'
import { Thumbnail } from './Thumbnail'
import styles from './search.module.css'

function Suggestion({ item }: { item: Result }) {
  const listing =
    item.group === 'Equipment' &&
    item.href.startsWith('/inventory/') &&
    item.href !== '/inventory/'
  const category = listing
    ? 'Inventory'
    : item.group === 'Brands' && item.imageCaption
      ? 'OEM guide'
      : item.group
  let title = item.title
  let subtitle = item.imageCaption || (listing ? '' : item.summary)
  if (listing && item.model && !item.imageCaption) {
    const start = title.toLowerCase().indexOf(item.model.toLowerCase())
    if (start > 0) {
      const end = start + item.model.length
      subtitle = title.slice(end).trim()
      title = title.slice(0, end)
    }
  }
  return (
    <>
      <Thumbnail image={item.image} group={item.group} variant="suggestion" />
      <span className={styles.suggestion}>
        <strong>{title}</strong>
        {subtitle && <small>{subtitle}</small>}
      </span>
      <span className={styles.kind}>{category}</span>
    </>
  )
}

type SuggestionItem = Result | { title: string; href: string; group: undefined }

export function nextSuggestion(
  selected: number,
  length: number,
  direction: 'ArrowUp' | 'ArrowDown',
) {
  if (!length) return -1
  return direction === 'ArrowDown'
    ? (selected + 1) % length
    : selected < 1
      ? length - 1
      : selected - 1
}

export function SuggestionList({
  id,
  label,
  items,
  selected,
  onSelect,
}: {
  id: string
  label: string
  items: SuggestionItem[]
  selected: number
  onSelect: () => void
}) {
  return (
    <ul role="listbox" aria-label={label} id={id}>
      {items.map((item, i) => (
        <li
          key={item.href}
          role="option"
          id={id + '-' + i}
          aria-selected={selected === i}
        >
          <Link
            href={item.href}
            className={item.group ? styles.hit : undefined}
            prefetch={false}
            tabIndex={-1}
            onMouseDown={(e) => e.preventDefault()}
            onClick={onSelect}
          >
            {item.group ? (
              <Suggestion item={item} />
            ) : (
              <>
                <strong>{item.title}</strong>
                <span className={styles.kind}>↗</span>
              </>
            )}
          </Link>
        </li>
      ))}
    </ul>
  )
}
