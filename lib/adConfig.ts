/**
 * Ad density switch. AD_DENSITY=growth|scale, read at build time.
 *
 * growth (launch default): Zones A + B only, Zone C every 6 cards, Zone D off.
 *   Protects Core Web Vitals and engagement signals while earning rankings.
 * scale (Mediavine/Raptive migration): Zone C every 3 cards, Zone D on.
 */

export type AdDensity = "growth" | "scale";

export const AD_DENSITY: AdDensity =
  process.env.AD_DENSITY === "scale" ? "scale" : "growth";

export const adConfig = {
  density: AD_DENSITY,
  /** Inject a Zone C in-content unit after every N content cards. */
  zoneCInterval: AD_DENSITY === "scale" ? 3 : 6,
  /** Mobile sticky bottom anchor (highest-RPM mobile unit). */
  zoneDEnabled: AD_DENSITY === "scale",
} as const;

export const ADSENSE_CLIENT = process.env.NEXT_PUBLIC_ADSENSE_CLIENT ?? "";

export const ADSENSE_SLOTS: Record<"A" | "B" | "C" | "D", string> = {
  A: process.env.NEXT_PUBLIC_ADSENSE_SLOT_A ?? "",
  B: process.env.NEXT_PUBLIC_ADSENSE_SLOT_B ?? "",
  C: process.env.NEXT_PUBLIC_ADSENSE_SLOT_C ?? "",
  D: process.env.NEXT_PUBLIC_ADSENSE_SLOT_D ?? "",
};
