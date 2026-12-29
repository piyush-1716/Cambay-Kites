import { useCart } from "@/lib/cart";
import { isPack, linePrice, PACK_STEP } from "@/lib/packPrice";
import { useAuth } from "@/lib/auth";
import { AUTH_ENABLED } from "@/config/features";
import { Link, useNavigate } from "@tanstack/react-router";
import { Minus, Plus, Trash2, ShoppingBag, X, ArrowRight } from "lucide-react";
import { useEffect } from "react";
import { QtyPicks } from "./PackNote";
import { OrderProgress } from "@/components/site/OrderProgress";

export function CartSidebar() {
  const { items, setQty, remove, subtotal, count, kites, kitesShort, deliveryCharge, total, getProduct, sidebarOpen, closeSidebar } = useCart();
  const { isLoggedIn, showLoginModal } = useAuth();
  const navigate = useNavigate();

  // Close sidebar on Escape key
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeSidebar();
    };

    if (sidebarOpen) {
      document.addEventListener("keydown", handleKeyDown);
      return () => document.removeEventListener("keydown", handleKeyDown);
    }
  }, [sidebarOpen, closeSidebar]);

  // Prevent body scroll when sidebar is open
  useEffect(() => {
    if (sidebarOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [sidebarOpen]);

  return (
    <>
      {/* Overlay backdrop */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/40 backdrop-blur-sm transition-opacity"
          onClick={closeSidebar}
          aria-hidden="true"
        />
      )}

      {/* Sidebar panel */}
      <div
        className={`fixed right-0 top-0 h-dvh w-full max-w-sm bg-card border-l border-border z-50 flex flex-col transition-transform duration-300 ease-out transform ${
          sidebarOpen ? "translate-x-0 shadow-2xl" : "translate-x-full"
        }`}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-4 py-3 sm:p-6 border-b border-border">
          <h2 className="text-lg font-semibold flex items-center gap-2">
            <ShoppingBag className="h-5 w-5" />
            Your Cart
          </h2>
          <button
            onClick={closeSidebar}
            className="p-2 hover:bg-secondary rounded-lg transition"
            aria-label="Close cart"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Items list */}
        <div className="flex-1 overflow-y-auto px-4 sm:px-6 py-4">
          {items.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-center py-12">
              <ShoppingBag className="h-12 w-12 text-muted-foreground mb-4 opacity-50" />
              <p className="text-base font-semibold mb-1"><span lang="gu">તમારી ફિરકી ખાલી છે!</span></p>
              <p className="text-xs text-muted-foreground mb-6">Your firki is empty — go pick some patang 🪁</p>
              <button
                onClick={closeSidebar}
                className="text-primary text-sm font-medium hover:underline"
              >
                Continue Shopping
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              {items.map((item) => {
                const product = getProduct(item.slug, item.size);
                if (!product) return null;

                const itemTotal = linePrice(product, item.qty);
                const step = isPack(product) ? PACK_STEP : 1;

                return (
                  <div
                    key={`${item.slug}-${item.size ?? ""}`}
                    className="bg-secondary/50 rounded-lg p-4 space-y-3"
                  >
                    {/* Product image and details */}
                    <div className="flex gap-3">
                      <div className="flex-shrink-0">
                        <img
                          src={product.img}
                          alt={product.name}
                          className="h-16 w-16 rounded-lg object-cover"
                        />
                      </div>
                      <div className="flex-1 min-w-0">
                        <Link
                          to="/product/$slug"
                          params={{ slug: product.slug }}
                          replace
                          className="font-medium text-sm hover:text-primary line-clamp-2 block"
                        >
                          {product.name}
                        </Link>
                        {item.size && (
                          <div className="text-xs text-muted-foreground mt-1">{item.size}</div>
                        )}
                        <div className="text-sm font-semibold mt-2 text-primary">
                          ₹{itemTotal.toLocaleString()}
                        </div>
                      </div>
                      <button
                        onClick={() => remove(item.slug, item.size)}
                        className="self-start p-3 -m-2 hover:bg-red-100/20 rounded-lg transition text-muted-foreground hover:text-destructive"
                        aria-label="Remove"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>

                    {/* Quantity controls */}
                    <div className="flex items-center justify-between">
                      <span className="text-xs text-muted-foreground">Qty</span>
                      <div className="flex items-center border border-border rounded-lg overflow-hidden">
                        <button
                          onClick={() => setQty(item.slug, item.qty - step, item.size)}
                          className="p-3 hover:bg-secondary transition"
                          aria-label="Decrease quantity"
                        >
                          <Minus className="h-3 w-3" />
                        </button>
                        <span className="px-2.5 py-1 text-sm min-w-[2rem] text-center">
                          {item.qty}{step > 1 && " kites"}
                        </span>
                        <button
                          onClick={() => setQty(item.slug, item.qty + step, item.size)}
                          className="p-3 hover:bg-secondary transition"
                          aria-label="Increase quantity"
                        >
                          <Plus className="h-3 w-3" />
                        </button>
                      </div>
                    </div>
                    <QtyPicks p={product} qty={item.qty} onPick={(n) => setQty(item.slug, n, item.size)} />
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Footer with checkout */}
        {items.length > 0 && (
          <div className="border-t border-border p-4 sm:p-6 space-y-3 sm:space-y-4">
            <OrderProgress />

            {/* Subtotal */}
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span>{kites ? `Subtotal (${kites} kites)` : `Subtotal (${count} items)`}</span>
                <span className="font-medium">₹{subtotal.toLocaleString()}</span>
              </div>
              <div className="flex justify-between text-sm text-muted-foreground">
                <span>Delivery & packing</span>
                <span className="font-medium">₹{deliveryCharge.toLocaleString()}</span>
              </div>
            </div>

            {/* Total */}
            <div className="border-t border-border pt-3 sm:pt-4 flex justify-between font-semibold text-base">
              <span>Total</span>
              <span>₹{total.toLocaleString()}</span>
            </div>

            {/* Checkout button */}
            {/* Guest checkout: login is only required when AUTH_ENABLED (see config/features.ts) */}
            {kitesShort > 0 ? (
              <Link
                to="/category/$slug"
                params={{ slug: "kites" }}
                replace
                className="flex items-center justify-center gap-2 w-full rounded-lg py-3 font-medium bg-[#1B4F8C] text-white hover:bg-[#153F72] transition"
              >
                Add {kitesShort} more kites
                <ArrowRight className="h-4 w-4" />
              </Link>
            ) : !AUTH_ENABLED || isLoggedIn ? (
              <Link
                to="/checkout"
                replace
                className="flex items-center justify-center gap-2 w-full bg-primary text-primary-foreground rounded-lg py-3 font-medium hover:bg-primary/90 transition"
              >
                Checkout
                <ArrowRight className="h-4 w-4" />
              </Link>
            ) : (
              <button
                onClick={() => {
                  closeSidebar();
                  showLoginModal(() => navigate({ to: "/checkout" }));
                }}
                className="flex items-center justify-center gap-2 w-full bg-primary text-primary-foreground rounded-lg py-3 font-medium hover:bg-primary/90 transition"
              >
                Checkout
                <ArrowRight className="h-4 w-4" />
              </button>
            )}

            {/* Continue shopping button */}
            <button
              onClick={closeSidebar}
              className="w-full py-2 sm:py-3 text-sm font-medium border border-border rounded-lg hover:bg-secondary transition"
            >
              ← Continue Shopping
            </button>
          </div>
        )}
      </div>
    </>
  );
}
