"use client";

import { useState } from "react";
import { X } from "lucide-react";
import AdSenseUnit from "./AdSenseUnit";

/**
 * Zone D: mobile-only sticky bottom anchor (320x50 adhesion), dismissible.
 * Rendered only when AD_DENSITY=scale (see lib/adConfig.ts) — the layout
 * passes config in so this stays a pure client island.
 */
export default function MobileAnchorAd({
  client,
  slot,
}: {
  client: string;
  slot: string;
}) {
  const [dismissed, setDismissed] = useState(false);
  if (dismissed) return null;

  return (
    <div className="fixed inset-x-0 bottom-0 z-50 border-t border-surface-edge bg-surface-raised/95 backdrop-blur md:hidden">
      <div className="relative mx-auto flex h-[58px] max-w-[360px] items-center justify-center">
        <button
          type="button"
          onClick={() => setDismissed(true)}
          aria-label="Dismiss ad"
          className="absolute -top-3 right-1 flex h-6 w-6 items-center justify-center rounded-full border border-surface-edge bg-surface-card text-zinc-400"
        >
          <X size={13} aria-hidden="true" />
        </button>
        {client && slot ? (
          <AdSenseUnit
            client={client}
            slot={slot}
            format="horizontal"
            responsive={false}
            style={{ display: "inline-block", width: 320, height: 50 }}
          />
        ) : (
          <span className="text-[10px] uppercase tracking-[0.25em] text-zinc-600">
            Ad · anchor
          </span>
        )}
      </div>
    </div>
  );
}
