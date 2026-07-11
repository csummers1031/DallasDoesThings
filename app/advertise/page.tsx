import type { Metadata } from "next";
import Link from "next/link";
import { BadgeCheck, Mail, MapPin, Megaphone } from "lucide-react";
import Breadcrumbs from "@/components/Breadcrumbs";
import { cities, events, ZONES } from "@/lib/data";
import { SITE_NAME } from "@/lib/site";

export const metadata: Metadata = {
  title: "Advertise with Dallas Does Things — Reach DFW Locals",
  description:
    "Sponsor the DFW weekend guide locals actually use: Featured Partner placements on city and best-of pages, newsletter sponsorships, and zone takeovers across 46 city guides.",
  alternates: { canonical: "/advertise" },
  openGraph: {
    title: "Advertise with Dallas Does Things — Reach DFW Locals",
    description:
      "Featured Partner placements, newsletter sponsorships, and zone takeovers across 46 DFW city guides.",
    url: "/advertise",
  },
};

const CONTACT_EMAIL = process.env.SPONSOR_CONTACT_EMAIL ?? "";

const PLACEMENTS = [
  {
    name: "Featured Partner — City Page",
    detail:
      "A labeled premium card at the top of your city's guide (e.g. Things to Do in Plano), above the weekend picks. One partner per city, exclusive.",
  },
  {
    name: "Featured Partner — Best-Of List",
    detail:
      "A labeled premium card on a high-intent best-of page (e.g. Best Patios in Frisco). Your placement never affects editorial rankings — and readers trust the list because of it.",
  },
  {
    name: "Newsletter Sponsorship",
    detail:
      "Presenting sponsor of the Friday \"This Weekend in DFW\" email: your message at the top of the send, with a guaranteed link.",
  },
  {
    name: "Zone Takeover",
    detail:
      "Featured Partner across every city in one zone (e.g. all East Metro guides) — the efficient buy for multi-location businesses.",
  },
];

export default function AdvertisePage() {
  return (
    <div className="mx-auto max-w-3xl px-4 pt-8 sm:px-6">
      <Breadcrumbs
        crumbs={[
          { name: "Home", href: "/" },
          { name: "Advertise", href: "/advertise" },
        ]}
      />

      <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.25em] text-neon-indigo">
        <Megaphone size={14} aria-hidden="true" />
        Sponsorships
      </p>
      <h1 className="mt-2 text-3xl font-extrabold text-zinc-100 sm:text-4xl">
        Put your business in front of DFW&apos;s weekend planners
      </h1>
      <p className="mt-4 text-lg leading-relaxed text-zinc-400">
        {SITE_NAME} readers arrive with one intent: deciding where to spend
        this weekend&apos;s time and money. Sponsorships put your business
        inside that decision — clearly labeled, locally targeted, and never
        disguised as editorial.
      </p>

      <section aria-labelledby="audience" className="mt-10">
        <h2 id="audience" className="flex items-center gap-2 text-xl font-bold text-zinc-100">
          <MapPin size={18} className="text-neon-teal" aria-hidden="true" />
          The audience &amp; coverage map
        </h2>
        <p className="mt-3 leading-relaxed text-zinc-400">
          We publish {cities.length} city and neighborhood guides across all
          six DFW zones, plus {events.length}+ standing weekend picks, metro
          vibe guides, and an interactive weekend planner. Readers are DFW
          locals — not tourists — searching for exactly what nearby businesses
          sell: dinner tonight, patios Saturday, plans with the kids Sunday.
        </p>
        <ul className="mt-4 grid grid-cols-2 gap-2 text-sm text-zinc-400 sm:grid-cols-3">
          {ZONES.map((zone) => (
            <li key={zone} className="rounded-md border border-surface-edge bg-surface-card px-3 py-2">
              {zone} · {cities.filter((c) => c.zone === zone).length} guides
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="placements" className="mt-10">
        <h2 id="placements" className="flex items-center gap-2 text-xl font-bold text-zinc-100">
          <BadgeCheck size={18} className="text-neon-teal" aria-hidden="true" />
          Placement menu
        </h2>
        <div className="mt-4 space-y-4">
          {PLACEMENTS.map((p) => (
            <div key={p.name} className="rounded-lg border border-surface-edge bg-surface-card p-5">
              <h3 className="font-bold text-zinc-100">{p.name}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-zinc-400">{p.detail}</p>
            </div>
          ))}
        </div>
        <p className="mt-4 text-sm text-zinc-500">
          Monthly flat-rate pricing, no long-term contract required. Every
          sponsored unit is labeled — see our{" "}
          <Link href="/about" className="text-neon-indigo hover:text-neon-tealBright">
            editorial standards
          </Link>
          .
        </p>
      </section>

      <section aria-labelledby="contact" className="mt-10">
        <h2 id="contact" className="flex items-center gap-2 text-xl font-bold text-zinc-100">
          <Mail size={18} className="text-neon-teal" aria-hidden="true" />
          Get the rate card
        </h2>
        {CONTACT_EMAIL !== "" ? (
          <p className="mt-3 leading-relaxed text-zinc-400">
            Email{" "}
            <a
              href={`mailto:${CONTACT_EMAIL}?subject=Sponsorship%20inquiry`}
              className="font-semibold text-neon-tealBright hover:text-neon-teal"
            >
              {CONTACT_EMAIL}
            </a>{" "}
            with your business name and the cities you care about — we&apos;ll
            reply with availability and pricing within two business days.
          </p>
        ) : (
          <p className="mt-3 rounded-md border border-dashed border-surface-edge p-4 text-sm text-zinc-500">
            Sponsorship inquiries open soon. In the meantime, our reader
            newsletter is the best way to watch what we&apos;re building.
          </p>
        )}
      </section>
    </div>
  );
}
