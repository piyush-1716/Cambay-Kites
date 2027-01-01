/**
 * src/services/api.ts
 *
 * Centralized API layer for all backend HTTP calls — Khambhati Kites.
 *
 * BASE_URL:
 *   - In development: "" (empty) — Vite proxy forwards /api/* → http://localhost:3001
 *   - In production:  set VITE_API_BASE_URL to your deployed backend URL
 */

import type { Variant } from "@/lib/packPrice";

// ─── Base URL ─────────────────────────────────────────────────────────────────

const BASE_URL = (import.meta.env.VITE_API_BASE_URL as string | undefined) ?? "http://localhost:3001";

// ─── Helper ───────────────────────────────────────────────────────────────────

async function apiFetch<T>(
  path: string,
  options?: RequestInit
): Promise<{ data: T | null; error: string | null; status?: number }> {
  const url = `${BASE_URL}${path}`;

  console.log(`[api] ${options?.method ?? "GET"} ${url}`);

  try {
    const res = await fetch(url, {
      ...options,
      headers: {
        "Content-Type": "application/json",
        ...(options?.headers ?? {}),
      },
    });

    const contentType = res.headers.get("content-type") ?? "";
    const data = contentType.includes("application/json")
      ? await res.json()
      : null;

    if (!res.ok) {
      const errMsg = data?.error ?? `Request failed: ${res.status} ${res.statusText}`;
      console.error(`[api] ✗ ${options?.method ?? "GET"} ${url} — ${res.status}: ${errMsg}`);
      return { data: null, error: errMsg, status: res.status };
    }

    console.log(`[api] ✓ ${options?.method ?? "GET"} ${url} — 200`);
    return { data, error: null };
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Network error";
    console.error(`[api] ✗ ${options?.method ?? "GET"} ${url} — ${msg}`);
    return { data: null, error: msg };
  }
}

// ─── Types ────────────────────────────────────────────────────────────────────

export type ApiUser = {
  id: string; // UUID from Supabase auth.users
  email: string;
  phone: string | null;
  first_name: string | null;
  last_name: string | null;
};

export type ApiProduct = {
  id: number;
  title: string;
  name: string;
  slug: string;
  description: string | null;
  shortDescription?: string;
  price: number;
  old_price: number | null;
  old?: number;
  image_url: string | null;
  img: string;
  created_at: string;
  category_id: number | null;
  available: boolean;
  show_on_home?: boolean; // false = off the home page only
  position?: number | null; // 1 = shown first; null = newest first, after the numbered ones
  bestseller: boolean;
  gallery: string[];
  categorySlug?: string;
  categoryName?: string;
  categories?: ApiCategory | null;
  product_images?: Array<{ id: number; product_id: number; image_url: string; sort_order: number }>;
  // Kite-specific fields
  kite_size?: string | null;
  kite_type?: string | null;
  manja_cord?: string | null;
  is_combo?: boolean;
  min_wholesale_qty?: number | null;
  step_price?: number | null; // pack pricing, see lib/packPrice
  variants?: Variant[] | null; // manja options, see lib/packPrice
};

export type ApiCategory = {
  id: number;
  slug: string;
  name: string;
  img: string;
  image_url: string | null;
  available: boolean;
  home: boolean;
  created_at: string;
};

export type ApiSearchResult = {
  id: number;
  slug: string;
  name: string;
  price: number;
  old?: number;
  img: string;
};

export type ApiOrder = {
  id: number;
  status: string;
  created_at: string;
  first_name: string;
  last_name: string;
  email: string;
  subtotal: number;
  shipping: number;
  total: number;
  payment_method: string;
  payment_error?: string | null;
  order_items: Array<{
    id: number;
    title: string;
    qty: number;
    price: number;
    size: string | null;
  }>;
};

// ─── Auth header helper ───────────────────────────────────────────────────────

/**
 * Returns Authorization header with the current Supabase session JWT.
 * Returns an empty object if not logged in.
 */
import { supabase } from "@/lib/supabase";

