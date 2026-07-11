import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ShieldCheck } from "lucide-react";
import AdSlot from "@/components/ads/AdSlot";
import AnswerBlock from "@/components/AnswerBlock";
import Breadcrumbs from "@/components/Breadcrumbs";
import FaqSection from "@/components/FaqSection";
import FeaturedPartner from "@/components/FeaturedPartner";
import JsonLd from "@/components/JsonLd";
import ListWithAds from "@/components/ListWithAds";
import PlaceCard from "@/components/PlaceCard";
import SidebarLayout from "@/components/SidebarLayout";
import {
  bestOfCitySlugs,
  categories,
  categoriesForCity,
  formatDate,
  getCategory,
  getCity,
  latestUpdate,
  placesFor,
  sponsorsForCategory,
} from "@/lib/data";
import { closestCitiesWithList } from "@/lib/geo";
import { bestOfAnswerBlock, bestOfFaqs, placeItemListJsonLd } from "@/lib/seo";
import { CURRENT_YEAR } from "@/lib/site";

interface Params {
  category: string;
  city: string;
}

/**
 * A best-of city page publishes ONLY where >= 5 places exist for the
 * category+city pair (BEST_OF_MIN_PLACES). Nearby cities link to the closest
 * available list instead of getting a thin page of their own.
 */
export function generateStaticParams(): Params[] {
  const params: Params[] = [];
  for (const category of categories) {
    for (const citySlug of bestOfCitySlugs(category.slug)) {
      params.push({ category: category.slug, city: citySlug });
    }
  }
  return params;
}

export const dynamicParams = false;

export function generateMetadata({ params }: { params: Params }): Metadata {
  const category = getCategory(params.category);
  const city = getCity(params.city);
  if (!category || !city) return {};
  const list = placesFor(category.slug, city.slug);
  const description = `The ${list.length} best ${category.pluralNoun} in ${city.name}, TX, ranked by our local editors for ${CURRENT_YEAR}: ${list
    .slice(0, 3)
    .map((p) => p.name)
    .join(", ")} and more, with prices and what to order.`;
  return {
    title: `The ${list.length} Best ${category.name} in ${city.name}, TX (${CURRENT_YEAR})`,
    description,
    alternates: { canonical: `/best/${category.slug}/${city.slug}` },
    openGraph: {
      title: `The ${list.length} Best ${category.name} in ${city.name}, TX (${CURRENT_YEAR})`,
      description,
      url: `/best/${category.slug}/${city.slug}`,
    },
  };
}

export default function BestOfCityPage({ params }: { params: Params }) {
  const category = getCategory(params.category);
  const city = getCity(params.city);
  if (!category || !city) notFound();

  const list = placesFor(category.slug, city.slug);
  if (list.length < 5) notFound();

  const updated = latestUpdate(list);
  const nearbyLists = closestCitiesWithList(city, bestOfCitySlugs(category.slug), 4);
  const otherCategoriesHere = categoriesForCity(city.slug).filter(
    (c) => c.slug !== category.slug
  );
  const catSponsors = sponsorsForCategory(category.slug);

  const crumbs = [
    { name: "Home", href: "/" },
    { name: `Best ${category.name}`, href: `/best/${category.slug}` },
    { name: city.name, href: `/best/${category.slug}/${city.slug}` },
  ];

  const intro = category.introPattern
    .replaceAll("{count}", String(list.length))
    .replaceAll("{city}", city.name);

  return (
    <>
      <div className="mx-auto max-w-site px-4 pt-6 sm:px-6">
        <AdSlot zone="A" />
      </div>
      <SidebarLayout
        rail={
          otherCategoriesHere.length > 0 ? (
            <nav aria-label={`More ${city.name} lists`} className="rounded-lg border border-surface-edge bg-surface-card p-4">
              <h2 className="text-xs font-bold uppercase tracking-[0.2em] text-neon-teal">
                More {city.name} lists
              </h2>
              <ul className="mt-3 space-y-1.5 text-sm">
                {otherCategoriesHere.map((c) => (
                  <li key={c.slug}>
                    <Link
                      href={`/best/${c.slug}/${city.slug}`}
                      className="text-zinc-400 transition hover:text-neon-tealBright"
                    >
                      Best {c.name} in {city.name}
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
            data={placeItemListJsonLd(
              `The ${list.length} Best ${category.name} in ${city.name}, TX (${CURRENT_YEAR})`,
              list,
              city
            )}
          />

          <p className="text-xs font-bold uppercase tracking-[0.25em] text-neon-indigo">
            {city.zone} · Updated for {CURRENT_YEAR}
          </p>
          <h1 className="mt-2 text-3xl font-extrabold text-zinc-100 sm:text-4xl">
            The {list.length} Best {category.name} in {city.name}, TX ({CURRENT_YEAR})
          </h1>
          <AnswerBlock text={bestOfAnswerBlock(city, category, list)} />
          <p className="mt-3 text-xs text-zinc-600">
            Last updated {formatDate(updated)}
          </p>

          <p className="mt-6 max-w-3xl leading-relaxed text-zinc-400">{intro}</p>

          {/* E-E-A-T methodology blurb, linked to /about */}
          <aside className="mt-6 flex max-w-3xl items-start gap-3 rounded-lg border border-surface-edge bg-surface-card p-4">
            <ShieldCheck size={18} className="mt-0.5 shrink-0 text-neon-teal" aria-hidden="true" />
            <p className="text-sm leading-relaxed text-zinc-400">
              <strong className="text-zinc-200">How we choose:</strong> every
              spot on this list was visited in person by a DFW-based editor and
              ranked on quality and consistency — never pay-to-play. Sponsored
              placements are always labeled and never affect rankings.{" "}
              <Link href="/about" className="font-semibold text-neon-indigo hover:text-neon-tealBright">
                Read our editorial standards →
              </Link>
            </p>
          </aside>

          {catSponsors.length > 0 && <FeaturedPartner sponsors={catSponsors} />}

          <div className="mt-8">
            <ListWithAds
              items={list.map((p, i) => (
                <PlaceCard key={p.slug} place={p} rank={i + 1} />
              ))}
            />
          </div>

          {nearbyLists.length > 0 && (
            <section aria-labelledby="nearby-lists" className="mt-12">
              <h2 id="nearby-lists" className="text-xl font-bold text-zinc-100">
                Best {category.pluralNoun} near {city.name}
              </h2>
              <ul className="mt-4 flex flex-wrap gap-3 text-sm">
                {nearbyLists.map((n) => (
                  <li key={n.slug}>
                    <Link
                      href={`/best/${category.slug}/${n.slug}`}
                      className="rounded-full border border-surface-edge px-4 py-2 font-semibold text-zinc-300 transition hover:border-neon-teal hover:text-neon-tealBright"
                    >
                      Best {category.name} in {n.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          )}

          <section aria-labelledby="city-link" className="mt-8">
            <h2 id="city-link" className="sr-only">
              More in {city.name}
            </h2>
            <Link
              href={`/things-to-do/${city.slug}`}
              className="inline-block text-sm font-semibold text-neon-indigo transition hover:text-neon-tealBright"
            >
              Everything to do in {city.name} this weekend →
            </Link>
          </section>

          <FaqSection
            faqs={bestOfFaqs(city, category, list)}
            heading={`${category.name} in ${city.name}: FAQ`}
          />
        </div>
      </SidebarLayout>
    </>
  );
}
