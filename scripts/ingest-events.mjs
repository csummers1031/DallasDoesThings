#!/usr/bin/env node
/**
 * Dormant event ingestion — Ticketmaster Discovery API ONLY.
 *
 * Free API key, no billing account required: https://developer.ticketmaster.com
 * (Eventbrite is deliberately NOT used; its public event-search API was
 * discontinued.)
 *
 * Behavior:
 *  - No TICKETMASTER_KEY in env -> exits 0 with a "dormant" message.
 *  - Fetches upcoming DFW events, normalizes to the event schema in
 *    data/SCHEMAS.md, geo-maps venues to the nearest city, classifies vibes
 *    by keyword, dedupes, and expires past-dated events.
 *  - ALWAYS preserves `evergreen: true` entries verbatim.
 *  - Validates JSON and minimum counts before writing; refuses bad writes.
 *
 * Plug-in fetcher architecture: add future free sources by appending an
 * async function to FETCHERS that resolves to an array of normalized events.
 */

import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const EVENTS_PATH = path.join(ROOT, "data", "events.json");
const CITIES_PATH = path.join(ROOT, "data", "cities.json");

const MIN_EVENT_COUNT = 20; // never write fewer than the evergreen floor
const DFW_BOUNDS = { latMin: 32.0, latMax: 33.6, lngMin: -98.0, lngMax: -96.0 };
const MAX_CITY_DISTANCE_KM = 30; // drop events we can't map to a known city

const VIBE_KEYWORDS = [
  { vibe: "Family Outing", words: ["family", "kids", "disney", "circus", "rodeo", "fair", "zoo", "monster jam", "ice show", "sesame"] },
  { vibe: "Art & Culture", words: ["museum", "gallery", "symphony", "orchestra", "ballet", "opera", "theatre", "theater", "broadway", "exhibit", "art"] },
  { vibe: "Foodie", words: ["food", "tasting", "wine", "beer fest", "bbq", "culinary", "brunch", "taco"] },
  { vibe: "Budget-Friendly", words: ["free", "market", "festival", "parade", "community"] },
  // Default bucket for concerts, comedy, and late shows.
  { vibe: "Nightlife", words: ["concert", "tour", "live", "comedy", "dj", "club"] },
];

