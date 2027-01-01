'use client'

import { useRef, useState } from 'react'
import type { ShopPhoto } from '@/content/equipment'
import { PhotoZoom } from '@/components/machines/EquipmentPhotos'
import { capabilityIcon, EngineeringIcon } from './EngineeringIcon'
import s from './cards.module.css'

type Repair = { title: string; detail?: string | null; image: ShopPhoto }

export function RepairPhotos({ items }: { items: Repair[] }) {
  const [active, setActive] = useState(0)
  const list = useRef<HTMLUListElement>(null)

  function show(i: number) {
    setActive(i)
    if (window.matchMedia('(max-width: 799px)').matches) {
      requestAnimationFrame(() =>
        list.current?.children[i]?.scrollIntoView({ block: 'nearest' }),
      )
    }
  }
  return (
    <ul className={s.repairs} ref={list}>
      {items.map(({ title, detail, image }, index) => (
        <li key={title}>
          <button
            className={s.selectPart}
            type="button"
            aria-pressed={active === index}
            aria-controls="repair-photo"
            onClick={() => show(index)}
          >
            <EngineeringIcon name={capabilityIcon(title)} size={39} />
            <span>
              <strong>{title}</strong>
              {detail && <span>{detail}</span>}
            </span>
            <svg
              width="19"
              height="19"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeLinecap="round"
              strokeWidth="2"
              aria-hidden="true"
            >
              <path d="M6 12h12m-5-5 5 5-5 5" />
            </svg>
          </button>
          {active === index && (
            <div className={s.repairPhoto} id="repair-photo" aria-live="polite">
              <PhotoZoom
                image={image}
                sizes="(max-width:799px) 95vw, (max-width:1280px) 46vw, 590px"
                fit="cover"
              />
              <span aria-hidden="true" className={s.counter}>
                {String(index + 1).padStart(2, '0')} /{' '}
                {String(items.length).padStart(2, '0')}
              </span>
            </div>
          )}
        </li>
      ))}
    </ul>
  )
}
