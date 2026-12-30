import { DietTag } from "@/types";

/**
 * Open Food Facts (world.openfoodfacts.org) — API JSON publique, sans clé.
 *  - fiche produit par code-barres : GET /api/v2/product/{code}.json
 *  - recherche par nom :              GET /cgi/search.pl?search_terms=...&json=1
 *  - recherche par label :           GET /cgi/search.pl?tagtype_0=labels&tag_0=halal&json=1
 * Utilisée pour connaître la constitution des produits (ingrédients, allergènes,
 * labels) et enrichir les filtres diététiques (halal, casher, vegan, sans gluten…).
 */
export const OFF_BASE = "https://world.openfoodfacts.org";

export interface OffProduct {
  code: string;
  product_name?: string;
  brands?: string;
  quantity?: string;
  image_front_url?: string;
  ingredients_text?: string;
  allergens_tags?: string[];
  labels_tags?: string[];
  nutriscore_grade?: string;
  ecoscore_grade?: string;
  ecoscore_score?: number;
  nova_group?: number;
}

const SEARCH_FIELDS = [
  "code", "product_name", "brands", "quantity", "image_front_url",
  "ingredients_text", "allergens_tags", "labels_tags",
  "nutriscore_grade", "ecoscore_grade", "nova_group"
].join(",");

export async function searchProducts(query: string, pageSize = 6): Promise<OffProduct[]> {
  const q = query.trim();
  if (!q) return [];
  const url =
    `${OFF_BASE}/cgi/search.pl?search_terms=${encodeURIComponent(q)}` +
    `&search_simple=1&action=process&json=1&page_size=${pageSize}&fields=${SEARCH_FIELDS}`;
  const res = await fetch(url, { headers: { "User-Agent": "wereat-dev/1.0" } });
  if (!res.ok) throw new Error(`Open Food Facts ${res.status}`);
  const data = await res.json();
  return (data.products ?? []).filter((p: OffProduct) => p.product_name);
}

export async function getProductByBarcode(code: string): Promise<OffProduct | null> {
  const res = await fetch(`${OFF_BASE}/api/v2/product/${encodeURIComponent(code)}.json`, {
    headers: { "User-Agent": "wereat-dev/1.0" }
  });
  if (!res.ok) return null;
  const data = await res.json();
  return data.status === 1 ? data.product : null;
}

/** Recherche de produits possédant un label donné (ex. "halal", "vegan", "gluten-free"). */
export async function searchProductsByLabel(label: string, pageSize = 10): Promise<OffProduct[]> {
  const url =
    `${OFF_BASE}/cgi/search.pl?tagtype_0=labels&tag_contains_0=contains&tag_0=${encodeURIComponent(label)}` +
    `&action=process&json=1&page_size=${pageSize}&fields=${SEARCH_FIELDS}`;
  const res = await fetch(url, { headers: { "User-Agent": "wereat-dev/1.0" } });
  if (!res.ok) throw new Error(`Open Food Facts ${res.status}`);
  const data = await res.json();
  return data.products ?? [];
}

/** Déduit les tags diététiques d'un produit OFF à partir de ses labels. */
export function productToDietTags(p: OffProduct): DietTag[] {
  const labels = (p.labels_tags ?? []).map((l) => l.toLowerCase());
  const out: DietTag[] = [];
  if (labels.some((l) => l.startsWith("en:halal"))) out.push("halal");
  if (labels.includes("en:kosher")) out.push("casher");
  if (labels.includes("en:vegan")) out.push("vegan");
  else if (labels.includes("en:vegetarian")) out.push("vegetarien");
  if (labels.includes("en:gluten-free") || labels.includes("en:no-gluten")) out.push("sans_gluten");
  if (labels.includes("en:lactose-free") || labels.includes("en:no-lactose")) out.push("sans_lactose");
  if (labels.includes("en:peanut-free") || labels.includes("en:no-peanut")) out.push("sans_arachides");
  if (labels.includes("en:palm-oil-free")) out.push("sans_huile_de_palme");
  return out;
}

const ALLERGEN_FR: Record<string, string> = {
  "en:milk": "Lait", "en:nuts": "Fruits à coque", "en:peanuts": "Arachides",
  "en:soybeans": "Soja", "en:eggs": "Œufs", "en:gluten": "Gluten",
  "en:fish": "Poisson", "en:crustaceans": "Crustacés", "en:molluscs": "Mollusques",
  "en:sesame-seeds": "Sésame", "en:celery": "Céleri", "en:mustard": "Moutarde",
  "en:sulphur-dioxide-and-sulphites": "Sulfites", "en:lupin": "Lupin"
};

export function allergenLabel(tag: string): string {
  return ALLERGEN_FR[tag.toLowerCase()] ?? tag.replace(/^en:/, "");
}

export const NUTRISCORE_COLORS: Record<string, string> = {
  a: "#038141", b: "#85BB2F", c: "#FECB02", d: "#EE8100", e: "#E63E11"
};
