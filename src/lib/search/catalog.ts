import {
  getServices,
  getIndustries,
  getHowItWorks,
  getBlogPosts,
  getCaseStudies,
  stripTodo,
} from '@/lib/content'
import { getInventory, inventoryPhoto, MACHINE_TYPE_LABELS } from '@/lib/inventory'
import { brandDirectory, brandHref } from '@/lib/brand-paths'
import { brands, locations } from '@/lib/site'
import { INDUSTRIES } from '@/lib/stubs'
import { campaignPages } from '@/lib/campaign-pages.mjs'
import { categories, imagePrefix, photo, servicePhotos } from '@/content/equipment'
import { profiles } from '@/content/oem-equipment'
import { USED_CATEGORIES } from '@/content/used-centrifuges'
import type { Entry, Group } from './match'

function summary(text: string) {
  const s = stripTodo(text).replace(/\s+/g, ' ').trim()
  // Some imported descriptions were clipped exactly at the SEO character limit.
  if (s.length < 150 || (s.length === 150 && /[.!?…]$/.test(s))) return s
  const excerpt = s.slice(0, 150)
  const sentence = excerpt.match(/^.{45,}[.!?](?=\s)/)
  return sentence?.[0] ?? excerpt.replace(/\s+\S*$/, '').replace(/\s*[,.:—–-]$/, '') + '…'
}

