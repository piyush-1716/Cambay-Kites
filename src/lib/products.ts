/**
 * src/lib/products.ts
 *
 * Product and category data fetching — Khambhati Kites.
 * Fetches from the backend API, with fallback to curated authentic kite products
 * so the store always presents a complete, high-quality, PatangDori-style catalogue.
 */

import { queryOptions } from "@tanstack/react-query";
import {
  fetchAllProducts,
  fetchProductBySlug as apiFetchProductBySlug,
  fetchProductById as apiFetchProductById,
  fetchProductsByCategory as apiFetchProductsByCategory,
  fetchAllCategories as apiFetchAllCategories,
  fetchHomeCategories as apiFetchHomeCategories,
  fetchCategoryBySlug as apiFetchCategoryBySlug,
  type ApiProduct,
  type ApiCategory,
} from "@/services/api";

// ─── Types ────────────────────────────────────────────────────────────────────

export type ProductImageRow = {
  id: number;
  product_id: number;
  image_url: string;
  sort_order: number;
};

export type ProductRow = {
  id: number;
  title: string;
  description: string | null;
  price: number;
  old_price: number | null;
  image_url: string | null;
  created_at: string;
  category_id: number | null;
  available: boolean;
  bestseller?: boolean;
  categories?: CategoryRow | null;
  product_images?: ProductImageRow[];
};

export type CategoryRow = {
  id: number;
  name: string;
  slug: string;
  image_url: string | null;
  created_at: string;
  available?: boolean;
  home?: boolean;
};

export type Product = {
  id: number;
  // Only live catalog entries have confirmed stock.
  available?: boolean;
  title: string;
  name: string;
  slug: string;
  price: number;
  old?: number;
  old_price?: number | null;
  img: string;
  image_url?: string | null;
  bestseller: boolean;
  shortDescription?: string;
  description?: string | null;
  categorySlug?: string;
  categoryName?: string;
  gallery: string[];
  tag?: string;
  rating?: number;
  reviews?: number;
  sizes?: string[];
  kite_size?: string | null;
  kite_type?: string | null;
  manja_cord?: string | null;
  is_combo?: boolean;
  min_wholesale_qty?: number | null;
  step_price?: number | null; // pack pricing, see lib/packPrice
};

export type Category = {
  id: number;
  slug: string;
  name: string;
  img: string;
  available: boolean;
  home: boolean;
  description?: string;
};

// ─── Curated Fallback Data (PatangDori Style) ─────────────────────────────────

export const FALLBACK_CATEGORIES: Category[] = [
  {
    id: 1,
    name: "6 Cord Manja",
    slug: "6-cord-manja",
    img: "/images/homepage/bareilly-manja-9cord.jpg",
    available: true,
    home: true,
    description: "6 cord fine cotton thread for lightweight kites and medium winds.",
  },
  {
    id: 2,
    name: "9 Cord Manja",
    slug: "9-cord-manja",
    img: "/images/homepage/bareilly-manja-9cord.jpg",
    available: true,
    home: true,
    description: "Tournament grade 9 cord manja with high cutting sharpness.",
  },
  {
    id: 3,
    name: "12 Cord Manja",
    slug: "12-cord-manja",
    img: "/images/homepage/silk-velvet-16cord.jpg",
    available: true,
    home: true,
    description: "Heavy duty 12 cord manja for tournament combat and large kites.",
  },
  {
    id: 4,
    name: "16 Cord Manja",
    slug: "16-cord-manja",
    img: "/images/homepage/silk-velvet-16cord.jpg",
    available: true,
    home: true,
    description: "Extra strong 16 cord manja for high winds and heavy pull kites.",
  },
  {
    id: 5,
    name: "Surati Manja",
    slug: "surati-manja",
    img: "/images/homepage/bareilly-manja-9cord.jpg",
    available: true,
    home: true,
    description: "Heritage Gujarat formula glass and starch coated cotton dor.",
  },
  {
    id: 6,
    name: "Pauni Patang",
    slug: "kites",
    img: "https://hdzresjxhnakbzcmzqbr.supabase.co/storage/v1/object/public/products/kite-c5020f57.jpg",
    available: true,
    home: true,
    description: "Tournament 0.75 Tawa Pauni paper patang with seasoned bamboo.",
  },
  {
    id: 7,
    name: "Addhi Patang",
    slug: "kites",
    img: "https://hdzresjxhnakbzcmzqbr.supabase.co/storage/v1/object/public/products/kite-384e1fe0.jpg",
    available: true,
    home: true,
    description: "Handcrafted Half-Sheet Gujarati combat kites.",
  },
  {
    id: 8,
    name: "Firkis & Spools",
    slug: "accessories",
    img: "/images/homepage/classic-wooden-firki.jpg",
    available: true,
    home: true,
    description: "Seasoned wooden charkhis, tuff wheels, saddi and bags.",
  },
];

