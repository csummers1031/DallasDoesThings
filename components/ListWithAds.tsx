import { Fragment, type ReactNode } from "react";
import AdSlot from "./ads/AdSlot";
import { adConfig } from "@/lib/adConfig";

/**
 * Zone C injection: renders content cards with an in-content ad unit after
 * every N cards, where N comes from the AD_DENSITY switch (growth=6, scale=3).
 * Units are lazy-mounted below the fold inside AdSlot, so LCP is untouched.
 */
export default function ListWithAds({
  items,
  className = "space-y-4",
  interval = adConfig.zoneCInterval,
}: {
  items: ReactNode[];
  className?: string;
  interval?: number;
}) {
  return (
    <div className={className}>
      {items.map((item, i) => (
        <Fragment key={i}>
          {item}
          {(i + 1) % interval === 0 && i + 1 < items.length && (
            <AdSlot zone="C" />
          )}
        </Fragment>
      ))}
    </div>
  );
}
