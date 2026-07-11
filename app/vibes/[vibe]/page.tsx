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
  eventsForVibe,
  formatDate,
  getCity,
  getVibeInfo,
  latestUpdate,
  VIBES,
  ZONES,
} from "@/lib/data";
import { eventItemListJsonLd, vibeAnswerBlock, type Faq } from "@/lib/seo";
import FaqSection from "@/components/FaqSection";

interface Params {
  vibe: string;
}

export function generateStaticParams(): Params[] {
  return VIBES.map((v) => ({ vibe: v.slug }));
}

export const dynamicParams = false;

export function generateMetadata({ params }: { params: Params }): Metadata {
  const vibe = getVibeInfo(params.vibe);
  if (!vibe) return {};
  const list = eventsForVibe(vibe.name);
  const description = `${vibe.name} across Dallas–Fort Worth this weekend: ${list.length} editor picks spanning every zone of the Metroplex, from ${list[0]?.title ?? "downtown"} outward.`;
  return {
    title: `${vibe.name} Things to Do Across DFW`,
    description,
    alternates: { canonical: `/vibes/${vibe.slug}` },
    openGraph: {
      title: `${vibe.name} Things to Do Across DFW`,
      description,
      url: `/vibes/${vibe.slug}`,
    },
  };
}

export default function VibeHubPage({ params }: { params: Params }) {
  const vibe = getVibeInfo(params.vibe);
  if (!vibe) notFound();
  const list = eventsForVibe(vibe.name);
  const updated = latestUpdate(list);

  const crumbs = [
    { name: "Home", href: "/" },
    { name: "Vibes", href: `/vibes/${VIBES[0].slug}` },
    { name: vibe.name, href: `/vibes/${vibe.slug}` },
  ];

  const byZone = ZONES.map((zone) => ({
    zone,
    events: list.filter((e) => e.zone === zone),
  })).filter((g) => g.events.length > 0);

  const faqs: Faq[] = [
    {
      question: `Where is the best ${vibe.name.toLowerCase()} scene in DFW?`,
      answer: `${byZone[0]?.zone ?? "Dallas Core"} currently leads our ${vibe.name.toLowerCase()} picks with ${
        byZone[0]?.events.length ?? 0
      } of ${list.length} entries — ${byZone[0]?.events
        .map((e) => e.title)
        .slice(0, 2)
        .join(" and ")} top the list. Every zone's picks are grouped below.`,
    },
    {
      question: `What does ${vibe.name.toLowerCase()} in DFW cost?`,
      answer: `Current picks range from ${[...list]
        .sort((a, b) => a.priceRange.length - b.priceRange.length)[0]?.priceRange} (${[...list]
        .sort((a, b) => a.priceRange.length - b.priceRange.length)[0]?.title}) up to ${[...list]
        .sort((a, b) => b.priceRange.length - a.priceRange.length)[0]?.priceRange} (${[...list]
        .sort((a, b) => b.priceRange.length - a.priceRange.length)[0]?.title}). Each card shows its price tier.`,
    },
    {
      question: "How are these picks chosen?",
      answer:
        "Editorially — every entry is a standing local recommendation vetted in person, never pay-to-play. Sponsored placements are always labeled. See our About page for the full methodology.",
    },
  ];

  return (
    <>
      <div className="mx-auto max-w-site px-4 pt-6 sm:px-6">
        <AdSlot zone="A" />
      </div>
      <SidebarLayout
        rail={
          <nav aria-label="All vibes" className="rounded-lg border border-surface-edge bg-surface-card p-4">
            <h2 className="text-xs font-bold uppercase tracking-[0.2em] text-neon-teal">
              All vibes
            </h2>
            <ul className="mt-3 space-y-1.5 text-sm">
              {VIBES.map((v) => (
                <li key={v.slug}>
                  <Link
                    href={`/vibes/${v.slug}`}
                    aria-current={v.slug === vibe.slug ? "page" : undefined}
                    className={
                      v.slug === vibe.slug
                        ? "font-bold text-neon-tealBright"
                        : "text-zinc-400 transition hover:text-neon-tealBright"
                    }
                  >
                    {v.name}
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
              `${vibe.name} things to do across DFW`,
              list.map((event) => ({
                event,
                cityName: getCity(event.citySlug)?.name ?? "DFW",
              }))
            )}
          />

          <p className="text-xs font-bold uppercase tracking-[0.25em] text-neon-indigo">
            {vibe.tagline}
          </p>
          <h1 className="mt-2 text-3xl font-extrabold text-zinc-100 sm:text-4xl">
            {vibe.name} Things to Do Across DFW
          </h1>
          <AnswerBlock text={vibeAnswerBlock(vibe.name, list)} />
          <p className="mt-3 text-xs text-zinc-600">
            Last updated {formatDate(updated)}
          </p>

          {byZone.map((group) => (
            <section key={group.zone} aria-labelledby={`zone-${group.zone}`} className="mt-10">
              <h2
                id={`zone-${group.zone}`}
                className="border-b border-surface-edge pb-2 text-2xl font-bold text-zinc-100"
              >
                {group.zone}
              </h2>
              <div className="mt-4">
                <ListWithAds
                  items={group.events.map((e) => (
                    <EventCard key={e.id} event={e} />
                  ))}
                />
              </div>
            </section>
          ))}

          <FaqSection faqs={faqs} heading={`${vibe.name} in DFW: FAQ`} />
        </div>
      </SidebarLayout>
    </>
  );
}