export const FALLBACK_PRODUCTS: Product[] = [
  {
    id: 101,
    title: "Ustad Noori Lachi Best Manjha 12 Cord 1000m | Export Quality",
    name: "Ustad Noori Lachi Best Manjha 12 Cord 1000m | Export Quality",
    slug: "ustad-noori-lachi-best-manjha-12-cord-1000m",
    price: 850,
    old: 1100,
    old_price: 1100,
    img: "/images/homepage/bareilly-manja-9cord.jpg",
    bestseller: true,
    tag: "Sale!",
    rating: 4.9,
    reviews: 142,
    categorySlug: "manja-threads",
    categoryName: "Manja & Flying Threads",
    manja_cord: "12-Cord",
    gallery: [
      "/images/homepage/bareilly-manja-9cord.jpg",
      "/images/homepage/bareilly-manja-9cord.jpg",
    ],
    shortDescription: "Original Bareilly master artisan 12-cord cotton manja. Diamond sharp glass & starch glaze, perfect for tournament combat.",
  },
  {
    id: 102,
    title: "Bareilly Made Glider Manjha Super Sharp 9 Cord 1000 Yards",
    name: "Bareilly Made Glider Manjha Super Sharp 9 Cord 1000 Yards",
    slug: "bareilly-glider-manjha-9-cord-1000-yards",
    price: 650,
    old: 850,
    old_price: 850,
    img: "/images/homepage/bareilly-manja-9cord.jpg",
    bestseller: true,
    tag: "Best Seller",
    rating: 4.8,
    reviews: 98,
    categorySlug: "manja-threads",
    categoryName: "Manja & Flying Threads",
    manja_cord: "9-Cord",
    gallery: [
      "/images/homepage/bareilly-manja-9cord.jpg",
    ],
    shortDescription: "Precision balanced 9-cord thread with smooth feed and razor sharpness. Ideal for all-round Uttarayan flyers.",
  },
  {
    id: 103,
    title: "Cambay Special 8400 Thread 1000 Yards Extreme Sharp Manjha",
    name: "Cambay Special 8400 Thread 1000 Yards Extreme Sharp Manjha",
    slug: "cambay-special-8400-thread-1000-yards",
    price: 550,
    old: 700,
    old_price: 700,
    img: "/images/homepage/silk-velvet-16cord.jpg",
    bestseller: true,
    tag: "Artisan Pick",
    rating: 5.0,
    reviews: 64,
    categorySlug: "manja-threads",
    categoryName: "Manja & Flying Threads",
    manja_cord: "6-Cord",
    gallery: [
      "/images/homepage/silk-velvet-16cord.jpg",
    ],
    shortDescription: "Khambhat heritage 8400 pure cotton formulation. Zero Chinese plastic nylon — legal, eco-friendly, and devastatingly sharp.",
  },
  {
    id: 104,
    title: "Ustad Shakir Samrat Super Strong 12 Cord Manja 3000m Bareilly",
    name: "Ustad Shakir Samrat Super Strong 12 Cord Manja 3000m Bareilly",
    slug: "ustad-shakir-samrat-12-cord-3000m-bareilly",
    price: 2200,
    old: 2600,
    old_price: 2600,
    img: "/images/homepage/classic-wooden-firki.jpg",
    bestseller: true,
    tag: "Tournament Pro",
    rating: 4.9,
    reviews: 189,
    categorySlug: "manja-threads",
    categoryName: "Manja & Flying Threads",
    manja_cord: "12-Cord",
    gallery: [
      "/images/homepage/classic-wooden-firki.jpg",
    ],
    shortDescription: "Full length 3000 meter spool seasoned by Shakir Samrat workshop. Built for high altitude dogfights.",
  },
  {
    id: 105,
    title: "Beat Chinese Manja — Maharana Heritage Manja 9 Cord 6000m",
    name: "Beat Chinese Manja — Maharana Heritage Manja 9 Cord 6000m",
    slug: "maharana-heritage-manja-9-cord-6000m",
    price: 3800,
    old: 4500,
    old_price: 4500,
    img: "/images/homepage/maharana-heritage-manja.jpg",
    bestseller: true,
    tag: "Heritage",
    rating: 5.0,
    reviews: 215,
    categorySlug: "manja-threads",
    categoryName: "Manja & Flying Threads",
    manja_cord: "9-Cord",
    gallery: [
      "/images/homepage/maharana-heritage-manja.jpg",
    ],
    shortDescription: "Our flagship pure cotton Maharana Heritage 9-cord reel. Unbeatable cutting speed without dangerous nylon.",
  },
  {
    id: 106,
    title: "Pauni Patang (पौनी पतंग) Tournament Kite — Pack of 25",
    name: "Pauni Patang (पौनी पतंग) Tournament Kite — Pack of 25",
    slug: "pauni-patang-pack-of-25",
    price: 750,
    old: 950,
    old_price: 950,
    img: "https://hdzresjxhnakbzcmzqbr.supabase.co/storage/v1/object/public/products/kite-c5020f57.jpg",
    bestseller: true,
    tag: "Pack of 25",
    rating: 4.9,
    reviews: 112,
    categorySlug: "kites",
    categoryName: "Kites (Patang)",
    kite_size: "Pauni (0.75 Tawa)",
    gallery: [
      "https://hdzresjxhnakbzcmzqbr.supabase.co/storage/v1/object/public/products/kite-c5020f57.jpg",
    ],
    shortDescription: "Standard 0.75 Tawa Pauna size. Perfectly balanced thin bamboo spine and German butter paper. Shipped in rigid tube carton.",
  },
  {
    id: 107,
    title: "Chand Addhi Patang (અડધિયાં પતંગ) — Pack of 40 Kites",
    name: "Chand Addhi Patang (અડધિયાં પતંગ) — Pack of 40 Kites",
    slug: "chand-addhi-patang-pack-of-40",
    price: 880,
    old: 1100,
    old_price: 1100,
    img: "https://hdzresjxhnakbzcmzqbr.supabase.co/storage/v1/object/public/products/kite-384e1fe0.jpg",
    bestseller: true,
    tag: "Pack of 40",
    rating: 4.8,
    reviews: 88,
    categorySlug: "kites",
    categoryName: "Kites (Patang)",
    kite_size: "Addhi (Half Sheet)",
    gallery: [
      "https://hdzresjxhnakbzcmzqbr.supabase.co/storage/v1/object/public/products/kite-384e1fe0.jpg",
    ],
    shortDescription: "Classic Addhi combat kites favored across Gujarat & Rajasthan. Fast maneuverability in quick winds.",
  },
  {
    id: 108,
    title: "Enjoy Your First Flight — Starter Pack of 10 Kites",
    name: "Enjoy Your First Flight — Starter Pack of 10 Kites",
    slug: "starter-pack-of-10-kites",
    price: 399,
    old: 499,
    old_price: 499,
    img: "https://hdzresjxhnakbzcmzqbr.supabase.co/storage/v1/object/public/products/kite-832ab19f.jpg",
    bestseller: true,
    tag: "Starter Set",
    rating: 4.9,
    reviews: 175,
    categorySlug: "kites",
    categoryName: "Kites (Patang)",
    is_combo: true,
    gallery: [
      "https://hdzresjxhnakbzcmzqbr.supabase.co/storage/v1/object/public/products/kite-832ab19f.jpg",
    ],
    shortDescription: "Curated beginner kit: 5 Addhi Patangs + 5 Manjoli Patangs. Complete with rigid zero-damage packaging.",
  },
  {
    id: 109,
    title: "Classic 12 Reel Wooden Charkhi with Durable Tuff Wheels",
    name: "Classic 12 Reel Wooden Charkhi with Durable Tuff Wheels",
    slug: "classic-12-reel-wooden-charkhi",
    price: 650,
    old: 850,
    old_price: 850,
    img: "/images/homepage/classic-wooden-firki.jpg",
    bestseller: true,
    tag: "Accessories",
    rating: 4.9,
    reviews: 130,
    categorySlug: "accessories",
    categoryName: "Firki & Reels (Charkhi)",
    gallery: [
      "/images/homepage/classic-wooden-firki.jpg",
    ],
    shortDescription: "Strong handles with reinforced tuff rims. Minimum 4 to 5 years durability under intense kite fighting tension.",
  },
  {
    id: 110,
    title: "Foldable Kite Bag (Up to 250 Kites Storage Capacity)",
    name: "Foldable Kite Bag (Up to 250 Kites Storage Capacity)",
    slug: "foldable-kite-bag-250-capacity",
    price: 499,
    old: 699,
    old_price: 699,
    img: "/images/homepage/classic-wooden-firki.jpg",
    bestseller: false,
    tag: "Storage",
    rating: 4.8,
    reviews: 67,
    categorySlug: "accessories",
    categoryName: "Firki & Reels (Charkhi)",
    gallery: [
      "/images/homepage/classic-wooden-firki.jpg",
    ],
    shortDescription: "Keep your Pauna and Addhi kites completely safe, dry and unbent. Reinforced zipper and shoulder carry strap.",
  },
  {
    id: 111,
    title: "Bareilly Famous Shona Kites Platinum Range 6 Cord (1000m)",
    name: "Bareilly Famous Shona Kites Platinum Range 6 Cord (1000m)",
    slug: "bareilly-shona-kites-platinum-6-cord-1000m",
    price: 480,
    old: 600,
    old_price: 600,
    img: "/images/homepage/bareilly-manja-9cord.jpg",
    bestseller: false,
    tag: "6-Cord",
    rating: 4.7,
    reviews: 76,
    categorySlug: "manja-threads",
    categoryName: "Manja & Flying Threads",
    manja_cord: "6-Cord",
    gallery: [
      "/images/homepage/bareilly-manja-9cord.jpg",
    ],
    shortDescription: "Super smooth release and dependable grip for light to medium fighter kites.",
  },
  {
    id: 112,
    title: "MultiColor Big Pauna Sheet Bana Tournament Kite — Pack of 20",
    name: "MultiColor Big Pauna Sheet Bana Tournament Kite — Pack of 20",
    slug: "multicolor-big-pauna-bana-pack-of-20",
    price: 950,
    old: 1200,
    old_price: 1200,
    img: "https://hdzresjxhnakbzcmzqbr.supabase.co/storage/v1/object/public/products/kite-c5020f57.jpg",
    bestseller: false,
    tag: "Bana Kites",
    rating: 5.0,
    reviews: 94,
    categorySlug: "kites",
    categoryName: "Kites (Patang)",
    kite_size: "Bana (26x26)",
    gallery: [
      "https://hdzresjxhnakbzcmzqbr.supabase.co/storage/v1/object/public/products/kite-c5020f57.jpg",
    ],
    shortDescription: "Large-format tournament kites designed for gusty afternoon winds and maximum sky visibility.",
  },
];

