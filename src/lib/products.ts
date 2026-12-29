/**
 * src/lib/products.ts
 *
 * Product and category data fetching — Khambhati Kites.
 * Products come only from the backend API, so the site sells exactly what Admin lists.
 */

import type { Variant } from "@/lib/packPrice";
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
  show_on_home?: boolean; // false = off the home page only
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
  kite_size?: string | null;
  kite_type?: string | null;
  manja_cord?: string | null;
  is_combo?: boolean;
  min_wholesale_qty?: number | null;
  step_price?: number | null; // pack pricing, see lib/packPrice
  variants?: Variant[] | null; // manja options, see lib/packPrice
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

// ─── Fallback categories (navigation still works if the API is down) ──────────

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
  return { products: (data ?? []).map(adaptProduct), failed: !data };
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
  const { data } = await apiFetchProductBySlug(slug);
  return data ? adaptProduct(data) : null;
}

export async function fetchProductById(id: number): Promise<Product | null> {
  const { data } = await apiFetchProductById(id);
  return data ? adaptProduct(data) : null;
}

export async function fetchProductsByCategory(categorySlug: string): Promise<Product[]> {
  const { data } = await apiFetchProductsByCategory(categorySlug);
  // An outage must show the error page, not "coming soon".
  if (!data) throw new Error("Could not load products. Please try again.");
  return data.map(adaptProduct);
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