async function getAuthHeaders(): Promise<Record<string, string>> {
  const { data } = await supabase.auth.getSession();
  const token = data.session?.access_token;
  return token ? { Authorization: `Bearer ${token}` } : {};
}

// ─── Products ─────────────────────────────────────────────────────────────────

export async function fetchAllProducts() {
  console.log("[api/products] Fetching all products");
  return apiFetch<ApiProduct[]>("/api/products");
}

export async function searchProducts(q: string) {
  console.log(`[api/products] Searching: "${q}"`);
  return apiFetch<ApiSearchResult[]>(`/api/products/search?q=${encodeURIComponent(q)}`);
}

export async function fetchProductBySlug(slug: string) {
  console.log(`[api/products] Fetching product by slug: ${slug}`);
  return apiFetch<ApiProduct>(`/api/products/${encodeURIComponent(slug)}`);
}

export async function fetchProductById(id: number) {
  console.log(`[api/products] Fetching product by id: ${id}`);
  return apiFetch<ApiProduct>(`/api/products/id/${id}`);
}

export async function fetchProductsByCategory(categorySlug: string) {
  console.log(`[api/products] Fetching products for category: ${categorySlug}`);
  return apiFetch<ApiProduct[]>(`/api/products/category/${encodeURIComponent(categorySlug)}`);
}

// ─── Store settings (Admin → Settings) ────────────────────────────────────────

export type ApiSettings = {
  delivery_charge: number;
  min_order_kites: number;
  phone: string;
  whatsapp: string;
  email: string;
  address: string;
};

export async function fetchSettings() {
  return apiFetch<ApiSettings>("/api/settings");
}

// ─── Categories ───────────────────────────────────────────────────────────────

export async function fetchAllCategories() {
  console.log("[api/categories] Fetching all categories");
  return apiFetch<ApiCategory[]>("/api/categories");
}

export async function fetchHomeCategories() {
  console.log("[api/categories] Fetching home categories");
  return apiFetch<ApiCategory[]>("/api/categories/home");
}

export async function fetchCategoryBySlug(slug: string) {
  console.log(`[api/categories] Fetching category by slug: ${slug}`);
  return apiFetch<ApiCategory>(`/api/categories/${encodeURIComponent(slug)}`);
}

// ─── Orders ───────────────────────────────────────────────────────────────────

export async function createOrder(payload: {
  billing: {
    firstName: string;
    lastName: string;
    email: string; // "" when the customer left it empty
    phone: string;
    address: string;
    city: string;
    state: string;
    pin: string;
    country: string;
    notes?: string | null;
  };
  items: Array<{
    productId?: number | null;
    qty: number;
    size?: string; // chosen manja option
  }>;
  expectedTotal: number; // what the buyer was shown; the server rejects the order if prices moved
}) {
  // Only ids, options and quantities are sent: the server looks up titles and prices itself.
  return apiFetch<{ orderId: number }>("/api/orders/create", {
    method: "POST",
    headers: await getAuthHeaders(),
    body: JSON.stringify(payload),
  });
}

export async function updateAttemptStatus(
  orderId: number,
  razorpayOrderId: string,
  status: "failed" | "cancelled",
  options?: { errorMessage?: string }
) {
  console.log(`[api/orders] Updating attempt status: orderId=${orderId}, status=${status}`);
  return apiFetch<{ success: boolean }>(`/api/orders/${orderId}/attempt-status`, {
    method: "PATCH",
    body: JSON.stringify({
      razorpayOrderId,
      status,
      ...options,
    }),
  });
}

export async function updateOrderStatus(
  orderId: number,
  razorpayOrderId: string,
  status: "payment_failed" | "payment_cancelled",
  options?: { paymentError?: string }
) {
  console.log(`[api/orders] Updating order status: orderId=${orderId}, status=${status}`);
  return apiFetch<{ success: boolean }>(`/api/orders/${orderId}/status`, {
    method: "PATCH",
    body: JSON.stringify({ razorpayOrderId, status, ...options }),
  });
}

