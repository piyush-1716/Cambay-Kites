import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { useQuery } from "@tanstack/react-query";
import { toast } from "sonner";
import { productsQuery, type Product } from "./products";

export type CartItem = { slug: string; qty: number; size?: string };

type CartCtx = {
  items: CartItem[];
  add: (slug: string, qty?: number, size?: string, options?: { openSidebar?: boolean }) => boolean;
  remove: (slug: string, size?: string) => void;
  setQty: (slug: string, qty: number, size?: string) => void;
  clear: () => void;
  count: number;
  subtotal: number;
  isLoading: boolean;
  getProduct: (slug: string) => Product | undefined;
  // NEW: Sidebar management
  sidebarOpen: boolean;
  openSidebar: () => void;
  closeSidebar: () => void;
  // NEW: Track removed items due to availability
  removedItems: Array<{ name: string; reason: string }>;
  clearRemovedItemsNotification: () => void;
};

const Ctx = createContext<CartCtx | null>(null);
const KEY = "cambay_kites_cart_v1";

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>(() => {
    try {
      const raw = typeof window !== "undefined" ? localStorage.getItem(KEY) : null;
      if (raw) return JSON.parse(raw);
    } catch {}
    return [];
  });
  
  const { data: catalog, isPending } = useQuery(productsQuery);
  // A fallback catalog cannot confirm stock or invalidate saved cart entries.
  const products = catalog?.isFallback ? undefined : catalog?.products;
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [removedItems, setRemovedItems] = useState<Array<{ name: string; reason: string }>>([]);

  // Persist cart to localStorage whenever it changes
  useEffect(() => {
    try {
      if (typeof window !== "undefined") localStorage.setItem(KEY, JSON.stringify(items));
    } catch {}
  }, [items]);

  useEffect(() => {
    if (!products) return;
    const removed: Array<{ name: string; reason: string }> = [];
    const filtered = items.filter((item) => {
      const product = products.find((p) => p.slug === item.slug);
      if (product?.available) return true;
      removed.push({
        name: product?.name ?? item.slug,
        reason: product ? "Product went out of stock" : "Product is no longer available",
      });
      return false;
    });
    if (!removed.length) return;
    setItems(filtered);
    setRemovedItems(removed);
    removed.forEach((item) => {
      toast.error(`${item.name} - ${item.reason}`, { description: "Removed from your cart" });
    });
  }, [products, items]);

  const getProduct = (slug: string): Product | undefined =>
    products?.find((p) => p.slug === slug && p.available);

  const add: CartCtx["add"] = (slug, qty = 1, size, { openSidebar = true } = {}) => {
    if (!products) {
      toast.error(
        isPending
          ? "Products are still loading. Please try again."
          : "Unable to check stock. Please refresh and try again.",
      );
      return false;
    }
    const product = products.find((p) => p.slug === slug);
    if (!product) {
      toast.error("Product not found");
      return false;
    }

    if (!product.available) {
      toast.error(`${product.name} is out of stock`);
      return false;
    }

    setItems((prev) => {
      const i = prev.findIndex((x) => x.slug === slug && x.size === size);
      if (i >= 0) {
        const next = [...prev];
        next[i] = { ...next[i], qty: next[i].qty + qty };
        return next;
      }
      return [...prev, { slug, qty, size }];
    });

    toast.success(`${product.name} added to cart`);
    setSidebarOpen(openSidebar);
    return true;
  };

  const remove: CartCtx["remove"] = (slug, size) =>
    setItems((prev) => prev.filter((x) => !(x.slug === slug && x.size === size)));

  const setQty: CartCtx["setQty"] = (slug, qty, size) => {
    if (qty <= 0) {
      remove(slug, size);
      return;
    }
    setItems((prev) =>
      prev.map((x) => (x.slug === slug && x.size === size ? { ...x, qty: Math.max(1, qty) } : x)),
    );
  };

  const clear = () => setItems([]);

  const count = items.reduce((s, i) => s + i.qty, 0);
  const subtotal = items.reduce((s, i) => {
    const p = getProduct(i.slug);
    return s + (p?.price ?? 0) * i.qty;
  }, 0);

  return (
    <Ctx.Provider value={{
      items,
      add,
      remove,
      setQty,
      clear,
      count,
      subtotal,
      isLoading: isPending,
      getProduct,
      sidebarOpen,
      openSidebar: () => setSidebarOpen(true),
      closeSidebar: () => setSidebarOpen(false),
      removedItems,
      clearRemovedItemsNotification: () => setRemovedItems([]),
    }}>
      {children}
    </Ctx.Provider>
  );
}

export function useCart() {
  const c = useContext(Ctx);
  if (!c) throw new Error("useCart must be used within CartProvider");
  return c;
}

/**
 * Helper used by cart/checkout pages to resolve a CartItem → Product.
 * Reads from the cart context's in-memory product cache (backed by Supabase).
 */
export function getProductForItem(item: CartItem, products: Product[]): Product | undefined {
  return products.find((p) => p.slug === item.slug && p.available);
}
