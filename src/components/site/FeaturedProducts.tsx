import { Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { productsQuery, cardTitle, kiteSizeLabel, type Product } from "@/lib/products";
import { useCart } from "@/lib/cart";
import { PackNote, QtyPicks } from "@/components/site/PackNote";
import { ComingSoon } from "@/components/site/ComingSoon";
import { ShoppingBag, Check, Minus, Plus } from "lucide-react";
import { hasOptions, isPack, linePrice, PACK_STEP } from "@/lib/packPrice";
import { useEffect, useState } from "react";
import useEmblaCarousel from "embla-carousel-react";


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
  const { add, items, setQty, remove } = useCart();
  const discount = p.old ? Math.round(((p.old - p.price) / p.old) * 100) : 0;
  const size = kiteSizeLabel(p.kite_size);
  const inCart = items.find((i) => i.slug === p.slug && !i.size);
  const step = isPack(p) ? PACK_STEP : 1;
  const min = isPack(p) ? p.min_wholesale_qty! : 1;

  // "−" at the minimum takes the design out of the cart again.
  const decrease = () => (inCart!.qty - step < min ? remove(p.slug) : setQty(p.slug, inCart!.qty - step));

  return (
    <div className={`group bg-white rounded-2xl border hover:shadow-xl hover:-translate-y-1 transition-all duration-300 flex flex-col overflow-hidden ${
      inCart ? "border-emerald-400 ring-2 ring-emerald-100" : "border-slate-200 hover:border-orange-300"
    }`}>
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
        {inCart && (
          <span className="absolute top-2.5 right-2.5 inline-flex items-center gap-1 text-[11px] font-bold px-2 py-0.5 rounded-full bg-emerald-600 text-white shadow-sm">
            <Check className="h-3 w-3" /> In cart
          </span>
        )}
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
            <span className="text-xl sm:text-2xl font-bold text-[#2B1B17]">{hasOptions(p) && <span className="text-xs font-medium">From </span>}₹{p.price.toLocaleString()}</span>
            {p.old && <span className="text-xs sm:text-sm text-slate-400 line-through">₹{p.old.toLocaleString()}</span>}
          </div>
          <PackNote p={p} className="mt-0.5" hidePerKite />
        </div>

        {hasOptions(p) ? (
          <Link
            to="/product/$slug"
            params={{ slug: p.slug }}
            className="mt-1 w-full py-2.5 rounded-full text-sm font-bold transition-all text-center bg-[#1B4F8C] hover:bg-[#153F72] text-white"
          >
            Choose options
          </Link>
        ) : inCart ? (
          <div className="mt-1 space-y-1">
            <div className="flex items-center justify-between rounded-full border-2 border-[#1B4F8C] overflow-hidden">
              <button onClick={decrease} className="px-2.5 sm:px-3.5 py-3 sm:py-2 text-[#1B4F8C] hover:bg-sky-50" aria-label={`Fewer ${p.name}`}>
                <Minus className="h-4 w-4" />
              </button>
              <span className="text-xs sm:text-sm font-bold text-[#2B1B17] whitespace-nowrap">
                {inCart.qty}{isPack(p) && <span className="hidden min-[350px]:inline"> kites</span>}
              </span>
              <button onClick={() => setQty(p.slug, inCart.qty + step)} className="px-2.5 sm:px-3.5 py-3 sm:py-2 text-[#1B4F8C] hover:bg-sky-50" aria-label={`More ${p.name}`}>
                <Plus className="h-4 w-4" />
              </button>
            </div>
            <QtyPicks p={p} qty={inCart.qty} onPick={(n) => setQty(p.slug, n)} />
            <p className="text-center text-xs font-semibold text-emerald-700">✓ In cart · ₹{linePrice(p, inCart.qty).toLocaleString()}</p>
          </div>
        ) : (
          <button
            onClick={() => add(p.slug)}
            className="mt-1 w-full py-2.5 rounded-full text-sm font-bold transition-all flex items-center justify-center gap-2 bg-[#1B4F8C] hover:bg-[#153F72] text-white"
          >
            <ShoppingBag className="h-4 w-4" /> Add to cart
          </button>
        )}
      </div>
    </div>
  );
}

// shortcut: every matching product ticked "Home page" in Admin is shown on its shelf; add a cap here if the catalogue grows to dozens per category.
export const SHELVES = [
  {
    title: "Kites · પતંગ",
    desc: "Handmade in Khambhat · Mix any designs in one order",
    slug: "kites",
    linkText: "View all kites →",
    match: (p: Product) => p.categorySlug === "kites" || !!p.kite_size || !!p.is_combo,
  },
  {
    title: "Manja & dor",
    desc: "Pure cotton threads in a choice of lengths and cords",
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

function Shelf({ shelf, products, loading, failed }: { shelf: (typeof SHELVES)[number]; products: Product[]; loading: boolean; failed: boolean }) {
  const items = products.filter(shelf.match);
  // An outage is not "coming soon".
  if (failed) return null;
  const empty = !loading && items.length === 0;

  return (
    <section id={shelf.slug} className="max-w-7xl mx-auto px-4 lg:px-6 scroll-mt-44">
      <div className="flex items-end justify-between gap-4 mb-4">
        <div>
          <h2 className="text-2xl sm:text-3xl font-bold text-[#2B1B17]" style={{ fontFamily: "var(--font-display)" }}>
            {shelf.title}
          </h2>
          <p className="text-sm text-slate-500 mt-1">{shelf.desc}</p>
        </div>
        {!empty && (
          <Link
            to="/category/$slug"
            params={{ slug: shelf.slug }}
            className="text-sm font-bold text-[#E8590C] hover:text-[#C2410C] whitespace-nowrap"
          >
            {shelf.linkText}
          </Link>
        )}
      </div>

      {loading ? (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="aspect-[3/4] bg-slate-100 rounded-2xl animate-pulse" />
          ))}
        </div>
      ) : empty ? (
        <ComingSoon slug={shelf.slug} name={shelf.title} />
      ) : (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5">
          {items.filter((p) => p.show_on_home !== false).map((p) => (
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
        <Shelf key={shelf.slug} shelf={shelf} products={products} loading={loading} failed={!!data?.failed} />
      ))}
    </div>
  );
}