// ─── Adapters ─────────────────────────────────────────────────────────────────

function adaptProduct(p: ApiProduct): Product {
  return {
    ...p,
    name: p.name ?? p.title,
    slug: p.slug,
    img: p.img,
    bestseller: p.bestseller ?? false,
    old: p.old ?? undefined,
    shortDescription: p.shortDescription ?? p.description ?? undefined,
    categorySlug: p.categorySlug,
    categoryName: p.categoryName,
    gallery: p.gallery ?? [],
    kite_size: p.kite_size ?? null,
    kite_type: p.kite_type ?? null,
    manja_cord: p.manja_cord ?? null,
    is_combo: p.is_combo ?? false,
    min_wholesale_qty: p.min_wholesale_qty ?? null,
  };
}

// shortcut: the DB category images 404 in Supabase storage; remove this map once real files are uploaded to the `categories` bucket.
const P = "https://hdzresjxhnakbzcmzqbr.supabase.co/storage/v1/object/public/products";
const CATEGORY_IMG: Record<string, string> = {
  kites: `${P}/kite-384e1fe0.jpg`,
  "manja-threads": "/images/homepage/bareilly-manja-9cord.jpg",
  accessories: "/images/homepage/classic-wooden-firki.jpg",
  "combo-packs": `${P}/kite-832ab19f.jpg`,
  "uttarayan-specials": `${P}/kite-c5020f57.jpg`,
};

