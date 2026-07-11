import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { MapPin } from "lucide-react";
import AdSlot from "@/components/ads/AdSlot";
import AnswerBlock from "@/components/AnswerBlock";
import BookExperiences from "@/components/BookExperiences";
import Breadcrumbs from "@/components/Breadcrumbs";
import EventCard from "@/components/EventCard";
import FaqSection from "@/components/FaqSection";
import FeaturedPartner from "@/components/FeaturedPartner";
import JsonLd from "@/components/JsonLd";
import ListWithAds from "@/components/ListWithAds";
import NewsletterSignup from "@/components/NewsletterSignup";
import SidebarLayout from "@/components/SidebarLayout";
import {
  categoriesForCity,
  cities,
  eventsForCity,
  formatDate,
  getCity,
  latestUpdate,
  leaguesForCity,
  sponsorsForCity,
  VIBES,
} from "@/lib/data";
import { cityVibeHasContent, nearbyCities, nearbyEventsFor } from "@/lib/geo";
import {
  cityAnswerBlock,
  cityFaqs,
  eventItemListJsonLd,
} from "@/lib/seo";

interface Params {
  city: string;
}

export function generateStaticParams(): Params[] {
  return cities.map((c) => ({ city: c.slug }));
}

export const dynamicParams = false;

export function generateMetadata({ params }: { params: Params }): Metadata {
  const city = getCity(params.city);
  if (!city) return {};
  const direct = eventsForCity(city.slug);
  const description =
    direct.length > 0
      ? `${direct.length} editor-picked things to do in ${city.name}, TX this weekend — ${direct
          .slice(0, 2)
          .map((e) => e.title)
          .join(", ")} and more, plus nearby ${city.zone} picks.`
      : `What to do in ${city.name}, TX this weekend: our local guide to ${city.name} plus the best events within a short drive in the ${city.zone} zone.`;
  return {
    title: `Things to Do in ${city.name}, TX This Weekend`,
    description,
    alternates: { canonical: `/things-to-do/${city.slug}` },
    openGraph: {
      title: `Things to Do in ${city.name}, TX This Weekend`,
      description,
      url: `/things-to-do/${city.slug}`,
    },
  };
}

