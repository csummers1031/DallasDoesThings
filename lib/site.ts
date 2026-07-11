export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL ?? "https://dallasdoesthings.com"
).replace(/\/$/, "");

export const SITE_NAME = "Dallas Does Things";

export const SITE_DESCRIPTION =
  "Hyper-local weekend guides for the Dallas-Fort Worth Metroplex: things to do, best-of lists, and event picks across 46 DFW cities and neighborhoods.";

/** Computed at build time; used in best-of titles and copyright. */
export const CURRENT_YEAR = new Date().getFullYear();

export function absoluteUrl(path: string): string {
  return `${SITE_URL}${path.startsWith("/") ? path : `/${path}`}`;
}

export const ORGANIZATION_JSONLD = {
  "@type": "Organization",
  "@id": `${SITE_URL}/#organization`,
  name: SITE_NAME,
  url: SITE_URL,
  logo: {
    "@type": "ImageObject",
    url: `${SITE_URL}/icon.svg`,
  },
  // Populate with real profiles (X, Instagram, Facebook) as they launch.
  sameAs: [] as string[],
  areaServed: {
    "@type": "Place",
    name: "Dallas-Fort Worth Metroplex, Texas",
  },
};
