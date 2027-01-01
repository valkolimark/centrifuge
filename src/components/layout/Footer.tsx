import Image from 'next/image'
import { EngineeringIcon } from '@/components/blocks/EngineeringIcon'
import { FooterColumn } from './FooterColumn'
import s from './footer.module.css'
import Link from 'next/link'
import {
  navigation,
  featuredBrands,
  locations,
  hours,
  org,
  type NavItem,
} from '@/lib/site'
import { PhoneLink } from '@/components/ui/PhoneLink'

function servicesLeaves() {
  const services = navigation.header.find((i) => i.label === 'Services') as Extract<
    NavItem,
    { type: 'megamenu' }
  >
  const all = services.groups?.flatMap((g) => g.items) ?? []
  return all.filter((l) => !l.external).slice(0, 8)
}

function industriesLeaves() {
  const ind = navigation.header.find((i) => i.label === 'Industries') as Extract<
    NavItem,
    { type: 'dropdown' }
  >
  return ind.items
}

const companyLinks = [
  { label: 'About', href: '/about/' },
  { label: 'Locations', href: '/locations/' },
  { label: 'Case Studies', href: '/resources/case-studies/' },
  { label: 'Blog', href: '/resources/blog/' },
  { label: 'FAQs', href: '/resources/faqs/' },
  { label: 'Contact', href: '/contact-cw/' },
  { label: 'Request a Quote', href: '/cw-ez-quote-for-sales/' },
  { label: 'Buy Used Centrifuges', href: '/used-centrifuges/' },
  { label: 'In-Stock Inventory', href: '/inventory/' },
  { label: 'Sell Your Centrifuge', href: '/sell-your-centrifuge/' },
]

const columns = [
  {
    title: 'Services',
    links: servicesLeaves(),
    all: { label: 'All services', href: '/services/' },
  },
  {
    title: 'OEM brands',
    links: featuredBrands.map((b) => ({
      label: b.name,
      href: '/brands/' + b.slug + '/',
    })),
    all: { label: 'All brands', href: '/brands/' },
  },
  {
    title: 'Industries',
    links: industriesLeaves(),
    all: { label: 'All industries', href: '/industries/' },
  },
  { title: 'Company', links: companyLinks },
]

export function Footer() {
  return (
    <footer id="site-footer" className={s.footer}>
      <div className="container-cw">
        <div className={s.identity}>
          <Link href="/" aria-label="Centrifuge World home" className={s.logo}>
            <Image
              src="/logo/cw-logo-black.webp"
              alt="Centrifuge World"
              width={300}
              height={100}
            />
          </Link>
          <div className={s.contact}>
            <div>
              <span>Sales &amp; service</span>
              <PhoneLink role="main" />
            </div>
            <div>
              <span>24/7 emergency service</span>
              <PhoneLink role="emergency" />
            </div>
          </div>
          <a href="#top" className={s.top} aria-label="Back to top">
            <svg
              width="23"
              height="23"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              aria-hidden="true"
            >
              <path d="M12 20V4m-7 7 7-7 7 7" />
            </svg>
          </a>
        </div>
        <nav className={s.nav} aria-label="Footer">
          {columns.map((col) => (
            <FooterColumn key={col.title} title={col.title}>
              {col.links.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} prefetch={false}>
                    {link.label}
                  </Link>
                </li>
              ))}
              {col.all && (
                <li>
                  <Link href={col.all.href} prefetch={false} className={s.more}>
                    {col.all.label} <span aria-hidden="true">→</span>
                  </Link>
                </li>
              )}
            </FooterColumn>
          ))}
        </nav>
        <section aria-label="Locations" className={s.locations}>
          {locations.map((loc) => (
            <address key={loc.id}>
              <EngineeringIcon name="pin" size={28} />
              <div>
                <h2>
                  <Link href={'/locations/' + loc.id + '/'} prefetch={false}>
                    {loc.label} <span aria-hidden="true">↗</span>
                  </Link>
                </h2>
                {loc.streetAddress}
                <br />
                {loc.addressLocality}, {loc.addressRegion} {loc.postalCode}
                <PhoneLink role={loc.phone} />
              </div>
            </address>
          ))}
        </section>
        <div className={s.hours}>
          {hours.office.display} <span>·</span> {hours.oncall.display}
        </div>
        <div className={s.legal}>
          <span>
            © {org.name} · Since {org.foundingYear}
          </span>
          <div>
            <Link href="/privacy-policy/" prefetch={false}>
              Privacy Policy
            </Link>
            <Link href="/terms-of-use/" prefetch={false}>
              Terms of Use
            </Link>
            <a href="/sitemap.xml">Sitemap</a>
          </div>
        </div>
      </div>
    </footer>
  )
}
