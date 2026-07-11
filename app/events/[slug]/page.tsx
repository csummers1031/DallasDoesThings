import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  CalendarClock,
  ExternalLink,
  MapPin,
  Sparkles,
  Wallet,
} from "lucide-react";
import AdSlot from "@/components/ads/AdSlot";
import BookExperiences from "@/components/BookExperiences";
import Breadcrumbs from "@/components/Breadcrumbs";
import EventCard from "@/components/EventCard";
import JsonLd from "@/components/JsonLd";
import SidebarLayout from "@/components/SidebarLayout";
import {
  events,
  eventsForCity,
  formatDate,
  getCity,
  getEvent,
  timeSlotLabel,
  vibeSlug,
} from "@/lib/data";
import { haversineKm } from "@/lib/geo";
import { buildOutboundLink } from "@/lib/links";
import { eventJsonLd } from "@/lib/seo";

interface Params {
  slug: string;
}

export function generateStaticParams(): Params[] {
  return events.map((e) => ({ slug: e.slug }));
}

export const dynamicParams = false;

export function generateMetadata({ params }: { params: Params }): Metadata {
  const event = getEvent(params.slug);
  if (!event) return {};
  const city = getCity(event.citySlug);
  const description = `${event.title} in ${city?.name ?? "DFW"}: ${event.description.slice(0, 140).trim()}…`;
  return {
    title: `${event.title} — ${city?.name ?? "DFW"} Guide`,
    description,
    alternates: { canonical: `/events/${event.slug}` },
    openGraph: {
      title: `${event.title} — ${city?.name ?? "DFW"} Guide`,
      description,
      url: `/events/${event.slug}`,
      type: "article",
    },
  };
}

export default function EventPage({ params }: { params: Params }) {
  const event = getEvent(params.slug);
  if (!event) notFound();
  const city = getCity(event.citySlug);
  if (!city) notFound();

  const sameCity = eventsForCity(city.slug).filter((e) => e.slug !== event.slug);
  const related = events
    .filter((e) => e.slug !== event.slug && e.vibe === event.vibe)
    .map((e) => ({ e, d: haversineKm(event, e) }))
    .sort((a, b) => a.d - b.d)
    .slice(0, 3)
    .map(({ e }) => e);

  const crumbs = [
    { name: "Home", href: "/" },
    { name: city.name, href: `/things-to-do/${city.slug}` },
    { name: event.title, href: `/events/${event.slug}` },
  ];

  const facts = [
    { icon: MapPin, label: "Where", value: `${city.name} · ${city.zone}` },
    { icon: CalendarClock, label: "When", value: timeSlotLabel(event.timeSlot) },
    { icon: Sparkles, label: "Vibe", value: event.vibe },
    { icon: Wallet, label: "Price", value: event.priceRange },
  ];

  return (
    <>
      <div className="mx-auto max-w-site px-4 pt-6 sm:px-6">
        <AdSlot zone="A" />
      </div>
      <SidebarLayout>
        <div className="pt-8">
          <Breadcrumbs crumbs={crumbs} />
          <JsonLd data={eventJsonLd(event, city)} />

          <p className="text-xs font-bold uppercase tracking-[0.25em] text-neon-indigo">
            {event.evergreen ? "Evergreen weekend pick" : "Event"}
          </p>
          <h1 className="mt-2 text-3xl font-extrabold text-zinc-100 sm:text-4xl">
            {event.title}
          </h1>
          <p className="mt-3 text-xs text-zinc-600">
            Last updated {formatDate(event.lastUpdated)}
          </p>

          <dl className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {facts.map((f) => (
              <div
                key={f.label}
                className="rounded-lg border border-surface-edge bg-surface-card p-3"
              >
                <dt className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-widest text-zinc-500">
                  <f.icon size={12} className="text-neon-teal" aria-hidden="true" />
                  {f.label}
                </dt>
                <dd className="mt-1 text-sm font-semibold text-zinc-200">{f.value}</dd>
              </div>
            ))}
          </dl>

          <div className="prose-invert mt-8 max-w-3xl">
            <p className="text-base leading-relaxed text-zinc-300">
              {event.description}
            </p>
          </div>

          {event.sourceUrl && (
            <a
              href={buildOutboundLink(event.sourceUrl)}
              rel="sponsored noopener"
              target="_blank"
              className="mt-6 inline-flex items-center gap-2 rounded-md bg-neon-teal px-5 py-2.5 text-sm font-bold text-surface transition hover:bg-neon-tealBright"
            >
              Tickets &amp; details
              <ExternalLink size={14} aria-hidden="true" />
            </a>
          )}

          <BookExperiences cityName={city.name} />

          {/* Internal link modules back to city and vibe pages */}
          <section aria-labelledby="plan-more" className="mt-12">
            <h2 id="plan-more" className="text-xl font-bold text-zinc-100">
              Build the rest of your weekend
            </h2>
            <ul className="mt-4 flex flex-wrap gap-3 text-sm">
              <li>
                <Link
                  href={`/things-to-do/${city.slug}`}
                  className="rounded-full border border-surface-edge px-4 py-2 font-semibold text-zinc-300 transition hover:border-neon-teal hover:text-neon-tealBright"
                >
                  Things to do in {city.name}
                </Link>
              </li>
              <li>
                <Link
                  href={`/things-to-do/${city.slug}/${vibeSlug(event.vibe)}`}
                  className="rounded-full border border-surface-edge px-4 py-2 font-semibold text-zinc-300 transition hover:border-neon-teal hover:text-neon-tealBright"
                >
                  {event.vibe} in {city.name}
                </Link>
              </li>
              <li>
                <Link
                  href={`/vibes/${vibeSlug(event.vibe)}`}
                  className="rounded-full border border-surface-edge px-4 py-2 font-semibold text-zinc-300 transition hover:border-neon-teal hover:text-neon-tealBright"
                >
                  {event.vibe} across DFW
                </Link>
              </li>
              <li>
                <Link
                  href="/weekend-guide"
                  className="rounded-full border border-surface-edge px-4 py-2 font-semibold text-zinc-300 transition hover:border-neon-teal hover:text-neon-tealBright"
                >
                  Full weekend guide
                </Link>
              </li>
            </ul>
          </section>

          {sameCity.length > 0 && (
            <section aria-labelledby="same-city" className="mt-10">
              <h2 id="same-city" className="text-xl font-bold text-zinc-100">
                Also in {city.name}
              </h2>
              <div className="mt-4 space-y-4">
                {sameCity.map((e) => (
                  <EventCard key={e.id} event={e} />
                ))}
              </div>
            </section>
          )}

          {related.length > 0 && (
            <section aria-labelledby="related" className="mt-10">
              <h2 id="related" className="text-xl font-bold text-zinc-100">
                More {event.vibe} picks nearby
              </h2>
              <div className="mt-4 space-y-4">
                {related.map((e) => (
                  <EventCard key={e.id} event={e} distanceKm={haversineKm(event, e)} />
                ))}
              </div>
            </section>
          )}
        </div>
      </SidebarLayout>
    </>
  );
}
