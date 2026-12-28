// Static landing pages for the 2027 repair email campaign, in public/lp/<slug>/index.html.
// One list for the rewrites (next.config.mjs), the sitemap, and the "Guides" links on each service page.
/** @type {{ slug: string, label: string, service: string }[]} */
export const campaignPages = [
  { slug: 'worn-scroll', label: 'Signs of a worn decanter scroll', service: 'decanter-centrifuge-repair' },
  { slug: 'rebuild-or-replace', label: 'Rebuild or replace a decanter', service: 'decanter-centrifuge-repair' },
  { slug: 'emergency-ready', label: 'Decanter emergency checklist', service: 'decanter-centrifuge-repair' },
  { slug: 'when-it-shakes', label: 'Why a basket centrifuge vibrates', service: 'basket-centrifuge-repair' },
  { slug: 'basket-integrity', label: 'Basket cracks and corrosion', service: 'basket-centrifuge-repair' },
  { slug: 'aging-equipment', label: 'Obsolete basket centrifuge rebuilds', service: 'basket-centrifuge-repair' },
  { slug: 'running-cloudy', label: 'Why a separator runs cloudy', service: 'disc-stack-centrifuge-repair' },
  { slug: 'bowl-wont-close', label: 'Why a separator bowl will not close', service: 'disc-stack-centrifuge-repair' },
  { slug: 'rebuilt-as-a-system', label: 'What a disc stack rebuild includes', service: 'disc-stack-centrifuge-repair' },
]
