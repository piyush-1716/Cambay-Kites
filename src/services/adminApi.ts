/** Admin API calls. Every request carries the admin's Supabase JWT; the backend enforces the role. */
import { supabase } from "@/lib/supabase";
import { compressImage } from "@/lib/compressImage";
import type { ApiProduct, ApiReview, ApiSettings } from "./api";

const BASE_URL = (import.meta.env.VITE_API_BASE_URL as string | undefined) ?? "http://localhost:3001";

async function call<T>(path: string, method = "GET", body?: unknown): Promise<T> {
  const { data } = await supabase.auth.getSession();
  const res = await fetch(`${BASE_URL}/api/admin${path}`, {
    method,
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${data.session?.access_token ?? ""}` },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const json = await res.json().catch(() => null);
  if (!res.ok) throw new Error(json?.error ?? `Request failed (${res.status})`);
  return json as T;
}

export type AdminProduct = Omit<ApiProduct, "gallery" | "img"> & { categories?: { id: number; name: string } | null; product_costs?: { cost_min: number; cost_max: number } | null };
/** All images of a product, main first. */
export const productImages = (p: AdminProduct) =>
  [p.image_url, ...(p.product_images ?? []).sort((a, b) => a.sort_order - b.sort_order).map((i) => i.image_url)].filter(Boolean) as string[];
export type AdminOrder = {
  id: number; status: string; created_at: string; first_name: string; last_name: string; email: string; phone: string;
  address: string; city: string; state: string; pin: string; notes: string | null;
  subtotal: number; shipping: number; total: number; payment_method: string; courier_cost: number | null;
  /** Private ticks for the shop; never sent to customers. */
  packed_at: string | null; couriered_at: string | null;
  razorpay_payment_id: string | null; payment_error: string | null;
  /** `size` is the pack ("20 kites"); `products` is the product as it is now, null once deleted. */
  order_items: Array<{ id: number; title: string; qty: number; price: number; size: string | null; admin_note: string | null; cost_min: number | null; cost_max: number | null; products: { slug: string; image_url: string | null; kite_size: string | null; price: number; min_wholesale_qty: number | null; step_price: number | null } | null }>;
};

export type AdminReview = ApiReview & { products?: { id: number; title: string } | null };

export const adminApi = {
  products: () => call<AdminProduct[]>("/products"),
  saveProduct: (id: number | null, p: Record<string, unknown>) =>
    id ? call<AdminProduct>(`/products/${id}`, "PATCH", p) : call<AdminProduct>("/products", "POST", p),
  /** One price for many kites of the same pack size (`moq` null: sold per piece). */
  savePrices: (body: { ids: number[]; moq: number | null; price?: number; step_price?: number; old_price?: number | null }) =>
    call<{ updated: number }>("/products/prices", "PATCH", body),
  /** `ids` get positions 1, 2, 3…; `unpin` go back to newest-first. */
  saveOrder: (ids: number[], unpin: number[]) => call<{ success: boolean }>("/products/order", "PUT", { ids, unpin }),
  deleteProduct: (id: number) => call<{ success: boolean }>(`/products/${id}`, "DELETE"),
  orders: (status = "") => call<AdminOrder[]>(`/orders${status ? `?status=${status}` : ""}`),
  setOrderStatus: (id: number, status: string) => call<{ success: boolean }>(`/orders/${id}/status`, "PATCH", { status }),
  setItemNote: (id: number, note: string) => call<{ success: boolean }>(`/order-items/${id}/note`, "PATCH", { note }),
  setCourierCost: (id: number, cost: number | null) => call<{ success: boolean }>(`/orders/${id}/courier`, "PATCH", { cost }),
  setOrderDone: (id: number, step: "packed" | "couriered", done: boolean) => call<{ at: string | null }>(`/orders/${id}/done`, "PATCH", { step, done }),
  reviews: () => call<AdminReview[]>("/reviews"),
  saveReview: (id: number | null, r: Record<string, unknown>) =>
    id ? call<{ review: AdminReview }>(`/reviews/${id}`, "PATCH", r) : call<{ review: AdminReview }>("/reviews", "POST", r),
  reorderReviews: (ids: number[]) => call<{ success: boolean }>("/reviews/order", "PUT", { ids }),
  deleteReview: (id: number) => call<{ success: boolean }>(`/reviews/${id}`, "DELETE"),
  saveSettings: (s: ApiSettings) => call<ApiSettings>("/settings", "PUT", s),

  /** Compresses, uploads via a backend-signed URL and returns the storage path to save as image_url. */
  async uploadImage(file: File): Promise<string> {
    const photo = await compressImage(file);
    const { path, token, bucket } = await call<{ path: string; token: string; bucket: string }>("/upload-url", "POST", { filename: photo.name });
    const { error } = await supabase.storage.from(bucket).uploadToSignedUrl(path, token, photo, { cacheControl: "31536000" });
    if (error) throw new Error(error.message);
    return path;
  },
};
