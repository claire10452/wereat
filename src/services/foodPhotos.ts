import { ImageSourcePropType } from "react-native";
import { PlaceType } from "@/types";

/**
 * Toutes les images de l'app représentent de la nourriture.
 * Banque d'images locales (assets/food/*.jpg), téléchargées via Openverse/Wikimedia
 * (licences CC) puis vérifiées (Content-Type image, taille > 20 Ko).
 */

const FOOD_IMAGES: Record<string, number[]> = {
  breakfast: [require("../../assets/food/breakfast-0.jpg"), require("../../assets/food/breakfast-1.jpg"), require("../../assets/food/breakfast-2.jpg")],
  burger: [require("../../assets/food/burger-0.jpg"), require("../../assets/food/burger-1.jpg"), require("../../assets/food/burger-2.jpg")],
  coffee: [require("../../assets/food/coffee-0.jpg"), require("../../assets/food/coffee-1.jpg"), require("../../assets/food/coffee-2.jpg")],
  croissant: [require("../../assets/food/croissant-0.jpg"), require("../../assets/food/croissant-1.jpg"), require("../../assets/food/croissant-2.jpg")],
  gourmet: [require("../../assets/food/gourmet-0.jpg"), require("../../assets/food/gourmet-1.jpg"), require("../../assets/food/gourmet-2.jpg")],
  kebab: [require("../../assets/food/kebab-0.jpg"), require("../../assets/food/kebab-1.jpg"), require("../../assets/food/kebab-2.jpg")],
  pizza: [require("../../assets/food/pizza-0.jpg"), require("../../assets/food/pizza-1.jpg"), require("../../assets/food/pizza-2.jpg")],
  salad: [require("../../assets/food/salad-0.jpg"), require("../../assets/food/salad-1.jpg"), require("../../assets/food/salad-2.jpg")],
  sushi: [require("../../assets/food/sushi-0.jpg"), require("../../assets/food/sushi-1.jpg"), require("../../assets/food/sushi-2.jpg")],
  tacos: [require("../../assets/food/tacos-0.jpg"), require("../../assets/food/tacos-1.jpg"), require("../../assets/food/tacos-2.jpg")],
};

const FALLBACK_KW: Record<string, string> = {"pasta": "gourmet", "noodles": "gourmet", "curry": "gourmet", "seafood": "gourmet", "bread": "croissant", "dessert": "croissant", "barbecue": "burger", "food": "gourmet"};

const hash = (s: string) => [...s].reduce((a, c) => a + c.charCodeAt(0), 0);

/** Choisit une image food locale, déterministe via le seed. */
export function foodPhoto(keyword: string, seed: string | number): number {
  const kw = FOOD_IMAGES[keyword] ? keyword : (FALLBACK_KW[keyword] ?? "gourmet");
  const list = FOOD_IMAGES[kw] ?? FOOD_IMAGES["gourmet"];
  const idx = (typeof seed === "number" ? seed : hash(String(seed))) % list.length;
  return list[idx];
}

/** Convertit une entrée photos (uri distante ou asset local) en source Image. */
export function photoSource(p: string | number): ImageSourcePropType {
  return typeof p === "string" ? { uri: p } : p;
}

const TYPE_KW: Record<PlaceType, string> = {
  restaurant: "gourmet",
  fast_food: "burger",
  bakery: "croissant",
  kebab: "kebab",
  salad_bar: "salad",
  cafe: "coffee",
  hotel: "breakfast"
};

const CUISINE_KW: [RegExp, string][] = [
  [/pizza/i, "pizza"],
  [/sushi|japan/i, "sushi"],
  [/kebab|turk|shawarma|doner/i, "kebab"],
  [/burger|american|fast/i, "burger"],
  [/taco|mexic/i, "tacos"],
  [/pasta|ital/i, "pasta"],
  [/french|bistro|gourmet/i, "gourmet"],
  [/chinese|asian|thai|viet|noodle|ramen/i, "noodles"],
  [/indian|curry/i, "curry"],
  [/seafood|fish|grill/i, "seafood"],
  [/vegan|salad|healthy|bowl|poke/i, "salad"],
  [/bakery|bread|boulanger/i, "bread"],
  [/coffee|cafe|café/i, "coffee"],
  [/dessert|cake|pastry|sweet/i, "dessert"],
  [/barbecue|bbq|grill/i, "barbecue"]
];

/** Mot-clé alimentaire à partir du type de lieu et de la cuisine. */
export function foodKeywordFor(type: PlaceType, cuisine?: string): string {
  if (cuisine) {
    for (const [re, kw] of CUISINE_KW) if (re.test(cuisine)) return kw;
  }
  return TYPE_KW[type] ?? "gourmet";
}
