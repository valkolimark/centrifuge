# PROGRESS

Running log of completed cycles, verified Definition-of-Done items, open
`TODO(verify)` questions for the client, and anything deferred to `BACKLOG.md`.

---

## Cycle 1 — Foundation & Design System ✅ (complete, pending client review of `/styleguide`)

**Stack stood up:** Next.js 15.1.6 (App Router, TS strict) · Tailwind CSS 4 ·
Payload CMS 3.85 (embedded, `/admin`) · Neon Postgres (`@payloadcms/db-postgres`) ·
React 19.2 · pnpm.

### What was built (by task)

**1.1 Scaffold** — Next 15 + TS strict + Tailwind 4, ESLint/Prettier, `src/` layout
per CLAUDE.md, `.env.example`, `lighthouserc.json` CI budget (mobile
Performance/Accessibility/SEO ≥95 on `/` and `/styleguide`).

**1.2 Payload CMS** — 12 collections (`pages`, `services`, `oem-brands`,
`industries`, `locations`, `posts`, `case-studies`, `faqs`, `media`,
`form-submissions`, `redirects`, `users`) + 3 globals (`site-settings`,
`header-nav`, `footer`). Four roles with access control + a **27-case permission
matrix test**. Draft/publish + autosave + scheduled publish on content
collections. `content-manager` publish restriction enforced by a `publishGuard`
hook (may edit drafts everywhere; may publish only posts/case-studies/faqs).
Auth: 8-attempt lockout (10-min lock), 8-hour sessions, password reset email via
Resend adapter. SEO field group on every public-URL collection. ISR revalidation
hook on publish/save. **Seed script is idempotent** and seeds the four users +
three globals from `data/nap.json` and `data/navigation.json`.
**Sleek branded admin** — Industrial Blue theme injected app-wide via a providers
component (navy gradient sidebar, blue primary buttons + accents, rounded corners,
brand focus rings, dark-mode navy variant), plus a custom centrifuge-rotor login
logo and nav icon. CSP-clean (no external font/asset requests).

**1.3 Design tokens + typography** — `src/styles/tokens.css` implements the exact
Industrial Blue palette; mapped into the Tailwind theme via `@theme inline` so
tokens.css stays the single source. Self-hosted Archivo (600–800) + Inter via
`next/font` (latin subset, `display: swap`). `scripts/check-contrast.ts` asserts
WCAG AA for all 15 text/background pairs — **all pass** (also a vitest gate).

**1.4 Component library** — rendered on noindexed `/styleguide`. Layout: `Header`
(mega-nav + emergency utility bar), flagship `MobileMenu` (full-screen overlay,
focus-trap, body-scroll-lock w/ no layout shift, 44px+ targets, Esc/overlay-tap
close, `mobile_menu_order` honored), `Footer`, `Breadcrumbs`. Blocks: `Hero`
(home/interior/emergency), `AnswerBox`, `TrustBar`, `ServiceCard`+grid,
`EmergencyCallout`, `ProcessSteps`, `StatsRow`, `FAQAccordion` (native
details/summary, emits FAQPage schema), `CTABanner`, `BeforeAfterSlider`
(pointer + keyboard via range input), `Gallery`, `LogoRow`, `LocationCard`,
`RelatedLinks`. Forms: `Field` primitives, `FileUpload` (client compression to
≤2MB, max 6), `Turnstile` wrapper, `Honeypot`.

**1.5 Motion** — `src/lib/motion.ts` IntersectionObserver reveal hook (adds
`.is-visible`); CSS-only transitions (150–250ms); global `prefers-reduced-motion`
kill-switch in `globals.css`.

**1.6 SEO/infra** — typed JSON-LD builders in `src/lib/schema/` (org, website,
webpage, localBusiness, service, faq, breadcrumb, article, video) with an
**11-test suite**; `JsonLd` component; `buildMetadata` helper (enforces ≤60/≤155,
self-canonical, noindex); `robots.ts` + `sitemap.ts`; **redirects middleware**
(77 legacy 301s from `data/redirects.csv` + generated OEM slugs, verified
single-hop); security headers (CSP with GTM/Turnstile allowances, HSTS,
X-Frame-Options, Referrer-Policy, Permissions-Policy); GA4 `trackEvent` +
GTM via `@next/third-parties`.

### Verification status