export default function CityPage({ params }: { params: Params }) {
  const city = getCity(params.city);
  if (!city) notFound();

  const direct = eventsForCity(city.slug);
  const nearby = nearbyEventsFor(city, { limit: 6 });
  const neighbors = nearbyCities(city, 6);
  const bestOfCategories = categoriesForCity(city.slug);
  const cityLeagues = leaguesForCity(city.slug);
  const citySponsors = sponsorsForCity(city.slug);
  const vibeLinks = VIBES.filter((v) => cityVibeHasContent(city, v.name));
  const updated = latestUpdate(direct.length > 0 ? direct : nearby.map((n) => n.event));

  const crumbs = [
    { name: "Home", href: "/" },
    { name: "Things to Do", href: "/weekend-guide" },
    { name: city.name, href: `/things-to-do/${city.slug}` },
  ];

  return (
    <>
      <div className="mx-auto max-w-site px-4 pt-6 sm:px-6">
        <AdSlot zone="A" />
      </div>
      <SidebarLayout
        rail={
          <nav aria-label={`${city.name} vibes`} className="rounded-lg border border-surface-edge bg-surface-card p-4">
            <h2 className="text-xs font-bold uppercase tracking-[0.2em] text-neon-teal">
              {city.name} by vibe
            </h2>
            <ul className="mt-3 space-y-1.5 text-sm">
              {vibeLinks.map((v) => (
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
        }
      >
        <div className="pt-8">
          <Breadcrumbs crumbs={crumbs} />
          <JsonLd
            data={eventItemListJsonLd(
              `Things to do in ${city.name}, TX this weekend`,
              (direct.length > 0 ? direct : nearby.map((n) => n.event)).map(
                (event) => ({
                  event,
                  cityName: getCity(event.citySlug)?.name ?? city.name,
                })
              )
            )}
          />

          <p className="text-xs font-bold uppercase tracking-[0.25em] text-neon-indigo">
            {city.zone}
          </p>
          <h1 className="mt-2 text-3xl font-extrabold text-zinc-100 sm:text-4xl">
            Things to Do in {city.name}, TX This Weekend
          </h1>
          <AnswerBlock text={cityAnswerBlock(city, direct, nearby)} />
          <p className="mt-3 text-xs text-zinc-600">
            Last updated {formatDate(updated)}
          </p>

          <p className="mt-6 max-w-3xl leading-relaxed text-zinc-400">
            {city.blurb}
          </p>

          {citySponsors.length > 0 && <FeaturedPartner sponsors={citySponsors} />}

          {direct.length > 0 && (
            <section aria-labelledby="city-events" className="mt-10">
              <h2 id="city-events" className="text-2xl font-bold text-zinc-100">
                This weekend in {city.name}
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
            <section aria-labelledby="near-city" className="mt-10">
              <h2 id="near-city" className="text-2xl font-bold text-zinc-100">
                {direct.length > 0
                  ? `More picks near ${city.name}`
                  : `Near ${city.name}: the closest weekend picks`}
              </h2>
              <p className="mt-1 text-sm text-zinc-500">
                Ranked by distance from {city.name}
                {nearby[0].event.zone === city.zone
                  ? ` within the ${city.zone} zone.`
                  : ", metro-wide."}
              </p>
              <div className="mt-4">
                <ListWithAds
                  items={nearby.map((n) => (
                    <EventCard
                      key={n.event.id}
                      event={n.event}
                      distanceKm={n.distanceKm}
                    />
                  ))}
                />
              </div>
            </section>
          )}

          {/* Best of {City} — renders only when publishable lists exist */}
          {bestOfCategories.length > 0 && (
            <section aria-labelledby="best-of-city" className="mt-10">
              <h2 id="best-of-city" className="text-2xl font-bold text-zinc-100">
                Best of {city.name}
              </h2>
              <ul className="mt-4 flex flex-wrap gap-3">
                {bestOfCategories.map((cat) => (
                  <li key={cat.slug}>
                    <Link
                      href={`/best/${cat.slug}/${city.slug}`}
                      className="block rounded-full border border-surface-edge px-4 py-2 text-sm font-semibold text-zinc-300 transition hover:border-neon-teal hover:text-neon-tealBright"
                    >
                      Best {cat.name} in {city.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {/* Leagues module — renders only when league data exists */}
          {cityLeagues.length > 0 && (
            <section aria-labelledby="city-leagues" className="mt-10">
              <h2 id="city-leagues" className="text-2xl font-bold text-zinc-100">
                Join a league in {city.name}
              </h2>
              <p className="mt-1 text-sm text-zinc-500">
                {cityLeagues.length} adult sports league
                {cityLeagues.length === 1 ? "" : "s"} playing in {city.name}.
              </p>
              <Link
                href={`/sports-leagues/${city.slug}`}
                className="mt-3 inline-block text-sm font-semibold text-neon-indigo transition hover:text-neon-tealBright"
              >
                See {city.name} sports leagues →
              </Link>
            </section>
          )}

          <BookExperiences cityName={city.name} />

          {neighbors.length > 0 && (
            <section aria-labelledby="nearby-cities" className="mt-10">
              <h2 id="nearby-cities" className="text-2xl font-bold text-zinc-100">
                Keep exploring the {city.zone}
              </h2>
              <ul className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {neighbors.map((n) => (
                  <li key={n.slug}>
                    <Link
                      href={`/things-to-do/${n.slug}`}
                      className="group flex items-center gap-2 rounded-lg border border-surface-edge bg-surface-card p-4 transition hover:border-neon-teal/60"
                    >
                      <MapPin size={15} className="shrink-0 text-neon-teal" aria-hidden="true" />
                      <span className="font-semibold text-zinc-200 group-hover:text-neon-tealBright">
                        Things to do in {n.name}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          )}

          <FaqSection
            faqs={cityFaqs(city, direct, nearby)}
            heading={`${city.name} weekend FAQ`}
          />

          <div className="mt-12">
            <NewsletterSignup />
          </div>
        </div>
      </SidebarLayout>
    </>
  );
}
