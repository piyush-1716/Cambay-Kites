import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { useQuery } from "@tanstack/react-query";
import { useRouter, useRouterState } from "@tanstack/react-router";
import { toast } from "sonner";
import { productsQuery, type Product } from "./products";
import { hasOptions, isPack, linePrice, orderKites, pickOption, snapQty } from "./packPrice";
import { useSettings } from "./settings";
import { trackPixel } from "./pixel";

declare module "@tanstack/react-router" {
  interface HistoryState {
    cart?: boolean;
  }
}

/** `size` is the chosen manja option, see optionName in packPrice. */
export type CartItem = { slug: string; qty: number; size?: string };

type CartCtx = {
  items: CartItem[];
  add: (slug: string, qty?: number, size?: string) => boolean;
  remove: (slug: string, size?: string) => void;
  setQty: (slug: string, qty: number, size?: string) => void;
  count: number;
  /** Kites only, before delivery. */
  subtotal: number;
  /** Kites in the cart across all designs, and how many more are needed for the order minimum (0 = ok). */
  kites: number;
  minKites: number;
  kitesShort: number;
  /** Flat delivery & packing charge (Admin → Settings); the server adds the same amount. */
  deliveryCharge: number;
  total: number;
  isLoading: boolean;
  /** The product on sale, at the chosen option's price. */
  getProduct: (slug: string, size?: string) => Product | undefined;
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
  // A failed load cannot confirm stock or invalidate saved cart entries.
  const products = catalog?.failed ? undefined : catalog?.products;
  // The open cart is its own history entry, so the phone's Back button closes it instead of leaving the page.
  const router = useRouter();
  const sidebarOpen = useRouterState({ select: (s) => !!s.location.state.cart });
  const openSidebar = () => {
    if (router.state.location.state.cart) return;
    router.navigate({ to: ".", search: true, hash: true, state: (s) => ({ ...s, cart: true }), resetScroll: false });
  };
  const closeSidebar = () => {
    if (router.state.location.state.cart) router.history.back();
  };
  const [removedItems, setRemovedItems] = useState<Array<{ name: string; reason: string }>>([]);

  // Category and product pages hold their own loader copy of prices: reload it when the catalog changes.
  const seenProducts = useRef(products);
  useEffect(() => {
    if (!products) return;
    if (seenProducts.current && seenProducts.current !== products) router.invalidate();
    seenProducts.current = products;
  }, [products, router]);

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
      const optionOk = product && (hasOptions(product) ? !!pickOption(product, item.size) : !item.size);
      if (product?.available && optionOk) return true;
      removed.push({
        name: product?.name ?? item.slug,
        reason: !product ? "Product is no longer available" : product.available ? "This length and cord is no longer available" : "Product went out of stock",
      });
      return false;
    });
    // Saved carts may hold quantities from before pack pricing (e.g. qty 1): snap them onto MOQ + 5s.
    const snapped = filtered.map((item) => {
      const product = products.find((p) => p.slug === item.slug)!;
      const qty = snapQty(product, item.qty);
      return qty === item.qty ? item : { ...item, qty };
    });
    const changed = snapped.some((item, i) => item !== filtered[i]);
    if (!removed.length && !changed) return;
    setItems(snapped);
    if (!removed.length) return;
    setRemovedItems(removed);
    removed.forEach((item) => {
      toast.error(`${item.name} - ${item.reason}`, { description: "Removed from your cart" });
    });
  }, [products, items]);

  const getProduct: CartCtx["getProduct"] = (slug, size) => {
    const product = products?.find((p) => p.slug === slug && p.available);
    return (product && pickOption(product, size)) ?? undefined;
  };

  const add: CartCtx["add"] = (slug, qty = 1, size) => {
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

    const chosen = pickOption(product, size);
    if (!chosen) {
      toast.error("Please choose a length and cord");
      return false;
    }

    setItems((prev) => {
      const i = prev.findIndex((x) => x.slug === slug && x.size === size);
      if (i >= 0) {
        const next = [...prev];
        next[i] = { ...next[i], qty: snapQty(product, next[i].qty + snapQty(product, qty)) };
        return next;
      }
      return [...prev, { slug, qty: snapQty(product, qty), size }];
    });

    trackPixel("AddToCart", linePrice(chosen, snapQty(product, qty)), [product.id]);
    toast.success(`લપેટ! 🪁 ${product.name} added to cart`);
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
      prev.map((x) => {
        if (x.slug !== slug || x.size !== size) return x;
        const product = products?.find((p) => p.slug === slug);
        return { ...x, qty: product ? snapQty(product, qty) : Math.max(1, qty) };
      }),
    );
  };

  // A pack (e.g. 45 kites) counts as one item in the cart badge.
  const count = items.reduce((s, i) => {
    const p = getProduct(i.slug, i.size);
    return s + (p && isPack(p) ? 1 : i.qty);
  }, 0);
  const subtotal = items.reduce((s, i) => {
    const p = getProduct(i.slug, i.size);
    return s + (p ? linePrice(p, i.qty) : 0);
  }, 0);
  const { delivery_charge: deliveryCharge, min_order_kites: minKites } = useSettings();
  const kites = orderKites(items.map((i) => ({ product: getProduct(i.slug, i.size), qty: i.qty })));
  // Same rule as the server: the minimum only applies once the cart has kites.
  const kitesShort = kites > 0 ? Math.max(0, minKites - kites) : 0;
  const total = items.length ? subtotal + deliveryCharge : 0;

  return (
    <Ctx.Provider value={{
      items,
      add,
      remove,
      setQty,
      count,
      subtotal,
      kites,
      minKites,
      kitesShort,
      deliveryCharge,
      total,
      isLoading: isPending,
      getProduct,
      sidebarOpen,
      openSidebar,
      closeSidebar,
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
