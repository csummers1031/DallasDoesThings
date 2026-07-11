import Link from "next/link";
import { MapPin } from "lucide-react";
import { activeCategories, leagues } from "@/lib/data";

export default function Header() {
  const bestOf = activeCategories();
  const hasLeagues = leagues.length > 0;

  return (
    <header className="sticky top-0 z-40 border-b border-surface-edge bg-surface/90 backdrop-blur">
      <div className="mx-auto flex max-w-site items-center justify-between gap-4 px-4 py-3 sm:px-6">
        <Link href="/" className="group flex items-center gap-2" aria-label="Dallas Does Things home">
          <MapPin
            size={20}
            className="text-neon-teal transition group-hover:text-neon-tealBright"
            aria-hidden="true"
          />
          <span className="text-sm font-extrabold tracking-[0.22em] text-zinc-100 sm:text-base">
            DALLAS<span className="text-neon-teal"> DOES </span>THINGS
          </span>
        </Link>
        <nav aria-label="Primary" className="overflow-x-auto">
          <ul className="flex items-center gap-1 whitespace-nowrap text-sm text-zinc-400 sm:gap-2">
            <li>
              <Link
                href="/weekend-guide"
                className="rounded-md px-2 py-1.5 font-medium transition hover:bg-surface-card hover:text-neon-tealBright sm:px-3"
              >
                Weekend Guide
              </Link>
            </li>
            <li>
              <Link
                href="/vibes/foodie"
                className="rounded-md px-2 py-1.5 font-medium transition hover:bg-surface-card hover:text-neon-tealBright sm:px-3"
              >
                Vibes
              </Link>
            </li>
            {bestOf.length > 0 && (
              <li>
                <Link
                  href={`/best/${bestOf[0].slug}`}
                  className="rounded-md px-2 py-1.5 font-medium transition hover:bg-surface-card hover:text-neon-tealBright sm:px-3"
                >
                  Best Of
                </Link>
              </li>
            )}
            {hasLeagues && (
              <li>
                <Link
                  href="/sports-leagues"
                  className="rounded-md px-2 py-1.5 font-medium transition hover:bg-surface-card hover:text-neon-tealBright sm:px-3"
                >
                  Leagues
                </Link>
              </li>
            )}
            <li>
              <Link
                href="/about"
                className="rounded-md px-2 py-1.5 font-medium transition hover:bg-surface-card hover:text-neon-tealBright sm:px-3"
              >
                About
              </Link>
            </li>
          </ul>
        </nav>
      </div>
    </header>
  );
}
