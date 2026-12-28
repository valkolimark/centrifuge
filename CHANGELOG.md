# Changelog

All notable changes to the Centrifuge.com rebuild are recorded here.
Format loosely follows [Keep a Changelog](https://keepachangelog.com/); dates are ISO (YYYY-MM-DD).

## 2026-12-28

### Landing pages for the 2027 repair email campaign

**Added**
- **Nine static landing pages** in `public/lp/`, one per Centrifuge World email: `worn-scroll`, `rebuild-or-replace`, `emergency-ready` (decanter); `when-it-shakes`, `basket-integrity`, `aging-equipment` (basket); `running-cloudy`, `bowl-wont-close`, `rebuilt-as-a-system` (disc stack). Same setup as the existing `/lp/` pages: static HTML with rewrites in `next.config.mjs`. Open to search and AI crawlers, and listed in the sitemap.
- **Search and AI content on all nine pages**: a question heading with a 40 to 60 word direct answer, four visible FAQs, links between related guides, a unique title (60 characters or fewer) and description (155 or fewer), Open Graph tags, and JSON-LD (`WebPage`, `Service`, `FAQPage`, `BreadcrumbList`) generated with the builders in `src/lib/schema/`.
- `src/lib/campaign-pages.mjs`: one list of the nine pages, used by the rewrites, `sitemap.ts` and a new "Repair guides" group in the related links on the decanter, basket and disc stack service pages.
- `src/lib/__tests__/campaign-pages.test.ts`: checks index status, canonical, title and description length, and that the JSON-LD matches the visible text.
- Each page embeds **Cognito form 35** ("Centrifuge World Email Campaign 2027", a copy of form 34 plus photo upload and an unchecked, optional text message opt-in). UTM tags from the URL are saved in the form's hidden UTM fields.
- `public/lp/shared/`: logo and the site's own Archivo and Inter files.

**Changed**
- `/lp/*` Content-Security-Policy now also allows `static.cognitoforms.com` (needed by Cognito's script embed), GTM and Google Analytics. The new pages load GTM on centrifuge.com only (not on previews) and send `phone_click`, `cta_click` and `form_submit`. The two ChatGPT Ads pages are unchanged and still do not load GTM.
- The nine campaign pages also allow `'unsafe-eval'` in `script-src`. Cognito's script embed needs it to draw the form; without it the form area is blank. The main site, `/admin` and the two ads pages do not get it.
- `X-Robots-Tag: noindex, nofollow` now applies only to the two ChatGPT Ads pages (`/lp/decanter-centrifuge-repair/`, `/lp/basket-centrifuge-repair/`), which repeat the main service pages.

### Text message opt-in on every site form

**Added**
- **Optional "send me mobile notifications by text" checkbox** on all lead forms (quote, emergency, free inspection, sell, contact, send photos). Unchecked by default, never required, with consent terms (company name, STOP and HELP, message and data rates, not a condition of purchase). Wording lives in `SMS_OPT_IN` in `src/lib/forms/config.ts`.
- The choice is saved as Yes or No in the lead and form submission `payload`, in the readable details, and shows as "Text messages" in the new lead email. No database change.

**Notes**
- This only records consent. Nothing sends a text.

## 2026-12-17

### Interactive 3D basket centrifuge on /resources/how-it-works/basket/

**Changed**
- The 3D model now sits directly under the page title, above the answer box, so its launch button is in the first screen on desktop and phone. The poster is no longer lazy-loaded there (it is the largest element on screen). The one-line description moved under the model; the section heading is kept for screen readers.

**Added**
- **"Run a basket centrifuge cycle in 3D" section** under the article on the basket how-it-works page. A 48" × 30" vertical basket centrifuge runs a full cycle (feed, spin up, wash, spin dry, slow to plow, plow, stop and open) with live cycle state, basket speed, G-force and cake panels; section and glass-curb cutaways; the safety interlocks; and a 10-step teardown plus a bearing-housing sub-explode. Every part is named on hover or click.
- `InteractiveFacade` (`src/components/blocks/InteractiveFacade.tsx`): click-to-load, same pattern as `VideoFacade`. The page ships only a `next/image` poster; the 854 KB simulator page loads in a same-origin iframe after the click. Below 768 px the button opens the simulator full screen, because the 1600 × 900 console is unreadable in a phone-width frame. Full screen and open-in-new-tab links. GA4 `cta_click` with `cta_label` "Launch 3D basket centrifuge" and `cta_location` `how-it-works/basket`.
- `src/lib/interactives.ts`: simulators keyed by how-it-works slug (no Payload schema change).
- `public/teardown/basket-centrifuge-3d.html` (self-contained, `noindex`) and its poster `public/images/basket-3d/teardown-poster.jpg`.

**Notes**
- The model is generic: no manufacturer name, model, part numbers or drawing numbers, and no component vendor names. The simulator was built outside this repo with the teardown kit, and its build fails if any such identifier is left in the bundle.
- Inside the page, the mouse wheel scrolls the page; zoom is Ctrl/⌘ + scroll or pinch. Drag orbits.

## 2026-11-28

### Repair service pages (centrifuge, basket, disc stack, pusher and peeler)

**Added**
- **New service hero** (`ServiceHero`) on every non-emergency service page: keyword H1, lead paragraph, a "Request a Quote" button that jumps to the on-page form, a call button for the main line, the 24/7 line, and a proof strip (since 1939, 45+ brands, 3 US shops, 24/7). Service pages previously had no CTA in the hero. On phones the buttons sit above the proof points so they stay in the first screen.
- **Long-form content on four pages** — `/services/centrifuge-repair/`, `/services/basket-centrifuge-repair/`, `/services/disc-stack-centrifuge-repair/`, `/services/pusher-peeler-centrifuge-repair/` each gain: a symptom guide (symptom, likely cause, what we do), technical sections on how the machine wears and which types we repair, an industries block linking all eight industry pages, a brands block (names resolved from `data/oem-brands.json`) with the independent-specialist disclosure, a quote checklist beside the form, a sticky "Talk to a specialist" card, and a mid-page CTA. Content lives in `src/content/service-pages.ts`.
- **Rewritten CMS copy for the same four pages** in `scripts/seed-services.ts` and the `content-migration/services.json` fallback: H1, title tag, meta description, answer box, intro, nine capabilities, and eight FAQs each. All titles are 60 characters or fewer, descriptions 155 or fewer, answer boxes 45 to 49 words.
- **Real shop photos from the client Dropbox** in `public/images/services/`: basket centrifuge before and after a rebuild, pusher centrifuge before and after a rebuild, and two disc stack separator photos. Hero media: shop fly-through video (repair), rebuilt basket photo (basket), bowl-balance video (disc stack), rebuilt pusher photo (pusher and peeler).
- GA4 `cta_click` / `phone_click` locations: `service_hero_<slug>`, `service_symptoms_<slug>`, `service_sidebar_<slug>`.
- `scripts/seed-services.ts` accepts slugs, so a reseed can touch only the named pages.

**Fixed**
- **Lead forms preselected values nobody chose.** Every select on the lead forms (equipment type, brand, urgency) opened on its first real option instead of the placeholder, so a visitor who skipped them submitted "Decanter", the first brand in the list, and "Emergency – down now". `SelectField` now keeps the placeholder unless a value is passed. The basket and disc stack pages preselect their own equipment type.
- **Duplicate FAQPage and BreadcrumbList JSON-LD on service pages** — each type was emitted twice (once by the page, once by the component). Each is now emitted once.

**Notes**
- Production reads the CMS first. The new hero and long-form sections ship with the deploy, but the rewritten H1, answer box, capabilities, FAQs, and meta for the four pages only go live once those four `services` docs are reseeded (or edited in `/admin`).
- No turnaround times, prices, certifications, or client names were added. One FAQ carries a `TODO(verify)` for turnaround ranges.

## 2026-11-26

### Build / deploys

**Fixed**
- **Vercel deployments failing since 2026-11-23** — every build died in `next/font` on `src/payload/admin/BrandProvider.tsx` (`TypeError: Cannot read properties of null (reading '1')`). `next/font/google` downloads fonts from Google at build time; Google began returning font URLs without a file extension to Vercel's builders, which Next 15.4's loader cannot parse. The admin fonts (Chakra Petch, Inter, JetBrains Mono) are now committed under `src/payload/admin/fonts/` and loaded with `next/font/local`, so the build no longer depends on Google. Same font files as before; no visual change intended.
- **Public-site fonts hit the same failure** — the first production deploy after the admin fix died on `src/lib/fonts.ts` instead (the Google response is intermittent per build). Archivo and Inter are now committed under `src/styles/fonts/` and loaded with `next/font/local`. The files are byte-identical to the ones previously served, and the metric-matched fallback faces are pinned in `globals.css` to the values `next/font/google` generated, so layout shift is unchanged. Nothing in the repo uses `next/font/google` any more.

### Interactive 3D decanter

**Added**
- **3D rotating-assembly explorer on the decanter repair page** — `/services/decanter-centrifuge-repair/#rotating-assembly` gets a click-to-load 3D model of a decanter rotating assembly (bowl, scroll conveyor, hubs, bearings, gearbox). Visitors can rotate it, fly it apart with a button or slider, and point at or tap a part to see its name and what it does. A text list of all 26 parts sits under the viewer for screen readers and search.
- **Homepage feature band** — a Web Blue gradient section between "Centrifuge types we service" and "Industries we serve" with an exploded render and a tracked "Explore the 3D decanter" CTA to the explorer.
- **Facade pattern, nothing in first load** — like `VideoFacade`, the page ships only a poster image. `three` (new dependency, an exception to the 5 KB animation-library rule, made at the client's request), the self-hosted Draco decoder (`/public/draco`), and the 453 KB model (`/public/models`) are fetched only after the click. No CSP change: the decoder runs as JS, not WASM.
- GA4 `cta_click` events: `Home — Explore the 3D decanter`, `Explore in 3D`, `3D — Fly apart`.
- **Zoom controls** — the viewer has Zoom in, Zoom out, and Reset view buttons. Clicking or tapping a part makes it the zoom target, so visitors can inspect any component up close. Mouse-wheel and pinch zoom stay off so the viewer never hijacks page scrolling.
- **Viewer generalized for more models** — `DecanterExplorer` / `decanter-viewer` / `decanter-parts` became `FlyApartExplorer` / `flyapart-viewer` / `flyapart-models` (a registry keyed by model), ready for additional machines.

**Notes**
- The model is representative (14-inch class, dimensions approximated from public listings), not a drawing of a specific make or model; the page says so under the viewer.

### Interactive 3D basket centrifuge

**Added**
- **3D basket centrifuge on the basket repair page** — `/services/basket-centrifuge-repair/#inside-the-machine` gets a click-to-load, whole-machine fly-apart of a vertical basket centrifuge: top drive (motor, gearbox, coupling, pedestal), bearing housing with spindle and bearings, lid with sight glass, feed pipe and plow, perforated basket, casing, base frame, and bottom discharge chute. 20 identifiable parts with descriptions; the basket turns once it is clear of the casing.
- **Tall layout** — vertical machines render in a portrait viewer beside the heading and an open parts list on desktop; on phones the list folds under the viewer. `FlyApartSection` picks the layout from the model registry.
- Same loading rules as the decanter: nothing in first-load JS, self-hosted model (338 KB) and decoder, no CSP change.

- **Electric or hydraulic drive** — a Drive toggle in the viewer switches the basket model between an electric drive (motor on an inline gearbox) and a hydraulic drive (radial-piston motor with pressure and return hoses). Both sit on the same pedestal and coupling; parts that belong to one drive are tagged in the parts list.
- **Raised sight glass** — the lid's sight glass is now a 400 mm glass on a raised, flanged nozzle with a bolted frame, so it reads clearly from any angle.
- **Nothing overlays the model** — part information moved to a fixed-height strip above the 3D canvas and every control (fly-apart, slider, drive toggle, zoom) to a strip below it, on both models. The canvas is unobstructed at every screen size, and loading or hovering never shifts the page.
- **Homepage band for the basket centrifuge** — a second Web Blue feature band ("See inside a basket centrifuge") between "How a rebuild works" and "Rebuilt, not replaced", mirrored against the decanter band, with the assembled and exploded renders and a tracked CTA to the basket explorer. `DecanterFeature` became `FlyApartFeature` and renders both bands.

**Notes**
- The model is representative (48 x 30 inch class, top-driven, bottom discharge; dimensions approximated from public listings), not a drawing of a specific make or model. The page says so under the viewer.

### Interactive 3D disc stack centrifuge

**Added**
- **3D disc stack centrifuge on the disc stack repair page** — `/services/disc-stack-centrifuge-repair/#inside-the-machine` gets a click-to-load, whole-machine fly-apart of a self-cleaning disc stack centrifuge: hood with feed pipe and discharge housing, centripetal pump, bowl top and lock ring, a 24-disc stack that fans out, distributor, sliding piston and seal, bowl bottom with ejection ports, solids collector, spindle with bearings and housing, flat-belt drive with a side-mounted motor, and the frame. 23 identifiable parts; the disc stack turns once it is exposed.
- **Homepage band** — "Open up a disc stack centrifuge", between "Three US facilities" and the FAQ, with a tracked CTA to the explorer.

**Notes**
- The model is representative (self-cleaning clarifier style, flat-belt drive; dimensions are plausible approximations), not a drawing of a specific make or model. The page says so under the viewer.

### 3D viewer: isolate a part, individual discs, worm gear drive

**Added**
- **Double-click to isolate a part** — on every model, double-clicking (or double-tapping) a part hides everything else and frames that part alone so it can be turned around and zoomed. Double-clicking again, or the "Back to machine" button, returns it. The fly-apart position is kept.
- **Individual discs** — the disc stack's 24 discs are picked one at a time ("Disc 16 of 24"), fan out far enough to tell apart, and can each be isolated.
- **Worm gear drive option** on the disc stack model — a Drive toggle switches between the flat-belt drive and a worm gear drive (horizontal flanged motor, centrifugal clutch, horizontal shaft with bearings, bronze worm wheel, worm on the spindle, gear housing).
- **Spindle shown on its own** — in the exploded disc stack view the spindle now comes out to the side instead of staying threaded through its bearings and housing.

### 3D disc stack centrifuge: bowl and operating-water detail

**Changed**
- **Disc stack model brought in line with a published parts glossary.** Added: top disc, gravity disc, distributing cone, bowl liner, port liners, and the operating-water parts (operating slide, distributing ring, control paring disc, distributing cover). The sludge ports are now rectangular slots, the main bowl seal is a nylon ring in the bowl hood (it was a rubber ring on the piston), the discs carry caulks, and the distributor has an alignment key. 39 identifiable parts (was 29).
- **Part names** now give both common terms where they differ, e.g. "Bowl hood (bowl top)", "Paring disc (centripetal pump)", "Small lock ring (paring chamber cover)", "Worm wheel (bull gear)". The clutch is labelled a friction clutch.

## 2026-10-02

### Lead notifications (email)

**Changed**
- **Redesigned new-lead email** — reorganized around what the team does next: name + Call/Email buttons, "What they need" with human labels (no more `alfa-laval` / `this-week` slugs), the customer's message once with line breaks kept, attachments, contact. Emergencies get a red banner and "What happened" first. Real form names (Free Inspection, Sell Your Centrifuge, Send Photos) instead of "Contact", and descriptive subjects. Web Blue styling on all transactional emails.
- **Attachments open without logging in** — each photo has View and Download links straight to Vercel Blob (no `/api/media/file` proxy, so they work even if the app or database is down). Lead-photo filenames get a random suffix so public URLs aren't guessable.

**Fixed**
- **HTML injection in lead emails** — customer-supplied text is now escaped in the HTML email (Liquid does not auto-escape).

**Added**
- `scripts/preview-lead-email.ts` (render samples to files) and `scripts/send-test-lead-email.ts` (send samples to one address).
- `GET /api/admin/test-lead-email[?to=]` — sends the [TEST] sample lead emails from production (where the Twilio creds live). Admin session required; recipient must be on the lead-routing list.

## 2026-07-07

### Inventory ↔ quote integration (CYCLE-INV-1)

**Added**
- **Brand-page inventory cards** — every OEM brand page now shows a "{Brand} machines in stock (N)" section (available machines for that brand) using the shared `InventoryCard`, capped at 6, most-recent-first, with a "Browse all machines →" link and a one-line empty state. Brand matching is normalized so free-text values like "Krauss-Maffei" and "Krauss Maffei" both resolve. (PR #11)
- **Quote form pre-population from a machine** — "Request this machine" (and `?machine={slug}` on `/cw-ez-quote-for-sales/`) opens the quote form with a machine context callout and pre-filled Equipment/Brand/Model/Message. The lead stores a durable, server-derived machine snapshot plus a `source: "inventory/{slug}"` value in its immutable payload (survives the listing later being edited/deleted). The internal alert email gains a machine block and a "Quote request — {title} (INV-####)" subject; the workspace source column shows the INV id. (PR #12)

**Fixed**
- **Broken inventory images** — the Phase-2 DNS cutover retired `inventory.centrifuge.com`, which was serving all 189 inventory photos. Migrated every image into Payload media (new Vercel Blob store) and rewrote the 44 inventory docs; removed the retired host from `remotePatterns`. (PR #9)
- **Media 500s** — the `media` collection used a reader that filters `_status: published`, but media has no drafts, so every `/api/media/file/...` request 500'd. Switched to `publicReadAlways`. (PR #10)

### Lead notifications (email)

**Fixed**
- **Sender domain not authorized (403)** — resolved by funding/upgrading the Twilio account (it was trial-limited); DKIM/domain auth were already in place.
- **Restricted Reply-To header (400)** — Twilio Email rejects a custom `Reply-To` header, which failed every send once the 403 cleared. Removed it (submitter contact is already in the alert body). (PR #15)
- **Anti-spam artifacts in the email** — the internal alert no longer lists the Turnstile token or honeypot field. (PR #16)

**Added**
- **Retry endpoint** — `GET /api/admin/retry-routes?leadId=<id>` (admin-session auth, idempotent) re-sends notifications for leads that failed to route, so an outage never means a silently lost lead. (PR #14)

### Forms reliability

**Fixed**
- **Honeypot autofill was silently dropping real leads** — the hidden anti-bot field was named `company_website`; browser/password-manager autofill cascade-filled it, so legitimate submissions were treated as spam and returned a fake success screen with no save (no submission, lead, or email). Renamed to a non-autofill name (`contact_time`) with `autocomplete=off` + `data-lpignore`/`data-1p-ignore` hints, and now logs honeypot trips server-side so a false positive is visible instead of silent. (PR #19)
- **Photo submissions crashed the form** — photos exceeded Next.js's default 1 MB Server Action body limit → 413 → "client-side exception" blanked the page. Raised `serverActions.bodySizeLimit` to 8 MB, compress photos to ≤1 MB each, and made a failed submit show an inline recoverable message instead of crashing. (PR #13)
- **Turnstile "Anti-spam check failed" on retry** — tokens are single-use/short-lived but the widget kept showing "Success" with a spent token. The widget now refreshes after a failed submit. (PR #17)

**Added**
- **Uploaded photos surfaced** — submitted photos now appear as a thumbnail strip in the notification email (HTML + text links) and on the Lead / Form Submission edit views. (PR #18)

## 2026-07-06 and earlier (recent groundwork)

- **Forms** — fixed the Turnstile widget render (an invalid `invisible` size produced no token → "Anti-spam check failed"); surfaced a readable summary of every submitted field on the lead and submission; hid raw Monaco JSON editors that blocked the record edit pages.
- **Phase-2 DNS** — SPF narrowed to Google-only, subdomain redirects (inventory/blog/oem → same-domain paths), SiteGround wildcard dropped.
- **Prior cycles** — native lead forms + Turnstile (replacing the Cognito embed), live Twilio email, the Leads & Quotes Mission Control workspace, and the Monday CRM import.
