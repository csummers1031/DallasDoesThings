import type { City, Category, Event, Place, Vibe } from "./types";
import {
  eventsForCity,
  timeSlotLabel,
  VIBES,
} from "./data";
import { nearbyEventsFor, type NearbyEvent } from "./geo";
import { absoluteUrl, ORGANIZATION_JSONLD, SITE_NAME, SITE_URL } from "./site";

// ── Breadcrumbs ───────────────────────────────────────────────────────────────

export interface Crumb {
  name: string;
  href: string;
}

export function breadcrumbJsonLd(crumbs: Crumb[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: crumbs.map((c, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: c.name,
      item: absoluteUrl(c.href),
    })),
  };
}

// ── Page-level JSON-LD ────────────────────────────────────────────────────────

export function websiteJsonLd() {
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        "@id": `${SITE_URL}/#website`,
        name: SITE_NAME,
        url: SITE_URL,
        description:
          "Weekend guides, best-of lists, and things to do across the Dallas-Fort Worth Metroplex.",
        publisher: { "@id": `${SITE_URL}/#organization` },
      },
      { ...ORGANIZATION_JSONLD, "@context": undefined },
    ],
  };
}

export function organizationJsonLd() {
  return { "@context": "https://schema.org", ...ORGANIZATION_JSONLD };
}

export function eventJsonLd(event: Event, city: City) {
  return {
    "@context": "https://schema.org",
    "@type": "Event",
    name: event.title,
    description: event.description,
    eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode",
    eventStatus: "https://schema.org/EventScheduled",
    ...(event.startDate ? { startDate: event.startDate } : {}),
    location: {
      "@type": "Place",
      name: `${event.title} — ${city.name}`,
      address: {
        "@type": "PostalAddress",
        addressLocality: city.name,
        addressRegion: "TX",
        addressCountry: "US",
      },
      geo: {
        "@type": "GeoCoordinates",
        latitude: event.lat,
        longitude: event.lng,
      },
    },
    organizer: { "@id": `${SITE_URL}/#organization` },
    url: absoluteUrl(`/events/${event.slug}`),
  };
}

/** ItemList of events for city and vibe pages. */
export function eventItemListJsonLd(
  name: string,
  items: { event: Event; cityName: string }[]
) {
  return {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name,
    numberOfItems: items.length,
    itemListElement: items.map(({ event, cityName }, i) => ({
      "@type": "ListItem",
      position: i + 1,
      url: absoluteUrl(`/events/${event.slug}`),
      item: {
        "@type": "Event",
        name: event.title,
        description: event.description.slice(0, 160),
        eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode",
        eventStatus: "https://schema.org/EventScheduled",
        ...(event.startDate ? { startDate: event.startDate } : {}),
        location: {
          "@type": "Place",
          name: cityName,
          address: {
            "@type": "PostalAddress",
            addressLocality: cityName,
            addressRegion: "TX",
            addressCountry: "US",
          },
        },
        url: absoluteUrl(`/events/${event.slug}`),
      },
    })),
  };
}

/**
 * ItemList of LocalBusiness entries for best-of pages.
 * Deliberately NO aggregateRating — we never fabricate review data.
 */
export function placeItemListJsonLd(
  name: string,
  placesList: Place[],
  city: City
) {
  return {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name,
    numberOfItems: placesList.length,
    itemListElement: placesList.map((p, i) => ({
      "@type": "ListItem",
      position: i + 1,
      item: {
        "@type": "LocalBusiness",
        name: p.name,
        priceRange: p.priceLevel,
        address: {
          "@type": "PostalAddress",
          streetAddress: p.address,
          addressLocality: city.name,
          addressRegion: "TX",
          addressCountry: "US",
        },
        geo: { "@type": "GeoCoordinates", latitude: p.lat, longitude: p.lng },
      },
    })),
  };
}

export interface Faq {
  question: string;
  answer: string;
}

export function faqJsonLd(faqs: Faq[]) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((f) => ({
      "@type": "Question",
      name: f.question,
      acceptedAnswer: { "@type": "Answer", text: f.answer },
    })),
  };
}

// ── Extractable answer blocks (AEO) ──────────────────────────────────────────
// 40-60 word direct-answer summaries generated from the page's actual data so
// they can never contradict the content below them.

function listNames(titles: string[], max = 3): string {
  const picks = titles.slice(0, max);
  if (picks.length <= 1) return picks[0] ?? "";
  return `${picks.slice(0, -1).join(", ")}, and ${picks[picks.length - 1]}`;
}

export function cityAnswerBlock(
  city: City,
  direct: Event[],
  nearby: NearbyEvent[]
): string {
  if (direct.length > 0) {
    const vibes = [...new Set(direct.map((e) => e.vibe.toLowerCase()))];
    return `The best things to do in ${city.name} this weekend include ${listNames(
      direct.map((e) => e.title)
    )}. Our editors track ${direct.length} standing weekend pick${
      direct.length === 1 ? "" : "s"
    } in ${city.name}, spanning ${vibes.slice(0, 3).join(", ")} plans, plus more options in nearby ${
      city.zone
    } cities below.`;
  }
  const nearNames = listNames(nearby.map((n) => n.event.title));
  const closest = nearby[0];
  const closestKm = closest ? Math.max(1, Math.round(closest.distanceKm)) : 0;
  return `${city.name} is a short drive from this weekend's best DFW plans: ${nearNames} all sit within easy reach — the closest about ${closestKm} km away. Below, our editors map the top picks near ${city.name}, ranked by distance, plus nearby ${city.zone} towns worth the trip.`;
}

