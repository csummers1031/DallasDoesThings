import type { City, Event, Vibe } from "./types";
import { cities, events, eventsForCity } from "./data";

interface LatLng {
  lat: number;
  lng: number;
}

export function haversineKm(a: LatLng, b: LatLng): number {
  const R = 6371;
  const dLat = ((b.lat - a.lat) * Math.PI) / 180;
  const dLng = ((b.lng - a.lng) * Math.PI) / 180;
  const la1 = (a.lat * Math.PI) / 180;
  const la2 = (b.lat * Math.PI) / 180;
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(la1) * Math.cos(la2) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

/** Nearby cities in the same zone, closest first. */
export function nearbyCities(city: City, limit = 6): City[] {
  return cities
    .filter((c) => c.slug !== city.slug && c.zone === city.zone)
    .map((c) => ({ c, d: haversineKm(city, c) }))
    .sort((a, b) => a.d - b.d)
    .slice(0, limit)
    .map(({ c }) => c);
}

export interface NearbyEvent {
  event: Event;
  distanceKm: number;
}

/**
 * Fallback events for a city with sparse direct coverage.
 * Tier 1: events hosted by other cities in the same zone, by distance.
 * Tier 2 (only if tier 1 is empty — e.g. South Metro at launch): closest
 * events metro-wide, so no city page can ever render empty.
 */
export function nearbyEventsFor(
  city: City,
  opts: { vibe?: Vibe; limit?: number } = {}
): NearbyEvent[] {
  const limit = opts.limit ?? 6;
  const pool = events.filter(
    (e) =>
      e.citySlug !== city.slug && (opts.vibe === undefined || e.vibe === opts.vibe)
  );
  const rank = (list: Event[]) =>
    list
      .map((e) => ({ event: e, distanceKm: haversineKm(city, e) }))
      .sort((a, b) => a.distanceKm - b.distanceKm)
      .slice(0, limit);

  const inZone = rank(pool.filter((e) => e.zone === city.zone));
  if (inZone.length > 0) return inZone;
  return rank(pool);
}

/**
 * Whether a /things-to-do/[city]/[vibe] page is allowed to exist: at least one
 * direct event, or a nearby event of that vibe within maxKm.
 */
export function cityVibeHasContent(
  city: City,
  vibe: Vibe,
  maxKm = 30
): boolean {
  if (eventsForCity(city.slug).some((e) => e.vibe === vibe)) return true;
  return nearbyEventsFor(city, { vibe, limit: 1 }).some(
    (n) => n.distanceKm <= maxKm
  );
}

/**
 * For a city with no publishable best-of list in a category: the closest
 * cities that DO have one, so we link instead of publishing a thin page.
 */
export function closestCitiesWithList(
  city: City,
  qualifyingSlugs: string[],
  limit = 3
): City[] {
  return qualifyingSlugs
    .filter((slug) => slug !== city.slug)
    .map((slug) => cities.find((c) => c.slug === slug))
    .filter((c): c is City => c !== undefined)
    .map((c) => ({ c, d: haversineKm(city, c) }))
    .sort((a, b) => a.d - b.d)
    .slice(0, limit)
    .map(({ c }) => c);
}
