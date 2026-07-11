# DALLAS DOES THINGS

**dallasdoesthings.com** — a hyper-local discovery platform for the Dallas–Fort Worth
Metroplex. Programmatic-SEO-first, statically generated, ad-ready, and 100% free to
run: GitHub free + Vercel free tier, no database, no CMS, no paid APIs, no billing
accounts. All content lives in versioned JSON under [`/data`](data/) — committing data
and rebuilding **is** the publishing workflow.

**Stack:** Next.js 14 (App Router) · TypeScript · Tailwind CSS · lucide-react ·
Chart.js (weekend guide only) · Inter via `next/font`.

**Current build: 258 static routes** — 46 city guides, 175 city×vibe pages, 20 event
pages, 5 vibe hubs, the interactive weekend guide, about/advertise, plus
`sitemap.xml`, `robots.txt`, and `llms.txt`. Best-of and sports-league routes are
fully built and appear automatically the moment `data/places.json` /
`data/leagues.json` gain entries (see [Session 2 handoff](#session-2-handoff)).

---

## Local development

```bash
npm install
npm run dev        # http://localhost:3000
npm run build      # full static production build (the acceptance test)
```

Copy `.env.example` to `.env.local` to experiment with env-driven features. With no
env vars at all, the site builds fully populated: ad slots render styled
placeholders, affiliate/newsletter/sponsor modules hide, analytics is off.

## Deploy to Vercel (free tier)

1. Push this repo to GitHub.
2. In Vercel: **Add New Project → Import** the repo. Framework auto-detects Next.js;
   no settings changes needed.
3. Add env vars as you activate features (see `.env.example`). Only
   `NEXT_PUBLIC_SITE_URL` is recommended from day one (set to your production URL).
4. Every push to the production branch rebuilds and redeploys. The dormant
   event-refresh workflow commits data changes, which triggers rebuilds
   automatically.

---

## Ad monetization

### The `AdSlot` component

`components/ads/AdSlot.tsx` renders one of four structural zones, each styled to the
site with a subtle "ADVERTISEMENT" tag:

| Zone | Placement | Sizes |
|------|-----------|-------|
| A | Full-width leaderboard under the header, every page | 728×90 / 320×50 responsive |
| B | Sticky right sidebar rail on desktop (city, best-of, vibe, event pages) | 300×250 / 300×600 |
| C | In-content units auto-injected every N cards on all list pages, lazy-loaded below the fold (never hurts LCP) | responsive rect |
| D | Mobile-only sticky bottom anchor, dismissible | 320×50 |

Env-driven: with `NEXT_PUBLIC_ADSENSE_CLIENT` unset, every slot is a styled
placeholder; set it (plus per-zone `NEXT_PUBLIC_ADSENSE_SLOT_A..D`) and slots become
live AdSense tags. No code changes.

### AdSense setup

1. Apply at [adsense.google.com](https://adsense.google.com) with your deployed URL
   (AdSense wants to see real content — this site launches with 250+ indexable
   pages, so apply after deploy).
2. On approval, create four ad units (one per zone) and set in Vercel env:
   `NEXT_PUBLIC_ADSENSE_CLIENT=ca-pub-XXXXXXXXXXXXXXXX` and the four slot IDs.
3. Uncomment and fill in your publisher line in [`public/ads.txt`](public/ads.txt).
4. Redeploy.

### The `AD_DENSITY` switch

`AD_DENSITY=growth|scale` (build-time env, default `growth`):

- **growth** (launch): Zones A + B only, Zone C every **6** cards, Zone D **off**.
  Protects Core Web Vitals and engagement signals while the site earns rankings.
- **scale** (flip on Mediavine/Raptive acceptance): Zone C every **3** cards,
  Zone D **on**. Zone D is the highest-RPM unit on mobile-heavy local traffic; it is
  fully built and tested, just gated off at launch.

### Mediavine / Raptive migration path

- **Thresholds:** Mediavine ≈ **50k sessions/month**; Raptive ≈ **100k
  pageviews/month**. Both require Google Analytics history — which is why GA4 runs
  from day one (below).
- On acceptance, their script replaces the `AdSlot` internals (swap the AdSense tag
  for their loader in `components/ads/`), and you flip `AD_DENSITY=scale`. Premium
  networks typically manage their own density, refresh logic, and video player — the
  layout's job is providing viewable, well-spaced structural positions, which zones
  A–D already are.
- **Universal video player:** on best-of pages, the natural slot is directly under
  the "How we choose" methodology block, above the ranked list — sticky-outstream
  from there performs without pushing rank #1 below the fold.
- Replace `public/ads.txt` with the file your ad management partner provides.

---

## Revenue stack beyond display ads

Everything ships built-but-dormant; activation is an env var or account signup,
never a code change.

1. **Experience affiliates** — every outbound CTA routes through
   `buildOutboundLink()` (`lib/links.ts`), which appends affiliate params from env:
   `VIATOR_PID`, `GYG_PARTNER_ID`, `TICKET_AFFILIATE_ID`. City and event pages
   include a "Book experiences in {City}" module rendering Viator/GetYourGuide
   search-level deep links (no API) once IDs exist; it hides entirely when they
   don't. **Signups are free:** [Viator Partner Program](https://partnerresources.viator.com)
   and [GetYourGuide Partner](https://partner.getyourguide.com). These convert
   tour/experience intent that display ads waste.
2. **Email capture** — the "This Weekend in DFW" component (inline on city and
   weekend-guide pages plus the footer; never a popup) POSTs to
   `NEWSLETTER_ACTION_URL`. Wire it to a free-tier ESP: in
   [Kit](https://kit.com) or [Beehiiv](https://beehiiv.com), create a form/publication,
   copy the form's action URL into the env var, redeploy. Until then it shows a
   "coming soon" state. This list is the AI-Overview insurance policy and future
   sponsorship inventory.
3. **Newsletter auto-drafting** — `npm run newsletter` (or the Friday GitHub Action,
   below) assembles a ready-to-send markdown digest from `events.json` (top picks by
   zone, one best-of feature, one league callout) into `/newsletters/YYYY-MM-DD.md`.
   The weekly send is a 5-minute copy-paste, not a writing task.
4. **Direct sponsorships** — [`/advertise`](app/advertise/page.tsx) is a self-serve
   pitch page (audience, coverage map, placement menu; contact email from
   `SPONSOR_CONTACT_EMAIL`). "Featured Partner" cards render on matching city and
   best-of pages from `data/sponsors.json` (empty at launch = hidden site-wide).
   Five local sponsors at $200–500/mo beats AdSense until ~100k pageviews.
5. **Analytics** — GA4 via `NEXT_PUBLIC_GA_ID`, loaded with `next/script`
   `afterInteractive`. **Set this at launch**: Mediavine/Raptive applications
   require GA history.

### REVENUE ROADMAP

| Milestone | Actions |
|-----------|---------|
| **Launch** (~30 min total) | Set `NEXT_PUBLIC_GA_ID`; wire `NEWSLETTER_ACTION_URL` to a free ESP; sign up for Viator + GetYourGuide and set affiliate IDs; apply to AdSense. |
| **10k pageviews/mo** | Pitch 3–5 local businesses using `/advertise`; fill `data/sponsors.json`; set `SPONSOR_CONTACT_EMAIL`. |
| **50k sessions/mo** | Apply to Mediavine. On acceptance: swap AdSlot internals to their loader, flip `AD_DENSITY=scale`, replace `ads.txt`. |
| **100k+ pageviews/mo** | Move to Raptive; sell newsletter presenting sponsorships against the email list. |

---

## Dormant automation (free APIs only)

### Event refresh (`.github/workflows/refresh-events.yml`)

Twice-weekly cron + manual dispatch. The first step checks for the
`TICKETMASTER_KEY` repo secret and **exits 0 cleanly ("dormant") when absent** — the
Actions tab never shows red before activation.

**Activate:** get a free key (no billing account) at
[developer.ticketmaster.com](https://developer.ticketmaster.com), add it as a repo
secret named `TICKETMASTER_KEY`. The script (`scripts/ingest-events.mjs`) pulls DFW
events from the **Ticketmaster Discovery API only** (Eventbrite is deliberately
excluded — its public event-search API was discontinued), normalizes to the schema
in [`data/SCHEMAS.md`](data/SCHEMAS.md), geo-maps venues to the nearest city,
classifies vibes by keyword, dedupes, expires past-dated events, **always preserves
`evergreen: true` entries**, and validates JSON + minimum counts before writing. It
commits only on change; the push triggers a Vercel rebuild. Additional free sources
plug in by appending to the `FETCHERS` array.

### Newsletter drafting (`.github/workflows/draft-newsletter.yml`)

Friday-morning cron, same dormant pattern: set the repo **variable**
`NEWSLETTER_DRAFT_ENABLED=true` to activate. Drafts commit to `/newsletters/`.

---

## SEO / AEO / GEO architecture

- **Every route statically generated** with unique `generateMetadata` (title,
  description, canonical, OpenGraph, Twitter); title patterns differ per page type;
  zero duplicate titles (verified at build).
- **`sitemap.xml` + `robots.txt`** via App Router conventions, computed from the
  same predicates as `generateStaticParams` — Session 2 pages join automatically.
  robots.txt explicitly **allows GPTBot, OAI-SearchBot, ClaudeBot, Claude-Web,
  PerplexityBot, Google-Extended, Bingbot**.
- **`/llms.txt`** generated at build time: site description, content categories,
  highest-value hubs.
- **Server-rendered JSON-LD:** `Event` on event pages; `ItemList` (with
  `LocalBusiness` entries — never a fabricated `aggregateRating`) on best-of and
  city pages; `WebSite` + `Organization` on the homepage; `BreadcrumbList`
  everywhere interior, matched by visible breadcrumbs; `FAQPage` on city/best-of
  pages backed by visible FAQ sections.
- **Extractable answer blocks:** every city, best-of, and vibe page opens with a
  40–60 word direct answer under the H1, generated from the page's actual data
  (`lib/seo.ts`) so it can never contradict the content.
- **E-E-A-T:** `/about` establishes the publication (mission, coverage, cadence,
  standards); every best-of page carries a visible "How we choose" blurb linking to
  it; a consistent `Organization` entity (with `sameAs` placeholder array) appears
  across all JSON-LD.
- **Sparse-data guarantee:** no page ever renders empty. Cities with zero direct
  events get a "Near {City}" module (closest in-zone events by haversine distance,
  metro-wide fallback for zones with no events yet). Best-of pages publish only at
  ≥5 places; nearby cities link to the closest available list instead of thin pages.
- Year in best-of titles is computed at build time; visible "Last updated" dates
  come from real data timestamps.

## Session 2 handoff

Session 2 is a **data-only drop-in** — all routes, components, internal-link
modules, sitemap and llms.txt logic are already built and tested against fake data:

1. Populate `data/places.json` following [`data/SCHEMAS.md`](data/SCHEMAS.md).
   Rules: array order = ranking; a `/best/[category]/[city]` page publishes only
   when a city+category pair has **≥5** places; hubs, homepage nav, "Best of {City}"
   modules, FAQ answers, sitemap and llms.txt entries all appear automatically.
2. Populate `data/leagues.json`. `/sports-leagues` and `/sports-leagues/[city]`
   publish automatically; league callouts join city pages and the newsletter draft.
3. Commit, push, let Vercel rebuild. **Zero code changes.**

Verified in Session 1: injecting 6 test places + 1 league + 1 sponsor produced the
hub, city list, league pages, sponsor cards, and sitemap/llms.txt entries; removing
them cleaned every artifact and restored the 258-route baseline.

## Project map

```
data/            cities, events, categories (populated) · places, leagues, sponsors (Session 2) · SCHEMAS.md
lib/             data access, geo/haversine fallbacks, SEO/JSON-LD builders, outbound-link affiliates, ad config
components/      chrome, cards, ad zones A–D, FAQ, newsletter, sponsors, weekend-guide client island
app/             all routes (App Router) + sitemap.ts, robots.ts, llms.txt route
scripts/         ingest-events.mjs (Ticketmaster, dormant) · draft-newsletter.mjs
.github/         refresh-events.yml, draft-newsletter.yml (both dormant-without-config)
```
