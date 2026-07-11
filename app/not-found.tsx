import type { Metadata } from "next";
import Link from "next/link";
import { Compass } from "lucide-react";

export const metadata: Metadata = {
  title: "Page Not Found",
  robots: { index: false },
};

export default function NotFound() {
  return (
    <div className="mx-auto flex max-w-site flex-col items-center px-4 py-24 text-center sm:px-6">
      <Compass size={40} className="text-neon-teal" aria-hidden="true" />
      <h1 className="mt-4 text-3xl font-extrabold text-zinc-100">
        That page wandered off the map
      </h1>
      <p className="mt-3 max-w-md text-zinc-400">
        We couldn&apos;t find that one — but the whole Metroplex is one click
        away.
      </p>
      <div className="mt-6 flex gap-3">
        <Link
          href="/"
          className="rounded-md bg-neon-teal px-5 py-2.5 text-sm font-bold text-surface transition hover:bg-neon-tealBright"
        >
          Back home
        </Link>
        <Link
          href="/weekend-guide"
          className="rounded-md border border-surface-edge px-5 py-2.5 text-sm font-semibold text-zinc-300 transition hover:border-neon-teal"
        >
          Weekend Guide
        </Link>
      </div>
    </div>
  );
}