| Check | Status |
|---|---|
| `pnpm build` (incl. Payload admin + API routes) | ✅ clean |
| `pnpm typecheck` | ✅ clean |
| `pnpm test` (40 tests: contrast, schema, permission matrix) | ✅ pass |
| `pnpm check:contrast` (15 WCAG AA pairs) | ✅ pass |
| Redirect single-hop (`/sharples/` → 301 → `/brands/sharples/`) | ✅ verified via curl |
| Payload schema pushed to Neon; 4 role users + 3 globals seeded | ✅ verified |
| Admin dashboard serves; login POST returns JWT | ✅ verified against live Neon |
| Public global reads (`site-settings`, `header-nav`) return seeded data | ✅ verified |
| `securityheaders.com` grade A on preview | ⏳ pending a preview deploy |
| Lighthouse ≥95 mobile via CI | ⏳ `lighthouserc.json` present; CI runner not yet wired |
| axe-core CI scan (zero critical) | ⏳ not yet wired (components built to be accessible) |
| GitHub Actions CI + preview deploy | ⏳ pending (see Deferred) |

### Infrastructure done this cycle

- Vercel project **`centrifuge`** created + linked under scope **`fast-paced`**
  (account `mark-2737`); GitHub repo `valkolimark/centrifuge` connected.
- **Neon Postgres** `centrifuge-db` provisioned via Marketplace, connected, env
  pulled to `.env.local`.
- `PAYLOAD_SECRET` set on **Production + Development** Vercel envs (see Deferred
  for Preview).

### Seeded CMS users (staging/dev — change before production)

Password for all four = `SEED_PASSWORD` env (default `ChangeMe!Cycle1`):
`superadmin@` (super-admin) · `editor@` (editor) · `content@` (content-manager) ·
`viewer@` (viewer), all `@centrifuge.com`.

---

## TODO(verify) — open questions for the client

Carried from the data files (none guessed — all flagged):

- **Public email** — legacy `deals@centrifugeworld.com` uses the retired domain;
  confirm the public-facing address (`nap.json`).
- **Location geo coordinates** ×3 — from Google Business Profiles (`nap.json`).
- **Social profile URLs** (`sameAs`) — Facebook/Instagram/X/YouTube exact URLs,
  needed Cycle 4 (`nap.json`, `site-settings` global left empty until then).
- **Brand spellings** — `Contrubex` and `Veronesi` (legacy "Varonesi") unconfirmed
  (`oem-brands.json`).
- **Turnaround / cost claims** — no numbers published without sign-off
  (`faq-bank.md`); relevant Cycles 2, 4, 5.
- **Legal review** — privacy/terms drafts (Cycle 2) publish as `TODO(verify)`.

## Deferred to later cycles / BACKLOG

- **Preview `PAYLOAD_SECRET`** — the CLI (v54.10.1) would not accept the
  "all preview branches" non-interactive add; set it before the first preview
  deploy (`vercel env add PAYLOAD_SECRET preview`).
- **GitHub Actions CI** running build + lint + lighthouse + contrast + axe +
  schema tests — configs exist; the workflow file is not yet added.
- **Preview deploy** — deferred (chose link + DB only); deploy after Cycle 2
  when there are money pages to review.
- **Real integration secrets** — `RESEND_API_KEY`, `TURNSTILE_*`,
  `BLOB_READ_WRITE_TOKEN` are placeholders; email/anti-spam/media-upload
  integration tests deferred until keys are present (adapters no-op safely).
- **Live-preview URL wiring** — breakpoints configured; the per-collection
  preview URL resolver is wired in Cycle 2 when public routes exist.
- **Segmented sitemaps** (pages/services/brands/…) — Cycle 4; Cycle 1 ships a
  single-route sitemap.
- **CSP nonce** for GTM (currently `'unsafe-inline'` on script-src).

---

## Cycle 0 — live WordPress hotfixes — NOT STARTED

Runs against the live WordPress site, not this repo. WP admin credentials are
available but the **site URL and a backup path are still needed**, and it makes
irreversible edits to production — awaiting an explicit go-ahead with the URL
before touching the live site.

---

## Cycles 2–5 — built autonomously (overnight session)

Live on the stable production URL: **https://centrifuge-nu.vercel.app** (auto-updates on each deploy). Sitemap: 98 URLs. Build clean, typecheck clean, all page types verified 200.