function haversineKm(a, b) {
  const R = 6371;
  const dLat = ((b.lat - a.lat) * Math.PI) / 180;
  const dLng = ((b.lng - a.lng) * Math.PI) / 180;
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((a.lat * Math.PI) / 180) *
      Math.cos((b.lat * Math.PI) / 180) *
      Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

function slugify(text) {
  return text
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

function classifyVibe(title, classification) {
  const haystack = `${title} ${classification}`.toLowerCase();
  for (const { vibe, words } of VIBE_KEYWORDS) {
    if (words.some((w) => haystack.includes(w))) return vibe;
  }
  return "Nightlife";
}

function classifyTimeSlot(isoDate) {
  const date = new Date(isoDate);
  // Ticketmaster returns venue-local datetimes; treat as local wall clock.
  const day = date.getDay();
  const hour = date.getHours();
  if (day === 5) return "friday_night";
  if (day === 0) return "sunday";
  if (day === 6) {
    if (hour < 12) return "sat_morning";
    if (hour < 17) return "sat_afternoon";
    return "sat_night";
  }
  // Weeknight events map to the nearest weekend-adjacent block.
  return hour >= 17 ? "friday_night" : "sat_afternoon";
}

function classifyPriceRange(priceRanges) {
  const min = priceRanges?.[0]?.min;
  if (typeof min !== "number") return "$$";
  if (min <= 15) return "$";
  if (min <= 40) return "$$";
  if (min <= 90) return "$$$";
  return "$$$$";
}

function nearestCity(cities, point) {
  let best = null;
  for (const city of cities) {
    const d = haversineKm(city, point);
    if (!best || d < best.d) best = { city, d };
  }
  return best && best.d <= MAX_CITY_DISTANCE_KM ? best.city : null;
}

/** Fetcher: Ticketmaster Discovery API (the only launch source). */
async function fetchTicketmaster({ apiKey, cities }) {
  const today = new Date().toISOString().slice(0, 19) + "Z";
  const results = [];
  let page = 0;
  const size = 100;
  const maxPages = 3; // 300 events is plenty per refresh

  while (page < maxPages) {
    const url = new URL("https://app.ticketmaster.com/discovery/v2/events.json");
    url.searchParams.set("apikey", apiKey);
    url.searchParams.set("dmaId", "222"); // Dallas-Fort Worth DMA
    url.searchParams.set("startDateTime", today);
    url.searchParams.set("size", String(size));
    url.searchParams.set("page", String(page));
    url.searchParams.set("sort", "date,asc");

    const res = await fetch(url);
    if (!res.ok) {
      throw new Error(`Ticketmaster HTTP ${res.status}: ${await res.text()}`);
    }
    const body = await res.json();
    const events = body?._embedded?.events ?? [];
    if (events.length === 0) break;

    for (const ev of events) {
      const venue = ev._embedded?.venues?.[0];
      const lat = Number(venue?.location?.latitude);
      const lng = Number(venue?.location?.longitude);
      if (!Number.isFinite(lat) || !Number.isFinite(lng) || lat === 0 || lng === 0) continue;
      if (
        lat < DFW_BOUNDS.latMin || lat > DFW_BOUNDS.latMax ||
        lng < DFW_BOUNDS.lngMin || lng > DFW_BOUNDS.lngMax
      ) continue;

      const city = nearestCity(cities, { lat, lng });
      if (!city) continue;

      const startDate = ev.dates?.start?.dateTime ?? ev.dates?.start?.localDate;
      if (!startDate) continue;

      const classification = [
        ev.classifications?.[0]?.segment?.name,
        ev.classifications?.[0]?.genre?.name,
      ]
        .filter(Boolean)
        .join(" ");

      const venueName = venue?.name ?? city.name;
      results.push({
        id: `tm-${ev.id}`,
        slug: `${slugify(ev.name)}-${ev.id.toLowerCase()}`,
        title: ev.name,
        zone: city.zone,
        citySlug: city.slug,
        vibe: classifyVibe(ev.name, classification),
        timeSlot: classifyTimeSlot(startDate),
        priceRange: classifyPriceRange(ev.priceRanges),
        description: `${ev.name} at ${venueName} in ${city.name}. ${
          classification ? `${classification} event. ` : ""
        }Doors and details on the ticket page — dates, prices, and availability change, so confirm before you go.`,
        lat,
        lng,
        evergreen: false,
        sourceUrl: ev.url ?? null,
        lastUpdated: new Date().toISOString().slice(0, 10),
        startDate,
      });
    }

    const totalPages = body?.page?.totalPages ?? 1;
    page += 1;
    if (page >= totalPages) break;
  }
  return results;
}

/** Plug-in registry: add future free sources here. */
const FETCHERS = [fetchTicketmaster];

function validateEvent(ev, citySlugs) {
  return (
    typeof ev.id === "string" && ev.id.length > 0 &&
    typeof ev.slug === "string" && ev.slug.length > 0 &&
    typeof ev.title === "string" && ev.title.length > 0 &&
    citySlugs.has(ev.citySlug) &&
    Number.isFinite(ev.lat) && ev.lat !== 0 &&
    Number.isFinite(ev.lng) && ev.lng !== 0 &&
    ["$", "$$", "$$$", "$$$$"].includes(ev.priceRange) &&
    ["friday_night", "sat_morning", "sat_afternoon", "sat_night", "sunday"].includes(ev.timeSlot) &&
    ["Foodie", "Nightlife", "Family Outing", "Art & Culture", "Budget-Friendly"].includes(ev.vibe)
  );
}

async function main() {
  const apiKey = process.env.TICKETMASTER_KEY;
  if (!apiKey) {
    console.log("ingest-events: dormant, no TICKETMASTER_KEY configured. Exiting cleanly.");
    process.exit(0);
  }

  const cities = JSON.parse(await readFile(CITIES_PATH, "utf8"));
  const existing = JSON.parse(await readFile(EVENTS_PATH, "utf8"));
  if (!Array.isArray(existing)) throw new Error("events.json is not an array");
  const citySlugs = new Set(cities.map((c) => c.slug));

  // Evergreen entries are ALWAYS preserved verbatim.
  const evergreen = existing.filter((e) => e.evergreen === true);

  // Expire past-dated ingested events from the previous run.
  const now = new Date();
  const keptIngested = existing.filter(
    (e) => e.evergreen !== true && e.startDate && new Date(e.startDate) >= now
  );

  let fetched = [];
  for (const fetcher of FETCHERS) {
    try {
      const batch = await fetcher({ apiKey, cities });
      console.log(`ingest-events: ${fetcher.name} returned ${batch.length} events`);
      fetched.push(...batch);
    } catch (err) {
      console.error(`ingest-events: ${fetcher.name} failed: ${err.message}`);
    }
  }

  // Dedupe: by id, then by title+startDate (case-insensitive) across sources,
  // never colliding with an evergreen slug.
  const seenIds = new Set(evergreen.map((e) => e.id));
  const seenSlugs = new Set(evergreen.map((e) => e.slug));
  const seenKeys = new Set(
    evergreen.map((e) => `${e.title.toLowerCase()}|${e.startDate ?? ""}`)
  );
  const merged = [...evergreen];

  for (const ev of [...keptIngested, ...fetched]) {
    const key = `${ev.title.toLowerCase()}|${ev.startDate ?? ""}`;
    if (seenIds.has(ev.id) || seenSlugs.has(ev.slug) || seenKeys.has(key)) continue;
    if (!validateEvent(ev, citySlugs)) {
      console.warn(`ingest-events: dropping invalid event ${ev.id ?? "?"} (${ev.title ?? "?"})`);
      continue;
    }
    seenIds.add(ev.id);
    seenSlugs.add(ev.slug);
    seenKeys.add(key);
    merged.push(ev);
  }

  // Final validation before writing.
  if (merged.length < MIN_EVENT_COUNT) {
    throw new Error(
      `ingest-events: refusing to write ${merged.length} events (< ${MIN_EVENT_COUNT} minimum)`
    );
  }
  const roundTrip = JSON.parse(JSON.stringify(merged));
  if (!Array.isArray(roundTrip)) throw new Error("ingest-events: serialization check failed");

  await writeFile(EVENTS_PATH, JSON.stringify(merged, null, 2) + "\n", "utf8");
  console.log(
    `ingest-events: wrote ${merged.length} events (${evergreen.length} evergreen, ${merged.length - evergreen.length} ingested).`
  );
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
