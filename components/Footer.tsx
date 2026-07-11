import Link from "next/link";
import { cities, ZONES, VIBES, activeCategories, leagues } from "@/lib/data";
import { CURRENT_YEAR, SITE_NAME } from "@/lib/site";
import NewsletterSignup from "./NewsletterSignup";

export default function Footer() {
  const bestOf = activeCategories();

  return (
    <footer className="mt-16 border-t border-surface-edge bg-surface-raised">
      <div className="mx-auto max-w-site px-4 py-12 sm:px-6">
        <div className="mb-10 max-w-xl">
          <NewsletterSignup compact />
        </div>

        <nav aria-label="Cities by zone" className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
          {ZONES.map((zone) => (
            <div key={zone}>
              <h2 className="mb-3 text-xs font-bold uppercase tracking-[0.2em] text-neon-teal">
                {zone}
              </h2>
              <ul className="grid grid-cols-2 gap-x-3 gap-y-1.5 text-sm text-zinc-400">
                {cities
                  .filter((c) => c.zone === zone)
                  .map((c) => (
                    <li key={c.slug}>
                      <Link
                        href={`/things-to-do/${c.slug}`}
                        className="transition hover:text-neon-tealBright"
                      >
                        {c.name}
                      </Link>
                    </li>
                  ))}
              </ul>
            </div>
          ))}
        </nav>

        <div className="mt-10 flex flex-wrap gap-x-6 gap-y-2 border-t border-surface-edge pt-6 text-sm text-zinc-400">
          {VIBES.map((v) => (
            <Link
              key={v.slug}
              href={`/vibes/${v.slug}`}
              className="transition hover:text-neon-tealBright"
            >
              {v.name}
            </Link>
          ))}
          {bestOf.map((c) => (
            <Link
              key={c.slug}
              href={`/best/${c.slug}`}
              className="transition hover:text-neon-tealBright"
            >
              Best {c.name}
            </Link>
          ))}
          {leagues.length > 0 && (
            <Link href="/sports-leagues" className="transition hover:text-neon-tealBright">
              Sports Leagues
            </Link>
          )}
          <Link href="/weekend-guide" className="transition hover:text-neon-tealBright">
            Weekend Guide
          </Link>
          <Link href="/about" className="transition hover:text-neon-tealBright">
            About
          </Link>
          <Link href="/advertise" className="transition hover:text-neon-tealBright">
            Advertise
          </Link>
        </div>

        <p className="mt-6 text-xs text-zinc-600">
          © {CURRENT_YEAR} {SITE_NAME}. Independent, locally written weekend
          guides for the Dallas–Fort Worth Metroplex.
        </p>
      </div>
    </footer>
  );
}
