import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, MapPin, Sparkles, Trophy } from "lucide-react";
import AdSlot from "@/components/ads/AdSlot";
import EventCard from "@/components/EventCard";
import JsonLd from "@/components/JsonLd";
import NewsletterSignup from "@/components/NewsletterSignup";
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
import { websiteJsonLd } from "@/lib/seo";
import { SITE_DESCRIPTION, SITE_NAME } from "@/lib/site";

export const metadata: Metadata = {
  // Absolute title: the homepage defines the brand, every other page uses the template.
  title: { absolute: `${SITE_NAME} — What To Do in DFW This Weekend` },
  description: SITE_DESCRIPTION,
  alternates: { canonical: "/" },
  openGraph: {
    title: `${SITE_NAME} — What To Do in DFW This Weekend`,
    description: SITE_DESCRIPTION,
    url: "/",
  },
};

const ZONE_DESCRIPTIONS: Record<string, string> = {
  "Dallas Core": "Deep Ellum murals to Bishop Arts patios — the city's beating heart.",
  "Fort Worth": "Stockyards rodeo, world-class museums, and Sundance Square nights.",
  "North Suburbs": "Legacy West to the McKinney square: the boomtown corridor.",
  "Mid-Cities": "Stadium district thrills, Grapevine wine, and Las Colinas lights.",
  "East Metro": "Lakefront sunsets on Ray Hubbard and the east side's town squares.",
  "South Metro": "Courthouse squares, waterparks, and the quieter side of DFW.",
};