export async function getOrdersByUser(userId: string) {
  console.log(`[api/orders] Fetching orders for user: ${userId}`);
  const authHeaders = await getAuthHeaders();
  return apiFetch<ApiOrder[]>(`/api/orders/user/${encodeURIComponent(userId)}`, {
    headers: authHeaders,
  });
}

export type ApiTrackedOrder = Pick<
  ApiOrder,
  "id" | "status" | "created_at" | "subtotal" | "shipping" | "total" | "order_items"
>;

/** localStorage key: mobile number of the last paid order on this device. */
export const TRACK_PHONE_KEY = "cambay_kites_track_phone";

/** All orders placed with this 10-digit mobile number, newest first. */
export async function trackOrders(phone: string) {
  return apiFetch<ApiTrackedOrder[]>("/api/orders/track", {
    method: "POST",
    body: JSON.stringify({ phone }),
  });
}

// ─── Payments ─────────────────────────────────────────────────────────────────

export async function createRazorpayOrder(receipt: string) {
  console.log(`[api/payments] Creating Razorpay order: receipt=${receipt}`);
  return apiFetch<{ order_id: string; amount: number; currency: string; attemptNumber: number }>(
    "/api/payments/create-order",
    {
      method: "POST",
      body: JSON.stringify({ receipt }),
    }
  );
}

export async function verifyPayment(data: {
  razorpay_order_id: string;
  razorpay_payment_id: string;
  razorpay_signature: string;
}) {
  console.log(`[api/payments] Verifying payment: ${data.razorpay_order_id}`);
  return apiFetch<{ success: boolean }>("/api/payments/verify", {
    method: "POST",
    body: JSON.stringify(data),
  });
}

// ─── Contact ──────────────────────────────────────────────────────────────────

export async function submitContact(data: {
  name: string;
  email: string;
  phone?: string;
  message: string;
  inquiryType?: string;
}) {
  console.log(`[api/contact] Submitting contact from: ${data.email}`);
  return apiFetch<{ success: boolean }>("/api/contact", {
    method: "POST",
    body: JSON.stringify(data),
  });
}

// ─── Reviews ──────────────────────────────────────────────────────────────────

export type ApiReviewImage = {
  id?: number;
  image_url: string;
  sort_order?: number;
};

export type ApiReview = {
  id: number;
  product_id: number | null; // null = general review (admin-added, may cover several products)
  reviewer_name: string;
  rating: number;
  title?: string | null;
  body?: string | null;
  verified: boolean;
  source: "user" | "admin";
  created_at: string;
  review_images?: ApiReviewImage[];
};

export type ApiReviewsResponse = {
  reviews: ApiReview[];
  totalCount: number;
  avgRating: number;
  allPhotos: string[];
  page: number;
  pageSize: number;
  totalPages: number;
};

export type ApiReviewEligibility = {
  authenticated: boolean;
  hasPurchased: boolean;
  alreadyReviewed: boolean;
  canReview: boolean;
  message: string;
};

export async function fetchReviews(
  productId: number | undefined, // undefined = general reviews (all products)
  page = 1,
  limit = 10,
  onlyPictures = false
) {
  const params = new URLSearchParams({
    page: String(page),
    limit: String(limit),
    ...(onlyPictures ? { onlyPictures: "true" } : {}),
  });
  console.log(`[api/reviews] Fetching reviews for product: ${productId} (page=${page}, picturesOnly=${onlyPictures})`);
  return apiFetch<ApiReviewsResponse>(`/api/reviews/${productId ?? "all"}?${params.toString()}`);
}

export async function checkReviewEligibility(productId: number, token?: string) {
  console.log(`[api/reviews] Checking review eligibility for product: ${productId}`);
  return apiFetch<ApiReviewEligibility>(`/api/reviews/eligibility/${productId}`, {
    headers: token ? { Authorization: `Bearer ${token}` } : {},
  });
}

export async function submitReview(
  payload: {
    productId: number;
    rating: number;
    title?: string;
    body?: string;
    imageUrls?: string[];
  },
  token: string
) {
  console.log(`[api/reviews] Submitting review for product: ${payload.productId}`);
  return apiFetch<{ review: ApiReview }>("/api/reviews", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(payload),
  });
}
