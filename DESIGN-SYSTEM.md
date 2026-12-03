# MyStree website: architecture and design system reference

Audited 3 Dec 2026 from the code on `main` (with uncommitted work). This file describes the site **as it is built now** and the rules for changing it without breaking its look.

- **`src/app/globals.css` is the source of truth for values.** If this file and the code disagree, the code wins. Fix this file in the same change.
- **`color.md` is the change log and the list of per-section exceptions.** It is ~3,000 lines of dated entries, and its older tables are partly out of date (see §12). Read the entry for the section you are touching before you edit it.
- `AGENTS.md` requires a design review before every coding task. This file is the quick version of that review.

---

## 0. Rules that never change

1. **Fonts:** only Fraunces, Plus Jakarta Sans and JetBrains Mono, loaded once in `src/app/layout.tsx` through `next/font/google`. Do not add a `<link>`, an `@font-face`, `next/font/local` or an inline `font-family`, and do not add a fourth family.
2. **Heading tags keep their roles:** `h1`/`h2` are Fraunces 400. `h3`–`h6` are Plus Jakarta Sans 600. Eyebrows and metadata are JetBrains Mono 500 in uppercase. Do not swap a tag to get a different look (for example an `h3` styled as an `h2`, or a `p` used as a heading). Change the class instead.
3. **Colours come from tokens.** Components use `var(--…)`. Do not add new hex values without first recording them as a scoped exception in `color.md`.
4. **Font sizes come from the `--type-*` ladder (§3.3).** A raw `rem` size in a component is drift. The only sanctioned off-ladder sizes are `1.45rem` (obgyn-consults), `1.65rem` (navbar) and `0.9em` (about-visit). The minimum size is 10px.
5. **Grid and spacing:** keep the existing container widths, column counts and the `--svc-*` rhythm tokens (§5). Do not hard-code section padding on service pages.
6. **Booking uses one control:** the global `.cta-book` (§6.1). No other action may look louder than it.
7. **No package prices, anywhere** (3 Dec 2026): not on pages, metadata, JSON-LD, chat or agent files. Doctor consultation fees on booking cards are separate and allowed.
8. **Copy:** no em dashes (`—`) in rendered text, metadata, alt text, aria labels, JSON-LD or `llms.txt`. En dashes are fine in ranges (`Mon–Sat`). No "best", "expert", star ratings, success rates or outcome claims (NMC notice, 06.10.2026). No testimonials without the clinic's decision.
9. **Every UI change is checked** at phone (≈390), tablet (≈768) and laptop (1280×720, 1366×768, 1536×730) widths, plus keyboard focus, `prefers-reduced-motion`, contrast, and real link destinations.

---

## 1. Tech stack

| Layer | Package / tool | Version | Status in the code |
| --- | --- | --- | --- |
| Framework | `next` (App Router) | ^16.3.4 | **Next 16 has breaking changes.** Read `node_modules/next/dist/docs/` before using an API. |
| UI runtime | `react`, `react-dom` | ^19.2.8 | Server components by default. `"use client"` only where there is motion or state. |
| Language | TypeScript | ^5.9.3 | `npm run typecheck` = `tsc --noEmit`. Path alias `@/*` → `src/*`. |
| Styling | **CSS Modules + `globals.css`** | — | This is the only styling system that is actually active. |
| Tailwind | `tailwind.config.ts` | — | **Not installed** (no `tailwindcss`, no PostCSS config). The config is a dormant mirror of the colour tokens and does not apply any styles. Do not write Tailwind utility classes. |
| Class helpers | `clsx` + `tailwind-merge` (`cn()` in `lib/utils.ts`) | — | Used in 1 file. |
| Motion | `framer-motion` | ^13.2.0 | 33 files: scroll-linked reveals, `useReducedMotion`. |
| Smooth scroll | `lenis` | ^1.3.26 | `components/smooth-scroll.tsx`. Turned off on touch and low-end devices. |
| 3D | `three` | ^0.170.0 | Only in `components/home/three/hair-scene.ts`. |
| Icons | `lucide-react` | ^1.41.0 | 27 files. Inline SVGs are used for brand marks (WhatsApp, illustrations). |
| Installed but unused | `@radix-ui/*`, `react-hook-form`, `@hookform/resolvers`, `zod`, `@calcom/embed-react`, `class-variance-authority`, `@prisma/client`, `@supabase/supabase-js` | — | Nothing imports them. `lib/supabase.ts` exists but is not called. Prisma has a schema (`Patient`, `Appointment`) but no client usage. Check before relying on any of them. |
| Structured-data types | `schema-dts` (dev) | — | JSON-LD typing. |

