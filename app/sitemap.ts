import type { MetadataRoute } from "next";
import {
  bestOfCitySlugs,
  categories,
  cities,
  events,
  latestUpdate,
  leagueCitySlugs,
  leagues,
  VIBES,
} from "@/lib/data";
import { cityVibeHasContent } from "@/lib/geo";
import { absoluteUrl } from "@/lib/site";

/**
 * Dynamically covers every generated route by reusing the exact same
 * predicates as each route's generateStaticParams — Session 2 data drops
 * (places, leagues) join the sitemap automatically on the next build.
 */
export default function sitemap(): MetadataRoute.Sitemap {
  const dataDate = new Date(latestUpdate(events));
  const entries: MetadataRoute.Sitemap = [];

  entries.push(
    { url: absoluteUrl("/"), lastModified: dataDate, changeFrequency: "daily", priority: 1 },
    { url: absoluteUrl("/weekend-guide"), lastModified: dataDate, changeFrequency: "daily", priority: 0.9 },
    { url: absoluteUrl("/about"), changeFrequency: "monthly", priority: 0.4 },
    { url: absoluteUrl("/advertise"), changeFrequency: "monthly", priority: 0.3 }
  );

  for (const city of cities) {
    entries.push({
      url: absoluteUrl(`/things-to-do/${city.slug}`),
      lastModified: dataDate,
      changeFrequency: "weekly",
      priority: 0.8,
    });
    for (const vibe of VIBES) {
      if (cityVibeHasContent(city, vibe.name)) {
        entries.push({
          url: absoluteUrl(`/things-to-do/${city.slug}/${vibe.slug}`),
          lastModified: dataDate,
          changeFrequency: "weekly",
          priority: 0.6,
        });
      }
    }
  }

  for (const event of events) {
    entries.push({
      url: absoluteUrl(`/events/${event.slug}`),
      lastModified: new Date(event.lastUpdated),
      changeFrequency: "weekly",
      priority: 0.7,
    });
  }

  for (const vibe of VIBES) {
    entries.push({
      url: absoluteUrl(`/vibes/${vibe.slug}`),
      lastModified: dataDate,
      changeFrequency: "weekly",
      priority: 0.7,
    });
  }

  for (const category of categories) {
    const citySlugs = bestOfCitySlugs(category.slug);
    if (citySlugs.length === 0) continue;
    entries.push({
      url: absoluteUrl(`/best/${category.slug}`),
      changeFrequency: "weekly",
      priority: 0.8,
    });
    for (const citySlug of citySlugs) {
      entries.push({
        url: absoluteUrl(`/best/${category.slug}/${citySlug}`),
        changeFrequency: "weekly",
        priority: 0.8,
      });
    }
  }

  if (leagues.length > 0) {
    entries.push({
      url: absoluteUrl("/sports-leagues"),
      changeFrequency: "monthly",
      priority: 0.6,
    });
    for (const citySlug of leagueCitySlugs()) {
      entries.push({
        url: absoluteUrl(`/sports-leagues/${citySlug}`),
        changeFrequency: "monthly",
        priority: 0.5,
      });
    }
  }

  return entries;
}
