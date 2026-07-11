export type Zone =
  | "Dallas Core"
  | "Fort Worth"
  | "North Suburbs"
  | "Mid-Cities"
  | "East Metro"
  | "South Metro";

export type Vibe =
  | "Foodie"
  | "Nightlife"
  | "Family Outing"
  | "Art & Culture"
  | "Budget-Friendly";

export type TimeSlot =
  | "friday_night"
  | "sat_morning"
  | "sat_afternoon"
  | "sat_night"
  | "sunday";

export type PriceRange = "$" | "$$" | "$$$" | "$$$$";

export interface City {
  slug: string;
  name: string;
  zone: Zone;
  lat: number;
  lng: number;
  population: number;
  blurb: string;
}

export interface Event {
  id: string;
  slug: string;
  title: string;
  zone: Zone;
  citySlug: string;
  vibe: Vibe;
  timeSlot: TimeSlot;
  priceRange: PriceRange;
  description: string;
  lat: number;
  lng: number;
  evergreen: boolean;
  sourceUrl: string | null;
  lastUpdated: string;
  startDate?: string;
}

export interface Category {
  slug: string;
  name: string;
  pluralNoun: string;
  introPattern: string;
}

export interface Place {
  slug: string;
  name: string;
  citySlug: string;
  category: string;
  priceLevel: PriceRange;
  neighborhood: string;
  address: string;
  lat: number;
  lng: number;
  editorialNote: string;
  lastUpdated: string;
}

export interface League {
  name: string;
  sport: string;
  citySlug: string;
  seasonality: string;
  skillLevel: string;
  signupUrl: string;
  priceRange: PriceRange;
  description: string;
}

export interface Sponsor {
  slug: string;
  name: string;
  tagline: string;
  url: string;
  citySlugs: string[];
  categorySlugs: string[];
  badge: string;
}

export interface VibeInfo {
  slug: string;
  name: Vibe;
  tagline: string;
}

export interface TimeSlotInfo {
  slug: TimeSlot;
  label: string;
  order: number;
}
