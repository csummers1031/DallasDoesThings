import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import AdSlot from "@/components/ads/AdSlot";
import AnswerBlock from "@/components/AnswerBlock";
import Breadcrumbs from "@/components/Breadcrumbs";
import EventCard from "@/components/EventCard";
import JsonLd from "@/components/JsonLd";
import ListWithAds from "@/components/ListWithAds";
import SidebarLayout from "@/components/SidebarLayout";
import {
  cities,
  eventsForCity,
  formatDate,
  getCity,
  getVibeInfo,
  latestUpdate,
  VIBES,
} from "@/lib/data";
import { cityVibeHasContent, nearbyCities, nearbyEventsFor } from "@/lib/geo";
import { eventItemListJsonLd } from "@/lib/seo";

interface Params {
  city: string;
  vibe: string;
}

/**
 * A city+vibe page exists only where at least one direct event matches, or a
 * nearby fallback within 30 km can populate it — never a thin page.
 */
export function generateStaticParams(): Params[] {
  const params: Params[] = [];
  for (const city of cities) {
    for (const vibe of VIBES) {
      if (cityVibeHasContent(city, vibe.name)) {
        params.push({ city: city.slug, vibe: vibe.slug });
      }
    }
  }
  return params;
}

export const dynamicParams = false;

export function generateMetadata({ params }: { params: Params }): Metadata {
  const city = getCity(params.city);
  const vibe = getVibeInfo(params.vibe);
  if (!city || !vibe) return {};
  const description = `${vibe.name} plans in and around ${city.name}, TX this weekend — editor picks ranked by distance, with prices, timing, and what to order.`;
  return {
    title: `${vibe.name} in ${city.name}, TX — Weekend Picks`,
    description,
    alternates: { canonical: `/things-to-do/${city.slug}/${vibe.slug}` },
    openGraph: {
      title: `${vibe.name} in ${city.name}, TX — Weekend Picks`,
      description,
      url: `/things-to-do/${city.slug}/${vibe.slug}`,
    },
  };
}

