"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  CalendarClock,
  MapPin,
  Search,
  Sparkles,
  Wand2,
  X,
} from "lucide-react";
import VibeDonut from "./VibeDonut";

/** Serializable event shape handed down from the server page. */
export interface GuideEvent {
  slug: string;
  title: string;
  zone: string;
  citySlug: string;
  cityName: string;
  vibe: string;
  timeSlot: string;
  priceRange: string;
  description: string;
}

interface Props {
  events: GuideEvent[];
  zones: string[];
  vibes: string[];
  timeSlots: { slug: string; label: string }[];
  /** Zone C interval from the server-side AD_DENSITY switch. */
  adInterval: number;
  /** Pre-rendered ad node from the server (AdSlot zone C). */
  adUnit?: React.ReactNode;
}

/**
 * Interactive weekend timeline. The full timeline is server-rendered at build
 * time (this component SSRs with default filter state), so all content is in
 * the static HTML; hydration adds filtering, search, the donut, and Smart
 * Shuffle as progressive enhancement.
 */
export default function WeekendGuide({
  events,
  zones,
  vibes,
  timeSlots,
  adInterval,
  adUnit,
}: Props) {
  const [zone, setZone] = useState<string | null>(null);
  const [city, setCity] = useState<string | null>(null);
  const [vibe, setVibe] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [shuffleNote, setShuffleNote] = useState<string | null>(null);

  const cityOptions = useMemo(() => {
    const pool = zone ? events.filter((e) => e.zone === zone) : events;
    const seen = new Map<string, string>();
    for (const e of pool) seen.set(e.citySlug, e.cityName);
    return [...seen.entries()]
      .map(([slug, name]) => ({ slug, name }))
      .sort((a, b) => a.name.localeCompare(b.name));
  }, [events, zone]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return events.filter((e) => {
      if (zone && e.zone !== zone) return false;
      if (city && e.citySlug !== city) return false;
      if (vibe && e.vibe !== vibe) return false;
      if (
        q &&
        !`${e.title} ${e.cityName} ${e.description}`.toLowerCase().includes(q)
      )
        return false;
      return true;
    });
  }, [events, zone, city, vibe, query]);

  const vibeCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const e of filtered) counts[e.vibe] = (counts[e.vibe] ?? 0) + 1;
    return counts;
  }, [filtered]);

  const hasFilters = zone !== null || city !== null || vibe !== null || query !== "";

  function clearFilters() {
    setZone(null);
    setCity(null);
    setVibe(null);
    setQuery("");
    setShuffleNote(null);
  }

  /**
   * "AI Smart Shuffle": randomizes the filter set into an instant itinerary,
   * retrying until the combination covers at least 3 picks so the shuffle
   * never lands on an empty weekend.
   */
  function smartShuffle() {
    for (let attempt = 0; attempt < 24; attempt++) {
      const nextZone =
        Math.random() < 0.55 ? zones[Math.floor(Math.random() * zones.length)] : null;
      const nextVibe =
        Math.random() < 0.7 ? vibes[Math.floor(Math.random() * vibes.length)] : null;
      const matches = events.filter(
        (e) =>
          (nextZone === null || e.zone === nextZone) &&
          (nextVibe === null || e.vibe === nextVibe)
      );
      if (matches.length >= 3) {
        setZone(nextZone);
        setCity(null);
        setVibe(nextVibe);
        setQuery("");
        setShuffleNote(
          `Shuffled: ${nextVibe ?? "every vibe"} · ${nextZone ?? "all of DFW"} — ${matches.length} picks lined up.`
        );
        return;
      }
    }
    clearFilters();
    setShuffleNote("Shuffled: the whole Metroplex, wide open.");
  }

  const chip = (active: boolean) =>
    `rounded-full border px-3 py-1.5 text-xs font-semibold transition ${
      active
        ? "border-neon-teal bg-neon-teal/10 text-neon-tealBright"
        : "border-surface-edge text-zinc-400 hover:border-neon-teal/50 hover:text-zinc-200"
    }`;

  return (
    <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_280px]">
      <div className="min-w-0">
        {/* Filter bar */}
        <div className="rounded-lg border border-surface-edge bg-surface-card p-4">
          <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Zone filters">
            {zones.map((z) => (
              <button
                key={z}
                type="button"
                className={chip(zone === z)}
                aria-pressed={zone === z}
                onClick={() => {
                  setZone(zone === z ? null : z);
                  setCity(null);
                  setShuffleNote(null);
                }}
              >
                {z}
              </button>
            ))}
          </div>
          <div
            className="mt-3 flex flex-wrap items-center gap-2 border-t border-surface-edge pt-3"
            role="group"
            aria-label="City filters"
          >
            {cityOptions.map((c) => (
              <button
                key={c.slug}
                type="button"
                className={chip(city === c.slug)}
                aria-pressed={city === c.slug}
                onClick={() => {
                  setCity(city === c.slug ? null : c.slug);
                  setShuffleNote(null);
                }}
              >
                {c.name}
              </button>
            ))}
          </div>
          <div
            className="mt-3 flex flex-wrap items-center gap-2 border-t border-surface-edge pt-3"
            role="group"
            aria-label="Vibe filters"
          >
            {vibes.map((v) => (
              <button
                key={v}
                type="button"
                className={chip(vibe === v)}
                aria-pressed={vibe === v}
                onClick={() => {
                  setVibe(vibe === v ? null : v);
                  setShuffleNote(null);
                }}
              >
                <Sparkles size={11} className="mr-1 inline" aria-hidden="true" />
                {v}
              </button>
            ))}
          </div>
          <div className="mt-3 flex flex-col gap-2 border-t border-surface-edge pt-3 sm:flex-row">
            <label className="relative flex-1">
              <span className="sr-only">Search picks</span>
              <Search
                size={14}
                className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-zinc-600"
                aria-hidden="true"
              />
              <input
                type="search"
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setShuffleNote(null);
                }}
                placeholder="Search picks, cities, keywords…"
                className="w-full rounded-md border border-surface-edge bg-surface py-2 pl-9 pr-3 text-sm text-zinc-200 placeholder:text-zinc-600 focus:border-neon-teal focus:outline-none"
              />
            </label>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={smartShuffle}
                className="flex items-center gap-1.5 rounded-md bg-neon-indigoDeep px-4 py-2 text-sm font-bold text-white transition hover:bg-neon-indigo"
              >
                <Wand2 size={14} aria-hidden="true" />
                AI Smart Shuffle
              </button>
              {hasFilters && (
                <button
                  type="button"
                  onClick={clearFilters}
                  className="flex items-center gap-1 rounded-md border border-surface-edge px-3 py-2 text-sm text-zinc-400 transition hover:text-zinc-200"
                >
                  <X size={13} aria-hidden="true" />
                  Clear
                </button>
              )}
            </div>
          </div>
          {shuffleNote && (
            <p className="mt-3 text-xs font-medium text-neon-tealBright" role="status">
              {shuffleNote}
            </p>
          )}
        </div>

        {/* Chronological timeline */}
        {timeSlots.map((slot) => {
          const slotEvents = filtered.filter((e) => e.timeSlot === slot.slug);
          if (slotEvents.length === 0) return null;
          return (
            <section key={slot.slug} aria-labelledby={`slot-${slot.slug}`} className="mt-10">
              <h2
                id={`slot-${slot.slug}`}
                className="flex items-center gap-2 border-b border-surface-edge pb-2 text-xl font-bold text-zinc-100"
              >
                <CalendarClock size={18} className="text-neon-teal" aria-hidden="true" />
                {slot.label}
                <span className="text-sm font-normal text-zinc-500">
                  · {slotEvents.length}
                </span>
              </h2>
              <div className="mt-4 space-y-4">
                {slotEvents.map((e, i) => (
                  <div key={e.slug}>
                    <article className="group relative rounded-lg border border-surface-edge bg-surface-card p-5 transition hover:border-neon-teal/50">
                      <div className="flex items-start justify-between gap-3">
                        <h3 className="text-lg font-bold text-zinc-100">
                          <Link
                            href={`/events/${e.slug}`}
                            className="after:absolute after:inset-0 group-hover:text-neon-tealBright"
                          >
                            {e.title}
                          </Link>
                        </h3>
                        <span className="shrink-0 rounded border border-surface-edge px-1.5 py-0.5 text-xs font-semibold text-neon-indigo">
                          {e.priceRange}
                        </span>
                      </div>
                      <p className="mt-1.5 flex flex-wrap gap-x-4 gap-y-1 text-xs text-zinc-500">
                        <span className="flex items-center gap-1">
                          <MapPin size={12} className="text-neon-teal" aria-hidden="true" />
                          {e.cityName} · {e.zone}
                        </span>
                        <span className="flex items-center gap-1">
                          <Sparkles size={12} className="text-neon-teal" aria-hidden="true" />
                          {e.vibe}
                        </span>
                      </p>
                      <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-zinc-400">
                        {e.description}
                      </p>
                    </article>
                    {(i + 1) % adInterval === 0 && i + 1 < slotEvents.length && adUnit}
                  </div>
                ))}
              </div>
            </section>
          );
        })}

        {filtered.length === 0 && (
          <div className="mt-10 rounded-lg border border-dashed border-surface-edge p-8 text-center">
            <p className="text-zinc-400">
              Nothing matches those filters — try the Smart Shuffle, or clear a
              filter or two.
            </p>
            <button
              type="button"
              onClick={clearFilters}
              className="mt-3 rounded-md border border-neon-teal px-4 py-2 text-sm font-semibold text-neon-tealBright"
            >
              Reset filters
            </button>
          </div>
        )}
      </div>

      {/* Rail: donut lives beside the timeline on desktop, below on mobile */}
      <div className="lg:sticky lg:top-20 lg:self-start">
        <VibeDonut counts={vibeCounts} />
      </div>
    </div>
  );
}
