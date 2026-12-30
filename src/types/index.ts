export type PlaceType =
  | "restaurant"
  | "fast_food"
  | "bakery"
  | "kebab"
  | "salad_bar"
  | "hotel"
  | "cafe";

export type DietTag =
  | "halal"
  | "casher"
  | "vegetarien"
  | "sans_gluten"
  | "vegan"
  | "sans_lactose"
  | "sans_arachides"
  | "sans_huile_de_palme";

export type CrowdLevel = "low" | "moderate" | "high";

export type TravelMode = "walking" | "driving" | "transit";

export type PriceRange = 1 | 2 | 3;

export interface GeoPoint {
  latitude: number;
  longitude: number;
}

export interface MenuItem {
  id: string;
  name: string;
  description: string;
  price: number;
  category: string;
  photo?: string;
  available: boolean;
}

export interface Promo {
  id: string;
  title: string;
  description: string;
  imageUrl: string | number;
  endsAt: string;
}

export interface Place {
  id: string;
  partnerId: string;
  name: string;
  type: PlaceType;
  description: string;
  address: string;
  location: GeoPoint;
  priceRange: PriceRange;
  rating: number;
  ratingCount: number;
  photos: (string | number)[];
  menu: MenuItem[];
  dietTags: DietTag[];
  phone?: string;
  website?: string;
  supportsReservation: boolean;
  supportsPickup: boolean;
  promo?: Promo;
  openingHours: string;
  baseCrowd: CrowdLevel;
}

export interface CrowdReport {
  id: string;
  placeId: string;
  userId: string;
  level: CrowdLevel;
  location: GeoPoint;
  createdAt: string;
}

export interface Affluence {
  level: CrowdLevel;
  score: number;
  waitMinutes: number;
  reportsCount: number;
  updatedAt: string;
}

export interface Visit {
  id: string;
  userId: string;
  placeId: string;
  arrivedAt: string;
  crowdLevel?: CrowdLevel;
  pointsEarned: number;
  validated: boolean;
}

export interface PointsLedgerEntry {
  id: string;
  userId: string;
  delta: number;
  reason: string;
  placeId?: string;
  createdAt: string;
}

export interface Reward {
  id: string;
  partnerId: string;
  partnerName: string;
  title: string;
  description: string;
  costPoints: number;
  imageUrl: string | number;
  stock?: number;
}

export interface Redemption {
  id: string;
  userId: string;
  rewardId: string;
  rewardTitle: string;
  partnerName: string;
  code: string;
  createdAt: string;
}

export interface UserProfile {
  id: string;
  nom: string;
  prenoms: string;
  dateNaissance: string;
  email: string;
  telephone: string;
  points: number;
  hasOnboarded: boolean;
  createdAt: string;
}

export type Maneuver = "left" | "right" | "straight" | "u-turn" | "depart" | "arrive";

export interface RouteStep {
  instruction: string;
  distanceMeters: number;
  durationSeconds: number;
  maneuver: Maneuver;
}

export interface RouteResult {
  mode: TravelMode;
  distanceMeters: number;
  durationSeconds: number;
  polyline: GeoPoint[];
  steps: RouteStep[];
}

export interface GroupMember {
  userId: string;
  displayName: string;
  location?: GeoPoint;
  lastSeen: string;
}

export interface GroupSession {
  id: string;
  name: string;
  hostId: string;
  memberIds: string[];
  createdAt: string;
}

export interface GroupVote {
  placeId: string;
  voterId: string;
  createdAt: string;
}

export interface PlaceFilters {
  dietTags: DietTag[];
  types: PlaceType[];
}

export interface AddressSuggestion {
  label: string;
  subLabel: string;
  location: GeoPoint;
}

export const PLACE_TYPE_META: Record<PlaceType, { label: string; icon: string; color: string }> = {
  restaurant: { label: "Restaurant", icon: "🍽️", color: "#E8332A" },
  fast_food: { label: "Fast-food", icon: "🍔", color: "#FF7A1A" },
  bakery: { label: "Boulangerie", icon: "🥐", color: "#D9A441" },
  kebab: { label: "Kebab", icon: "🌯", color: "#C96A2B" },
  salad_bar: { label: "Bar à salade", icon: "🥗", color: "#1FA971" },
  hotel: { label: "Hôtel", icon: "🏨", color: "#5B6EE1" },
  cafe: { label: "Café", icon: "☕", color: "#8A5A3B" }
};

export const DIET_TAG_META: Record<DietTag, { label: string; icon: string }> = {
  sans_lactose: { label: "Sans lactose", icon: "🥛" },
  sans_arachides: { label: "Sans arachides", icon: "🥜" },
  sans_huile_de_palme: { label: "Sans huile de palme", icon: "🌴" },
  halal: { label: "Halal", icon: "☪️" },
  casher: { label: "Casher", icon: "✡️" },
  vegetarien: { label: "Végétarien", icon: "🌿" },
  sans_gluten: { label: "Sans gluten", icon: "🌾" },
  vegan: { label: "Vegan", icon: "🌱" }
};

export const CROWD_META: Record<CrowdLevel, { label: string; color: string; soft: string }> = {
  low: { label: "Peu fréquenté", color: "#1FA971", soft: "#E4F6EE" },
  moderate: { label: "Modéré", color: "#F5A623", soft: "#FDF3DF" },
  high: { label: "Très fréquenté", color: "#E8332A", soft: "#FDECEA" }
};

export const TRAVEL_MODE_META: Record<TravelMode, { label: string; icon: string }> = {
  walking: { label: "À pied", icon: "🚶" },
  driving: { label: "En voiture", icon: "🚗" },
  transit: { label: "En bus", icon: "🚌" }
};
