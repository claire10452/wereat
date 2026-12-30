import {
  AddressSuggestion,
  Place,
  Reward,
  UserProfile
} from "@/types";

export const DEFAULT_CENTER = { latitude: 48.8566, longitude: 2.3522 };

import { foodKeywordFor, foodPhoto } from "@/services/foodPhotos";

// Toutes les images de l'app représentent de la nourriture (LoremFlickr + lock déterministe)
const photo = (seed: string, kw = "food") => foodPhoto(kw, seed);

export const MOCK_PLACES: Place[] = [
  {
    id: "p1",
    partnerId: "partner-1",
    name: "Le Petit Clerc",
    type: "restaurant",
    description:
      "Bistrot parisien convivial, cuisine de marché et plats généreux. Parfait pour un déjeuner entre amis.",
    address: "12 Rue du Bac, 75007 Paris",
    location: { latitude: 48.8546, longitude: 2.3266 },
    priceRange: 2,
    rating: 4.6,
    ratingCount: 812,
    photos: [photo("wereat-p1-a"), photo("wereat-p1-b"), photo("wereat-p1-c")],
    menu: [
      { id: "m1", name: "Blanquette de veau", description: "Riz pilaf, sauce crémeuse", price: 18.5, category: "Plats", available: true },
      { id: "m2", name: "Salade César poulet", description: "Poulet rôti, parmesan, croûtons", price: 13.9, category: "Entrées", available: true },
      { id: "m3", name: "Tarte au citron", description: "Meringue italienne maison", price: 7.5, category: "Desserts", available: true },
      { id: "m4", name: "Plat du jour végétarien", description: "Selon arrivage du marché", price: 14.9, category: "Plats", available: true }
    ],
    dietTags: ["vegetarien"],
    phone: "+33144390000",
    supportsReservation: true,
    supportsPickup: true,
    promo: {
      id: "promo-p1",
      title: "-20% sur les plats du jour",
      description: "Du lundi au vendredi, de 12h à 14h30. Hors boissons.",
      imageUrl: photo("wereat-promo-1"),
      endsAt: new Date(Date.now() + 3 * 86400000).toISOString()
    },
    openingHours: "Lun–Sam · 12h00–14h30 / 19h00–22h30",
    baseCrowd: "moderate"
  },
  {
    id: "p2",
    partnerId: "partner-2",
    name: "Kebab Royal Saint-Michel",
    type: "kebab",
    description: "Kebab XL, pain artisanal, sauces maison. Ouvert tard le soir.",
    address: "27 Boulevard Saint-Michel, 75005 Paris",
    location: { latitude: 48.8503, longitude: 2.3428 },
    priceRange: 1,
    rating: 4.4,
    ratingCount: 1204,
    photos: [photo("wereat-p2-a"), photo("wereat-p2-b")],
    menu: [
      { id: "m1", name: "Kebab XL poulet", description: "Pain maison, frites, sauce blanche", price: 8.5, category: "Kebabs", available: true },
      { id: "m2", name: "Tacos 3 viandes", description: "Gratiné au fromage, sauce au choix", price: 10.9, category: "Tacos", available: true },
      { id: "m3", name: "Assiette kebab", description: "Viande, frites, salade, pain", price: 13.5, category: "Assiettes", available: true }
    ],
    dietTags: ["halal"],
    phone: "+33146337000",
    supportsReservation: false,
    supportsPickup: true,
    openingHours: "Tous les jours · 11h30–00h00",
    baseCrowd: "high"
  },
  {
    id: "p3",
    partnerId: "partner-3",
    name: "Boulangerie U",
    type: "bakery",
    description: "Pains au levain, viennoiseries croustillantes et café de spécialité.",
    address: "85 Rue de Rennes, 75006 Paris",
    location: { latitude: 48.8447, longitude: 2.3295 },
    priceRange: 1,
    rating: 4.8,
    ratingCount: 540,
    photos: [photo("wereat-p3-a"), photo("wereat-p3-b"), photo("wereat-p3-c")],
    menu: [
      { id: "m1", name: "Croissant beurre", description: "Feuilletage pur beurre", price: 1.6, category: "Viennoiseries", available: true },
      { id: "m2", name: "Pain au levain 400g", description: "Cuit sur pierre chaque matin", price: 3.2, category: "Pains", available: true },
      { id: "m3", name: "Formule petit-déj", description: "Viennoiserie + jus + café", price: 6.9, category: "Formules", available: true }
    ],
    dietTags: ["vegetarien"],
    supportsReservation: false,
    supportsPickup: true,
    promo: {
      id: "promo-p3",
      title: "2 croissants achetés = 1 offert",
      description: "Avant 10h, du mardi au samedi.",
      imageUrl: photo("wereat-promo-3"),
      endsAt: new Date(Date.now() + 5 * 86400000).toISOString()
    },
    openingHours: "Mar–Dim · 7h00–19h30",
    baseCrowd: "high"
  },
  {
    id: "p4",
    partnerId: "partner-4",
    name: "Green Bowl Salad Bar",
    type: "salad_bar",
    description: "Salades composées minute, bowls healthy, jus détox. 100% vegan.",
    address: "52 Rue de Rivoli, 75004 Paris",
    location: { latitude: 48.8558, longitude: 2.3546 },
    priceRange: 2,
    rating: 4.5,
    ratingCount: 389,
    photos: [photo("wereat-p4-a"), photo("wereat-p4-b")],
    menu: [
      { id: "m1", name: "Bowl Tokyo", description: "Riz vinaigré, edamame, avocat, tofu mariné", price: 11.9, category: "Bowls", available: true },
      { id: "m2", name: "Salade César vegan", description: "Poulet végétal, sauce tahini", price: 10.5, category: "Salades", available: true },
      { id: "m3", name: "Jus détox vert", description: "Pomme, concombre, épinard, gingembre", price: 5.9, category: "Boissons", available: true }
    ],
    dietTags: ["vegan", "sans_gluten", "vegetarien", "sans_lactose", "sans_arachides"],
    supportsReservation: false,
    supportsPickup: true,
    openingHours: "Lun–Sam · 11h00–21h00",
    baseCrowd: "moderate"
  },
  {
    id: "p5",
    partnerId: "partner-5",
    name: "Café de Flore Style",
    type: "cafe",
    description: "Terrasse ensoleillée, cafés de spécialité, brunch le week-end.",
    address: "172 Boulevard Saint-Germain, 75006 Paris",
    location: { latitude: 48.8542, longitude: 2.3327 },
    priceRange: 2,
    rating: 4.3,
    ratingCount: 976,
    photos: [photo("wereat-p5-a"), photo("wereat-p5-b")],
    menu: [
      { id: "m1", name: "Flat white", description: "Double ristretto, lait micro-mousse", price: 4.2, category: "Cafés", available: true },
      { id: "m2", name: "Brunch complet", description: "Œufs, avocat, pain grillé, jus frais", price: 16.5, category: "Brunch", available: true },
      { id: "m3", name: "Tartine avocat œuf poché", description: "Pain au levain, graines de courge", price: 9.8, category: "Brunch", available: true }
    ],
    dietTags: ["vegetarien"],
    supportsReservation: false,
    supportsPickup: true,
    openingHours: "Tous les jours · 8h00–23h00",
    baseCrowd: "moderate"
  },
  {
    id: "p6",
    partnerId: "partner-6",
    name: "Burger House Châtelet",
    type: "fast_food",
    description: "Smash burgers, frites maison et milkshakes. Service rapide.",
    address: "8 Rue de la Ferronnerie, 75001 Paris",
    location: { latitude: 48.8587, longitude: 2.3479 },
    priceRange: 1,
    rating: 4.2,
    ratingCount: 1533,
    photos: [photo("wereat-p6-a"), photo("wereat-p6-b"), photo("wereat-p6-c")],
    menu: [
      { id: "m1", name: "Double smash burger", description: "Cheddar affiné, oignons confits, sauce maison", price: 11.9, category: "Burgers", available: true },
      { id: "m2", name: "Frites maison", description: "Sauce fromagère en supplément", price: 4.5, category: "Accompagnements", available: true },
      { id: "m3", name: "Milkshake vanille", description: "Gourmand et crémeux", price: 5.9, category: "Boissons", available: true }
    ],
    dietTags: ["halal"],
    supportsReservation: false,
    supportsPickup: true,
    promo: {
      id: "promo-p6",
      title: "Menu midi à 9,90€",
      description: "Burger + frites + boisson, de 11h30 à 14h30.",
      imageUrl: photo("wereat-promo-6"),
      endsAt: new Date(Date.now() + 10 * 86400000).toISOString()
    },
    openingHours: "Tous les jours · 11h00–23h00",
    baseCrowd: "high"
  },
  {
    id: "p7",
    partnerId: "partner-7",
    name: "O'uthor Halal Kitchen",
    type: "restaurant",
    description: "Cuisine orientale généreuse, couscous royal le vendredi, halal certifié.",
    address: "45 Rue des Rosiers, 75004 Paris",
    location: { latitude: 48.8575, longitude: 2.3572 },
    priceRange: 2,
    rating: 4.7,
    ratingCount: 688,
    photos: [photo("wereat-p7-a"), photo("wereat-p7-b")],
    menu: [
      { id: "m1", name: "Couscous royal", description: "Semoule, légumes, viandes variées", price: 19.9, category: "Plats", available: true },
      { id: "m2", name: "Chorba frik", description: "Soupe traditionnelle du Ramadan", price: 6.5, category: "Entrées", available: true },
      { id: "m3", name: "Baklava maison", description: "Miel et pistaches", price: 5.5, category: "Desserts", available: true }
    ],
    dietTags: ["halal"],
    supportsReservation: true,
    supportsPickup: true,
    openingHours: "Tous les jours · 11h30–23h00",
    baseCrowd: "high"
  },
  {
    id: "p8",
    partnerId: "partner-8",
    name: "Hôtel Lutetia Café",
    type: "hotel",
    description: "Salon de thé élégant au cœur de Saint-Germain, petit-déjeuner buffet.",
    address: "45 Boulevard Raspail, 75006 Paris",
    location: { latitude: 48.8492, longitude: 2.3315 },
    priceRange: 3,
    rating: 4.6,
    ratingCount: 421,
    photos: [photo("wereat-p8-a"), photo("wereat-p8-b")],
    menu: [
      { id: "m1", name: "Petit-déjeuner buffet", description: "Viennoiseries, fruits, œufs, boissons", price: 24.0, category: "Formules", available: true },
      { id: "m2", name: "Assiette de fromages", description: "Sélection de 5 fromages AOP", price: 14.0, category: "Plats", available: true }
    ],
    dietTags: ["vegetarien", "casher"],
    supportsReservation: true,
    supportsPickup: false,
    openingHours: "Tous les jours · 6h30–23h00",
    baseCrowd: "low"
  },
  {
    id: "p9",
    partnerId: "partner-9",
    name: "Poké Casher & Fresh",
    type: "salad_bar",
    description: "Bols poké frais, saumon casher, options sans gluten.",
    address: "18 Rue Sainte-Anne, 75001 Paris",
    location: { latitude: 48.8657, longitude: 2.3384 },
    priceRange: 2,
    rating: 4.4,
    ratingCount: 302,
    photos: [photo("wereat-p9-a"), photo("wereat-p9-b")],
    menu: [
      { id: "m1", name: "Bowl saumon casher", description: "Riz vinaigré, avocat, edamame, sésame", price: 13.9, category: "Bowls", available: true },
      { id: "m2", name: "Bowl thon épicé", description: "Quinoa, mangue, coriandre", price: 12.9, category: "Bowls", available: true }
    ],
    dietTags: ["casher", "sans_gluten", "sans_huile_de_palme"],
    supportsReservation: false,
    supportsPickup: true,
    openingHours: "Lun–Sam · 11h30–21h30",
    baseCrowd: "moderate"
  },
  {
    id: "p10",
    partnerId: "partner-10",
    name: "Crêperie Bretonne Gwenn",
    type: "restaurant",
    description: "Galettes de sarrasin complètes, cidre brut. Ambiance bretonne garantie.",
    address: "3 Rue de Buci, 75006 Paris",
    location: { latitude: 48.8537, longitude: 2.3395 },
    priceRange: 1,
    rating: 4.5,
    ratingCount: 615,
    photos: [photo("wereat-p10-a"), photo("wereat-p10-b")],
    menu: [
      { id: "m1", name: "Galette complète", description: "Jambon, œuf, emmental", price: 9.5, category: "Galettes", available: true },
      { id: "m2", name: "Crêpe caramel beurre salé", description: "Généreuse", price: 5.5, category: "Crêpes", available: true }
    ],
    dietTags: ["vegetarien"],
    supportsReservation: true,
    supportsPickup: true,
    openingHours: "Mer–Dim · 12h00–15h00 / 19h00–22h00",
    baseCrowd: "low"
  }
];

