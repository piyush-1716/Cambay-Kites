import { Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { fetchProducts, type Product } from "@/lib/products";
import { useCart } from "@/lib/cart";
import { useWishlist } from "@/lib/wishlist";
import { Heart, Star, ShoppingBag, Check } from "lucide-react";
import { useState } from "react";

function ProductCard({ p }: { p: Product }) {
  const { add, openSidebar } = useCart();
  const { toggle, has } = useWishlist();
  const [added, setAdded] = useState(false);
  const wished = has(p.slug);
  const discount = p.old ? Math.round(((p.old - p.price) / p.old) * 100) : 0;

  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    add(p, 1);
    setAdded(true);
    setTimeout(() => setAdded(false), 1400);
  };

  return (
    <div className="group bg-white rounded-xl border border-slate-200 hover:border-orange-300 hover:shadow-lg transition-all duration-200 flex flex-col overflow-hidden">
      <Link to="/product/$slug" params={{ slug: p.slug }} className="block relative aspect-square overflow-hidden bg-slate-50">
        <img
          src={p.img}
          alt={p.name}
          loading="lazy"
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
        />

        {/* Badges */}
        <div className="absolute top-2.5 left-2.5 flex flex-col gap-1 items-start">
          {p.tag && (
            <span className="text-[11px] font-bold px-2 py-0.5 rounded-sm bg-red-600 text-white shadow-xs">
              {p.tag}
            </span>
          )}
          {discount > 0 && (
            <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-sm bg-emerald-600 text-white">
              {discount}% OFF
            </span>
          )}
        </div>

        {/* Wishlist Button */}
        <button
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            toggle(p.slug);
          }}
          aria-label={wished ? "Remove from wishlist" : "Add to wishlist"}
          className={`absolute top-2.5 right-2.5 p-1.5 rounded-full bg-white/90 shadow-xs hover:bg-white transition-all ${
            wished ? "text-red-500" : "text-slate-400 hover:text-red-500"
          }`}
        >
          <Heart className={`h-4 w-4 ${wished ? "fill-red-500 text-red-500" : ""}`} />
        </button>
      </Link>

      {/* Product Details */}
      <div className="p-3.5 sm:p-4 flex-1 flex flex-col justify-between">
        <div>
          {/* Star Rating */}
          <div className="flex items-center gap-1 mb-1.5 text-amber-400">
            {Array.from({ length: 5 }).map((_, i) => (
              <Star key={i} className="h-3 w-3 fill-current" />
            ))}
            <span className="text-[11px] font-semibold text-slate-500 ml-1">
              ({p.reviews ?? 48})
            </span>
          </div>

          {/* Title */}
          <Link
            to="/product/$slug"
            params={{ slug: p.slug }}
            className="text-xs sm:text-[13.5px] font-semibold text-[#2B1B17] hover:text-[#E8590C] line-clamp-2 leading-snug transition-colors"
          >
            {p.name}
          </Link>
        </div>

        {/* Price & Add to Cart button */}
        <div className="mt-3 pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
          <div className="flex flex-col">
            <div className="flex items-baseline gap-1.5">
              <span className="text-base sm:text-lg font-bold text-[#2B1B17]">
                ₹{p.price}
              </span>
              {p.old && (
                <span className="text-xs text-slate-400 line-through">
                  ₹{p.old}
                </span>
              )}
            </div>
            <span className="text-[10px] text-emerald-600 font-medium">Incl. GST</span>
          </div>

          <button
            onClick={handleAddToCart}
            className={`px-3 py-1.5 rounded-full text-xs font-bold transition-all flex items-center gap-1.5 shadow-xs ${
              added
                ? "bg-emerald-600 text-white"
                : "bg-[#1B4F8C] hover:bg-[#153F72] text-white"
            }`}
          >
            {added ? (
              <>
                <Check className="h-3.5 w-3.5" />
                <span>Added</span>
              </>
            ) : (
              <>
                <ShoppingBag className="h-3.5 w-3.5" />
                <span>Add</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}

export function FeaturedProducts() {
  const { data: products = [], isLoading: loading } = useQuery({
    queryKey: ["products"],
    queryFn: fetchProducts,
  });

  const manjaProducts = products.filter(
    (p) => p.categorySlug === "manja-threads" || p.manja_cord
  ).slice(0, 4);

  const kiteProducts = products.filter(
    (p) => p.categorySlug === "kites" || p.kite_size || p.is_combo
  ).slice(0, 4);

  const accessoryProducts = products.filter(
    (p) => p.categorySlug === "accessories"
  ).slice(0, 4);

  return (
    <div className="py-8 space-y-12">
      {/* Shelf 1: Manja and dor — kite flying thread */}
      <section className="max-w-7xl mx-auto px-4 lg:px-6">
        <div className="flex items-end justify-between mb-6 pb-2 border-b border-slate-200">
          <div>
            <h2
              className="text-xl sm:text-2xl font-bold text-[#2B1B17]"
              style={{ fontFamily: "var(--font-display)" }}
            >
              Manja and dor — kite flying thread
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
              Tournament cotton threads seasoned with authentic rice & glass coating
            </p>
          </div>
          <Link
            to="/category/$slug"
            params={{ slug: "manja-threads" }}
            className="text-xs sm:text-sm font-bold text-[#E8590C] hover:text-[#C2410C] whitespace-nowrap"
          >
            View all thread →
          </Link>
        </div>

        {loading ? (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="aspect-square bg-slate-100 rounded-xl animate-pulse" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
            {manjaProducts.map((p) => (
              <ProductCard key={p.id} p={p} />
            ))}
          </div>
        )}
      </section>

      {/* Shelf 2: Kites — patang */}
      <section className="max-w-7xl mx-auto px-4 lg:px-6">
        <div className="flex items-end justify-between mb-6 pb-2 border-b border-slate-200">
          <div>
            <h2
              className="text-xl sm:text-2xl font-bold text-[#2B1B17]"
              style={{ fontFamily: "var(--font-display)" }}
            >
              Kites — patang
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
              Handcrafted in Gujarat with seasoned bamboo reeds and high-grade kite tissue
            </p>
          </div>
          <Link
            to="/category/$slug"
            params={{ slug: "kites" }}
            className="text-xs sm:text-sm font-bold text-[#E8590C] hover:text-[#C2410C] whitespace-nowrap"
          >
            View all kites →
          </Link>
        </div>

        {loading ? (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="aspect-square bg-slate-100 rounded-xl animate-pulse" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
            {kiteProducts.map((p) => (
              <ProductCard key={p.id} p={p} />
            ))}
          </div>
        )}
      </section>

      {/* Shelf 3: Kite flying accessories & firkis */}
      <section className="max-w-7xl mx-auto px-4 lg:px-6">
        <div className="flex items-end justify-between mb-6 pb-2 border-b border-slate-200">
          <div>
            <h2
              className="text-xl sm:text-2xl font-bold text-[#2B1B17]"
              style={{ fontFamily: "var(--font-display)" }}
            >
              Kite flying accessories & firkis
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
              Sheesham wooden charkhis, padded kite storage bags, and bamboo sticks
            </p>
          </div>
          <Link
            to="/category/$slug"
            params={{ slug: "accessories" }}
            className="text-xs sm:text-sm font-bold text-[#E8590C] hover:text-[#C2410C] whitespace-nowrap"
          >
            View accessories →
          </Link>
        </div>

        {loading ? (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="aspect-square bg-slate-100 rounded-xl animate-pulse" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
            {accessoryProducts.map((p) => (
              <ProductCard key={p.id} p={p} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
