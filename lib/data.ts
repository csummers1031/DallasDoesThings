import citiesJson from "@/data/cities.json";
import eventsJson from "@/data/events.json";
import categoriesJson from "@/data/categories.json";
import placesJson from "@/data/places.json";
import leaguesJson from "@/data/leagues.json";
import sponsorsJson from "@/data/sponsors.json";
import type {
  City,
  Event,
  Category,
  Place,
  League,
  Sponsor,
  Vibe,
  VibeInfo,
  TimeSlot,
  TimeSlotInfo,
  Zone,
} from "./types";

export const cities = citiesJson as City[];
export const events = eventsJson as Event[];
export const categories = categoriesJson as Category[];
export const places = placesJson as Place[];
export const leagues = leaguesJson as League[];
export const sponsors = sponsorsJson as Sponsor[];

export const ZONES: Zone[] = [
  "Dallas Core",
  "Fort Worth",
  "North Suburbs",
  "Mid-Cities",
  "East Metro",
  "South Metro",
];

export const VIBES: VibeInfo[] = [
  { slug: "foodie", name: "Foodie", tagline: "Where DFW actually eats" },
  { slug: "nightlife", name: "Nightlife", tagline: "After-dark plans, sorted" },
  { slug: "family-outing", name: "Family Outing", tagline: "Wins for every age" },
  { slug: "art-culture", name: "Art & Culture", tagline: "Museums, murals, music" },
  { slug: "budget-friendly", name: "Budget-Friendly", tagline: "Big weekends, small tabs" },
];

export const TIME_SLOTS: TimeSlotInfo[] = [
  { slug: "friday_night", label: "Friday Night Kickoff", order: 1 },
  { slug: "sat_morning", label: "Saturday Morning", order: 2 },
  { slug: "sat_afternoon", label: "Saturday Afternoon", order: 3 },
  { slug: "sat_night", label: "Saturday Night Lights", order: 4 },
  { slug: "sunday", label: "Sunday Brunch & Wind-down", order: 5 },
];

export function getCity(slug: string): City | undefined {
  return cities.find((c) => c.slug === slug);
}

export function getEvent(slug: string): Event | undefined {
  return events.find((e) => e.slug === slug);
}

export function getCategory(slug: string): Category | undefined {
  return categories.find((c) => c.slug === slug);
}

export function getVibeInfo(slug: string): VibeInfo | undefined {
  return VIBES.find((v) => v.slug === slug);
}

export function vibeSlug(vibe: Vibe): string {
  const info = VIBES.find((v) => v.name === vibe);
  return info ? info.slug : vibe.toLowerCase().replace(/[^a-z0-9]+/g, "-");
}

export function timeSlotLabel(slot: TimeSlot): string {
  const info = TIME_SLOTS.find((t) => t.slug === slot);
  return info ? info.label : slot;
}

export function eventsForCity(citySlug: string): Event[] {
  return events.filter((e) => e.citySlug === citySlug);
}

export function eventsForVibe(vibe: Vibe): Event[] {
  return events.filter((e) => e.vibe === vibe);
}

export function citiesInZone(zone: Zone): City[] {
  return cities.filter((c) => c.zone === zone);
}

export function placesFor(categorySlug: string, citySlug: string): Place[] {
  return places.filter(
    (p) => p.category === categorySlug && p.citySlug === citySlug
  );
}

/** Minimum list size before a best-of page is allowed to publish. */
export const BEST_OF_MIN_PLACES = 5;

/** City slugs that have a publishable list for the given category. */
export function bestOfCitySlugs(categorySlug: string): string[] {
  const counts = new Map<string, number>();
  for (const p of places) {
    if (p.category !== categorySlug) continue;
    counts.set(p.citySlug, (counts.get(p.citySlug) ?? 0) + 1);
  }
  return [...counts.entries()]
    .filter(([, n]) => n >= BEST_OF_MIN_PLACES)
    .map(([slug]) => slug)
    .filter((slug) => getCity(slug) !== undefined);
}

/** Categories that have at least one publishable city list. */
export function activeCategories(): Category[] {
  return categories.filter((c) => bestOfCitySlugs(c.slug).length > 0);
}

/** Categories with a publishable list for one specific city. */
export function categoriesForCity(citySlug: string): Category[] {
  return categories.filter((c) => bestOfCitySlugs(c.slug).includes(citySlug));
}

export function leaguesForCity(citySlug: string): League[] {
  return leagues.filter((l) => l.citySlug === citySlug);
}

/** City slugs that have at least one league (and exist in cities.json). */
export function leagueCitySlugs(): string[] {
  return [...new Set(leagues.map((l) => l.citySlug))].filter(
    (slug) => getCity(slug) !== undefined
  );
}

export function sponsorsForCity(citySlug: string): Sponsor[] {
  return sponsors.filter((s) => s.citySlugs.includes(citySlug));
}

export function sponsorsForCategory(categorySlug: string): Sponsor[] {
  return sponsors.filter((s) => s.categorySlugs.includes(categorySlug));
}

/**
 * Most recent lastUpdated date across a set of events/places — used for the
 * visible "Last updated" stamp so it always reflects real data changes.
 */
export function latestUpdate(items: { lastUpdated: string }[]): string {
  if (items.length === 0) return new Date().toISOString().slice(0, 10);
  return items.reduce(
    (max, i) => (i.lastUpdated > max ? i.lastUpdated : max),
    items[0].lastUpdated
  );
}

export function formatDate(iso: string): string {
  const [y, m, d] = iso.split("-").map(Number);
  const date = new Date(Date.UTC(y, m - 1, d));
  return date.toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
    timeZone: "UTC",
  });
}