export default function HomePage() {
  const featuredCities = [...cities]
    .sort((a, b) => b.population - a.population)
    .slice(0, 8);
  const highlights = events.slice(0, 6);
  const bestOf = activeCategories();

  return (
    <>
      <JsonLd data={websiteJsonLd()} />

      {/* Hero */}
      <section className="border-b border-surface-edge bg-gradient-to-b from-surface-raised to-surface">
        <div className="mx-auto max-w-site px-4 py-16 sm:px-6 sm:py-24">
          <p className="text-xs font-bold uppercase tracking-[0.3em] text-neon-teal">
            Dallas–Fort Worth Metroplex
          </p>
          <h1 className="mt-3 max-w-3xl text-4xl font-extrabold leading-tight text-zinc-100 sm:text-6xl">
            Your weekend,{" "}
            <span className="bg-gradient-to-r from-neon-teal to-neon-indigo bg-clip-text text-transparent">
              already planned.
            </span>
          </h1>
          <p className="mt-5 max-w-2xl text-lg text-zinc-400">
            Locally written guides to {cities.length} DFW cities and
            neighborhoods — where to eat, what to do, and which drive is worth
            it, every single weekend.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              href="/weekend-guide"
              className="flex items-center gap-2 rounded-md bg-neon-teal px-6 py-3 text-sm font-bold text-surface transition hover:bg-neon-tealBright"
            >
              Build my weekend
              <ArrowRight size={16} aria-hidden="true" />
            </Link>
            <Link
              href="/things-to-do/downtown-dallas"
              className="rounded-md border border-surface-edge px-6 py-3 text-sm font-semibold text-zinc-300 transition hover:border-neon-teal"
            >
              Start in Downtown Dallas
            </Link>
          </div>
        </div>
      </section>

      {/* Zone A leaderboard */}
      <div className="mx-auto max-w-site px-4 pt-6 sm:px-6">
        <AdSlot zone="A" />
      </div>

      {/* Weekend highlights */}
      <section aria-labelledby="highlights" className="mx-auto max-w-site px-4 pt-12 sm:px-6">
        <div className="flex items-baseline justify-between">
          <h2 id="highlights" className="text-2xl font-bold text-zinc-100">
            This weekend&apos;s highlights
          </h2>
          <Link
            href="/weekend-guide"
            className="text-sm font-medium text-neon-indigo transition hover:text-neon-tealBright"
          >
            Full guide →
          </Link>
        </div>
        <div className="mt-5 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {highlights.map((e) => (
            <EventCard key={e.id} event={e} />
          ))}
        </div>
      </section>

      {/* Zones */}
      <section aria-labelledby="zones" className="mx-auto max-w-site px-4 pt-14 sm:px-6">
        <h2 id="zones" className="text-2xl font-bold text-zinc-100">
          Explore by zone
        </h2>
        <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {ZONES.map((zone) => {
            const zoneCities = cities.filter((c) => c.zone === zone);
            return (
              <div
                key={zone}
                className="rounded-lg border border-surface-edge bg-surface-card p-5 transition hover:border-neon-indigo/50"
              >
                <h3 className="flex items-center gap-2 text-lg font-bold text-zinc-100">
                  <MapPin size={16} className="text-neon-indigo" aria-hidden="true" />
                  {zone}
                </h3>
                <p className="mt-1.5 text-sm text-zinc-400">
                  {ZONE_DESCRIPTIONS[zone]}
                </p>
                <ul className="mt-3 flex flex-wrap gap-x-3 gap-y-1 text-sm">
                  {zoneCities.slice(0, 5).map((c) => (
                    <li key={c.slug}>
                      <Link
                        href={`/things-to-do/${c.slug}`}
                        className="text-neon-teal transition hover:text-neon-tealBright"
                      >
                        {c.name}
                      </Link>
                    </li>
                  ))}
                  {zoneCities.length > 5 && (
                    <li className="text-zinc-600">+{zoneCities.length - 5} more</li>
                  )}
                </ul>
              </div>
            );
          })}
        </div>
      </section>

      {/* Featured cities */}
      <section aria-labelledby="featured-cities" className="mx-auto max-w-site px-4 pt-14 sm:px-6">
        <h2 id="featured-cities" className="text-2xl font-bold text-zinc-100">
          Featured cities
        </h2>
        <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {featuredCities.map((c) => (
            <Link
              key={c.slug}
              href={`/things-to-do/${c.slug}`}
              className="group rounded-lg border border-surface-edge bg-surface-card p-4 transition hover:border-neon-teal/60 hover:shadow-neon-teal"
            >
              <h3 className="font-bold text-zinc-100 group-hover:text-neon-tealBright">
                {c.name}
              </h3>
              <p className="mt-0.5 text-xs text-zinc-500">{c.zone}</p>
              <p className="mt-2 line-clamp-2 text-sm text-zinc-400">{c.blurb}</p>
            </Link>
          ))}
        </div>
      </section>

      {/* Vibe navigation */}
      <section aria-labelledby="vibe-nav" className="mx-auto max-w-site px-4 pt-14 sm:px-6">
        <h2 id="vibe-nav" className="text-2xl font-bold text-zinc-100">
          Pick a vibe
        </h2>
        <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          {VIBES.map((v) => (
            <Link
              key={v.slug}
              href={`/vibes/${v.slug}`}
              className="group rounded-lg border border-surface-edge bg-surface-card p-4 text-center transition hover:border-neon-indigo/60 hover:shadow-neon-indigo"
            >
              <Sparkles
                size={18}
                className="mx-auto text-neon-indigo transition group-hover:text-neon-tealBright"
                aria-hidden="true"
              />
              <span className="mt-2 block font-bold text-zinc-100">{v.name}</span>
              <span className="mt-0.5 block text-xs text-zinc-500">{v.tagline}</span>
            </Link>
          ))}
        </div>
      </section>

      {/* Best-of navigation — hides entirely while places.json is empty */}
      {bestOf.length > 0 && (
        <section aria-labelledby="best-of-nav" className="mx-auto max-w-site px-4 pt-14 sm:px-6">
          <h2 id="best-of-nav" className="flex items-center gap-2 text-2xl font-bold text-zinc-100">
            <Trophy size={20} className="text-neon-teal" aria-hidden="true" />
            Best of DFW
          </h2>
          <div className="mt-5 flex flex-wrap gap-3">
            {bestOf.map((cat) => (
              <Link
                key={cat.slug}
                href={`/best/${cat.slug}`}
                className="rounded-full border border-surface-edge px-4 py-2 text-sm font-semibold text-zinc-300 transition hover:border-neon-teal hover:text-neon-tealBright"
              >
                Best {cat.name} ({bestOfCitySlugs(cat.slug).length}{" "}
                {bestOfCitySlugs(cat.slug).length === 1 ? "city" : "cities"})
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Sports leagues nav — hides while leagues.json is empty */}
      {leagues.length > 0 && (
        <section className="mx-auto max-w-site px-4 pt-14 sm:px-6">
          <Link
            href="/sports-leagues"
            className="block rounded-lg border border-surface-edge bg-surface-card p-5 font-bold text-zinc-100 transition hover:border-neon-teal"
          >
            Adult sports leagues across DFW →
          </Link>
        </section>
      )}

      {/* Nearby city helper for crawlers + email capture */}
      <section className="mx-auto max-w-site px-4 pt-14 sm:px-6">
        <div className="grid gap-6 lg:grid-cols-2">
          <NewsletterSignup />
          <div className="rounded-lg border border-surface-edge bg-surface-card p-6">
            <h2 className="text-xl font-bold text-zinc-100">
              Every city, every weekend
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-zinc-400">
              {getCity("frisco")?.name}, {getCity("plano")?.name},{" "}
              {getCity("arlington")?.name}, or a town of 18,000 on the county
              line — each of our {cities.length} city guides is written from
              real local knowledge, updated continuously, and never templated.
            </p>
            <Link
              href="/about"
              className="mt-3 inline-block text-sm font-semibold text-neon-indigo transition hover:text-neon-tealBright"
            >
              How we cover DFW →
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