export function bestOfAnswerBlock(
  city: City,
  category: Category,
  list: Place[]
): string {
  return `The best ${category.pluralNoun} in ${city.name} right now are ${listNames(
    list.map((p) => p.name)
  )}. Our editors rank ${list.length} ${category.pluralNoun} in ${
    city.name
  } below — every pick vetted in person, with what to order and when to go, updated for ${new Date().getFullYear()}.`;
}

export function vibeAnswerBlock(vibeName: Vibe, list: Event[]): string {
  const zones = [...new Set(list.map((e) => e.zone))];
  return `The top ${vibeName.toLowerCase()} plans in Dallas-Fort Worth this weekend include ${listNames(
    list.map((e) => e.title)
  )}. Our editors track ${list.length} ${vibeName.toLowerCase()} picks across ${
    zones.length
  } DFW zones — from ${zones[0]} to ${zones[zones.length - 1]} — each with its own detailed guide below.`;
}

// ── FAQ generation from real page data ───────────────────────────────────────

export function cityFaqs(
  city: City,
  direct: Event[],
  nearby: NearbyEvent[]
): Faq[] {
  const pool = direct.length > 0 ? direct : nearby.map((n) => n.event);
  const faqs: Faq[] = [];

  const night = pool.filter(
    (e) => e.timeSlot === "friday_night" || e.timeSlot === "sat_night"
  );
  faqs.push({
    question: `What is there to do in ${city.name} at night?`,
    answer:
      night.length > 0
        ? `${night.length === 1 ? "The standout night plan" : "Standout night plans"} ${
            direct.length > 0 ? `in ${city.name}` : `near ${city.name}`
          } ${night.length === 1 ? "is" : "include"} ${listNames(
            night.map((e) => e.title)
          )}. ${night[0].title} runs on ${
            night[0].timeSlot === "friday_night" ? "Friday" : "Saturday"
          } nights and is a ${night[0].priceRange} outing.`
        : `${city.name}'s own calendar is quieter after dark, but ${listNames(
            pool.map((e) => e.title),
            2
          )} are close by, and nearby ${city.zone} cities listed below add late options within a short drive.`,
  });

  const cheap = pool.filter((e) => e.priceRange === "$");
  faqs.push({
    question: `What are free or cheap things to do in ${city.name}?`,
    answer:
      cheap.length > 0
        ? `${listNames(cheap.map((e) => e.title))} ${
            cheap.length === 1 ? "is" : "are"
          } the budget pick${cheap.length === 1 ? "" : "s"} ${
            direct.length > 0 ? `in ${city.name}` : `near ${city.name}`
          } — everything on that list costs $ (roughly the price of coffee and parking).`
        : `The most affordable picks ${
            direct.length > 0 ? `in ${city.name}` : `near ${city.name}`
          } start at ${pool
            .map((e) => e.priceRange)
            .sort((a, b) => a.length - b.length)[0]}: ${listNames(
            pool
              .slice()
              .sort((a, b) => a.priceRange.length - b.priceRange.length)
              .map((e) => e.title),
            2
          )}.`,
  });

  const family = pool.filter((e) => e.vibe === "Family Outing");
  if (family.length > 0) {
    faqs.push({
      question: `What can families do in ${city.name} this weekend?`,
      answer: `${listNames(family.map((e) => e.title))} ${
        family.length === 1 ? "is" : "are"
      } the family pick${family.length === 1 ? "" : "s"} ${
        direct.length > 0 ? `in ${city.name}` : `near ${city.name}`
      }, with ${timeSlotLabel(family[0].timeSlot).toLowerCase()} timing that works around naps and bedtimes.`,
    });
  }

  const nearbyTown = nearby[0];
  if (nearbyTown) {
    faqs.push({
      question: `What's worth a short drive from ${city.name}?`,
      answer: `${nearbyTown.event.title} is about ${Math.max(
        1,
        Math.round(nearbyTown.distanceKm)
      )} km from ${city.name}${
        nearby[1]
          ? `, and ${nearby[1].event.title} is close behind at roughly ${Math.max(
              1,
              Math.round(nearby[1].distanceKm)
            )} km`
          : ""
      }. Both are covered in the "Near ${city.name}" picks on this page.`,
    });
  }

  faqs.push({
    question: `How often is this ${city.name} guide updated?`,
    answer: `Every pick on this page is an evergreen editorial selection reviewed on an ongoing basis; the "Last updated" date near the top reflects the most recent data refresh. New events are added as DFW's weekend calendar changes.`,
  });

  return faqs.slice(0, 5);
}

export function bestOfFaqs(
  city: City,
  category: Category,
  list: Place[]
): Faq[] {
  const faqs: Faq[] = [];
  faqs.push({
    question: `What are the best ${category.pluralNoun} in ${city.name}?`,
    answer: `Our current top three: ${listNames(
      list.map((p) => p.name)
    )}. The full ranked list of ${list.length} covers ${[
      ...new Set(list.map((p) => p.neighborhood)),
    ]
      .slice(0, 3)
      .join(", ")} and beyond.`,
  });
  const cheap = list.filter(
    (p) => p.priceLevel === "$" || p.priceLevel === "$$"
  );
  faqs.push({
    question: `What are the best cheap ${category.pluralNoun} in ${city.name}?`,
    answer:
      cheap.length > 0
        ? `For value, start with ${listNames(
            cheap.map((p) => p.name)
          )} — every one of ${
            cheap.length === 1 ? "them sits" : "these sits"
          } in the $–$$ range while still making our ranked list.`
        : `Every spot currently on this list runs $$$ and up; when a strong budget option in ${city.name} earns a place, it will appear here.`,
  });
  faqs.push({
    question: `How do you choose the ${category.pluralNoun} on this list?`,
    answer: `Every entry is selected editorially: visited in person, ranked on quality and consistency, never pay-to-play. Sponsored placements are always labeled and never affect rankings. See our editorial standards on the About page.`,
  });
  return faqs;
}
