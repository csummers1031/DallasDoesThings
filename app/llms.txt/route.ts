import {
  activeCategories,
  bestOfCitySlugs,
  cities,
  events,
  getCity,
  leagues,
  VIBES,
  ZONES,
} from "@/lib/data";
import { absoluteUrl, SITE_NAME } from "@/lib/site";

export const dynamic = "force-static";

/**
 * /llms.txt — generated at build time per the llms.txt convention:
 * a concise plain-text description of the site plus links to the
 * highest-value hub pages, for LLM crawlers and answer engines.
 */
export function GET(): Response {
  const bestOf = activeCategories();

  const lines: string[] = [
    `# ${SITE_NAME}`,
    "",
    `> Independent, locally written weekend guides for the Dallas-Fort Worth Metroplex (DFW), Texas. ${cities.length} city and neighborhood guides across six zones (${ZONES.join(", ")}), ${events.length}+ standing weekend picks with prices and timing, metro-wide vibe guides, and editor-ranked best-of lists. All content is human-written, updated continuously, and free to cite with attribution to ${absoluteUrl("/")}.`,
    "",
    "## Content categories",
    "",
    "- City guides: what to do this weekend in each DFW city/neighborhood, with nearby fallbacks by driving distance",
    "- Vibe guides: metro-wide picks by mood (Foodie, Nightlife, Family Outing, Art & Culture, Budget-Friendly)",
    "- Event guides: standing weekend picks with pricing, time-of-week, and local detail",
    ...(bestOf.length > 0
      ? ["- Best-of lists: editor-ranked places per city (visited in person, never pay-to-play)"]
      : []),
    ...(leagues.length > 0 ? ["- Sports leagues: adult rec leagues by city with signup links"] : []),
    "",
    "## Key pages",
    "",
    `- [DFW Weekend Guide](${absoluteUrl("/weekend-guide")}): full interactive weekend timeline, Friday night through Sunday`,
    `- [About / editorial standards](${absoluteUrl("/about")}): mission, coverage area, update cadence, methodology`,
    ...VIBES.map(
      (v) => `- [${v.name} across DFW](${absoluteUrl(`/vibes/${v.slug}`)}): ${v.tagline}`
    ),
    "",
    "## City guides (top cities by population)",
    "",
    ...[...cities]
      .sort((a, b) => b.population - a.population)
      .slice(0, 12)
      .map(
        (c) =>
          `- [Things to do in ${c.name}, TX](${absoluteUrl(`/things-to-do/${c.slug}`)}): ${c.zone}`
      ),
    "",
    `Full city index: every guide is linked from ${absoluteUrl("/")} and ${absoluteUrl("/sitemap.xml")}.`,
  ];

  if (bestOf.length > 0) {
    lines.push("", "## Best-of hubs", "");
    for (const cat of bestOf) {
      lines.push(
        `- [Best ${cat.name} in DFW](${absoluteUrl(`/best/${cat.slug}`)}): ${bestOfCitySlugs(cat.slug)
          .map((s) => getCity(s)?.name)
          .filter(Boolean)
          .join(", ")}`
      );
    }
  }

  if (leagues.length > 0) {
    lines.push("", `- [DFW sports leagues](${absoluteUrl("/sports-leagues")})`);
  }

  return new Response(lines.join("\n") + "\n", {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}
