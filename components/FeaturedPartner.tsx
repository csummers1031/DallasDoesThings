import { BadgeCheck, ExternalLink } from "lucide-react";
import type { Sponsor } from "@/lib/types";

/**
 * "Featured Partner" card variant for direct sponsorships, driven by
 * data/sponsors.json. Callers pass the sponsors matched to their page
 * (sponsorsForCity / sponsorsForCategory); empty input renders nothing.
 */
export default function FeaturedPartner({ sponsors }: { sponsors: Sponsor[] }) {
  if (sponsors.length === 0) return null;

  return (
    <aside aria-label="Featured partners" className="mt-10 space-y-4">
      {sponsors.map((s) => (
        <div
          key={s.slug}
          className="rounded-lg border border-neon-indigo/40 bg-gradient-to-br from-surface-card to-surface-raised p-5 shadow-neon-indigo"
        >
          <p className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.25em] text-neon-indigo">
            <BadgeCheck size={13} aria-hidden="true" />
            {s.badge}
          </p>
          <h3 className="mt-2 text-lg font-bold text-zinc-100">{s.name}</h3>
          <p className="mt-1 text-sm text-zinc-400">{s.tagline}</p>
          <a
            href={s.url}
            rel="sponsored noopener"
            target="_blank"
            className="mt-3 inline-flex items-center gap-1.5 text-sm font-semibold text-neon-tealBright transition hover:text-neon-teal"
          >
            Visit {s.name}
            <ExternalLink size={13} aria-hidden="true" />
          </a>
        </div>
      ))}
    </aside>
  );
}
