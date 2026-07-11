import type { Metadata } from "next";
import AdSlot from "@/components/ads/AdSlot";
import Breadcrumbs from "@/components/Breadcrumbs";
import JsonLd from "@/components/JsonLd";
import NewsletterSignup from "@/components/NewsletterSignup";
import WeekendGuide, { type GuideEvent } from "@/components/weekend/WeekendGuide";
import { adConfig } from "@/lib/adConfig";
import {
  events,
  formatDate,
  getCity,
  latestUpdate,
  TIME_SLOTS,
  VIBES,
  ZONES,
} from "@/lib/data";
import { eventItemListJsonLd } from "@/lib/seo";

export const metadata: Metadata = {
  title: "DFW Weekend Guide — Interactive Planner",
  description:
    "Plan your whole DFW weekend on one timeline: Friday night through Sunday wind-down, filterable by zone, city, and vibe, with a Smart Shuffle for instant itineraries.",
  alternates: { canonical: "/weekend-guide" },
  openGraph: {
    title: "DFW Weekend Guide — Interactive Planner",
    description:
      "Friday night through Sunday wind-down: every editor pick across the Metroplex on one filterable timeline.",
    url: "/weekend-guide",
  },
};

export default function WeekendGuidePage() {
  const guideEvents: GuideEvent[] = events.map((e) => ({
    slug: e.slug,
    title: e.title,
    zone: e.zone,
    citySlug: e.citySlug,
    cityName: getCity(e.citySlug)?.name ?? e.citySlug,
    vibe: e.vibe,
    timeSlot: e.timeSlot,
    priceRange: e.priceRange,
    description: e.description,
  }));

  const updated = latestUpdate(events);

  return (
    <>
      <div className="mx-auto max-w-site px-4 pt-6 sm:px-6">
        <AdSlot zone="A" />
      </div>
      <div className="mx-auto max-w-site px-4 pt-8 sm:px-6">
        <Breadcrumbs
          crumbs={[
            { name: "Home", href: "/" },
            { name: "Weekend Guide", href: "/weekend-guide" },
          ]}
        />
        <JsonLd
          data={eventItemListJsonLd(
            "DFW weekend guide: every editor pick",
            events.map((event) => ({
              event,
              cityName: getCity(event.citySlug)?.name ?? "DFW",
            }))
          )}
        />

        <p className="text-xs font-bold uppercase tracking-[0.25em] text-neon-indigo">
          Friday night → Sunday wind-down
        </p>
        <h1 className="mt-2 text-3xl font-extrabold text-zinc-100 sm:text-4xl">
          The DFW Weekend Guide
        </h1>
        <p className="mt-4 max-w-3xl leading-relaxed text-zinc-400">
          Every editor pick across the Metroplex on one chronological timeline.
          Filter by zone, city, or vibe — or hit Smart Shuffle and let the
          weekend plan itself.
        </p>
        <p className="mt-3 text-xs text-zinc-600">
          Last updated {formatDate(updated)}
        </p>

        <WeekendGuide
          events={guideEvents}
          zones={ZONES}
          vibes={VIBES.map((v) => v.name)}
          timeSlots={TIME_SLOTS.map((t) => ({ slug: t.slug, label: t.label }))}
          adInterval={adConfig.zoneCInterval}
          adUnit={<AdSlot zone="C" />}
        />

        <div className="mt-14 max-w-xl">
          <NewsletterSignup />
        </div>
      </div>
    </>
  );
}
