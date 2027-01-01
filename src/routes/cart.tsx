import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { Header } from "@/components/site/Header";
import { Footer } from "@/components/site/Footer";
import { useCart } from "@/lib/cart";
import { isPack, linePrice, PACK_STEP, packLabel } from "@/lib/packPrice";
import { useAuth } from "@/lib/auth";
import { AUTH_ENABLED } from "@/config/features";
import { Minus, Plus, Trash2, ShoppingBag } from "lucide-react";
import { QtyPicks } from "@/components/site/PackNote";
import { OrderProgress } from "@/components/site/OrderProgress";
import { OrderByNote } from "@/components/site/OrderByNote";

import { canonical, noindex } from "@/lib/seo";

export const Route = createFileRoute("/cart")({
  head: () => ({
    meta: [
      { title: "Your Cart — Khambhati Kites" },
      { name: "description", content: "Review the items in your cart before checkout." },
      ...noindex(),
    ],
    links: [canonical("/cart")],
  }),
  component: CartPage,
});

function CartPage() {
  const { items, setQty, remove, subtotal, count, kites, kitesShort, deliveryCharge, total, getProduct } = useCart();
  const { isLoggedIn, showLoginModal } = useAuth();
  const navigate = useNavigate();

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 lg:px-6 py-8 lg:py-12">
        <nav className="text-sm text-muted-foreground mb-4">
          <Link to="/" className="hover:text-primary">Home</Link> <span className="mx-1">/</span> <span>Cart</span>
        </nav>
        <h1 className="text-3xl lg:text-4xl font-semibold mb-8">Shopping Cart</h1>

        {items.length === 0 ? (
          <div className="text-center py-16 border border-border rounded-xl bg-card">
            <ShoppingBag className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
            <p className="text-xl font-semibold mb-1"><span lang="gu">તમારી ફિરકી ખાલી છે!</span></p>
            <p className="text-sm text-muted-foreground mb-6">Your firki is empty — go pick some patang 🪁</p>
            <Link to="/" className="inline-flex items-center bg-primary text-primary-foreground rounded-full px-6 py-3 text-sm font-medium hover:bg-primary/90">
              Return to Shop
            </Link>
          </div>
        ) : (
          <div className="grid lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 space-y-4">
              <div className="hidden md:grid grid-cols-[1fr_120px_140px_100px_40px] gap-4 text-xs uppercase tracking-wide text-muted-foreground border-b border-border pb-3">
                <span>Product</span><span>Price</span><span>Quantity</span><span>Subtotal</span><span></span>
              </div>
              {items.map((it) => {
                const p = getProduct(it.slug, it.size);
                if (!p) return null;
                const step = isPack(p) ? PACK_STEP : 1;
                return (
                  <div key={`${it.slug}-${it.size ?? ""}`} className="grid grid-cols-[1fr_auto_auto] md:grid-cols-[1fr_120px_140px_100px_40px] gap-4 items-center border-b border-border pb-4">
                    <div className="flex items-center gap-4 md:col-span-1 col-span-3">
                      <img src={p.img} alt={p.name} className="h-20 w-20 rounded-lg object-cover" />
                      <div>
                        <Link to="/product/$slug" params={{ slug: p.slug }} className="font-medium hover:text-primary">{p.name}</Link>
                        {it.size && <div className="text-xs text-muted-foreground mt-1">{it.size}</div>}
                        <div className="md:hidden text-sm mt-1">₹{p.price.toLocaleString()} <span className="text-xs text-muted-foreground">{packLabel(p)}</span></div>
                      </div>
                    </div>
                    <div className="hidden md:block">₹{p.price.toLocaleString()}<div className="text-xs text-muted-foreground">{packLabel(p)}</div></div>
                    <div className="w-fit space-y-1.5">
                    <div className="flex items-center border border-border rounded-full w-fit">
                      <button onClick={() => setQty(it.slug, it.qty - step, it.size)} className="p-3.5 md:p-2" aria-label="Decrease"><Minus className="h-3 w-3" /></button>
                      <span className="px-1 md:px-3 text-sm whitespace-nowrap">{it.qty}{step > 1 && " kites"}</span>
                      <button onClick={() => setQty(it.slug, it.qty + step, it.size)} className="p-3.5 md:p-2" aria-label="Increase"><Plus className="h-3 w-3" /></button>
                    </div>
                    <QtyPicks p={p} qty={it.qty} onPick={(n) => setQty(it.slug, n, it.size)} />
                    </div>
                    <div className="font-medium">₹{linePrice(p, it.qty).toLocaleString()}</div>
                    <button onClick={() => remove(it.slug, it.size)} className="p-3 md:p-2 text-muted-foreground hover:text-destructive" aria-label="Remove">
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                );
              })}
              <Link to="/" className="inline-block text-sm text-primary hover:underline">← Continue shopping</Link>
            </div>

            <aside className="border border-border rounded-xl p-4 sm:p-6 bg-card h-fit space-y-4">
              <h2 className="text-lg font-semibold">Cart Totals</h2>
              <OrderProgress />
              <OrderByNote />
              <div className="flex justify-between text-sm"><span>{kites ? `Subtotal (${kites} kites)` : `Items (${count})`}</span><span>₹{subtotal.toLocaleString()}</span></div>
              <div className="flex justify-between text-sm">
                <span>Delivery & packing</span>
                <span className="font-semibold">₹{deliveryCharge.toLocaleString()}</span>
              </div>
              <div className="border-t border-border pt-4 flex justify-between font-semibold text-lg">
                <span>Total</span><span>₹{total.toLocaleString()}</span>
              </div>
              {/* Guest checkout: login is only required when AUTH_ENABLED (see config/features.ts) */}
              {kitesShort > 0 ? (
                <button disabled className="w-full rounded-full py-3 text-sm font-medium bg-slate-200 text-slate-500 cursor-not-allowed">
                  Add {kitesShort} more kites to checkout
                </button>
              ) : !AUTH_ENABLED || isLoggedIn ? (
                <Link to="/checkout" className="block text-center bg-primary text-primary-foreground rounded-full py-3 text-sm font-medium hover:bg-primary/90">
                  Proceed to Checkout
                </Link>
              ) : (
                <button
                  onClick={() => showLoginModal(() => navigate({ to: "/checkout" }))}
                  className="w-full text-center bg-primary text-primary-foreground rounded-full py-3 text-sm font-medium hover:bg-primary/90 transition-colors"
                >
                  Proceed to Checkout
                </button>
              )}
            </aside>
          </div>
        )}
      </main>
      <Footer />
    </div>
  );
}