### Data sources (all read on the server, then cached)

Repo layout (4 Dec 2026): the Next.js app is in `frontend/` (paths below are relative to `frontend/src`); the Python content API is in `backend/` (see `backend/README.md`).

| Data | Where it comes from | Code |
| --- | --- | --- |
| Clinicians | Content API (`CONTENT_API_URL`, `backend/`), then Supabase REST (`SUPABASE_URL`, `SUPABASE_ANON_KEY`), then the committed seed. | `lib/doctors-repository.ts` → `lib/doctors.ts` (seed). Pages must not import the seed directly. |
| Live booking slots and fees | `https://my-stree.com/api/doctors` and `/api/availability` (cached 5 min, past times dropped, 30 min lead on today) | `lib/booking.ts`, `app/api/availability/route.ts`, client hook `lib/use-live-availability.ts` |
| Blog | Admin CMS `{CMS_API_URL}/website/blogs` (defaults to `mystree-backend.fly.dev`). Fresh connection per GET because the two Fly machines hold different data. | `lib/cms.ts`, `lib/cms-http.ts`, media proxied by `app/cms-media/[...path]` |
| Clinic facts (name, phone, address) | Constants | `lib/clinic.ts`. This is the only place they may be written. |
| Packages | Content API when `CONTENT_API_URL` is set (`/packages/[slug]`), else constants | `lib/packages-repository.ts` → `lib/packages.ts`; home/service cards, navbar (`lib/package-nav.ts`), sitemap and llms.txt still read the constants |
| FAQs | Content API when `CONTENT_API_URL` is set (/faqs), else constants | `lib/faq-repository.ts` → `lib/faq-hub.ts` (/faqs), `lib/faq.ts`, `lib/faqs-data.ts`, `components/home/home-faq-data.ts` |
| Service JSON-LD | Helpers | `lib/service-schema.ts`. There is one clinic entity (`/#clinic`); never declare a second. |
| Cache refresh | `POST /api/revalidate/{doctors,packages,faqs,blog}` (`x-revalidate-secret`); the content API calls it after each admin write | `app/api/revalidate/*` |

Note: `lib/supabase.ts` reads `NEXT_PUBLIC_SUPABASE_*`, while the repository reads `SUPABASE_*`. `.env.example` documents only the second pair.

---

## 2. Architecture and routes

```
src/
  app/
    layout.tsx            fonts, metadata, GoogleTag, SmoothScroll(Lenis), SiteFooter, ConsentNotice
    globals.css           ALL tokens + global type + nav + .cta-book + .photo-ground
    (marketing)/layout.tsx  SiteNavbar · page · WhatsAppFloat · MobileActionBar
    (marketing)/…         every public page (below)
    (booking)/book        redirect target; /book → my-stree.com/booking
    api/                  availability, agent-markdown, revalidate/{blog,doctors}
    .well-known/search, llms.txt, robots.ts, sitemap.ts   AI/agent + SEO surfaces
    cms-media/[...path]   CMS image proxy
  components/<area>/      one .tsx + one .module.css per section
  lib/                    data, schema, hooks (no UI)
public/images/…           webp/avif photography and illustrations
```

**The chrome around every page:** root layout → `SmoothScroll` → page + `SiteFooter`, then `ConsentNotice` (DPDP). The marketing layout adds the sticky `SiteNavbar`, `WhatsAppFloat` (bottom-right launcher) and `MobileActionBar` (Call/WhatsApp dock on phones).

**Page shell:** `<main className="mystree-page">` with sibling `<section>`s. Global CSS draws a `--section-rule` hairline between sibling sections (`.mystree-page > :where(section + section)`). Sections after the home `#home` hero sit at `z-index: 2` for the sticky-curtain effect.

### Route map