export const MOCK_REWARDS: Reward[] = [
  {
    id: "r1",
    partnerId: "partner-3",
    partnerName: "Boulangerie U",
    title: "Croissant offert",
    description: "Un croissant pur beurre offert contre 50 Wereat Points.",
    costPoints: 50,
    imageUrl: photo("wereat-r1")
  },
  {
    id: "r2",
    partnerId: "partner-2",
    partnerName: "Kebab Royal",
    title: "Kebab XL gratuit",
    description: "Un kebab XL au choix offert contre 150 Wereat Points.",
    costPoints: 150,
    imageUrl: photo("wereat-r2")
  },
  {
    id: "r3",
    partnerId: "partner-5",
    partnerName: "Café de Flore Style",
    title: "Café + viennoiserie",
    description: "Un café de spécialité et une viennoiserie contre 80 Wereat Points.",
    costPoints: 80,
    imageUrl: photo("wereat-r3")
  },
  {
    id: "r4",
    partnerId: "partner-1",
    partnerName: "Le Petit Clerc",
    title: "-30% sur l'addition",
    description: "30% de remise sur votre prochaine visite contre 200 Wereat Points.",
    costPoints: 200,
    imageUrl: photo("wereat-r4")
  },
  {
    id: "r5",
    partnerId: "partner-4",
    partnerName: "Green Bowl",
    title: "Bowl offert",
    description: "Un bowl de votre choix offert contre 160 Wereat Points.",
    costPoints: 160,
    imageUrl: photo("wereat-r5")
  },
  {
    id: "r6",
    partnerId: "partner-6",
    partnerName: "Burger House",
    title: "Menu midi offert",
    description: "Un menu midi (burger + frites + boisson) contre 120 Wereat Points.",
    costPoints: 120,
    imageUrl: photo("wereat-r6")
  }
];

