import { ADSENSE_CLIENT, ADSENSE_SLOTS } from "@/lib/adConfig";
import AdSenseUnit from "./AdSenseUnit";
import LazyMount from "./LazyMount";

export type AdZone = "A" | "B" | "C" | "D";

const ZONE_META: Record<
  AdZone,
  { label: string; minHeight: number; className: string }
> = {
  // Full-width responsive leaderboard under the header (728x90 / 320x50).
  A: { label: "leaderboard", minHeight: 90, className: "w-full" },
  // Sticky sidebar rail on desktop (300x250 / 300x600).
  B: { label: "sidebar", minHeight: 250, className: "w-full max-w-[300px]" },
  // In-content unit injected between cards on list pages.
  C: { label: "in-content", minHeight: 250, className: "w-full" },
  // Mobile sticky bottom anchor (320x50).
  D: { label: "anchor", minHeight: 50, className: "w-full max-w-[320px]" },
};

function Placeholder({ zone }: { zone: AdZone }) {
  const meta = ZONE_META[zone];
  return (
    <div
      className="flex w-full items-center justify-center rounded-md border border-dashed border-surface-edge bg-surface-raised/60"
      style={{ minHeight: meta.minHeight }}
      aria-hidden="true"
    >
      <span className="text-[10px] font-medium uppercase tracking-[0.25em] text-zinc-600">
        Ad · {meta.label}
      </span>
    </div>
  );
}

/**
 * Reusable structural ad position. Env-driven:
 *  - NEXT_PUBLIC_ADSENSE_CLIENT unset -> styled placeholder (dev/staging).
 *  - Set -> live AdSense tag (slot ID via prop or NEXT_PUBLIC_ADSENSE_SLOT_*).
 * Zone C is lazy-mounted below the fold; Zone D is rendered via
 * MobileAnchorAd so it can be dismissible client-side.
 */
export default function AdSlot({
  zone,
  slotId,
  className = "",
}: {
  zone: AdZone;
  slotId?: string;
  className?: string;
}) {
  const meta = ZONE_META[zone];
  const slot = slotId ?? ADSENSE_SLOTS[zone];
  const live = ADSENSE_CLIENT !== "" && slot !== "";

  const unit = live ? (
    <AdSenseUnit
      client={ADSENSE_CLIENT}
      slot={slot}
      style={{ display: "block", minHeight: meta.minHeight }}
    />
  ) : (
    <Placeholder zone={zone} />
  );

  return (
    <div className={`${meta.className} ${className}`}>
      <p className="mb-1 text-center text-[9px] uppercase tracking-[0.3em] text-zinc-600">
        Advertisement
      </p>
      {zone === "C" ? (
        <LazyMount minHeight={meta.minHeight}>{unit}</LazyMount>
      ) : (
        unit
      )}
    </div>
  );
}
