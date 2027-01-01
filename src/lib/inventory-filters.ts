import { suggestions } from './search/match'

interface Facets {
  manufacturer: string
  type: string
}

export interface InventoryFilters extends Facets {
  q: string
}

export interface StockFields extends Facets {
  title: string
  model?: string
  manufacturerLabel: string
  typeLabel: string
}

export interface InventoryMatch extends StockFields {
  href: string
  image?: string
}

// Use the exact same listing and selected photo as the stock results. The
// header's five-item cap and duplicate-photo handling apply only to the popup.
export function inventorySuggestions(matches: InventoryMatch[]) {
  return suggestions(
    matches.map(({ title, model, href, image, typeLabel }) => ({
      group: 'Equipment',
      href,
      title,
      model,
      image,
      summary: typeLabel,
      imageCaption:
        model && !title.toLowerCase().includes(model.toLowerCase())
          ? 'Model ' + model
          : undefined,
    })),
  )
}

export const noFilters: InventoryFilters = { manufacturer: '', type: '', q: '' }
export const queryLimit = 100

// Inventory uses a free-text brand field. Keep punctuation variants together,
// without merging distinct manufacturers that happen to share part of a name.
export function manufacturerKey(name: string) {
  return name
    .toLowerCase()
    .normalize('NFKD')
    .replace(/\p{M}/gu, '')
    .replace(/[^\p{Letter}\p{Number}]+/gu, '-')
    .replace(/^-|-$/g, '')
}

export function readFilters(search: string): InventoryFilters {
  const params = new URLSearchParams(search)
  return {
    manufacturer: manufacturerKey(params.get('manufacturer') ?? ''),
    type: params.get('type') ?? '',
    q: (params.get('q') ?? '').slice(0, queryLimit),
  }
}

export function inventoryUrl(current: string, filters: InventoryFilters) {
  const url = new URL(current)
  for (const key of ['manufacturer', 'type', 'q'] as const) {
    const value = filters[key].trim()
    if (value) url.searchParams.set(key, value)
    else url.searchParams.delete(key)
  }
  return url.pathname + url.search + url.hash
}

function choices(
  items: StockFields[],
  field: keyof Facets,
  selected: string,
  all: StockFields[],
) {
  const options = new Map<string, { value: string; label: string; count: number }>()
  for (const item of items) {
    const value = item[field]
    const label = field === 'type' ? item.typeLabel : item.manufacturerLabel
    const current = options.get(value)
    if (current) current.count++
    else options.set(value, { value, label, count: 1 })
  }
  // Keep selected labels visible when the search narrows the count to zero.
  if (selected && !options.has(selected)) {
    const known = all.find((item) => item[field] === selected)
    const label = field === 'type' ? known?.typeLabel : known?.manufacturerLabel
    options.set(selected, { value: selected, label: label ?? 'Unavailable', count: 0 })
  }
  return Array.from(options.values()).sort((a, b) => a.label.localeCompare(b.label, 'en'))
}

// Match partial model codes across separators, including punctuation in names
// like HF-600.1. Require each query term, without guessing at model numbers.
function matchesQuery(item: StockFields, terms: string[]) {
  const make = manufacturerKey(item.manufacturerLabel)
  const model = manufacturerKey(item.model ?? '')
  const title = manufacturerKey(item.title)
  const type = manufacturerKey(item.typeLabel)
  const fields = [make, model, title, type]
  const words = fields.flatMap((field) => field.split('-'))
  const joined = fields.map((field) => field.replaceAll('-', ''))
  return terms.every(
    (term) =>
      words.some((word) => word.startsWith(term)) ||
      joined.some((field) => field.startsWith(term)) ||
      (/[0-9]/.test(term) && joined.some((field) => field.includes(term))),
  )
}

export function filterStock<T extends StockFields>(
  items: T[],
  filters: InventoryFilters,
) {
  const { manufacturer, type, q } = filters
  const terms = manufacturerKey(q).split('-').filter(Boolean)
  const searched = terms.length
    ? items.filter((item) => matchesQuery(item, terms))
    : items
  const byMake = (item: T) => !manufacturer || item.manufacturer === manufacturer
  const byType = (item: T) => !type || item.type === type
  const forType = searched.filter(byType)
  const forManufacturer = searched.filter(byMake)
  return {
    matches: forType.filter(byMake),
    manufacturers: choices(forType, 'manufacturer', manufacturer, items),
    types: choices(forManufacturer, 'type', type, items),
  }
}
