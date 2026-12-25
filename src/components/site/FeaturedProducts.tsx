import { Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { productsQuery, cardTitle, type Product } from "@/lib/products";
import { useCart } from "@/lib/cart";
import { useWishlist } from "@/lib/wishlist";
import { PackNote } from "@/components/site/PackNote";
import { Heart, ShoppingBag, Check } from "lucide-react";
import { useEffect, useState } from "react";
import useEmblaCarousel from "embla-carousel-react";

const kiteSize = (p: Product) => p.kite_size?.match(/\d+/)?.[0];

const SLIDE_MS = 3000;
const RESUME_MS = 3000;

/** Photos slide on their own; buyers can also swipe (phone) or drag (mouse) them. */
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
  const size = kiteSize(p);

  const handleAddToCart = () => {
    if (!add(p.slug)) return;
    setAdded(true);
    setTimeout(() => setAdded(false), 1400);
  };

  return (
    <div className="group bg-white rounded-2xl border border-slate-200 hover:border-orange-300 hover:shadow-xl hover:-translate-y-1 transition-all duration-300 flex flex-col overflow-hidden">
      <Link to="/product/$slug" params={{ slug: p.slug }} className="block relative aspect-square overflow-hidden bg-slate-50">
        <ProductPhotos p={p} />

        <div className="absolute top-2.5 left-2.5 flex flex-wrap gap-1.5">
          {discount > 0 && (
            <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-[#E8590C] text-white shadow-sm">{discount}% OFF</span>
          )}
          {size && (
            <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-white/95 text-[#1B4F8C] border border-sky-200 shadow-sm">
              Size {size}
            </span>
          )}
        </div>

        <button
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            toggle(p.slug);
          }}
          aria-label={wished ? "Remove from wishlist" : "Add to wishlist"}
          className={`absolute top-2.5 right-2.5 p-1.5 rounded-full bg-white/90 shadow-sm hover:bg-white transition-all ${
            wished ? "text-red-500" : "text-slate-400 hover:text-red-500"
          }`}
        >
          <Heart className={`h-4 w-4 ${wished ? "fill-red-500 text-red-500" : ""}`} />
        </button>
      </Link>

      <div className="p-3 sm:p-4 flex-1 flex flex-col gap-2">
        <Link
          to="/product/$slug"
          params={{ slug: p.slug }}
          title={p.name}
          className="text-sm sm:text-[15px] font-semibold text-[#2B1B17] hover:text-[#E8590C] line-clamp-2 leading-snug min-h-[2lh] transition-colors"
        >
          {cardTitle(p.name)}
        </Link>

        <div className="mt-auto">
          <div className="flex items-baseline gap-2">
            <span className="text-xl sm:text-2xl font-bold text-[#2B1B17]">₹{p.price.toLocaleString()}</span>
            {p.old && <span className="text-xs sm:text-sm text-slate-400 line-through">₹{p.old.toLocaleString()}</span>}
          </div>
          <PackNote p={p} className="mt-0.5" />
        </div>

        <button
          onClick={handleAddToCart}
          className={`mt-1 w-full py-2.5 rounded-full text-sm font-bold transition-all flex items-center justify-center gap-2 ${
            added ? "bg-emerald-600 text-white" : "bg-[#1B4F8C] hover:bg-[#153F72] text-white"
          }`}
        >
          {added ? <><Check className="h-4 w-4" /> Added</> : <><ShoppingBag className="h-4 w-4" /> Add to cart</>}
        </button>
      </div>
    </div>
  );
}

// shortcut: every matching product is shown on its shelf; add a cap here if the catalogue grows to dozens per category.
const SHELVES = [
  {
    title: "Kite packs 🪁",
    desc: "Handmade in Khambhat · Packed safely · Delivered free",
    slug: "kites",
    linkText: "View all kites →",
    match: (p: Product) => p.categorySlug === "kites" || !!p.kite_size || !!p.is_combo,
  },
  {
    title: "Manja & dor",
    desc: "Pure cotton threads with rice & glass coating",
    slug: "manja-threads",
    linkText: "View all thread →",
    match: (p: Product) => p.categorySlug === "manja-threads" || !!p.manja_cord,
  },
  {
    title: "Firki & accessories",
    desc: "Wooden charkhis, kite bags and bamboo sticks",
    slug: "accessories",
    linkText: "View accessories →",
    match: (p: Product) => p.categorySlug === "accessories",
  },
];

function Shelf({ shelf, products, loading }: { shelf: (typeof SHELVES)[number]; products: Product[]; loading: boolean }) {
  const items = products.filter(shelf.match);
  if (!loading && items.length === 0) return null;

  return (
    <section id={shelf.slug} className="max-w-7xl mx-auto px-4 lg:px-6 scroll-mt-44">
      <div className="flex items-end justify-between gap-4 mb-4">
        <div>
          <h2 className="text-2xl sm:text-3xl font-bold text-[#2B1B17]" style={{ fontFamily: "var(--font-display)" }}>
            {shelf.title}
          </h2>
          <p className="text-sm text-slate-500 mt-1">{shelf.desc}</p>
        </div>
        <Link
          to="/category/$slug"
          params={{ slug: shelf.slug }}
          className="text-sm font-bold text-[#E8590C] hover:text-[#C2410C] whitespace-nowrap"
        >
          {shelf.linkText}
        </Link>
      </div>

      {loading ? (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="aspect-[3/4] bg-slate-100 rounded-2xl animate-pulse" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5">
          {items.map((p) => (
            <ProductCard key={p.id} p={p} />
          ))}
        </div>
      )}
    </section>
  );
}

export function FeaturedProducts() {
  const { data, isLoading: loading } = useQuery(productsQuery);
  const products = data?.products ?? [];

  return (
    <div className="pt-12 pb-8 space-y-14">
      {SHELVES.map((shelf) => (
        <Shelf key={shelf.slug} shelf={shelf} products={products} loading={loading} />
      ))}
    </div>
  );
}
