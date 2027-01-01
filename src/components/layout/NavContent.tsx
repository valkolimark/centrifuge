import Image from 'next/image'
import Link from 'next/link'
import { trackCtaClick } from '@/lib/analytics'
import { featuredBrands, navigation, type NavItem, type NavGroup } from '@/lib/site'
import s from './header.module.css'

const paths = {
  down: 'm6 9 6 6 6-6',
  next: 'm9 6 6 6-6 6',
  arrow: 'M4 12h16m-7-7 7 7-7 7',
  back: 'M20 12H4m7-7-7 7 7 7',
  menu: 'M2 5h20M2 12h20M2 19h20',
  close: 'M5 5l14 14M19 5 5 19',
  phone:
    'M7 3H4a1.5 1.5 0 0 0-1.5 1.7A19 19 0 0 0 19.3 21.5 1.5 1.5 0 0 0 21 20v-3a1.5 1.5 0 0 0-1-1.4l-4-1.3-2 2a16 16 0 0 1-6.3-6.3l2-2L8.4 4A1.5 1.5 0 0 0 7 3Z',
  clock: 'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0ZM12 7v5l3 2',
  box: 'm12 2 9 5v10l-9 5-9-5V7l9-5Zm0 20V12m-9-5 9 5 9-5M7.5 4.5l9 5',
  text: 'M21 14a3 3 0 0 1-3 3h-9l-6 4V6a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v8Z',
}
export function Icon({ name, size = 18 }: { name: keyof typeof paths; size?: number }) {
  return (
    <svg
      aria-hidden="true"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.85"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={paths[name]} />
    </svg>
  )
}

export function Quote({
  mobile = false,
  onNavigate,
}: {
  mobile?: boolean
  onNavigate?: () => void
}) {
  return (
    <Link
      href="/cw-ez-quote-for-sales/"
      prefetch={false}
      className={s.quote}
      onClick={() => {
        trackCtaClick('Request a Quote', mobile ? 'mobile menu' : 'header')
        onNavigate?.()
      }}
    >
      <span className={s.longQuote}>Request a Quote</span>
      <span className={s.shortQuote}>Get a Quote</span>
      <Icon name="arrow" size={17} />
    </Link>
  )
}

export function Shortcuts({
  path,
  onNavigate,
}: {
  path: string
  onNavigate?: () => void
}) {
  return (
    <nav aria-label="Quick links" className={s.shortcuts}>
      {navigation.secondary.map((leaf) => (
        <Link
          key={leaf.href}
          href={leaf.href}
          prefetch={false}
          aria-current={path === leaf.href ? 'page' : undefined}
          onClick={onNavigate}
        >
          {leaf.href === '/inventory/' && <Icon name="box" size={16} />}
          {leaf.label}
        </Link>
      ))}
    </nav>
  )
}

function groupsFor(item: NavItem): NavGroup[] {
  if (item.type === 'dropdown') return [{ heading: '', items: item.items }]
  if (item.id === 'brands')
    return [
      {
        heading: 'Featured brands',
        items: featuredBrands.map((brand) => ({
          label: brand.name,
          href: '/brands/' + brand.slug + '/',
        })),
      },
    ]
  return item.groups ?? []
}

export function inSection(item: NavItem, path: string) {
  return (
    path.startsWith(item.overview.href) ||
    (item.id === 'equipment' &&
      (path.startsWith('/used-centrifuges/') || path === '/sell-your-centrifuge/'))
  )
}

export function NavContent({
  item,
  path,
  onNavigate,
  mobile = false,
}: {
  item: NavItem
  path: string
  onNavigate: () => void
  mobile?: boolean
}) {
  const { overview } = item
  const feature = !mobile && overview.picture
  const overviewLink = (
    <Link
      prefetch={false}
      href={overview.href}
      className={feature ? s.feature : s.overview}
      onClick={onNavigate}
      aria-current={path === overview.href ? 'page' : undefined}
    >
      {feature && (
        <Image
          alt=""
          src={'/images/shop/' + overview.picture + '.webp'}
          fill
          sizes="320px"
        />
      )}
      <span>{overview.label}</span>
      <Icon name="arrow" size={20} />
    </Link>
  )
  return (
    <div className={s.content} data-section={item.id}>
      {mobile && overviewLink}
      {groupsFor(item).map((group) => (
        <div key={group.heading}>
          {group.heading && <p className={s.heading}>{group.heading}</p>}
          <ul>
            {group.items.map((leaf) => (
              <li key={leaf.href}>
                <Link
                  prefetch={false}
                  href={leaf.href}
                  onClick={onNavigate}
                  aria-current={path === leaf.href ? 'page' : undefined}
                  className={s.leaf}
                >
                  {leaf.picture && (
                    <Image
                      alt=""
                      src={'/images/shop/' + leaf.picture + '.webp'}
                      width={108}
                      height={76}
                      sizes="54px"
                    />
                  )}
                  {leaf.style === 'emergency' && <Icon name="phone" size={16} />}
                  {leaf.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      ))}
      {!mobile && overviewLink}
    </div>
  )
}
