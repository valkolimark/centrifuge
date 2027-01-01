import Link from 'next/link'
import Image from 'next/image'
import type { ReactNode } from 'react'
import { photo, servicePhotos } from '@/content/equipment'
import s from './cards.module.css'

export interface ServiceCardItem {
  title: string
  href: string
  description: string
  icon?: ReactNode
}

export function ServiceCard({ item }: { item: ServiceCardItem }) {
  const slug = item.href.split('/')[2]
  const key =
    slug === 'emergency-centrifuge-service' ? 'sharples-rotor' : servicePhotos[slug]?.[0]
  const image = key && photo(key)
  return (
    <Link href={item.href} prefetch={false} className={s.service}>
      {image && (
        <div className={s.serviceMedia}>
          <Image
            src={image.src}
            alt={image.alt}
            width={image.width}
            height={image.height}
            sizes="auto, (max-width:640px) 95vw, (max-width:960px) 47vw, 410px"
          />
        </div>
      )}
      <div className={s.serviceBody}>
        {image && (
          <span aria-hidden="true" className={s.serviceArrow}>
            <svg
              width="21"
              height="21"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth="2"
              fill="none"
              strokeLinecap="round"
            >
              <path d="M5 19 18 6M7 6h11v11" />
            </svg>
          </span>
        )}
        {item.icon}
        <h3>{item.title}</h3>
        {item.description && <p>{item.description}</p>}
      </div>
    </Link>
  )
}

export function ServiceGrid({ items }: { items: ServiceCardItem[] }) {
  return (
    <div className={s.services}>
      {items.map((item) => (
        <ServiceCard key={item.href} item={item} />
      ))}
    </div>
  )
}
