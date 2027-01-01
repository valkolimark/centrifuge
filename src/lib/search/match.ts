export const groups = [
  'Services',
  'Brands',
  'Equipment',
  'Resources',
  'Industries',
  'Locations',
  'Company',
] as const
export type Group = (typeof groups)[number]
export type Entry = {
  group: Group
  title: string
  href: string
  summary: string
  keywords?: string
  image?: string
  family?: string
  imageCaption?: string
  model?: string
}
export type Result = Omit<Entry, 'family' | 'keywords'>

const terms: Record<string, string> = {
  industries: 'industry',
  disk: 'disc',
  discstack: 'disc stack',
  diskstack: 'disc stack',
  gearboxes: 'gearbox',
  tricanter: 'three phase',
  '3phase': 'three phase',
  lab: 'laboratory',
  oems: 'oem',
  rentals: 'rental',
  rent: 'rental',
  buy: 'sale',
  repairs: 'repair',
  repairing: 'repair',
  servicing: 'service',
  rebuilding: 'rebuild',
  balancing: 'balance',
  inspections: 'inspection',
  vibratory: 'vibrating',
  vibration: 'vibrating',
}

function normalize(value: string) {
  return value
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/\bgear[ -]+box(es)?\b/g, 'gearbox')
    .replace(/\b3[- ]?phase\b/g, 'three phase')
    .replace(/([a-z])(\d)/g, '$1 $2')
    .replace(/(\d)([a-z])/g, '$1 $2')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim()
    .split(' ')
    .map((w) =>
      Object.hasOwn(terms, w)
        ? terms[w]
        : /^(brands|models|centrifuges|decanters|baskets|separators|rebuilds|services|screens|machines|pushers|peelers|rotors|bearings|manuals|guides|locations)$/.test(
              w,
            )
          ? w.slice(0, -1)
          : w,
    )
    .join(' ')
}

function field(s: string) {
  const phrase = normalize(s)
  return { phrase, joined: phrase.replaceAll(' ', ''), words: phrase.split(' ') }
}

export function prepareSearch(entries: Entry[]) {
  return entries.map((entry) => ({
    entry,
    name: field(entry.title),
    tags: field(entry.keywords ?? ''),
    detail: field(entry.summary),
    modelCode: entry.model ? field(entry.model).joined : '',
  }))
}
export type SearchIndex = ReturnType<typeof prepareSearch>

// Permit a single spelling error only when a literal lookup returns nothing.
// Digits, short codes and model suffixes must still match.
function near(a: string, b: string) {
  if (a.length < 5 || Math.abs(a.length - b.length) > 1 || /\d/.test(a + b)) return false
  let i = 0
  while (i < a.length && a[i] === b[i]) i++
  if (a.length !== b.length)
    return (
      a.slice(i + Number(a.length > b.length)) ===
      b.slice(i + Number(a.length < b.length))
    )
  return (
    a.slice(i + 1) === b.slice(i + 1) ||
    (a[i] === b[i + 1] && a[i + 1] === b[i] && a.slice(i + 2) === b.slice(i + 2))
  )
}

export function findMatches(index: SearchIndex, query: string) {
  const q = field(query.slice(0, 100))
  if (!q.phrase) return { results: [] as Result[], approximate: false }
  const tokens = [
    ...new Set(
      q.words.filter(
        (w) => !['a', 'an', 'the', 'and', 'for', 'in', 'of', 'how', 'to'].includes(w),
      ),
    ),
  ]
  if (!tokens.length) return { results: [] as Result[], approximate: false }

  const modelQuery = /\d/.test(q.joined)
  function rank(loose: boolean) {
    const found = new Map<string, { score: number; result: Result }>()
    for (const { entry, name, tags, detail, modelCode } of index) {
      let score = 0
      let family = false
      if (name.joined === q.joined) score = 300
      else if (name.joined.startsWith(q.joined)) score = 60
      else if (name.joined.includes(q.joined)) score = 35
      const compact =
        q.joined.length >= 4 &&
        [name, tags, detail].some((f) => f.joined.includes(q.joined))
      if (entry.group === 'Brands' && q.joined.startsWith(name.joined)) score += 120
      for (const token of tokens) {
        if (name.words.includes(token)) score += 40
        else if (name.words.some((w) => w.startsWith(token))) score += 28
        else if (tags.words.some((w) => w.startsWith(token))) {
          score += tags.words.includes(token) ? 22 : 12
          family ||= detail.words.includes(token)
        } else if (detail.words.some((w) => w.startsWith(token))) {
          score += detail.words.includes(token) ? 15 : 7
          family = true
        } else if (compact) {
          score += 12
          family ||= detail.joined.includes(q.joined)
        } else if (loose && name.words.some((w) => near(token, w))) {
          score += 20
        } else if (loose && tags.words.some((w) => near(token, w))) {
          score += 3
        } else {
          score = -1
          break
        }
      }
      if (score < 0) continue
      if (entry.group === 'Services') score += 9
      if (entry.group === 'Brands') score += 6
      if (entry.group === 'Equipment' && /\b(used|inventory|sale)\b/.test(q.phrase))
        score += 30
      // A listing with its own photo is the best match for its nameplate code,
      // even if the guide for that manufacturer mentions the same model.
      if (modelCode && entry.image) {
        if (q.joined.includes(modelCode)) score += 180
        else if (
          tokens.some(
            (t) =>
              (t.length >= 2 && modelCode.startsWith(t)) ||
              (modelQuery && /\d/.test(t) && modelCode.includes(t)),
          )
        )
          score += 90
      }
      if (entry.family && detail.joined.includes(q.joined) && modelQuery) score += 45
      if (
        entry.family &&
        (detail.joined.includes(q.joined) ||
          (q.joined.startsWith(name.joined) &&
            q.joined.length > name.joined.length &&
            detail.joined.includes(q.joined.slice(name.joined.length))))
      )
        family = true
      const prior = found.get(entry.href)
      if (prior && prior.score >= score) continue
      const { title, summary, group, image, imageCaption, model } = entry
      const href = entry.href + (family && entry.family ? '#family-' + entry.family : '')
      found.set(entry.href, {
        score,
        result: { title, summary, group, image, imageCaption, model, href },
      })
    }
    return [...found.values()].sort((a, b) => b.score - a.score).map((v) => v.result)
  }
  const results = rank(false)
  if (results.length || !tokens.some((t) => t.length >= 5 && !/\d/.test(t)))
    return { results, approximate: false }
  const alternatives = rank(true)
  return { results: alternatives, approximate: alternatives.length > 0 }
}

// Multiple inventory records may share a gallery photo. Only collapse those
// in the short menu, keeping the full list and count on the results page.
export function suggestions(results: Result[]) {
  const seen = new Set<string>()
  const items: Result[] = []
  for (const result of results) {
    if (result.group === 'Equipment' && result.image) {
      if (seen.has(result.image)) continue
      seen.add(result.image)
    }
    items.push(result)
    if (items.length === 5) break
  }
  return items
}
