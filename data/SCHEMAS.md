# Data Schemas

All site content lives in versioned JSON files in this directory. No database, no CMS.
Every route reads these files at build time via `lib/data.ts`; committing new data and
rebuilding is the entire publishing workflow.

## `cities.json` — populated (Session 1)

```jsonc
{
  "slug": "plano",            // URL-safe unique id, used in /things-to-do/[city]
  "name": "Plano",            // Display name
  "zone": "North Suburbs",    // One of: "Dallas Core" | "Fort Worth" | "North Suburbs" | "Mid-Cities" | "East Metro" | "South Metro"
  "lat": 33.02,               // Approximate centroid latitude (never 0)
  "lng": -96.699,             // Approximate centroid longitude (never 0)
  "population": 290000,       // Approximate population, used for ordering/context
  "blurb": "Two to three unique, locally specific sentences. Never templated."
}
```

## `events.json` — populated (Session 1), refreshed by `scripts/ingest-events.mjs`

```jsonc
{
  "id": "evt-legacy-west-patio-dining", // Stable unique id ("evt-" + slug for evergreen; "tm-" + source id for ingested)
  "slug": "legacy-west-patio-dining",   // URL-safe unique id, used in /events/[slug]
  "title": "Legacy West Patio Dining",
  "zone": "North Suburbs",              // Must match the zone of citySlug's city
  "citySlug": "plano",                  // Must exist in cities.json
  "vibe": "Foodie",                     // One of: "Foodie" | "Nightlife" | "Family Outing" | "Art & Culture" | "Budget-Friendly"
  "timeSlot": "sat_night",              // One of: "friday_night" | "sat_morning" | "sat_afternoon" | "sat_night" | "sunday"
  "priceRange": "$$$$",                 // "$" | "$$" | "$$$" | "$$$$"
  "description": "60-100 words of specific local text written for humans first.",
  "lat": 33.0791,                       // Venue latitude (never 0)
  "lng": -96.8251,                      // Venue longitude (never 0)
  "evergreen": true,                    // true = permanent editorial entry, NEVER removed by the ingest script
  "sourceUrl": null,                    // Outbound ticket/info URL (string) or null; routed through buildOutboundLink()
  "lastUpdated": "2026-07-11",          // ISO date (YYYY-MM-DD)
  "startDate": "2026-08-01T19:30:00"    // OPTIONAL, ingested events only: ISO datetime; absent on evergreen entries
}
```

## `categories.json` — populated (Session 1)

```jsonc
{
  "slug": "best-restaurants",   // Used in /best/[category] and /best/[category]/[city]
  "name": "Restaurants",        // Display name ("The N Best Restaurants in ...")
  "pluralNoun": "restaurants",  // Lowercase noun for prose and FAQ generation
  "introPattern": "Sentence template. Tokens: {count} -> number of places, {city} -> city display name."
}
```

## `places.json` — EMPTY ARRAY until Session 2 (data-only drop-in)

Best-of routes (`/best/[category]/[city]`) generate ONLY for city+category pairs with
**≥ 5** places. Below that threshold nothing renders and no thin page is published.
Commit places and rebuild — no code changes required.

```jsonc
{
  "slug": "pecan-lodge",              // URL-safe unique id
  "name": "Pecan Lodge",
  "citySlug": "deep-ellum",           // Must exist in cities.json
  "category": "best-restaurants",     // Must exist in categories.json
  "priceLevel": "$$",                 // "$" | "$$" | "$$$" | "$$$$"
  "neighborhood": "Deep Ellum",       // Free-text sub-area label
  "address": "2702 Main St, Dallas, TX 75226",
  "lat": 32.7841,                     // Never 0
  "lng": -96.7833,                    // Never 0
  "editorialNote": "1-3 sentences of first-hand editorial judgment: what to order, when to go, why it made the list.",
  "lastUpdated": "2026-07-11"         // ISO date (YYYY-MM-DD)
}
```

Ranking: places render in array order within a city+category pair — put the best first.

## `leagues.json` — EMPTY ARRAY until Session 2 (data-only drop-in)

`/sports-leagues` and `/sports-leagues/[city]` generate only when at least one league exists.

```jsonc
{
  "name": "Dallas Sport & Social Sand Volleyball",
  "sport": "Volleyball",              // Display sport name; also used for grouping
  "citySlug": "lower-greenville",     // Must exist in cities.json
  "seasonality": "Spring, Summer, Fall", // Free text, e.g. "Year-round"
  "skillLevel": "All levels",         // Free text, e.g. "Rec", "Intermediate", "Competitive"
  "signupUrl": "https://example.com/signup", // Routed through buildOutboundLink()
  "priceRange": "$$",                 // "$" | "$$" | "$$$" | "$$$$"
  "description": "1-3 sentences: format, night of week, where games are played."
}
```

## `sponsors.json` — EMPTY ARRAY until sold (direct sponsorship infrastructure)

"Featured Partner" cards render on matching city and best-of pages only while this
file has entries. Empty array = every sponsor module hides site-wide.

```jsonc
{
  "slug": "example-hvac",
  "name": "Example HVAC Co.",
  "tagline": "One short value sentence shown on the card.",
  "url": "https://example.com",        // Outbound link (rel=sponsored is applied by the component)
  "citySlugs": ["plano", "frisco"],    // Cities whose pages show this card ([] = none)
  "categorySlugs": ["best-patios"],    // Best-of categories whose pages show this card ([] = none)
  "badge": "Featured Partner"          // Card label, e.g. "Featured Partner" | "Neighborhood Sponsor"
}
```

## Validation rules (enforced by `scripts/ingest-events.mjs` before any write)

- JSON must parse and be an array.
- Every event `citySlug` must resolve to a city; unresolvable events are dropped, not guessed.
- Coordinates must be non-zero numbers inside a DFW bounding box (32.0–33.6 lat, -98.0 – -96.0 lng).
- Past-dated (non-evergreen) events are expired and removed.
- `evergreen: true` entries are ALWAYS preserved verbatim.
- Minimum count: the script refuses to write a file with fewer than 20 events (the evergreen floor).
