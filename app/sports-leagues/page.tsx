import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Trophy, ExternalLink } from "lucide-react";
import AdSlot from "@/components/ads/AdSlot";
import Breadcrumbs from "@/components/Breadcrumbs";
import SidebarLayout from "@/components/SidebarLayout";
import { getCity, leagueCitySlugs, leagues } from "@/lib/data";
import { buildOutboundLink } from "@/lib/links";

export const metadata: Metadata = {
  title: "Adult Sports Leagues in DFW — Find a Team",
  description:
    "Kickball, sand volleyball, softball, and more: adult recreational sports leagues across the Dallas–Fort Worth Metroplex, organized by city, sport, and skill level.",
  alternates: { canonical: "/sports-leagues" },
  openGraph: {
    title: "Adult Sports Leagues in DFW — Find a Team",
    description:
      "Adult recreational sports leagues across the Dallas–Fort Worth Metroplex, organized by city, sport, and skill level.",
    url: "/sports-leagues",
  },
};

/**
 * This page publishes only when leagues.json has data (Session 2 drop-in).
 * With an empty array it 404s cleanly and stays out of the sitemap.
 */
export default function SportsLeaguesPage() {
  if (leagues.length === 0) notFound();

  const citySlugs = leagueCitySlugs();
  const sports = [...new Set(leagues.map((l) => l.sport))].sort();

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
            ]}
          />
          <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.25em] text-neon-indigo">
            <Trophy size={14} aria-hidden="true" />
            Rec sports
          </p>
          <h1 className="mt-2 text-3xl font-extrabold text-zinc-100 sm:text-4xl">
            Adult Sports Leagues in DFW
          </h1>
          <p className="mt-4 max-w-3xl leading-relaxed text-zinc-400">
            {leagues.length} league{leagues.length === 1 ? "" : "s"} across{" "}
            {citySlugs.length} DFW cit{citySlugs.length === 1 ? "y" : "ies"},
            covering {sports.join(", ")}. Pick a city for signup links, season
            timing, and skill levels.
          </p>

          <ul className="mt-8 grid gap-4 sm:grid-cols-2">
            {citySlugs.map((slug) => {
              const city = getCity(slug)!;
              const count = leagues.filter((l) => l.citySlug === slug).length;
              return (
                <li key={slug}>
                  <Link
                    href={`/sports-leagues/${slug}`}
                    className="group block rounded-lg border border-surface-edge bg-surface-card p-5 transition hover:border-neon-teal/60"
                  >
                    <h2 className="text-lg font-bold text-zinc-100 group-hover:text-neon-tealBright">
                      Leagues in {city.name}
                    </h2>
                    <p className="mt-1 text-sm text-zinc-500">
                      {count} league{count === 1 ? "" : "s"} · {city.zone}
                    </p>
                  </Link>
                </li>
              );
            })}
          </ul>

          <section aria-labelledby="all-leagues" className="mt-12">
            <h2 id="all-leagues" className="text-xl font-bold text-zinc-100">
              Every league, at a glance
            </h2>
            <div className="mt-4 space-y-3">
              {leagues.map((l) => {
                const city = getCity(l.citySlug);
                return (
                  <article
                    key={`${l.name}-${l.citySlug}`}
                    className="rounded-lg border border-surface-edge bg-surface-card p-4"
                  >
                    <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                      <h3 className="font-bold text-zinc-100">{l.name}</h3>
                      <span className="text-xs font-semibold text-neon-indigo">
                        {l.priceRange}
                      </span>
                      <span className="text-xs text-zinc-500">
                        {l.sport} · {city?.name} · {l.skillLevel} · {l.seasonality}
                      </span>
                    </div>
                    <p className="mt-1.5 text-sm text-zinc-400">{l.description}</p>
                    <a
                      href={buildOutboundLink(l.signupUrl)}
                      rel="noopener"
                      target="_blank"
                      className="mt-2 inline-flex items-center gap-1.5 text-sm font-semibold text-neon-tealBright hover:text-neon-teal"
                    >
                      Sign up
                      <ExternalLink size={12} aria-hidden="true" />
                    </a>
                  </article>
                );
              })}
            </div>
          </section>
        </div>
      </SidebarLayout>
    </>
  );
}
