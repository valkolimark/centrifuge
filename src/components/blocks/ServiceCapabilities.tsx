import { photo, type PhotoKey } from '@/content/equipment'
import { EngineeringIcon, capabilityIcon } from './EngineeringIcon'
import { RepairPhotos } from './RepairPhotos'
import s from './cards.module.css'

const parts: Record<string, PhotoKey> = {
  'Bowl & shell repair': 'decanter-bowl',
  'Scroll conveyor rebuild': 'rebuilt-scroll',
  'Gearbox service': 'gear-train',
  'Bearing replacement': 'roller-bearings',
  'Dynamic balancing': 'rotor-test',
}

type Capability = { item: string; detail?: string | null }

export function ServiceCapabilities({
  items,
  slug,
}: {
  items: Capability[]
  slug: string
}) {
  // Match by component, never by position in the CMS.
  if (
    slug === 'decanter-centrifuge-repair' &&
    items.length > 1 &&
    items.every((c) => Object.hasOwn(parts, c.item))
  ) {
    return (
      <RepairPhotos
        items={items.map(({ item, detail }) => ({
          title: item,
          detail,
          image: photo(parts[item]),
        }))}
      />
    )
  }
  return (
    <ul className={s.capabilities} data-count={items.length}>
      {items.map(({ item, detail }) => (
        <li key={item}>
          <div className={s.symbol}>
            <EngineeringIcon name={capabilityIcon(item)} />
          </div>
          <h3>{item}</h3>
          {detail && <p>{detail}</p>}
        </li>
      ))}
    </ul>
  )
}
