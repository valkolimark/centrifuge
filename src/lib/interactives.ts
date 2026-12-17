// Interactive simulators embedded on how-it-works pages, keyed by the page slug.
// Each is a self-contained static page under /public/teardown/ (built outside this
// repo with the teardown kit; it carries its own noindex). The page shows only the
// poster until the visitor asks for the simulator (see InteractiveFacade).
export interface Interactive {
  /** Same-origin URL of the static simulator page. */
  src: string
  title: string
  heading: string
  intro: string
  poster: { src: string; alt: string; width: number; height: number }
  /** GA4 cta_click label. */
  ctaLabel: string
}

export const INTERACTIVES: Record<string, Interactive> = {
  basket: {
    src: '/teardown/basket-centrifuge-3d.html',
    title: 'Interactive 3D basket centrifuge: operating cycle and teardown',
    heading: 'Run a basket centrifuge cycle in 3D',
    intro:
      'Feed, spin, wash, dry and plow out a load in a 48" × 30" vertical basket centrifuge with speed and G-force read live, then take it apart down to the spindle bearings.',
    poster: {
      src: '/images/basket-3d/teardown-poster.jpg',
      alt: 'Interactive 3D model of a vertical basket centrifuge with labelled parts, cycle state, basket speed and teardown panels',
      width: 1600,
      height: 900,
    },
    ctaLabel: 'Launch 3D basket centrifuge',
  },
}
