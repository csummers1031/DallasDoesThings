/**
 * Outbound link helper: every external CTA on the site is routed through
 * buildOutboundLink() so affiliate parameters can be appended from env config
 * with zero code changes. With no env vars set, URLs pass through untouched.
 */

const AFFILIATE_RULES: {
  hostIncludes: string;
  param: string;
  env: string;
}[] = [
  { hostIncludes: "viator.com", param: "pid", env: "VIATOR_PID" },
  {
    hostIncludes: "getyourguide.com",
    param: "partner_id",
    env: "GYG_PARTNER_ID",
  },
  {
    hostIncludes: "ticketmaster.com",
    param: "aid",
    env: "TICKET_AFFILIATE_ID",
  },
];

export function buildOutboundLink(url: string): string {
  let parsed: URL;
  try {
    parsed = new URL(url);
  } catch {
    return url;
  }
  for (const rule of AFFILIATE_RULES) {
    if (!parsed.hostname.includes(rule.hostIncludes)) continue;
    const value = process.env[rule.env];
    if (value && !parsed.searchParams.has(rule.param)) {
      parsed.searchParams.set(rule.param, value);
    }
  }
  return parsed.toString();
}

export interface ExperienceLink {
  label: string;
  href: string;
  partner: "Viator" | "GetYourGuide";
}

/**
 * Search-level experience deep links for a city — no API needed, just the
 * partner's public search URL with affiliate params appended. Returns [] when
 * no affiliate IDs are configured, which hides the module entirely.
 */
export function experienceLinksFor(cityName: string): ExperienceLink[] {
  const links: ExperienceLink[] = [];
  const query = encodeURIComponent(`${cityName} Texas`);
  if (process.env.VIATOR_PID) {
    links.push({
      label: `Tours & experiences in ${cityName} on Viator`,
      href: buildOutboundLink(
        `https://www.viator.com/searchResults/all?text=${query}`
      ),
      partner: "Viator",
    });
  }
  if (process.env.GYG_PARTNER_ID) {
    links.push({
      label: `Things to do in ${cityName} on GetYourGuide`,
      href: buildOutboundLink(
        `https://www.getyourguide.com/s/?q=${query}`
      ),
      partner: "GetYourGuide",
    });
  }
  return links;
}
