import Link from 'next/link'
import Image from 'next/image'
import styles from './inventory.module.css'
import { manufacturerKey } from '@/lib/inventory-filters'
import {
  MACHINE_TYPE_LABELS,
  CONDITION_LABELS,
  type InventoryItem,
} from '@/lib/inventory'

// Shared inventory listing card — used on /inventory and on OEM brand pages (CYCLE-INV-1).
export function priceLabel(item: InventoryItem): string {
  if (item.price && !item.priceOnRequest) return `$${item.price.toLocaleString('en-US')}`
  return 'Price on request'
}

export function InventoryCard({ item }: { item: InventoryItem }) {
  const img = item.images[0]
  const model = item.model?.trim()
  const showModel =
    model &&
    !manufacturerKey(item.title)
      .replaceAll('-', '')
      .includes(manufacturerKey(model).replaceAll('-', ''))
  return (
    <Link href={`/inventory/${item.slug}/`} prefetch={false} className={styles.card}>
      <div className={styles.photo}>
        {img ? (
          <Image
            src={img.url}
            alt={img.alt}
            fill
            fetchPriority="low"
            sizes="auto, (max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
            className="object-contain"
          />
        ) : (
          <div className="flex h-full items-center justify-center text-sm text-steel-500">
            Photo on request
          </div>
        )}
        {item.availability === 'sale-pending' ? (
          <span className="absolute left-3 top-3 rounded-button bg-navy px-2 py-1 text-xs font-semibold text-white">
            Sale pending
          </span>
        ) : null}
      </div>
      <div className={styles.details}>
        <div className={styles.tags}>
          <span className="rounded-button bg-steel-100 px-2 py-0.5 text-steel-700">
            {MACHINE_TYPE_LABELS[item.machineType] ?? 'Centrifuge'}
          </span>
          {item.condition ? (
            <span className="rounded-button bg-steel-100 px-2 py-0.5 text-steel-700">
              {CONDITION_LABELS[item.condition] ?? item.condition}
            </span>
          ) : null}
        </div>
        <h3 className={styles.title}>{item.title}</h3>
        {showModel && <span className={styles.model}>Model {model}</span>}
        {item.shortDescription ? (
          <p className={styles.summary}>{item.shortDescription}</p>
        ) : null}
        <div className={styles.price}>
          <span className="font-semibold text-navy">{priceLabel(item)}</span>
          <span className="font-semibold text-blue" aria-hidden="true">
            View details →
          </span>
        </div>
      </div>
    </Link>
  )
}