// Images 100% food : on réécrit les photos des lieux selon leur type et les récompenses selon leur titre
for (const p of MOCK_PLACES) {
  p.photos = (p.photos ?? []).map((_, i) => foodPhoto(foodKeywordFor(p.type), `${p.id}-${i}`));
  if (p.promo) p.promo.imageUrl = foodPhoto("food", `${p.id}-promo`);
}
for (const r of MOCK_REWARDS) {
  const kw = /croissant|viennoiser/i.test(r.title) ? "croissant"
    : /kebab/i.test(r.title) ? "kebab"
    : /caf\u00e9|coffee/i.test(r.title) ? "coffee"
    : /bowl|salade/i.test(r.title) ? "salad"
    : /burger|menu|frites/i.test(r.title) ? "burger"
    : "food";
  r.imageUrl = foodPhoto(kw, r.id);
}

export const ADDRESS_SUGGESTIONS: AddressSuggestion[] = [
  { label: "Gare de Lyon", subLabel: "Paris 12e", location: { latitude: 48.8443, longitude: 2.3745 } },
  { label: "Châtelet – Les Halles", subLabel: "Paris 1er", location: { latitude: 48.8588, longitude: 2.347 } },
  { label: "Montparnasse", subLabel: "Paris 14e", location: { latitude: 48.8422, longitude: 2.3219 } },
  { label: "République", subLabel: "Paris 3e", location: { latitude: 48.8676, longitude: 2.3631 } },
  { label: "Bastille", subLabel: "Paris 11e", location: { latitude: 48.8532, longitude: 2.3698 } },
  { label: "Saint-Lazare", subLabel: "Paris 8e", location: { latitude: 48.8767, longitude: 2.3255 } },
  { label: "Belleville", subLabel: "Paris 20e", location: { latitude: 48.8719, longitude: 2.3845 } },
  { label: "Nation", subLabel: "Paris 12e", location: { latitude: 48.8484, longitude: 2.3954 } }
];

export function mockProfile(partial?: Partial<UserProfile>): UserProfile {
  return {
    id: "user-demo",
    nom: "Martin",
    prenoms: "Léa",
    dateNaissance: "1999-04-12",
    email: "lea.martin@example.com",
    telephone: "+33612345678",
    points: 120,
    hasOnboarded: false,
    createdAt: new Date().toISOString(),
    ...partial
  };
}