| Route | Composition |
| --- | --- |
| `/` | `HomeHero` → `HomeServicesRow` (`#services`) → `HomeTeam` → `HomePackages` → `HomeJourney` → `HomeFaq` → `HomeClosing`. JSON-LD: clinic + WebSite + FAQPage. `revalidate = 300`. Hero images are preloaded per media query. |
| `/services/*` (11 pages) and `/clinics/pcos` | Locked template (§7): `ServiceBand(ServiceHero)` → `ServiceSpecialists` → `ServiceConcerns` (3 grouped cards + panel) → `ServicePlan`? → `ServiceFit` → `ServiceFaq` → `ServiceAsk` → `ServicePackages`? (care packages, where one fits) → `ServiceReading`? → `ServiceClosing`. Page root: `components/services/service-page.module.css`. |
| `/services/prenatal` | Same template (rebuilt 9 Oct). Legacy `components/prenatal/*` still exists. |
| `/about` | `AboutMeet` → `AboutVoices` (founders' quote carousel) → `AboutWho` (rose-linen) → `AboutPurpose` (dark burgundy) → `AboutFounders` (alabaster panel + founders photo) → `AboutMore` → `AboutFinale`. Other `components/about/*` files are unused. |
| `/doctors`, `/team` (`/team-2` → `/team`) | `components/team-2/*`: hero, care model, comparison, roster roles, meet providers (directory), reviews, closing banner. |
| `/doctors/[slug]` | Profile: sticky 3:4 portrait, `<dl>` of facts, Reg. No. (profile pages only). Copy in `lib/doctor-profiles.ts`. |
| `/packages/[slug]` | Two-column tabs card + sticky price card (`components/packages`). |
| `/blog`, `/blog/[slug]` | `BlogHero`, `FeaturedBlogSlider`, `BlogLatest`, `BlogArticle`. |
| `/faqs` (`/faq`) | `components/faqs/*`. |
| `/contact` | `contact-client.tsx` (scoped palette exception in `color.md`). |
| `/privacy-policy`, `/terms-and-conditions` | `components/legal/legal-page.tsx`. |

Redirects (`next.config.ts`): legacy URLs from the old site, `/book` and `/booking*` → `https://my-stree.com/booking`, package and service aliases. Add new aliases there, not in pages.

**Agent and SEO layer:** every HTML response sends `Content-Signal`, a `Link` header to `/.well-known/search` and `/llms.txt`, and `Vary: Accept`. `robots.ts` allows AI crawlers and blocks `/api/`. Agent meta tags are set in the root `metadata.other`.

---

## 3. Typography

### 3.1 Families (root layout, CSS variables on `<html>`)

| Variable | Family | Loaded | Allowed use |
| --- | --- | --- | --- |
| `--font-serif` | **Fraunces** (variable, axes `SOFT`, `WONK`, `opsz`; normal and italic) | variable weight | `h1`, `h2`, display text, statements, large numerals, quote text, wordmark. **Authored weights: 400 (500 rarely). 300 was retired on 24 Oct 2026.** |
| `--font-sans` | **Plus Jakarta Sans** | 400, 500, 600, 700 | Body, `h3`–`h6`, nav, buttons, forms, captions, footer. 700 is only for decision figures (fee, next slot) and the legacy /about figures. |
| `--font-mono` | **JetBrains Mono** | 400, 500 | Eyebrows, specialty tags, credentials, badges, metadata. Always 500 and uppercase in labels. |

All use the Latin subset with `display: swap`. Fonts are self-hosted at build time, so there are no runtime requests to Google. Use these stacks (fallbacks are safety nets only):

```css
font-family: var(--font-serif), Georgia, "Times New Roman", serif;
font-family: var(--font-sans), system-ui, sans-serif;
font-family: var(--font-mono), monospace;
```

### 3.2 Tag contract (`globals.css`, enforced)

| Tag / class | Family | Weight | Size | Line height | Tracking |
| --- | --- | --- | --- | --- | --- |
| `h1`, `.text-hero`, `.text-display-hero` | Fraunces | 400 | `--type-display-hero` = clamp(2.5rem, 5.5vw, 4.5rem) → 40–72px | 1.2 | -0.025em |
| `h2`, `.text-heading-lg`, `.text-display-title` | Fraunces | 400 | `--type-display-title` = clamp(2rem, 4vw, 3.25rem) → 32–52px | 1.12 | -0.025em |
| `main [role="dialog"] h2`, `.text-display-subhead` | Fraunces | 400 | clamp(1.25rem, 2.5vw, 2rem) → 20–32px | 1.25 | -0.02em |
| `h3`, `.text-doctor-name` | Plus Jakarta Sans | 600 | clamp(1.25rem, 2vw, 1.5rem) → 20–24px | 1.35 | 0 |
| `h4`–`h6` | Plus Jakarta Sans | 600 | 16px | 1.4 | 0 |
| `body`, `p`, `.text-body` | Plus Jakarta Sans | 400 | 16px (`--type-body-lg`) | 1.6 | 0 |
| `.text-editorial-lead` | Plus Jakarta Sans | 400 | clamp(1rem, 1.3vw, 1.25rem), max 65ch, muted | 1.65 | -0.01em |
| `.eyebrow`, `.text-metadata-tag` | JetBrains Mono | 500 | 11px, uppercase | 1rem | 0.18em |
| `button`, `.primary-action`, `.booking-button`, `.text-action` | Plus Jakarta Sans | 500 | 14px (`--type-ui`) | 1 | 0.01em |
| `.cta-book` | Plus Jakarta Sans | 600 | 14px (13px small, 15px large) | 1 | 0.01em |
| `footer`, `footer p`, `.text-caption` | Plus Jakarta Sans | 400 | 12px (`--type-label`) | 1.5 | 0.02em |
| `strong`, `b` | — | 600 | — | — | — |

- `main h1` and `main h2` are pinned with `!important`. A section may override them only with a single scoped class that is recorded in `color.md` (for example `ServiceHero` uses 32px → 61px at 1536 and stays at weight 400).
- `h1`–`h4` use `text-wrap: balance`; `p, li, dd, blockquote, figcaption` use `text-wrap: pretty`.
- `font-synthesis: none` is set globally, so browsers never fake a weight or italic.
- Serif headings use `font-optical-sizing: auto` and the features `"cv02","cv03","cv04","cv11"`.

### 3.3 The size ladder (`--type-*`)

| Token | Size | Use |
| --- | --- | --- |
| `--type-micro` | 10px (0.625rem) | Legal lines, dense table labels (this is the floor) |
| `--type-metadata-tag` | 11px | Eyebrows, mono tags |
| `--type-label` | 12px | All-caps labels, chips, footer |
| `--type-caption` | 13px | Captions, card metadata |
| `--type-ui` | 14px | Buttons, nav, form labels |
| `--type-body` | 15px | Default running copy in cards |
| `--type-body-lg` | 16px | Body, long-form reading |
| `--type-reading` | 17px | Editorial body |
| `--type-lead` | 18px | Intros, standfirsts |
| `--type-title-xs` / `-sm` / `-md` / `-lg` / `-xl` | 20 / 22 / 24 / 30 / 32px | Card and sub-titles |
| `--type-numeral` | 60px | Standalone figures, quote marks |
| Fluid | `--type-display-hero`, `--type-display-title`, `--type-display-subhead`, `--type-editorial-lead` | Headings and leads |

Weight usage measured across modules: 500 (190×), 400 (162×), 600 (143×), 700 (7×), 450 (3×). Keep new work to 400, 500 and 600.

---

## 4. Colour system (live values from `globals.css`)

Direction: a white architectural canvas with near-neutral warm surfaces (hue-locked around OKLCH H≈17°, very low chroma) and burgundy used sparingly so it stays the focus. The balance is roughly 60% white, 30% neutral and 10% burgundy.

### 4.1 Brand burgundy

| Token | Hex | Role |
| --- | --- | --- |
| `--palette-oxblood` = `--midnight-chamber` = `--bg-dark` | `#5C0017` | Headings on light grounds, deep anchors |
| `--palette-burgundy` = `--twilight-wine` = `--svc-wine` | `#800020` | Accents, eyebrows, directory/profile buttons, CTA bottom |
| `--palette-velvet` → `--palette-velvet-deep` | `#7A001E` → `#520014` | Full-width dark bands (`--svc-band`) |
| `--palette-crimson` = `--btn-primary` = `--book-top` | `#AD002B` | Primary CTA top stop (7.47:1 with white) |
| `--palette-ruby` = `--btn-primary-hover` = `--book-hover-top` | `#D60036` | CTA hover top stop (5.37:1 with white) |
| `--palette-vivid` = `--focus-ring` | `#FF0040` | Keyboard focus outline only (non-text, 3.94:1) |

### 4.2 Neutrals and surfaces

| Token | Hex | Role |
| --- | --- | --- |
| `--bg-light` = `--canvas` = `--surface-card` = `--svc-paper` | `#FFFFFF` | Main page background, cards, nav, menus |
| `--surface-whisper` | `#FBF9F9` | Faint body ground (packages) |
| `--surface-mist` = `--uranian-mist` = `--svc-mist` = `--svc-mesh` | `#F8F5F5` | "Warm Alabaster" section tint |
| `--surface-blush` = `--surface-well` = `--svc-blush` | `#F3EFEF` | Recessed data wells (live-slot well, tab rail) |
| `--surface-accent-tint` | `#FDF2F4` | Tiny badges and selected states only |
| `--border-subtle` = `--hairline` | `#E8E1E2` | Hairlines, card edges |
| `--border-component` | `#DDD3D5` | Booking-card and package-card borders |
| `--section-rule` | `color-mix(--navy-slate 22%, transparent)` | Divider between sections and under the nav |

### 4.3 Text

| Token | Hex | Contrast on white |
| --- | --- | --- |
| `--text-dark` = `--foreground` = `--ink` | `#3E1E26` | ≈14.8:1 (body copy) |
| `--midnight-chamber` | `#5C0017` | 14.3:1 (headings) |
| `--text-muted` | `#5C484D` | ≈8.4:1 (captions, metadata, leads) |
| `--accent-cadet` | `#8C777C` | Decorative or subtle dividers only. **Do not use for body text.** |
| `--text-light` / `--on-primary` / `--svc-on-wine` | `#FFFFFF` | Text on burgundy or photos |
| `--svc-on-wine-soft` / `--svc-on-wine-meta` | `#FFF2F5` / `#FADCE3` | Leads and attributions on wine |

### 4.4 Footer (frozen)

`--footer-surface: color-mix(in srgb, #73304a 88%, #0C161D 12%)` (≈ `#692B43`), ink `#FFFFFF`, soft ink `#DDE2E8`, rule at 22% white. **Do not change it.**

### 4.5 Scoped section grounds currently in the code (exceptions recorded in `color.md`)

| Where | Value |
| --- | --- |
| `ServiceHero` (all service pages) | Rose-Stone `linear-gradient(180deg, #E4D5D9, #E9DCDE 56%, #EDE2E4)`; heading `#5C0017`; solid `#800020` primary pill |
| Service alternating ground | Soft Rose-Linen `#F5ECEF`; rules `#E5D6DB` / `#DED0D5` |
| `ServiceAsk` band | `#661026 → #470818` |
| `ServiceClosing` inset panel | `#72102A → #4907…` (velvet burgundy) |
| `HomeServicesRow` | Band 1 `#8E1B3A → #6E0D28`, Band 2 `#F4ECEE` |
| `HomeClosing` | `#7A0F2E → #5C0017 → #410514` |
| Booking cards hover (HomeTeam CTA, ServiceSpecialists) | `#43081C → #260310` |
| HomeTeam mosaic tiles | `#6F4B53`, `#9E2242`, `#E8C5CA`, `#DFD2CF`, `#B83354` |

### 4.6 Banned

Blue section grounds or fills (`#E8F2FA`, `#8BA4BF`), muddy mauve washes (`#EFE0E4`, `#E5CCD3`), orange text or fills (`#ED5B2D`), and saturated pink washes (`#FFEBF0`, `#FFF5F7` as large grounds). Three-colour `color-mix()` is invalid CSS, so nest two-colour mixes instead.

---

## 5. Layout, grid and spacing

### 5.1 Breakpoints

New CSS is written **mobile-first**: the base rules are the phone layout, and `min-width` queries add tablet and desktop.

| Breakpoint | Meaning | Usage count |
| --- | --- | --- |
| base | Phone, single column | — |
| `min-width: 640px` | Tablet: 2 columns, actions side by side | 21 (+ `max-width: 639px` 13) |
| `max-width: 767px` / `min-width: 768px` | Phone/desktop split for images, `photo-ground`, global mobile rules | 20 / 3 (+ `max-width: 768px` 6) |
| `max-width: 900px` | Services nav panel hidden; mobile menu takes over | 8 |
| `min-width: 1024px` | Desktop split layouts, desktop `--svc-*` values | 22 |
| `1025px–1199px` / `1025px–1420px` | Laptop navbar calibration (`BOOK NOW` vs `BOOK APPOINTMENT`) | — |
| `min-width: 1024px and max-height: 700/780px` | Short-laptop rules: content must clear the fold on 1366×768 | — |
| `(hover: hover) and (pointer: fine)` | Hover effects and nav hover-intent only | 18 |
| `prefers-reduced-motion: reduce` | Present in 56 places. Every animated component needs it. | 56 |

**Calibration target:** desktop sizes are `vw` clamps calibrated at **1536×730 CSS px** (1920×1080 at 125% scaling) and capped there. Every service section must fit inside one 1536×730 screen.

### 5.2 Containers (most used `max-width` values; reuse them)

`88rem` (1408px, wide sections) · `82rem` (1312px, service hero block) · `80rem` · `78rem` · `94rem` · `1440px` · `44rem` / `42rem` (single-column text blocks at tablet) · `36rem` / `34rem` (narrow copy). Text measures: `46ch`, `44ch`, `20ch`, `18ch`, `16ch` for headings, and `65ch` for leads.

### 5.3 Grid patterns

- Columns: `minmax(0, 1fr)` → `repeat(2, minmax(0, 1fr))` → `repeat(3, …)` / `repeat(4, …)`. **Always use `minmax(0, 1fr)`**, never a bare `1fr`, in new grids so long words cannot overflow.
- Split ratios in use: `1.2 : 1` (service hero), `48fr 52fr`, `30fr 70fr`, `minmax(0,1fr) var(--pkg-side)` (packages), `1.65 : 1` (stat).
- Card grids: packages 4 / 2 / 1 columns; services row 3×2 desktop → 2×3; booking cards are count-aware (`data-count` 1 → 23rem, 2 → 46rem, 3 → 66rem, 4+ → 4 columns at ≥1080px).
- Grid trap: an image cell with `aspect-ratio` needs `width: 100%; min-width: 0`.

### 5.4 Section rhythm tokens (8-point grid, every `/services/*` section)

| Token | Phone | ≥640 | ≥1024 |
| --- | --- | --- | --- |
| `--svc-pad-y` | 3.5rem (56px) | 4.5rem | clamp(2.75rem, 3.8vw, 3.75rem) |
| `--svc-pad-y-statement` | 4rem | 5rem | clamp(3rem, 4.8vw, 4.5rem) |
| `--svc-pad-x` | 1.25rem | 2.5rem | 0 (container is centred) |
| `--svc-gap-lead` (heading → intro) | 1rem | — | clamp(0.875rem, 1.15vw, 1.125rem) |
| `--svc-gap-content` (heading block → content) | 2rem | — | clamp(1.5rem, 2.1vw, 2rem) |
| `--svc-body` | 1rem | — | clamp(1rem, 1.1vw, 1.0625rem) |

### 5.5 Header geometry

`--nav-height: 3.65rem`, `--nav-gap: 0.75rem`, `--header-offset` (also used as `scroll-padding-top`), `--announcement-height` (4.1rem when `.announcement-bar` exists, home only). The nav is `position: sticky; top: 0; z-index: 50` with 94% canvas and `blur(14px)`. It hides on scroll-down. Modifier classes: `.is-compact`, `.is-on-dark`, `.is-prenatal`.

### 5.6 Shape, depth and layers

- **Radius:** pills `999px`/`9999px` · circles `50%` · CTA `0.75rem` (12px) · cards `1rem`/`14px`/`16px`/`20px` · large cards up to 28px · curtain sections `28px 28px 0 0` · hairline tags `2px`.
- **Shadows:** CTA shadows are tinted with `rgb(var(--cta-glow) / x)` (glow `173 0 43`). `--shadow-color: 92 0 23` is for burgundy-tinted elevation. Avoid grey drop shadows.
- **z-index scale:** content 0–2 · sticky/curtain 1–2 · local overlays 5–30 · floating launchers 44–47 · nav 50–52 · dialogs/menus 70 · consent and chat 950–1200.

---

## 6. Components and interaction

### 6.1 `.cta-book`, the booking button (`globals.css`)

- Fill `linear-gradient(170deg, #AD002B, #800020)`; hover `#D60036 → #AD002B` with a lift and a sheen sweep; active `scale(0.98)`; white label at weight 600; radius 12px.
- Sizes: `.is-small` 44px (minimum touch target) · default 48px · `.is-large` 56px.
- `.is-pulse` (3.2s halo) is **only for a page's closing CTA**.
- On dark grounds use `[data-on-dark="true"]`, `.on-dark` or `[data-nav-theme="dark"]` for the inverted or glowing variant.
- An arrow inside uses `[data-cta-arrow]` and moves 3px on hover.
- Reduced motion: no sweep, no pulse, no lift.

Secondary actions are `.text-action` (outlined, `--border-control`) or the frosted or hairline pills of a section. They must stay quieter than `.cta-book`.

### 6.2 Focus and accessibility

- `:focus-visible` → `2px solid var(--focus-ring)` (`#FF0040`), offset 4px, with a 4px surface-coloured ring.
- Minimum touch target 44px. Nav panel: no `role="menu"`; it is a plain `<ul>` of links, with `aria-expanded`/`aria-controls`, Escape returns focus to the trigger, a 180ms hover-intent close delay, and hover handlers only on `(hover: hover) and (pointer: fine)`.
- FAQs use native `<details>` plus JSON-LD that matches the visible text exactly.

### 6.3 Motion

- Standard easing: **`cubic-bezier(0.22, 1, 0.36, 1)`** (140 uses). Alternatives: `(0.16, 1, 0.3, 1)` and `(0.4, 0, 0.2, 1)` for the CTA.
- Lenis smooth scroll (CSS `scroll-behavior` is forced to `auto` under Lenis to avoid double easing). Lenis is off on touch and low-end devices.
- `lib/use-lite-motion.ts` returns `true` on phones and touch devices so scroll-linked transforms do nothing there.
- Patterns: staggered GPU reveals (opacity and transform only), sticky curtain hero (`position: sticky` hero + next section `z-index: 2` with a 28px top radius), count-up figures (`count-up.tsx`; the server renders the real value).

### 6.4 Imagery

- `next/image`, AVIF then WebP. Allowed qualities are `75, 88, 90, 92, 95` (Next 16 rejects others). Device sizes go up to 3840.
- Remote images are only allowed from `my-stree.com/uploads/doctors/**`.
- Illustrations sit directly on the ground with `mix-blend-mode: multiply`, with no frame, border or shadow.
- `.photo-ground` (+ `--ground-image`, `--ground-position`, `--ground-veil`, `.photo-ground--center`) puts a photo behind text under a white veil for AA contrast.
- Art direction: real clinic photography and no "AI look" (`color.md`, 24 Oct). Every content image needs descriptive `alt` text.

### 6.5 Site-wide floating UI

`SiteNavbar` (sticky, Services and Packages dropdowns, mobile drawer) · `WhatsAppFloat` · `MobileActionBar` (frosted bottom dock on phones) · `ConsentNotice` (sits above the dock on mobile) · `CareChat` / MyStree Assistant (`lib/care-chat/brain.ts`, rule-based, no LLM) · `GoogleTag` (does not run on staging or preview hosts, ad personalisation off).

---

## 7. Service page template (locked)

Every `/services/*` page and `/clinics/pcos` uses **the same components in the same order. Only props change.** Copy the OB-GYN page. If content is longer, shorten the words, not the layout.

| # | Component | Ground (current) |
| --- | --- | --- |
| 1 | `ServiceBand` > `ServiceHero` (centred, 4:3 illustration in background, sticky curtain) | Rose-Stone gradient |
| 2 | `ServiceSpecialists` (live booking cards) | White |
| 3 | `ServiceConditions` | Rose-Linen `#F5ECEF` |
| 4 | `ServicePlan` (only if a package fits) | White |
| 5 | `ServiceFit` | White or Rose-Linen (alternating) |
| 6 | `ServiceFaq` | Rose-Linen (White after Plan) |
| 7 | `ServiceAsk` (WhatsApp questions band) | Velvet burgundy |
| 8 | `ServiceReading` (only if articles exist) | White |
| 9 | `ServiceClosing` (Explore pills + inset wine panel) | Rose-Linen + inset burgundy → footer |

Rules: never put two wine-family grounds next to each other (the footer counts as wine). Use the `--svc-*` tokens for all padding and gaps. Schema comes from `lib/service-schema.ts`. Hero is sparse: heading, lead, two actions and an image, with no breadcrumb UI, badges or decorative glyphs. `ServiceStat`, `ServiceQuote`, `ServiceInsight`, `ServiceModel`, `ServiceSteps` and `ServiceFacts` still exist as components but were removed from pages on 2 Dec 2026.

Booking card anatomy (HomeTeam and ServiceSpecialists): white card with a `#DDD3D5` border → circular portrait + JetBrains Mono specialty + Plus Jakarta Sans 600 name → Oxblood fee and experience → clinical focus → recessed `#F3EFEF` live-slot well → full-width `.cta-book` "Book Appointment". No star ratings, no truncation or `line-clamp`, and no Reg. No. (that is shown only on `/doctors/[slug]`).

---

## 8. How to add or change things safely

1. Read `color.md` → find the section's latest dated entry → read the component's `.tsx` and `.module.css`.
2. Reuse existing tokens, classes (`.eyebrow`, `.cta-book`, `.text-editorial-lead`, `.photo-ground`) and section components. One section = one `.tsx` + one `.module.css` in its area folder.
3. Use server components unless you need motion or state. Pass data in from `lib/*` repositories, not from seeds.
4. Any new visual decision the user asks for goes into `color.md` as a dated, scoped exception in the same change.
5. Run `npm run typecheck`, check the page in the preview at the widths in §0.8, then run `graphify update .`.

---

## 9. Commands

```powershell
npm run dev
```
```powershell
npm run build
```
```powershell
npm run typecheck
```

---

## 10. Known drift and conflicts (found in this audit, not fixed)

| # | Issue | Where |
| --- | --- | --- |
| 1 | `color.md`'s "26 Nov" token table and "Global typography" table are **out of date**. They list mist `#FFF5F7`, blush `#FFEBF0`, border `#EED4DC`, muted `#5A3440`, cadet `#9E6E7B`, Fraunces 300 and tracking -0.03em. The code uses the newer OKLCH values (§4) and Fraunces 400 with -0.025em. | `color.md` L16–105 |
| 2 | `color.md` "The booking CTA" still describes the old orange Flame gradient. The code uses Garnet → Burgundy. | `color.md` L763+ |
| 3 | `color.md` says `-webkit-font-smoothing: antialiased` is deliberately not used, but the code applies it (the `antialiased` class on `<body>` and in `globals.css`). | `layout.tsx`, `globals.css` |
| 4 | `tailwind.config.ts` mirrors the older v1 values (mist `#FFF5F7`, border `#EED4DC`, muted `#5A3440`). It is inert because Tailwind is not installed, but it would be wrong if Tailwind were enabled. | `tailwind.config.ts` |
| 5 | Old navy/blue hexes remain: `#4A6173`, `#0C161D`, `#D3E2EE` (site-navbar, faq-hub, blog post/article, team-2-hero); `#F2F6FC`, `#DDE1E7`, `#231A1D` (prenatal-experience). | those `.module.css` files |
| 6 | Weight 700 is still used in 8 modules (contact, about-care, about-finale, care-chat, home-packages, team-sections, team-2-comparison, team-2-hero), and 450 in 3 places. | — |
| 7 | 83 one-off `clamp()` heading curves remain (noted in `color.md` as an open design decision). | — |
| 8 | Unused dependencies and Supabase env-var naming mismatch (§1). | `package.json`, `lib/supabase.ts` |
| 9 | Footer caption is 12.5px in `color.md` but 12px (`--type-label`) in the code. | — |
