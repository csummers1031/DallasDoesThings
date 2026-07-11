import { Ticket, ExternalLink } from "lucide-react";
import { experienceLinksFor } from "@/lib/links";

/**
 * "Book experiences in {City}" affiliate module. Renders Viator/GetYourGuide
 * search-level deep links (no API needed) once VIATOR_PID / GYG_PARTNER_ID
 * exist in env, and hides entirely when they don't.
 */
export default function BookExperiences({ cityName }: { cityName: string }) {
  const links = experienceLinksFor(cityName);
  if (links.length === 0) return null;

  return (
    <section
      aria-label={`Book experiences in ${cityName}`}
      className="mt-10 rounded-lg border border-neon-teal/30 bg-surface-card p-5"
    >
      <h2 className="flex items-center gap-2 text-lg font-bold text-zinc-100">
        <Ticket size={18} className="text-neon-teal" aria-hidden="true" />
        Book experiences in {cityName}
      </h2>
      <p className="mt-1 text-sm text-zinc-400">
        Tours, tastings, and tickets from our booking partners. We may earn a
        commission at no cost to you.
      </p>
      <ul className="mt-3 space-y-2">
        {links.map((link) => (
          <li key={link.href}>
            <a
              href={link.href}
              rel="sponsored noopener"
              target="_blank"
              className="flex items-center gap-2 text-sm font-medium text-neon-indigo transition hover:text-neon-tealBright"
            >
              {link.label}
              <ExternalLink size={13} aria-hidden="true" />
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}