export async function searchCatalog() {
  const [services, industries, inventory, guides, cases, posts] = await Promise.all([
    getServices(),
    getIndustries(),
    getInventory(),
    getHowItWorks(),
    getCaseStudies(),
    getBlogPosts(),
  ])
  const entries: Entry[] = []
  function add(
    group: Group,
    href: string,
    title: string,
    description: string,
    keywords?: string,
    media?: Pick<Entry, 'image' | 'model' | 'imageCaption'>,
  ) {
    entries.push({
      group,
      href,
      title,
      summary: summary(description),
      keywords,
      ...media,
    })
  }
  add(
    'Company',
    '/',
    'Centrifuge World',
    'Explore industrial centrifuges, repair services and interactive machine views.',
    '3D animation exploded view fly apart',
  )
  add(
    'Company',
    '/about/',
    'About Centrifuge World',
    'Meet our team and see the repair shop.',
    'history experience staff',
  )
  add(
    'Company',
    '/contact-cw/',
    'Contact Centrifuge World',
    'Reach our service team by phone or email.',
    'call office hours address support telephone help',
  )
  add(
    'Company',
    '/cw-ez-quote-for-sales/',
    'Request a quote',
    'Tell us about your equipment and request pricing.',
    'estimate sales ez quote cost service repair',
  )
  add('Company', '/privacy-policy/', 'Privacy policy', 'How we handle your information.')
  add(
    'Company',
    '/terms-of-use/',
    'Terms of use',
    'Terms for using the Centrifuge World website.',
  )
  add(
    'Locations',
    '/locations/',
    'Service locations',
    'Find a Centrifuge World facility.',
    'address shops',
  )
  for (const l of locations)
    add(
      'Locations',
      '/locations/' + l.id + '/',
      l.label,
      [l.streetAddress, l.addressLocality, l.addressRegion, l.postalCode].join(', '),
      l.id + ' service repair address shop',
    )
  add(
    'Industries',
    '/industries/',
    'Industries we serve',
    'Explore centrifuge applications by industry.',
  )
  for (const i of INDUSTRIES) {
    const c = industries.find((j) => j.slug === i.slug)
    add(
      'Industries',
      i.href,
      c?.name || i.label,
      c?.seoDescription || c?.answerBox || 'Equipment and services for ' + i.label,
      c?.failureModes?.join(' '),
    )
  }
  add(
    'Services',
    '/services/',
    'Centrifuge services',
    'Compare repairs, rebuilds, field service, parts and preventive maintenance.',
  )
  for (const s of services) {
    if (s.seo?.noindex) continue
    const key = servicePhotos[s.slug]?.[0]
    add(
      'Services',
      '/services/' + s.slug + '/',
      s.title,
      s.seo?.description || s.answerBox || s.intro || s.title,
      [
        s.h1,
        s.slug,
        s.emergencyVariant ? '24/7 urgent breakdown downtime' : '',
        s.slug === 'gearbox-repair' ? 'planetary gear box differential' : '',
        s.capabilities?.map((c) => c.item).join(' '),
      ].join(' '),
      key ? { image: photo(key).src } : undefined,
    )
  }
  add(
    'Equipment',
    '/inventory/',
    'Available equipment',
    'Browse used and rebuilt centrifuges by manufacturer and model.',
    'inventory in stock for sale used centrifuges',
  )
  add(
    'Equipment',
    '/used-centrifuges/',
    'Buy and sell used centrifuges',
    'Compare used equipment by centrifuge type.',
    'sale purchase',
  )
  add(
    'Equipment',
    '/sell-your-centrifuge/',
    'Sell your centrifuge',
    'Send us the model, condition and photos of your machine.',
    'surplus used equipment',
  )
  for (const u of USED_CATEGORIES)
    add(
      'Equipment',
      '/used-centrifuges/' + u.slug + '/',
      u.h1,
      u.seoDescription,
      'used for sale ' + u.slug,
    )
  for (const it of inventory) {
    const image = inventoryPhoto(it.images)
    add(
      'Equipment',
      '/inventory/' + it.slug + '/',
      it.title,
      it.shortDescription ||
        it.seoDescription ||
        [it.brand, it.model, MACHINE_TYPE_LABELS[it.machineType]].join(' '),
      [
        'used for sale inventory',
        it.brand,
        it.model,
        MACHINE_TYPE_LABELS[it.machineType],
        it.condition,
      ].join(' '),
      {
        image,
        imageCaption: it.archivedGallery ? 'Original listing photo' : undefined,
        model: it.model,
      },
    )
  }
  add(
    'Brands',
    '/brands/',
    'OEM brands and model guide',
    'Identify a centrifuge by manufacturer, nameplate or machine type.',
    'directory manufacturers',
  )
  for (const { name, slug } of brandDirectory) {
    const href = '/brands/' + slug + '/'
    const aliases = brands
      .filter((b) => brandHref('/brands/' + b.slug + '/') === href)
      .flatMap((b) => [
        b.name,
        b.slug,
        ...(b.aliases ?? []),
        ...(b.legacy_misspellings ?? []),
        ...(b.models_seen ?? []),
      ])
    for (const m of profiles[slug].equipment) {
      const label = m.kind === 'lab' ? 'Laboratory centrifuge' : categories[m.kind].label
      const image = photo(m.image)
      const extra = m.context === 'archive' ? image.caption : ''
      entries.push({
        group: 'Brands',
        title: name,
        href,
        family: m.kind,
        image: image.src,
        imageCaption: imagePrefix[m.context] + image.caption,
        summary: [label, m.threePhase ? 'Three-phase' : '', ...m.series.split(' · ')]
          .filter(
            (text, i, parts) =>
              text &&
              parts.findIndex((p) => p.toLowerCase() === text.toLowerCase()) === i,
          )
          .join(' · '),
        keywords: [
          ...aliases,
          'centrifuge OEM manufacturer',
          m.kind === 'lab' ? 'instrument rotor' : 'repair service',
          extra,
        ].join(' '),
      })
    }
  }
  add(
    'Resources',
    '/resources/',
    'Technical resources',
    'Find articles, videos, case studies and repair guides.',
  )
  add(
    'Resources',
    '/resources/faqs/',
    'Frequently asked questions',
    'Answers about repair, inspection and service.',
    'faq help',
  )
  add(
    'Resources',
    '/resources/videos/',
    'Centrifuge videos',
    'Watch equipment and repair videos.',
  )
  add(
    'Resources',
    '/resources/how-it-works/',
    'How centrifuges work',
    'See how different machines separate liquids and solids.',
    'how it works',
  )
  add(
    'Resources',
    '/resources/case-studies/',
    'Repair case studies',
    'See past repair projects and results.',
  )
  add(
    'Resources',
    '/resources/blog/',
    'Centrifuge World blog',
    'Read articles on service, maintenance and equipment.',
  )
  for (const g of guides)
    add(
      'Resources',
      '/resources/how-it-works/' + g.slug + '/',
      g.title,
      g.seoDescription || g.answerBox || 'How it works',
      g.sections?.map((s) => s.heading).join(' '),
    )
  for (const c of cases)
    add(
      'Resources',
      '/resources/case-studies/' + c.slug + '/',
      c.title,
      c.problem || c.seoDescription || 'Repair case study',
      ['case study', c.machineBrandModel, c.clientIndustry].join(' '),
    )
  for (const p of posts)
    add(
      'Resources',
      '/resources/blog/' + p.slug + '/',
      p.title,
      p.excerpt || p.seoDescription || 'Technical article',
      p.sections?.map((s) => s.heading).join(' '),
    )
  for (const l of campaignPages)
    add(
      'Resources',
      '/lp/' + l.slug + '/',
      l.label,
      'Repair guide · ' +
        (services.find((s) => s.slug === l.service)?.title || 'Centrifuge service'),
      l.service,
    )
  return entries
}
