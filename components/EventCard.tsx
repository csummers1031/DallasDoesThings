import Link from "next/link";
import { CalendarClock, MapPin, Sparkles } from "lucide-react";
import type { Event } from "@/lib/types";
import { getCity, timeSlotLabel, vibeSlug } from "@/lib/data";

/**
 * Event card used on city, vibe, and homepage lists. `context` adds an
 * optional distance annotation for "Near {City}" fallback modules.
 */
export default function EventCard({
  event,
  distanceKm,
}: {
  event: Event;
  distanceKm?: number;
}) {
  const city = getCity(event.citySlug);
  return (
    <article className="group relative rounded-lg border border-surface-edge bg-surface-card p-5 transition hover:border-neon-teal/50 hover:shadow-neon-teal">
      <div className="flex items-start justify-between gap-3">
        <h3 className="text-lg font-bold leading-snug text-zinc-100">
          <Link
            href={`/events/${event.slug}`}
            className="after:absolute after:inset-0 group-hover:text-neon-tealBright"
          >
            {event.title}
          </Link>
        </h3>
        <span className="shrink-0 rounded border border-surface-edge px-1.5 py-0.5 text-xs font-semibold text-neon-indigo">
          {event.priceRange}
        </span>
      </div>
      <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-zinc-500">
        {city && (
          <span className="flex items-center gap-1">
            <MapPin size={12} className="text-neon-teal" aria-hidden="true" />
            {city.name}
            {distanceKm !== undefined && (
              <span className="text-zinc-600">
                · ~{Math.max(1, Math.round(distanceKm))} km away
              </span>
            )}
          </span>
        )}
        <span className="flex items-center gap-1">
          <CalendarClock size={12} className="text-neon-teal" aria-hidden="true" />
          {timeSlotLabel(event.timeSlot)}
        </span>
        <span className="flex items-center gap-1">
          <Sparkles size={12} className="text-neon-teal" aria-hidden="true" />
          {event.vibe}
        </span>
      </div>
      <p className="mt-3 line-clamp-3 text-sm leading-relaxed text-zinc-400">
        {event.description}
      </p>
      <p className="relative z-10 mt-3 text-xs">
        <Link
          href={`/vibes/${vibeSlug(event.vibe)}`}
          className="font-medium text-neon-indigo transition hover:text-neon-tealBright"
        >
          More {event.vibe} picks →
        </Link>
      </p>
    </article>
  );
}
