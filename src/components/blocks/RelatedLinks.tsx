import Link from 'next/link'
import { brandHref } from '@/lib/brand-paths'
import { EngineeringIcon, type Mark } from './EngineeringIcon'
import { RelatedDirectory } from './RelatedDirectory'
import s from './cards.module.css'

export interface LinkGroup {
  heading: string
  links: { label: string; href: string }[]
}

function groupIcon(heading: string): Mark {
  if (/industry|industries|application/i.test(heading)) return 'plant'
  if (/service|repair|support/i.test(heading) && !/guide|brand/i.test(heading))
    return 'tool'
  if (/brand|equipment|machine/i.test(heading)) return 'gear'
  if (/location|facility/i.test(heading)) return 'pin'
  return 'guide'
}

export function RelatedLinks({ groups }: { groups: LinkGroup[] }) {
  const available = groups
    .filter((g) => g.links.length)
    .map((group) => ({
      ...group,
      links: group.links.map((link) => ({ ...link, href: brandHref(link.href) })),
    }))
  const short = available.filter((g) => g.links.length <= 6)
  const long = available.filter((g) => g.links.length > 6)
  if (!available.length) return null
  return (
    <nav id="related-links" className={s.related} aria-label="Related information">
      {!!short.length && (
        <div className={s.groups}>
          {short.map((g) => (
            <section key={g.heading} className={s.group}>
              <h3>
                <EngineeringIcon name={groupIcon(g.heading)} size={30} />
                {g.heading}
              </h3>
              <ul>
                {g.links.map((l) => (
                  <li key={l.href}>
                    <Link href={l.href} prefetch={false}>
                      {l.label}
                      <span aria-hidden="true">→</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      )}
      {long.map((group) => (
        <RelatedDirectory key={group.heading} group={group} />
      ))}
    </nav>
  )
}
