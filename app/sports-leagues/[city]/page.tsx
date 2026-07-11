import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ExternalLink } from "lucide-react";
import AdSlot from "@/components/ads/AdSlot";
import Breadcrumbs from "@/components/Breadcrumbs";
import SidebarLayout from "@/components/SidebarLayout";
import { getCity, leagueCitySlugs, leaguesForCity } from "@/lib/data";
import { buildOutboundLink } from "@/lib/links";

interface Params {
  city: string;
}

/** Generates only for cities that actually have leagues (Session 2 drop-in). */
export function generateStaticParams(): Params[] {
  return leagueCitySlugs().map((slug) => ({ city: slug }));
}

export const dynamicParams = false;

export function generateMetadata({ params }: { params: Params }): Metadata {
  const city = getCity(params.city);
  if (!city) return {};
  const list = leaguesForCity(city.slug);
  const sports = [...new Set(list.map((l) => l.sport))];
  const description = `Join a rec sports league in ${city.name}, TX: ${list.length} league${list.length === 1 ? "" : "s"} covering ${sports.join(", ")}, with signup links, seasons, and skill levels.`;
  return {
    title: `Sports Leagues in ${city.name}, TX — Join a Team`,
    description,
    alternates: { canonical: `/sports-leagues/${city.slug}` },
    openGraph: {
      title: `Sports Leagues in ${city.name}, TX — Join a Team`,
      description,
      url: `/sports-leagues/${city.slug}`,
    },
  };
}

export default function CityLeaguesPage({ params }: { params: Params }) {
  const city = getCity(params.city);
  if (!city) notFound();
  const list = leaguesForCity(city.slug);
  if (list.length === 0) notFound();

  const otherCities = leagueCitySlugs().filter((s) => s !== city.slug);

  return (
    <>
      <div className="mx-auto max-w-site px-4 pt-6 sm:px-6">
        <AdSlot zone="A" />
      </div>
      <SidebarLayout>
        <div className="pt-8">
          <Breadcrumbs
            crumbs={[
              { name: "Home", href: "/" },
              { name: "Sports Leagues", href: "/sports-leagues" },
              { name: city.name, href: `/sports-leagues/${city.slug}` },
            ]}
          />
          <h1 className="text-3xl font-extrabold text-zinc-100 sm:text-4xl">
            Sports Leagues in {city.name}, TX
          </h1>
          <p className="mt-4 max-w-3xl leading-relaxed text-zinc-400">
            {list.length} adult league{list.length === 1 ? "" : "s"} currently
            playing in {city.name}. Listings include season timing, skill
            level, and direct signup links.
          </p>

          <div className="mt-8 space-y-4">
            {list.map((l) => (
              <article
                key={l.name}
                className="rounded-lg border border-surface-edge bg-surface-card p-5"
              >
                <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                  <h2 className="text-lg font-bold text-zinc-100">{l.name}</h2>
                  <span className="text-xs font-semibold text-neon-indigo">
                    {l.priceRange}
                  </span>
                </div>
                <p className="mt-1 text-xs text-zinc-500">
                  {l.sport} · {l.skillLevel} · {l.seasonality}
                </p>
                <p className="mt-2 text-sm leading-relaxed text-zinc-400">
                  {l.description}
                </p>
                <a
                  href={buildOutboundLink(l.signupUrl)}
                  rel="noopener"
                  target="_blank"
                  className="mt-3 inline-flex items-center gap-1.5 rounded-md bg-neon-teal px-4 py-2 text-sm font-bold text-surface transition hover:bg-neon-tealBright"
                >
                  Sign up
                  <ExternalLink size={13} aria-hidden="true" />
                </a>
              </article>
            ))}
          </div>

          <section className="mt-12">
            <h2 className="text-xl font-bold text-zinc-100">Keep exploring</h2>
            <ul className="mt-4 flex flex-wrap gap-3 text-sm">
              <li>
                <Link
                  href={`/things-to-do/${city.slug}`}
                  className="rounded-full border border-surface-edge px-4 py-2 font-semibold text-zinc-300 transition hover:border-neon-teal hover:text-neon-tealBright"
                >
                  Things to do in {city.name}
                </Link>
              </li>
              {otherCities.slice(0, 4).map((slug) => {
                const other = getCity(slug)!;
                return (
                  <li key={slug}>
                    <Link
                      href={`/sports-leagues/${slug}`}
                      className="rounded-full border border-surface-edge px-4 py-2 font-semibold text-zinc-300 transition hover:border-neon-teal hover:text-neon-tealBright"
                    >
                      Leagues in {other.name}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </section>
        </div>
      </SidebarLayout>
    </>
  );
}