function adaptCategory(c: ApiCategory): Category {
  return {
    id: c.id,
    slug: c.slug,
    name: c.name,
    img: CATEGORY_IMG[c.slug] ?? c.img,
    available: c.available,
    home: c.home,
    description: undefined,
  };
}

// ─── Product fetching ─────────────────────────────────────────────────────────

async function fetchCatalog() {
  const { data } = await fetchAllProducts();
  if (data?.length) return { products: data.map(adaptProduct), isFallback: false };
  return { products: FALLBACK_PRODUCTS, isFallback: true };
}

export async function fetchProducts(): Promise<Product[]> {
  return (await fetchCatalog()).products;
}

export const productsQuery = queryOptions({
  queryKey: ["products"],
  queryFn: fetchCatalog,
  staleTime: 30_000,
});

export async function fetchProductBySlug(slug: string): Promise<Product | null> {
  try {
    const { data } = await apiFetchProductBySlug(slug);
    if (data) return adaptProduct(data);
  } catch {
    // fallback below
  }
  return FALLBACK_PRODUCTS.find((p) => p.slug === slug) ?? null;
}

export async function fetchProductById(id: number): Promise<Product | null> {
  try {
    const { data } = await apiFetchProductById(id);
    if (data) return adaptProduct(data);
  } catch {
    // fallback below
  }
  return FALLBACK_PRODUCTS.find((p) => p.id === id) ?? null;
}

