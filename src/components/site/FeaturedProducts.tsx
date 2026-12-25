import { Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { productsQuery, type Product } from "@/lib/products";
import { useCart } from "@/lib/cart";
import { useWishlist } from "@/lib/wishlist";
import { Heart, ShoppingBag, Check } from "lucide-react";
import { useEffect, useState } from "react";
import useEmblaCarousel from "embla-carousel-react";

const SLIDE_MS = 3000;
const RESUME_MS = 3000;

function ProductPhotos({ p }: { p: Product }) {
  const photos = p.gallery.length ? p.gallery : [p.img];
  const [emblaRef, embla] = useEmblaCarousel({ loop: true });
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (!embla || photos.length < 2) return;
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let timer: ReturnType<typeof setTimeout> | undefined;
    let hovered = false;

    const pause = () => clearTimeout(timer);
    const schedule = (ms: number) => {
      pause();
      if (reduceMotion || hovered) return;
      timer = setTimeout(() => {
        embla.scrollNext();
        schedule(SLIDE_MS);
      }, ms);
    };
    const resume = () => schedule(RESUME_MS);
    const onSelect = () => setIndex(embla.selectedScrollSnap());
    // Mouse only: touch fires emulated enter events with no matching leave.
    const onEnter = (e: PointerEvent) => { if (e.pointerType === "mouse") { hovered = true; pause(); } };
    const onLeave = (e: PointerEvent) => { if (e.pointerType === "mouse") { hovered = false; resume(); } };

    const root = embla.rootNode();
    embla.on("select", onSelect).on("pointerDown", pause).on("pointerUp", resume);
    root.addEventListener("pointerenter", onEnter);
    root.addEventListener("pointerleave", onLeave);
    // Stagger start so cards don't all change at the same moment.
    schedule(SLIDE_MS + (p.id % 5) * 600);

    return () => {
      pause();
      embla.off("select", onSelect).off("pointerDown", pause).off("pointerUp", resume);
      root.removeEventListener("pointerenter", onEnter);
      root.removeEventListener("pointerleave", onLeave);
    };
  }, [embla, photos.length, p.id]);

  return (
    <>
      <div ref={emblaRef} className="h-full overflow-hidden">
        <div className="flex h-full">
          {photos.map((src, i) => (
            <div key={src + i} className="min-w-0 flex-[0_0_100%] h-full">
              <img
                src={src}
                alt={i === 0 ? p.name : `${p.name} photo ${i + 1}`}
                loading="lazy"
                draggable={false}
                className="product-photo"
              />
            </div>
          ))}
        </div>
      </div>
      {photos.length > 1 && (
        <div className="absolute bottom-2 left-1/2 -translate-x-1/2 flex gap-1 pointer-events-none">
          {photos.map((src, i) => (
            <span
              key={src + i}
              className={`h-1.5 rounded-full transition-all ${i === index ? "w-4 bg-[#E8590C]" : "w-1.5 bg-slate-300"}`}
            />
          ))}
        </div>
      )}
    </>
  );
}

function ProductCard({ p }: { p: Product }) {
  const { add } = useCart();
  const { toggle, has } = useWishlist();
  const [added, setAdded] = useState(false);
  const wished = has(p.slug);
  const discount = p.old ? Math.round(((p.old - p.price) / p.old) * 100) : 0;

  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!add(p.slug)) return;
    setAdded(true);
    setTimeout(() => setAdded(false), 1400);
  };

  return (
    <div className="group bg-white rounded-xl border border-slate-200 hover:border-orange-300 hover:shadow-lg transition-all duration-200 flex flex-col overflow-hidden">
      <Link to="/product/$slug" params={{ slug: p.slug }} className="block relative aspect-square overflow-hidden bg-slate-50">
        <ProductPhotos p={p} />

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

// shortcut: every matching product is shown on its shelf; add a cap here if the catalogue grows to dozens per category.
const SHELVES = [
  {
    title: "Manja and dor — kite flying thread",
    desc: "Tournament cotton threads seasoned with authentic rice & glass coating",
    slug: "manja-threads",
    linkText: "View all thread →",
    match: (p: Product) => p.categorySlug === "manja-threads" || !!p.manja_cord,
  },
  {
    title: "Kites — patang",
    desc: "Handcrafted in Gujarat with seasoned bamboo reeds and high-grade kite tissue",
    slug: "kites",
    linkText: "View all kites →",
    match: (p: Product) => p.categorySlug === "kites" || !!p.kite_size || !!p.is_combo,
  },
  {
    title: "Kite flying accessories & firkis",
    desc: "Sheesham wooden charkhis, padded kite storage bags, and bamboo sticks",
    slug: "accessories",
    linkText: "View accessories →",
    match: (p: Product) => p.categorySlug === "accessories",
  },
];

export function FeaturedProducts() {
  const { data, isLoading: loading } = useQuery(productsQuery);
  const products = data?.products ?? [];

  return (
    <div className="py-8 space-y-12">
      {SHELVES.map((shelf) => {
        const items = products.filter(shelf.match);
        if (!loading && items.length === 0) return null;

        return (
          <section key={shelf.slug} className="max-w-7xl mx-auto px-4 lg:px-6">
            <div className="flex items-end justify-between mb-6 pb-2 border-b border-slate-200">
              <div>
                <h2
                  className="text-xl sm:text-2xl font-bold text-[#2B1B17]"
                  style={{ fontFamily: "var(--font-display)" }}
                >
                  {shelf.title}
                </h2>
                <p className="text-xs sm:text-sm text-slate-500 mt-0.5">{shelf.desc}</p>
              </div>
              <Link
                to="/category/$slug"
                params={{ slug: shelf.slug }}
                className="text-xs sm:text-sm font-bold text-[#E8590C] hover:text-[#C2410C] whitespace-nowrap"
              >
                {shelf.linkText}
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
                {items.map((p) => (
                  <ProductCard key={p.id} p={p} />
                ))}
              </div>
            )}
          </section>
        );
      })}
    </div>
  );
}
