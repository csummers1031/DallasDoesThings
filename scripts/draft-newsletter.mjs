#!/usr/bin/env node
/**
 * Newsletter auto-drafting: assembles a ready-to-send "This Weekend in DFW"
 * digest in markdown from data/events.json (top picks by zone, one best-of
 * feature, one league callout) and writes it to /newsletters/YYYY-MM-DD.md.
 *
 * Zero external calls, zero keys. Run manually (`npm run newsletter`) or via
 * the Friday-morning GitHub Action. The weekly send becomes a 5-minute
 * copy-paste into your ESP, not a writing task.
 *
 * Usage: node scripts/draft-newsletter.mjs [--date YYYY-MM-DD]
 */

import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL ?? "https://dallasdoesthings.com").replace(/\/$/, "");

const ZONES = ["Dallas Core", "Fort Worth", "North Suburbs", "Mid-Cities", "East Metro", "South Metro"];
const TIME_SLOT_LABELS = {
  friday_night: "Friday night",
  sat_morning: "Saturday morning",
  sat_afternoon: "Saturday afternoon",
  sat_night: "Saturday night",
  sunday: "Sunday",
};

function argDate() {
  const idx = process.argv.indexOf("--date");
  if (idx !== -1 && process.argv[idx + 1]) return process.argv[idx + 1];
  return new Date().toISOString().slice(0, 10);
}

async function readJson(rel) {
  return JSON.parse(await readFile(path.join(ROOT, "data", rel), "utf8"));
}

/** Deterministic per-date index so each week rotates picks without RNG state. */
function weeklyIndex(dateStr, length) {
  if (length === 0) return 0;
  const dayOfYear = Math.floor(
    (Date.parse(dateStr) - Date.parse(`${dateStr.slice(0, 4)}-01-01`)) / 86400000
  );
  return Math.floor(dayOfYear / 7) % length;
}

async function main() {
  const date = argDate();
  const [events, cities, places, leagues, categories] = await Promise.all([
    readJson("events.json"),
    readJson("cities.json"),
    readJson("places.json"),
    readJson("leagues.json"),
    readJson("categories.json"),
  ]);
  const cityName = (slug) => cities.find((c) => c.slug === slug)?.name ?? slug;

  const lines = [
    `# This Weekend in DFW — ${date}`,
    "",
    `*Drafted automatically from the live site data. Trim, add a personal intro, and send.*`,
    "",
    `Read everything on the site: ${SITE_URL}/weekend-guide`,
    "",
    "## Top picks by zone",
    "",
  ];

  for (const zone of ZONES) {
    const zoneEvents = events.filter((e) => e.zone === zone);
    if (zoneEvents.length === 0) continue;
    const rotate = weeklyIndex(date, zoneEvents.length);
    const picks = [...zoneEvents.slice(rotate), ...zoneEvents.slice(0, rotate)].slice(0, 2);
    lines.push(`### ${zone}`, "");
    for (const e of picks) {
      lines.push(
        `- **[${e.title}](${SITE_URL}/events/${e.slug})** — ${cityName(e.citySlug)}, ${
          TIME_SLOT_LABELS[e.timeSlot] ?? e.timeSlot
        }, ${e.priceRange}. ${e.description.split(". ")[0]}.`
      );
    }
    lines.push("");
  }

  // One best-of feature (rotates weekly through publishable lists).
  const bestOfPairs = [];
  for (const cat of categories) {
    const counts = new Map();
    for (const p of places.filter((p) => p.category === cat.slug)) {
      counts.set(p.citySlug, (counts.get(p.citySlug) ?? 0) + 1);
    }
    for (const [citySlug, n] of counts) {
      if (n >= 5) bestOfPairs.push({ cat, citySlug, n });
    }
  }
  if (bestOfPairs.length > 0) {
    const pick = bestOfPairs[weeklyIndex(date, bestOfPairs.length)];
    lines.push(
      "## Best-of feature",
      "",
      `**The ${pick.n} Best ${pick.cat.name} in ${cityName(pick.citySlug)}** — the full ranked list: ${SITE_URL}/best/${pick.cat.slug}/${pick.citySlug}`,
      ""
    );
  }

  // One league callout (rotates weekly).
  if (leagues.length > 0) {
    const league = leagues[weeklyIndex(date, leagues.length)];
    lines.push(
      "## Join a league",
      "",
      `**${league.name}** (${league.sport}, ${cityName(league.citySlug)}) — ${league.skillLevel}, ${league.seasonality}, ${league.priceRange}. ${league.description} More: ${SITE_URL}/sports-leagues/${league.citySlug}`,
      ""
    );
  }

  lines.push("---", "", `Forwarded this? Subscribe at ${SITE_URL} (footer signup).`, "");

  const outDir = path.join(ROOT, "newsletters");
  await mkdir(outDir, { recursive: true });
  const outPath = path.join(outDir, `${date}.md`);
  await writeFile(outPath, lines.join("\n"), "utf8");
  console.log(`draft-newsletter: wrote ${path.relative(ROOT, outPath)}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
