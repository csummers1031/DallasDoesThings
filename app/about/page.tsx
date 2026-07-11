import type { Metadata } from "next";
import Link from "next/link";
import { MapPin, RefreshCw, ShieldCheck, Users } from "lucide-react";
import Breadcrumbs from "@/components/Breadcrumbs";
import JsonLd from "@/components/JsonLd";
import NewsletterSignup from "@/components/NewsletterSignup";
import { cities, events, ZONES } from "@/lib/data";
import { organizationJsonLd } from "@/lib/seo";
import { SITE_NAME } from "@/lib/site";

export const metadata: Metadata = {
  title: "About Dallas Does Things — A DFW-Local Publication",
  description:
    "Who writes Dallas Does Things, how we cover 46 DFW cities and neighborhoods, our update cadence, and the editorial standards behind every best-of list.",
  alternates: { canonical: "/about" },
  openGraph: {
    title: "About Dallas Does Things — A DFW-Local Publication",
    description:
      "Our mission, coverage area, update cadence, and editorial standards.",
    url: "/about",
  },
};

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 pt-8 sm:px-6">
      <Breadcrumbs
        crumbs={[
          { name: "Home", href: "/" },
          { name: "About", href: "/about" },
        ]}
      />
      <JsonLd data={organizationJsonLd()} />

      <h1 className="text-3xl font-extrabold text-zinc-100 sm:text-4xl">
        About {SITE_NAME}
      </h1>
      <p className="mt-4 text-lg leading-relaxed text-zinc-400">
        {SITE_NAME} is an independent, locally produced weekend guide for the
        Dallas–Fort Worth Metroplex. We answer one question, every week, for
        every corner of DFW: <em>what&apos;s actually worth your weekend?</em>
      </p>

      <section aria-labelledby="mission" className="mt-10">
        <h2 id="mission" className="flex items-center gap-2 text-xl font-bold text-zinc-100">
          <Users size={18} className="text-neon-teal" aria-hidden="true" />
          Our mission
        </h2>
        <p className="mt-3 leading-relaxed text-zinc-400">
          National platforms cover DFW like it&apos;s one city. It&apos;s not —
          it&apos;s dozens of them, and the weekend that works in Deep Ellum is
          useless advice in Royse City. We write every guide from the ground
          level: real neighborhoods, real drive times, real prices, and honest
          calls about what&apos;s worth crossing the Metroplex for.
        </p>
      </section>

      <section aria-labelledby="coverage" className="mt-10">
        <h2 id="coverage" className="flex items-center gap-2 text-xl font-bold text-zinc-100">
          <MapPin size={18} className="text-neon-teal" aria-hidden="true" />
          Coverage area
        </h2>
        <p className="mt-3 leading-relaxed text-zinc-400">
          We currently maintain {cities.length} city and neighborhood guides
          across six zones — {ZONES.join(", ")} — plus {events.length} standing
          weekend picks, metro-wide vibe guides, and a full interactive weekend
          planner. From Weatherford to Royse City, if it&apos;s in the
          Metroplex, it&apos;s on our map.
        </p>
      </section>

      <section aria-labelledby="cadence" className="mt-10">
        <h2 id="cadence" className="flex items-center gap-2 text-xl font-bold text-zinc-100">
          <RefreshCw size={18} className="text-neon-teal" aria-hidden="true" />
          Update cadence
        </h2>
        <p className="mt-3 leading-relaxed text-zinc-400">
          Guides are built on evergreen picks that we re-verify on a rolling
          basis, with dated &quot;Last updated&quot; stamps on every page.
          Best-of lists are re-ranked when reality changes — a slipped kitchen
          or a closed patio gets removed, not grandfathered. Seasonal and
          ticketed events are refreshed continuously as the calendar turns.
        </p>
      </section>

      <section aria-labelledby="standards" className="mt-10">
        <h2 id="standards" className="flex items-center gap-2 text-xl font-bold text-zinc-100">
          <ShieldCheck size={18} className="text-neon-teal" aria-hidden="true" />
          Editorial standards
        </h2>
        <ul className="mt-3 list-disc space-y-2 pl-5 leading-relaxed text-zinc-400">
          <li>
            <strong className="text-zinc-200">In person, always.</strong> No
            spot appears on a best-of list without an editor visit.
          </li>
          <li>
            <strong className="text-zinc-200">Never pay-to-play.</strong>{" "}
            Rankings can&apos;t be bought. Sponsored placements are clearly
            labeled &quot;Featured Partner&quot; and never affect list order.
          </li>
          <li>
            <strong className="text-zinc-200">No fabricated ratings.</strong>{" "}
            We publish our own editorial judgment, not invented star scores.
          </li>
          <li>
            <strong className="text-zinc-200">Affiliate transparency.</strong>{" "}
            Some outbound booking links earn us a commission at no cost to you;
            they&apos;re marked and never change a recommendation.
          </li>
          <li>
            <strong className="text-zinc-200">Corrections.</strong> Spot
            something wrong — a closed venue, a changed price? Tell us via the{" "}
            <Link href="/advertise" className="text-neon-indigo hover:text-neon-tealBright">
              contact details here
            </Link>{" "}
            and we&apos;ll fix it in the next update.
          </li>
        </ul>
      </section>

      <div className="mt-12">
        <NewsletterSignup />
      </div>
    </div>
  );
}