export async function fetchProductsByCategory(categorySlug: string): Promise<Product[]> {
  try {
    const { data } = await apiFetchProductsByCategory(categorySlug);
    if (data && data.length > 0) return data.map(adaptProduct);
  } catch {
    // fallback below
  }
  // Filter fallback products
  if (categorySlug === "kites") {
    return FALLBACK_PRODUCTS.filter((p) => p.categorySlug === "kites");
  }
  if (categorySlug === "manja-threads" || categorySlug.includes("cord") || categorySlug === "surati-manja") {
    return FALLBACK_PRODUCTS.filter((p) => p.categorySlug === "manja-threads");
  }
  if (categorySlug === "accessories") {
    return FALLBACK_PRODUCTS.filter((p) => p.categorySlug === "accessories");
  }
  return FALLBACK_PRODUCTS;
}

// ─── Category fetching ────────────────────────────────────────────────────────

export async function fetchCategories(): Promise<Category[]> {
  try {
    const { data } = await apiFetchAllCategories();
    if (data && data.length > 0) return data.map(adaptCategory);
  } catch {
    // fallback below
  }
  return FALLBACK_CATEGORIES;
}

export async function fetchHomeCategories(): Promise<Category[]> {
  try {
    const { data } = await apiFetchHomeCategories();
    if (data && data.length > 0) return data.map(adaptCategory);
  } catch {
    // fallback below
  }
  return FALLBACK_CATEGORIES;
}

export async function fetchAllCategories(): Promise<Category[]> {
  return fetchCategories();
}

export async function fetchCategoryBySlug(slug: string): Promise<Category | null> {
  try {
    const { data } = await apiFetchCategoryBySlug(slug);
    if (data) return adaptCategory(data);
  } catch {
    // fallback below
  }
  // The navigation groups all cord types and patang sizes under two category pages.
  if (slug === "manja-threads" || slug === "kites") {
    return {
      id: slug === "kites" ? 6 : 9,
      name: slug === "kites" ? "Kites & Patang" : "Manja",
      slug,
      img: CATEGORY_IMG[slug],
      available: true,
      home: true,
    };
  }
  return FALLBACK_CATEGORIES.find((c) => c.slug === slug) ?? null;
}

// ─── Storage URL helper ───────────────────────────────────────────────────────

export function storageUrl(bucket: string, filePath: string | null | undefined): string {
  if (!filePath) return "";
  if (filePath.startsWith("http")) return filePath;
  const SUPABASE_URL = (import.meta.env.VITE_SUPABASE_URL as string | undefined)?.replace(/\/$/, "");
  return SUPABASE_URL ? `${SUPABASE_URL}/storage/v1/object/public/${bucket}/${filePath}` : filePath;
}

export const productImageUrl = (path: string | null | undefined) =>
  storageUrl((import.meta.env.VITE_PRODUCT_BUCKET as string | undefined) ?? "products", path);

export const categoryImageUrl = (path: string | null | undefined) =>
  storageUrl((import.meta.env.VITE_CATEGORY_BUCKET as string | undefined) ?? "categories", path);

/** Card title without the size/pack words the badges and pack line already show. */
export function cardTitle(name: string) {
  const t = name
    .replace(/\b(and\s+)?set of \d+ kites\b/gi, "")
    .replace(/\b(with\s+)?\d+\s*(inch|size)(\s+size)?\b/gi, "")
    .replace(/\s+(and|with)\s*$/i, "")
    .replace(/\s{2,}/g, " ")
    .trim();
  return t.charAt(0).toUpperCase() + t.slice(1);
}

/** Kite sizes are inches: "27", "27 inch", "27 Inch" → "27 inch". Anything else (e.g. "Pauni (0.75 Tawa)") as entered. */
export function kiteSizeLabel(size?: string | null) {
  if (!size?.trim()) return null;
  const n = size.trim().replace(/\s*(inch(es)?|in|"|″)\.?$/i, "");
  return /^\d+(\.\d+)?$/.test(n) ? `${n} inch` : size.trim();
}
