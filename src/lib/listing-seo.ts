import type { InventoryItem } from './inventory'

// Use complete specifications from the listing, never a partial number or unit.
export function listingCopy(item: InventoryItem) {
  const original = item.seoTitle?.replace(/\s*\| Centrifuge World$/, '') || item.title
  const pair = [item.brand, item.model].filter(Boolean).join(' ')
  const normalize = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, '')
  const type =
    (
      {
        'disc-stack': 'Disc Stack Separator',
        basket: 'Basket Centrifuge',
        peeler: 'Peeler Centrifuge',
        pusher: 'Pusher Centrifuge',
        decanter: 'Decanter Centrifuge',
      } as Record<string, string>
    )[item.machineType] || 'Centrifuge'
  const missingModel =
    item.model && item.brand && !normalize(original).includes(normalize(item.model))
  const subject = missingModel ? pair + ' ' + type : original
  const title =
    subject.length <= 51 &&
    !/for sale/i.test(subject) &&
    item.availability === 'available'
      ? subject + ' for Sale'
      : subject
  const supplied = item.seoDescription?.trim()
  if (supplied && supplied.length <= 155 && /[.!?]$/.test(supplied)) {
    return { title, description: supplied }
  }
  const model =
    missingModel && item.model && !normalize(item.title).includes(normalize(item.model))
      ? ' Model ' + item.model + '.'
      : ''
  const lead = item.title.replace(/[.]+$/, '') + '.'
  const action = ' Review specifications and request a quote from Centrifuge World.'
  const description = [
    lead + model + action,
    lead + model + ' Request pricing and availability.',
    lead,
  ].find((s) => s.length <= 155)
  return {
    title,
    description: description || original + '. Ask about condition and availability.',
  }
}