### Cycle 2 — Conversion core
- Forms engine (6 native types, verified end-to-end) — now superseded on live pages by the client's **Cognito forms** (EZ Quote #14, Contact #4) per client direction; native engine retained in code.
- Master service template + **14 service pages** (Payload-driven, real copy, Service/FAQPage/Breadcrumb schema, hero images, relevant YouTube videos on decanter/basket/disc-stack/balancing/rebuilds/repair).
- **Full homepage** (hero with fly-through video top-right, trust bar, services, emergency, types, industries, process, before/after proof, why, locations, FAQ, CTA) + graphical logo in header.
- Legacy Cognito URLs preserved: **/cw-ez-quote-for-sales/** (EZ Quote) and **/contact-cw/** (Contact) — nav "Request a Quote"/"Contact" point here.
- Legal: /privacy-policy/, /terms-of-use/ (drafts, TODO legal review).

### Cycle 3 — OEM library
- **All 42 brand pages** on one template, content harvested from the Wayback archive (live site is captcha-walled) by 7 parallel extraction agents → rewritten SEO/AEO. Each: hero, answer box, independent-service disclosure, models, types, rebuild gallery (S3), FAQs, related links, Cognito quote form, schema, brand video where available.
- Merge redirects: alfa-laval-sharples→alfa-laval, bird-andritz→bird, ketema-tolhurst→tolhurst.
- /brands/ index.

### Cycle 4 — Reach
- **8 industry pages** (typical equipment cross-linked, failure modes, services, brands, FAQs, hero).
- **3 location pages** (Houston (Rosharon)/Franklin Park/Alsip) + index — LocalBusiness schema, NAP from nap.json, click-to-load map facade, capabilities.
- **FAQ hub** (/resources/faqs/) — 5 categorized sections + FAQPage schema.
- Sitemap expanded to all routes.

### Cycle 5 — Authority
- **How-it-works** library: index + 8 pages (correct engineering, decanter/basket videos, Article+VideoObject schema).
- **Case studies**: index + 5 (confidential clients, before/after, galleries; outcomes/timelines TODO(verify) drafts — zero invented facts).
- **Blog**: index + 4 SEO posts (hero images, internal links, FAQs).
- **Videos** (/resources/videos/): all 15 @centrifugeworld channel videos (facade grid, VideoObject schema).

### Media & content sourcing
- Images served directly from the client's public S3 bucket (centrifuge-im.s3.amazonaws.com) via next/image; appropriate hero per page.
- Videos: YouTube via click-to-load facades (no third-party JS before play); channel pulled via RSS.
- All inline `TODO(verify: …)` notes stripped from visible text (kept in content JSON `todos` arrays for the client).

### Not done — requires the client / external access
- **Cycle 6 (launch/cutover)**: DNS repoint, Google Search Console/Analytics/Business Profile, WordPress final export + freeze, and the client go-decision. Irreversible and gated — cannot run autonomously.
- **Cycle 0 (live WordPress hotfixes)**: needs the WP site URL + backup; the site is behind a SiteGround captcha that blocks automated access.
- Real integration secrets (Resend, Turnstile, Blob) — placeholders; native-form integration deferred (Cognito handles live lead capture).

### Open TODO(verify) for the client (in content `todos` arrays)
Brand model designations (most brands), two brand spellings (Contrubex, Veronesi), per-facility capability lists, case-study outcomes/timelines, cost/turnaround figures (kept as ranges), pharma/food/dairy certification claims, legal review, public email, social sameAs URLs, location geo coordinates.

---

## Repair service pages — copy and hero (2026-11-28)

Pages: `/services/centrifuge-repair/`, `/services/basket-centrifuge-repair/`,
`/services/disc-stack-centrifuge-repair/`, `/services/pusher-peeler-centrifuge-repair/`.

**Done** — new `ServiceHero` (CTAs above the fold on all non-emergency service pages),
long-form sections in `src/content/service-pages.ts`, rewritten CMS copy in
`scripts/seed-services.ts` + `content-migration/services.json`, six shop photos from the
client Dropbox, lead-form select fix, de-duplicated FAQPage/BreadcrumbList JSON-LD.

**Verified locally (JSON fallback, no database):** one H1 per page; title ≤60 and
description ≤155 characters; answer boxes 45–49 words; Service + FAQPage + BreadcrumbList
JSON-LD each emitted once; every image has alt text; no horizontal overflow at 390 px or
1440 px; hero CTA inside the first screen on both; typecheck, 68 unit tests, and the
17-pair contrast check pass.

**Not verified:** Lighthouse (not run locally); the pages against the production database.

**Open for the client**
- Reseed the four `services` docs in production so the rewritten H1s, answer boxes,
  capabilities, FAQs, and meta go live (`tsx scripts/seed-services.ts <slug> …`). This
  overwrites any `/admin` edits to those four docs.
- `TODO(verify)`: typical repair turnaround ranges by machine class.
- Confirm the basket before photo (two employees visible) is cleared for the site.

**Deferred to BACKLOG.md:** long-form sections into Payload fields; same treatment for the
decanter page; duplicate BreadcrumbList on other templates; photos into Payload media.


---

## 2026-12-17 — Interactive 3D basket centrifuge (branch `feat/basket-3d-teardown`)

**Done**: click-to-load 3D simulator section on `/resources/how-it-works/basket/`
(`InteractiveFacade`, `src/lib/interactives.ts`, static page in `public/teardown/`).
It uses the Web Blue palette, with safety red kept out of it; warning states use the error red.

**Verified locally:** typecheck clean for the new files (the 12 existing `flyapart-viewer.ts`
errors are unchanged); lint clean; the simulator runs in a same-origin iframe at desktop
width with no script errors; the page wheel scrolls past it; hover names parts; the web
bundle passes the identifier scan.

**Verified in `next dev` with the database URLs pointed at a closed local port** (the JSON
fallback, so no Neon connection and no schema push are possible): one H1; the section renders;
clicking the button fires `cta_click` and loads the simulator; no page errors; no horizontal
overflow at 390 px.

**Do not run plain `next dev` with `.env.local` as it is.** It points at the Neon database, and
`push: true` in dev offers to drop `users.login_attempts` / `lock_until`. Use a Neon dev branch,
or override the DB variables as above. Lighthouse not run.

---

## 2027 repair email campaign landing pages (2026-12-28)

Nine static pages in `public/lp/` (see CHANGELOG 2026-12-28).

**Open**
- `/privacy-policy/` does not mention text messages, and every form now asks for texting consent. Add a section before text marketing is registered with carriers.
- Photo on `/lp/basket-integrity/` shows an equipment tag. TODO(verify: customer is fine with it being public).
- The two older ads pages (`/lp/decanter-centrifuge-repair/`, `/lp/basket-centrifuge-repair/`) embed form 34 as a plain iframe, so `window.Cognito` never exists there and the hidden UTM fields stay empty. Switching them to the script embed would fix it.

## Equipment guide and photography update

- The shared OEM template now covers 81 guides and 128 equipment entries. The manufacturer list added 26 industrial brands, 15 laboratory guides and one system guide. Search supports model numbers, older plate names and sector filters. Service links and quote choices use the same profiles.
- The first pass over 52 photo gaps added 12 machine or rotor views and two placements of a CMI base. The broader search brought the OEM total to 37 machine views across 33 guides. The FLS VM exterior links to the FLS service sheet and retains the basket interior as a second view. The CMI and Elgin guides share an HVC reference. Stork-Werkspoor is the remaining gap. A [Stork archive record](https://n2t.net/ark:/18134/CO_4764562) needs a scan for verification. The OEM cards link to the source page or PDF and include credit in the structured data.
- The 137 shop images include 37 new manufacturer files. Check publication rights and visible people before release. The private Machine photo review.html and Photo search.csv in the parent folder list the evidence and sources.
- The local build retained all 158 baseline paths and added 42 guide URLs. Review the page copy, service scope and photo rights before launch. REDESIGN.md describes the editing workflow. The parent folder contains Manufacturer comparison.csv, Equipment review.csv and Search review.csv. The public site and CMS were left unchanged.

## Site search

- The header provides live suggestions, arrow-key navigation and a Ctrl K or ⌘K shortcut. [Search results](http://127.0.0.1:8876/search/?q=decanter) support shareable queries, category filters, spelling help and direct equipment links.
- The compact index covers all 200 sitemap URLs and is cached in the browser. Local matching avoids requests for each keystroke. The results page and data endpoint are excluded from indexing. The WebSite structured data now points to the site search.
- Search shows thumbnails in the live suggestions. Inventory results with a matching model lead the menu. All 45 listings in the local preview now show listing photos. The restored Sharples P3400CP ME S-D-C gallery uses the eight WordPress views linked to listing 14473990, stock 181-1. See the private Sharples P3400 photos.zip for the nameplate and photo records. Verify current ownership, serials and publication rights before launch. The full results retain every inventory entry. The versioned index URL prevents the old cached format from hiding thumbnails.

## Shared header and navigation

- Split Equipment from Services, linked Inventory directly and added photos to the desktop menus and mobile equipment list. The brand directory link follows the featured OEMs without a hard-coded count.
- The mobile menu uses a native dialog with grouped sections and persistent call, text and quote actions. The header keeps the emergency line and model search available while browsing.
- Tested the preview at phone, tablet and desktop widths from 320 to 1440 pixels. Verified keyboard focus, original inventory photos in suggestions and navigation to Sharples and Alfa Laval. All 138 tests and 21 text contrast checks passed.

## Inventory suggestions, shared cards and footer

- Inventory search shows photos for matches within the selected manufacturer and type. All 45 listings match their site search thumbnail in the snapshot.
- The 14 service cards have short summaries in `src/content/service-summaries.ts`. Decanter repair has a part selector with five zoomable photos matched by name. Other services and unmatched CMS content use illustrated capability cards. The repair sequence stays in an ordered list.
- Related groups longer than six links use a full-width directory. Above 12 entries, the remaining server-rendered links expand on request. Filtering searches the full group. The decanter page includes 35 OEM links.
- The standard footer includes the official logo, both main and emergency contacts, collapsible mobile navigation and three facility links. The newsletter drawing has reduced-motion support and stops animating out of view.
- The snapshot build passed type checks, 154 tests, 28 contrast checks and the 200-page search audit. Production remains unchanged.

## Equipment, industry pages and in-page 3D views

- The eight homepage assemblies now include an illustrative top-drive vertical basket. The spindle, cloth and basket rotate together in the drive cutaway. The horizontal basket retains its own filtration cycle.
- The 3D stages, newsletter and graphic panels share a bearing drawing and particle field. Full-width shop photos keep the original photograph and contrast gradient.
- Both directories, eight industry pages and four used-equipment categories pair interactive models with archive photos. Published, unsold listings populate the inventory preview. The seller page uses the existing sell_centrifuge form.
- The shared See inside dialog keeps machine selection, URL and underlying page position. The homepage retains direct assembly links. The viewer loads on demand, respects reduced motion and includes a separate component inspector.
- The local snapshot passed type checks, 157 tests and 28 palette contrast checks. The 200-page search audit reported no issues. The static HTML check found 81 pages with local 3D controls and no links back to a homepage disassembly. No changes were published.

## Sitewide search review and release

- Retained the 158 existing public URLs and added 42 equipment guides. The 81 brand pages distinguish industrial repair, laboratory inquiries and system identification. Titles lead with the nameplate and guide schema uses the same series, details and section links that appear in the page.
- Directory markup describes actual links. Inventory cards and listings link to matching brands, and the Sharples archive can supply a missing gallery only when ID, model and slug all agree. The CMS gallery takes priority.
- The homepage displays the decanter’s first frame during initialization. Model geometry is prepared in a worker with a synchronous fallback. Offscreen lead forms initialize verification as they approach the viewport or receive focus. Measurement and server-side verification stay enabled.
- Review locally with `CW_SNAPSHOT_PREVIEW=1 pnpm verify`, `CW_SNAPSHOT_PREVIEW=1 pnpm build`, and the production preview on port 8876. Run `python3 scripts/check-search.py --port 8876` and `python3 scripts/review-pages.py http://127.0.0.1:8876 /tmp/preview.csv --expected 200`. The latter can also crawl https://centrifuge.com after deployment. Never set the preview flag on Vercel.
- Continue checking Search Console for crawl status and OEM queries. Lighthouse scores depend on the device, network and third-party measurement. Newsletter requests are captured in Payload. Sending and list management remain separate. Confirm republication rights for third-party reference images with the respective sources.

## Production search and speed follow-up

- The live first release served all 200 sitemap URLs and returned all 45 listing thumbnails. The 174 internal shop and inventory image files checked returned HTTP 200 and WebP content. The public search index matched the sitemap. Legacy brand links resolved directly to their canonical pages.
- The CMS supplies different text for several case studies. The template now handles four unfinished summaries and two partial site suffixes. Test the public pages with scripts/review-pages.py after each deployment. Draft disclosures stay visible. Move outstanding editorial prompts to comments.
- Generate the first poses with `node scripts/render-decanter.mjs` after a geometry or framing change. The server sends only the initial model for a page. The live viewer still uses its full mesh. Reserve the scroll distance during loading to prevent the following section from moving.
- First production Lighthouse sample covered nine mobile and desktop runs. SEO and accessibility were 100 throughout. Best Practices was 77 due to Google Ads test_cookie and its browser warning. Advertising measurement remains enabled.

## Stock photo and availability follow-up

- The extended live Lighthouse sample flagged the green availability copy at 4.14 to 1. The revised color reads at 5.88 to 1 against white and has a dedicated normal-text contrast check.
- The main gallery photo has priority over the thumbnail rail. The compact inventory hero and verified P3400 lead photo include native-resolution AVIF sources with the original WebP fallback. Run `node scripts/stock-previews.mjs` when replacing either source. An updated CMS gallery continues to take precedence.
- The second live release passed the full 200-page metadata crawl. All 81 OEM guides had contextual links. Recheck the listing and inventory on both phone and desktop after promotion.