export default function CityVibePage({ params }: { params: Params }) {
  const city = getCity(params.city);
  const vibe = getVibeInfo(params.vibe);
  if (!city || !vibe) notFound();
  if (!cityVibeHasContent(city, vibe.name)) notFound();

  const direct = eventsForCity(city.slug).filter((e) => e.vibe === vibe.name);
  const nearby = nearbyEventsFor(city, { vibe: vibe.name, limit: 6 }).filter(
    (n) => n.distanceKm <= 45
  );
  const all = direct.length > 0 ? direct : nearby.map((n) => n.event);
  const updated = latestUpdate(all);
  const neighbors = nearbyCities(city, 4).filter((n) =>
    cityVibeHasContent(n, vibe.name)
  );
  const otherVibes = VIBES.filter(
    (v) => v.slug !== vibe.slug && cityVibeHasContent(city, v.name)
  );

  const crumbs = [
    { name: "Home", href: "/" },
    { name: city.name, href: `/things-to-do/${city.slug}` },
    { name: vibe.name, href: `/things-to-do/${city.slug}/${vibe.slug}` },
  ];

  const answer =
    direct.length > 0
      ? `For ${vibe.name.toLowerCase()} plans in ${city.name} this weekend, start with ${direct
          .map((e) => e.title)
          .slice(0, 3)
          .join(", ")}. Our editors track ${direct.length} ${vibe.name.toLowerCase()} pick${
          direct.length === 1 ? "" : "s"
        } inside ${city.name}, with more within a short drive listed below, each with pricing and timing details.`
      : `${city.name} sits within easy reach of DFW's best ${vibe.name.toLowerCase()} plans: ${nearby
          .slice(0, 3)
          .map((n) => n.event.title)
          .join(", ")} — the closest about ${Math.max(
          1,
          Math.round(nearby[0]?.distanceKm ?? 0)
        )} km away. Every pick below is ranked by distance from ${city.name}, with prices and timing.`;

  return (
    <>
      <div className="mx-auto max-w-site px-4 pt-6 sm:px-6">
        <AdSlot zone="A" />
      </div>
      <SidebarLayout
        rail={
          otherVibes.length > 0 ? (
            <nav aria-label="Other vibes" className="rounded-lg border border-surface-edge bg-surface-card p-4">
              <h2 className="text-xs font-bold uppercase tracking-[0.2em] text-neon-teal">
                More {city.name} vibes
              </h2>
              <ul className="mt-3 space-y-1.5 text-sm">
                {otherVibes.map((v) => (
                  <li key={v.slug}>
                    <Link
                      href={`/things-to-do/${city.slug}/${v.slug}`}
                      className="text-zinc-400 transition hover:text-neon-tealBright"
                    >
                      {v.name} in {city.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          ) : undefined
        }
      >
        <div className="pt-8">
          <Breadcrumbs crumbs={crumbs} />
          <JsonLd
            data={eventItemListJsonLd(
              `${vibe.name} in ${city.name}, TX`,
              all.map((event) => ({
                event,
                cityName: getCity(event.citySlug)?.name ?? city.name,
              }))
            )}
          />

          <p className="text-xs font-bold uppercase tracking-[0.25em] text-neon-indigo">
            {city.zone} · {vibe.tagline}
          </p>
          <h1 className="mt-2 text-3xl font-extrabold text-zinc-100 sm:text-4xl">
            {vibe.name} in {city.name}, TX This Weekend
          </h1>
          <AnswerBlock text={answer} />
          <p className="mt-3 text-xs text-zinc-600">
            Last updated {formatDate(updated)}
          </p>

          {direct.length > 0 && (
            <section aria-labelledby="direct-picks" className="mt-10">
              <h2 id="direct-picks" className="text-2xl font-bold text-zinc-100">
                {vibe.name} picks in {city.name}
              </h2>
              <div className="mt-4">
                <ListWithAds
                  items={direct.map((e) => (
                    <EventCard key={e.id} event={e} />
                  ))}
                />
              </div>
            </section>
          )}

          {nearby.length > 0 && (
            <section aria-labelledby="nearby-picks" className="mt-10">
              <h2 id="nearby-picks" className="text-2xl font-bold text-zinc-100">
                {vibe.name} near {city.name}
              </h2>
              <p className="mt-1 text-sm text-zinc-500">
                Ranked by distance from {city.name}.
              </p>
              <div className="mt-4">
                <ListWithAds
                  items={nearby.map((n) => (
                    <EventCard key={n.event.id} event={n.event} distanceKm={n.distanceKm} />
                  ))}
                />
              </div>
            </section>
          )}

          <section aria-labelledby="back-links" className="mt-12">
            <h2 id="back-links" className="text-xl font-bold text-zinc-100">
              Keep planning
            </h2>
            <ul className="mt-4 flex flex-wrap gap-3 text-sm">
              <li>
                <Link
                  href={`/things-to-do/${city.slug}`}
                  className="rounded-full border border-surface-edge px-4 py-2 font-semibold text-zinc-300 transition hover:border-neon-teal hover:text-neon-tealBright"
                >
                  Everything in {city.name}
                </Link>
              </li>
              <li>
                <Link
                  href={`/vibes/${vibe.slug}`}
                  className="rounded-full border border-surface-edge px-4 py-2 font-semibold text-zinc-300 transition hover:border-neon-teal hover:text-neon-tealBright"
                >
                  {vibe.name} across DFW
                </Link>
              </li>
              {neighbors.map((n) => (
                <li key={n.slug}>
                  <Link
                    href={`/things-to-do/${n.slug}/${vibe.slug}`}
                    className="rounded-full border border-surface-edge px-4 py-2 font-semibold text-zinc-300 transition hover:border-neon-teal hover:text-neon-tealBright"
                  >
                    {vibe.name} in {n.name}
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        </div>
      </SidebarLayout>
    </>
  );
}
