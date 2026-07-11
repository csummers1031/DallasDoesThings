import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Trophy } from "lucide-react";
import AdSlot from "@/components/ads/AdSlot";
import Breadcrumbs from "@/components/Breadcrumbs";
import JsonLd from "@/components/JsonLd";
import SidebarLayout from "@/components/SidebarLayout";
import {
  activeCategories,
  bestOfCitySlugs,
  getCategory,
  getCity,
  placesFor,
} from "@/lib/data";
import { CURRENT_YEAR } from "@/lib/site";
import { absoluteUrl } from "@/lib/site";

interface Params {
  category: string;
}

/** Metroplex hubs generate only when at least one city list is publishable. */
export function generateStaticParams(): Params[] {
  return activeCategories().map((c) => ({ category: c.slug }));
}

export const dynamicParams = false;

export function generateMetadata({ params }: { params: Params }): Metadata {
  const category = getCategory(params.category);
  if (!category) return {};
  const citySlugs = bestOfCitySlugs(category.slug);
  const description = `City-by-city rankings of the best ${category.pluralNoun} across Dallas–Fort Worth — ${citySlugs.length} local list${citySlugs.length === 1 ? "" : "s"}, every pick vetted in person and updated for ${CURRENT_YEAR}.`;
  return {
    title: `Best ${category.name} in DFW, City by City (${CURRENT_YEAR})`,
    description,
    alternates: { canonical: `/best/${category.slug}` },
    openGraph: {
      title: `Best ${category.name} in DFW, City by City (${CURRENT_YEAR})`,
      description,
      url: `/best/${category.slug}`,
    },
  };
}

export default function BestOfHubPage({ params }: { params: Params }) {
  const category = getCategory(params.category);
  if (!category) notFound();
  const citySlugs = bestOfCitySlugs(category.slug);
  if (citySlugs.length === 0) notFound();

  const cityLists = citySlugs
    .map((slug) => ({ city: getCity(slug)!, places: placesFor(category.slug, slug) }))
    .sort((a, b) => b.places.length - a.places.length);

  const crumbs = [
    { name: "Home", href: "/" },
    { name: `Best ${category.name}`, href: `/best/${category.slug}` },
  ];

  return (
    <>
      <div className="mx-auto max-w-site px-4 pt-6 sm:px-6">
        <AdSlot zone="A" />
      </div>
      <SidebarLayout>
        <div className="pt-8">
          <Breadcrumbs crumbs={crumbs} />
          <JsonLd
            data={{
              "@context": "https://schema.org",
              "@type": "ItemList",
              name: `Best ${category.name} in DFW by city (${CURRENT_YEAR})`,
              numberOfItems: cityLists.length,
              itemListElement: cityLists.map((entry, i) => ({
                "@type": "ListItem",
                position: i + 1,
                name: `The ${entry.places.length} Best ${category.name} in ${entry.city.name}, TX`,
                url: absoluteUrl(`/best/${category.slug}/${entry.city.slug}`),
              })),
            }}
          />

          <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.25em] text-neon-indigo">
            <Trophy size={14} aria-hidden="true" />
            Best of DFW · {CURRENT_YEAR}
          </p>
          <h1 className="mt-2 text-3xl font-extrabold text-zinc-100 sm:text-4xl">
            The Best {category.name} in DFW, City by City
          </h1>
          <p className="mt-4 max-w-3xl leading-relaxed text-zinc-400">
            Every list below is built the same way: our editors visit in
            person, rank on quality and consistency, and never sell placement.
            Pick your city — each guide includes prices, neighborhoods, and
            what to order.
          </p>

          <ul className="mt-8 grid gap-4 sm:grid-cols-2">
            {cityLists.map((entry) => (
              <li key={entry.city.slug}>
                <Link
                  href={`/best/${category.slug}/${entry.city.slug}`}
                  className="group block rounded-lg border border-surface-edge bg-surface-card p-5 transition hover:border-neon-teal/60 hover:shadow-neon-teal"
                >
                  <h2 className="text-lg font-bold text-zinc-100 group-hover:text-neon-tealBright">
                    The {entry.places.length} Best {category.name} in {entry.city.name}
                  </h2>
                  <p className="mt-1 text-sm text-zinc-500">
                    {entry.city.zone} · {entry.places.length} ranked picks
                  </p>
                </Link>
              </li>
            ))}
          </ul>

          <section className="mt-12">
            <h2 className="text-xl font-bold text-zinc-100">More best-of guides</h2>
            <ul className="mt-4 flex flex-wrap gap-3 text-sm">
              {activeCategories()
                .filter((c) => c.slug !== category.slug)
                .map((c) => (
                  <li key={c.slug}>
                    <Link
                      href={`/best/${c.slug}`}
                      className="rounded-full border border-surface-edge px-4 py-2 font-semibold text-zinc-300 transition hover:border-neon-teal hover:text-neon-tealBright"
                    >
                      Best {c.name} in DFW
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
