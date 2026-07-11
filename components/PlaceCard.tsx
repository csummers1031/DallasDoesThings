import { MapPin } from "lucide-react";
import type { Place } from "@/lib/types";
import { formatDate } from "@/lib/data";

/** Ranked entry on a best-of list page. */
export default function PlaceCard({
  place,
  rank,
}: {
  place: Place;
  rank: number;
}) {
  return (
    <article className="rounded-lg border border-surface-edge bg-surface-card p-5">
      <div className="flex items-start gap-4">
        <span
          aria-hidden="true"
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md border border-neon-teal/40 bg-surface-raised text-base font-extrabold text-neon-teal"
        >
          {rank}
        </span>
        <div className="min-w-0">
          <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
            <h3 className="text-lg font-bold text-zinc-100">{place.name}</h3>
            <span className="text-xs font-semibold text-neon-indigo">
              {place.priceLevel}
            </span>
            <span className="text-xs text-zinc-500">{place.neighborhood}</span>
          </div>
          <p className="mt-1 flex items-center gap-1 text-xs text-zinc-500">
            <MapPin size={12} className="text-neon-teal" aria-hidden="true" />
            {place.address}
          </p>
          <p className="mt-2 text-sm leading-relaxed text-zinc-400">
            {place.editorialNote}
          </p>
          <p className="mt-2 text-[11px] text-zinc-600">
            Checked {formatDate(place.lastUpdated)}
          </p>
        </div>
      </div>
    </article>
  );
}
