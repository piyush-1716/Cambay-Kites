import { SHIPS_IN } from "@/config";
import { OrderByNote } from "@/components/site/OrderByNote";
import { createFileRoute, Link, notFound, useNavigate } from "@tanstack/react-router";
import { useState, useCallback, useEffect } from "react";
import { Minus, Plus, Truck, ShieldCheck, Sparkles, ChevronRight, ChevronLeft, ShoppingBag, ArrowRight, Ruler, Info, Palette } from "lucide-react";
import { Header } from "@/components/site/Header";
import { Footer } from "@/components/site/Footer";
import { CustomerReviews } from "@/components/reviews/CustomerReviews";
import { fetchProductBySlug, productsQuery, cardTitle, kiteSizeLabel, type Product } from "@/lib/products";
import { useCart } from "@/lib/cart";
import { hasOptions, isPack, linePrice, optionName, PACK_STEP, snapQty } from "@/lib/packPrice";
import { trackPixel } from "@/lib/pixel";
import { PackNote, QtyPicks } from "@/components/site/PackNote";
import { JsonLd } from "@/components/seo/JsonLd";
import { NotFoundHead } from "@/components/seo/NotFoundHead";
import { canonical, og, twitter, productSchema, breadcrumbSchema, SITE_URL } from "@/lib/seo";

export const Route = createFileRoute("/product/$slug")({
  head: ({ loaderData }: { loaderData?: { product?: Product; related?: Product[] } }) => {
    const product = loaderData?.product as Product | undefined;
    if (!product) return {}; // not found or backend down: never publish a canonical for "/product/"
    const facts = [
      cardTitle(product.name),
      kiteSizeLabel(product.kite_size),
      isPack(product) && `Pack of ${product.min_wholesale_qty}`,
    ].filter(Boolean).join(", ");
    const title = `${facts} — Khambhati Kites`;
    const description = product.categorySlug === "manja-threads"
      ? `Buy ${facts} kite thread online from Khambhat, Gujarat. Delivered all over India.`
      : `Buy ${facts}. Handmade paper kite from Khambhat, Gujarat. Delivered all over India.`;
    const path = `/product/${product.slug}`;
    return {
      meta: [
        { title },
        { name: "description", content: description },
        ...og({
          title,
          description,
          url: path,
          image: product.img,
          type: "product",
          priceCurrency: "INR",
          priceAmount: product.price,
        }),
        ...twitter({ title, description, image: product.img }),
      ],
      links: [canonical(path)],
    };
  },
  loader: async ({ params, context }) => {
    const [product, { products: allProducts, failed }] = await Promise.all([
      fetchProductBySlug(params.slug),
      context.queryClient.ensureQueryData(productsQuery),
    ]);
    if (!product) {
      // An outage must show the error page, not a "not found" that drops the page from Google.
      if (failed || allProducts.some((p) => p.slug === params.slug)) throw new Error("Could not load this product. Please try again.");
      throw notFound();
    }
    const related = allProducts.filter((p) => p.slug !== params.slug).slice(0, 4);
    return { product, related };
  },
  notFoundComponent: () => (
    <div className="min-h-screen flex flex-col">
      <NotFoundHead />
      <Header />
      <div className="flex-1 flex items-center justify-center p-8 text-center">
        <div>
          <h1 className="text-4xl font-semibold mb-3">Product not found</h1>
          <Link to="/" className="text-primary underline">Back to shop</Link>
        </div>
      </div>
      <Footer />
    </div>
  ),
  errorComponent: ({ error }) => (
    <div className="min-h-screen flex items-center justify-center p-8">
      <p className="text-destructive">{error.message}</p>
    </div>
  ),
  component: ProductPage,
});

// ─── Mobile swipe-aware image carousel ───────────────────────────────────────

function ProductGallery({ gallery, productName, hasDiscount }: {
  gallery: string[];
  productName: string;
  hasDiscount: boolean;
}) {
  const [active, setActive] = useState(0);
  const [touchStart, setTouchStart] = useState<number | null>(null);

  const prev = useCallback(() => setActive((i) => (i - 1 + gallery.length) % gallery.length), [gallery.length]);
  const next = useCallback(() => setActive((i) => (i + 1) % gallery.length), [gallery.length]);

  const handleTouchStart = (e: React.TouchEvent) => {
    setTouchStart(e.touches[0].clientX);
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStart === null) return;
    const delta = touchStart - e.changedTouches[0].clientX;
    if (Math.abs(delta) > 40) {
      delta > 0 ? next() : prev();
    }
    setTouchStart(null);
  };

  if (gallery.length === 1) {
    return (
      <div className="relative aspect-square rounded-2xl overflow-hidden bg-secondary">
        <img src={gallery[0]} alt={productName} className="product-photo" />
        {hasDiscount && (
          <span className="absolute top-4 left-4 bg-primary text-primary-foreground text-xs uppercase tracking-wider px-3 py-1 rounded-full font-bold">
            Sale
          </span>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <div
        className="relative aspect-square rounded-2xl overflow-hidden bg-secondary select-none"
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
      >
        <img
          src={gallery[active]}
          alt={`${productName} — photo ${active + 1}`}
          className="product-photo transition-opacity duration-200"
        />

        {hasDiscount && (
          <span className="absolute top-4 left-4 bg-primary text-primary-foreground text-xs uppercase tracking-wider px-3 py-1 rounded-full font-bold">
            Sale
          </span>
        )}

        <button
          onClick={prev}
          aria-label="Previous photo"
          className="absolute left-3 top-1/2 -translate-y-1/2 rounded-full p-2 bg-background/80 hover:bg-background shadow transition"
        >
          <ChevronLeft className="h-5 w-5" />
        </button>
        <button
          onClick={next}
          aria-label="Next photo"
          className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full p-2 bg-background/80 hover:bg-background shadow transition"
        >
          <ChevronRight className="h-5 w-5" />
        </button>

        <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex gap-1.5">
          {gallery.map((_, i) => (
            <button
              key={i}
              onClick={() => setActive(i)}
              aria-label={`Go to photo ${i + 1}`}
              className={`h-1.5 rounded-full transition-all ${active === i ? "w-6 bg-primary" : "w-1.5 bg-background/60"}`}
            />
          ))}
        </div>
      </div>

      <div className="flex gap-2 overflow-x-auto pb-1">
        {gallery.map((src, i) => (
          <button
            key={i}
            onClick={() => setActive(i)}
            aria-label={`View photo ${i + 1}`}
            className={`relative flex-shrink-0 w-16 h-16 rounded-lg overflow-hidden border-2 transition ${active === i ? "border-primary" : "border-transparent opacity-60 hover:opacity-100"}`}
          >
            <img src={src} alt="" className="product-photo" />
          </button>
        ))}
      </div>
    </div>
  );
}

function OptionButtons({ label, values, value, onPick, disabled }: {
  label: string;
  values: string[];
  value: string;
  onPick: (v: string) => void;
  disabled?: (v: string) => boolean;
}) {
  return (
    <div role="group" aria-label={label}>
      <p className="text-sm font-semibold mb-2 text-foreground">{label}</p>
      <div className="flex flex-wrap gap-2">
        {values.map((v) => (
          <button
            key={v}
            type="button"
            onClick={() => onPick(v)}
            disabled={disabled?.(v)}
            aria-pressed={value === v}
            className={`px-4 py-2.5 text-sm font-medium border rounded-full transition disabled:opacity-40 disabled:line-through disabled:pointer-events-none ${value === v ? "border-primary bg-primary text-primary-foreground font-semibold" : "border-border hover:border-primary text-foreground"}`}
          >
            {v}
          </button>
        ))}
      </div>
    </div>
  );
}

// ─── Main Page ───────────────────────────────────────────────────────────────

function ProductPage() {
  const { product, related }: { product: Product; related: Product[] } = Route.useLoaderData();
  const navigate = useNavigate();
  const { add: addToCart, minKites } = useCart();

  // Pack products: qty is pieces (MOQ, then +5); plain products: qty is units.
  const pack = isPack(product);
  const step = pack ? PACK_STEP : 1;
  const [qty, setQty] = useState(() => snapQty(product, 1));
  useEffect(() => setQty(snapQty(product, 1)), [product.slug, product.min_wholesale_qty]); // related-product links reuse this component
  useEffect(() => trackPixel("ViewContent", product.price, [product.id]), [product.id, product.price]);
  const nextQty = snapQty(product, qty + step);
  // Manja: starts on the cheapest option, which is the "From" price shown on cards.
  const [picked, setPicked] = useState<string>();
  const options = hasOptions(product) ? product.variants : [];
  const option = options.find((v) => optionName(v) === picked) ?? options.find((v) => v.price === product.price) ?? options[0];
  const size = option && optionName(option);
  const lengths = [...new Set(options.map((v) => v.length))];
  const cords = [...new Set(options.map((v) => v.cord))];
  const find = (length: string, cord: string) => options.find((v) => v.length === length && v.cord === cord);
  // A length that isn't sold in the current cord moves to the first cord it has.
  const pickLength = (length: string) => setPicked(optionName(find(length, option!.cord) ?? options.find((v) => v.length === length)!));

  const handleAddToCart = () => {
    addToCart(product.slug, qty, size);
  };

  const handleOrderNow = () => {
    if (addToCart(product.slug, qty, size)) {
      navigate({ to: "/checkout" });
    }
  };

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Header />
      <main className="flex-1">
        <JsonLd data={[
          productSchema({
            name: product.name,
            description: product.shortDescription ?? product.description ?? undefined,
            image: product.img,
            url: `/product/${product.slug}`,
            price: product.price,
            availability: "InStock",
            categoryName: product.categoryName,
            categorySlug: product.categorySlug,
          }),
          breadcrumbSchema([
            { name: "Home", url: "/" },
            ...(product.categoryName && product.categorySlug
              ? [{ name: product.categoryName, url: `/category/${product.categorySlug}` }]
              : []),
            { name: product.name, url: `/product/${product.slug}` },
          ]),
        ]} />

        {/* Product section */}
        <section className="max-w-7xl mx-auto px-4 lg:px-6 py-8 lg:py-12 grid lg:grid-cols-2 gap-8 lg:gap-12">
          {/* Left: Gallery */}
          <ProductGallery gallery={product.gallery} productName={product.name} hasDiscount={!!product.old} />

          {/* Right: Details */}
          <div className="flex flex-col justify-between">
            <div>
              {product.categoryName && (
                <Link to="/category/$slug" params={{ slug: product.categorySlug! }} className="text-xs uppercase tracking-wider text-primary font-bold hover:underline">
                  {product.categoryName}
                </Link>
              )}
              <h1 className="text-3xl lg:text-4xl font-bold font-display mt-2 mb-4 text-foreground">{product.name}</h1>

              {/* Kite size — prominent */}
              {product.kite_size && (
                <div className="inline-flex items-center gap-2 mb-4 rounded-xl border-2 border-primary/30 bg-primary/5 px-4 py-2">
                  <Ruler className="h-5 w-5 text-primary" />
                  <span className="text-sm text-muted-foreground">Kite Size</span>
                  <span className="text-lg font-bold text-primary">{kiteSizeLabel(product.kite_size)}</span>
                </div>
              )}

              {/* Price */}
              <div className="flex items-center gap-3 mb-6">
                <span className="text-3xl font-bold text-foreground" aria-live="polite">₹{(option ?? product).price.toLocaleString()}</span>
                {product.old && (
                  <>
                    <span className="text-lg text-muted-foreground line-through">₹{product.old}</span>
                    <span className="text-sm bg-primary/10 text-primary px-2.5 py-0.5 rounded-full font-bold">
                      Save ₹{product.old - product.price}
                    </span>
                  </>
                )}
              </div>

              {pack && (
                <p className="text-sm -mt-4 mb-6">
                  <span className="font-semibold text-foreground">Price for {product.min_wholesale_qty} kites</span>
                  <span className="text-muted-foreground"> · add more, {PACK_STEP} at a time</span>
                </p>
              )}

              {product.shortDescription && (
                <p className="text-muted-foreground text-sm sm:text-base mb-6 leading-relaxed">
                  {product.shortDescription}
                </p>
              )}

              {/* Manja length and cord */}
              {option && (
                <div className="mb-6 space-y-4">
                  <OptionButtons label="Length" values={lengths} value={option.length} onPick={pickLength} />
                  <OptionButtons label="Cord" values={cords} value={option.cord} onPick={(c) => setPicked(optionName(find(option.length, c)!))} disabled={(c) => !find(option.length, c)} />
                </div>
              )}

              {/* Quantity selector */}
              {pack && <p className="text-sm font-semibold mb-2 text-foreground">How many kites?</p>}
              <div className="flex flex-wrap items-center gap-4 mb-6">
                <div className="flex items-center border border-border rounded-full overflow-hidden bg-card">
                  <button onClick={() => setQty(snapQty(product, qty - step))} disabled={snapQty(product, qty - step) === qty} className="px-4 py-2.5 hover:bg-secondary transition disabled:opacity-40" aria-label="Decrease quantity">
                    <Minus className="h-4 w-4" />
                  </button>
                  <span className="px-4 py-2.5 min-w-[3rem] text-center font-bold">{qty}{pack && " kites"}</span>
                  <button onClick={() => setQty(nextQty)} disabled={nextQty === qty} className="px-4 py-2.5 hover:bg-secondary transition disabled:opacity-40" aria-label="Increase quantity">
                    <Plus className="h-4 w-4" />
                  </button>
                </div>
                <QtyPicks p={product} qty={qty} onPick={(n) => setQty(snapQty(product, n))} />
              </div>

              {pack && (
                <div className="-mt-3 mb-6 rounded-2xl border border-orange-200 bg-orange-50/60 p-4 text-sm space-y-2">
                  <p className="flex items-center gap-1.5 text-muted-foreground">
                    <Plus className="h-4 w-4 text-[#E8590C]" />
                    Each extra {PACK_STEP} kites: <span className="font-semibold text-foreground">just ₹{product.step_price}</span>
                  </p>
                  <p className="text-xl font-bold text-foreground">Your total: ₹{linePrice(product, qty).toLocaleString()}</p>
                  <p className="flex items-start gap-1.5 text-emerald-700 font-medium">
                    <Palette className="h-4 w-4 mt-0.5 shrink-0" />
                    {minKites > 0 && `Minimum order is ${minKites} kites in total. `}Mix this with other designs in the same order — one checkout, one delivery
                  </p>
                  <p className="flex items-start gap-1.5 text-xs text-muted-foreground">
                    <Info className="h-3.5 w-3.5 mt-0.5 shrink-0" />
                    Delivery & packing is added once at checkout
                  </p>
                </div>
              )}

              <OrderByNote className="mb-4" />

              {/* Action buttons */}
              <div className="grid grid-cols-2 gap-3 mb-6">
                <button
                  onClick={handleAddToCart}
                  className="flex items-center justify-center gap-2 rounded-full py-3.5 font-bold transition-all border-2 border-primary text-primary hover:bg-primary hover:text-primary-foreground"
                >
                  <ShoppingBag className="h-4 w-4" />
                  Add to Cart
                </button>
                <button
                  onClick={handleOrderNow}
                  className="flex items-center justify-center gap-2 bg-primary text-primary-foreground rounded-full py-3.5 font-bold hover:bg-primary/90 transition-all shadow-md"
                >
                  Order Now
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>

              <div className="bg-secondary/60 rounded-xl p-4 text-xs sm:text-sm space-y-1.5 mb-6 border border-border">
                <p className="font-semibold text-foreground">Special Kite & Packaging Requests?</p>
                <p className="text-muted-foreground">Mention your preferred color mix, spool tension or custom bridle knot needs in the order notes at checkout.</p>
              </div>

              <div className="grid grid-cols-3 gap-3 text-center text-xs">
                <div className="p-3 border border-border rounded-xl bg-card">
                  <Truck className="h-5 w-5 mx-auto mb-1 text-primary" />
                  <span className="font-medium text-foreground">Ships in {SHIPS_IN}</span>
                </div>
                <div className="p-3 border border-border rounded-xl bg-card">
                  <ShieldCheck className="h-5 w-5 mx-auto mb-1 text-primary" />
                  <span className="font-medium text-foreground">Zero Damage Pack</span>
                </div>
                <div className="p-3 border border-border rounded-xl bg-card">
                  <Sparkles className="h-5 w-5 mx-auto mb-1 text-primary" />
                  <span className="font-medium text-foreground">Festival Ready</span>
                </div>
              </div>

              <div className="space-y-1 mt-6 text-xs text-muted-foreground">
                {product.categoryName && (
                  <p>
                    <span className="font-semibold text-foreground">Category:</span>{" "}
                    {product.categorySlug ? (
                      <Link
                        to="/category/$slug"
                        params={{ slug: product.categorySlug }}
                        className="hover:text-primary transition underline-offset-2 hover:underline"
                      >
                        {product.categoryName}
                      </Link>
                    ) : (
                      product.categoryName
                    )}
                  </p>
                )}
                {product.manja_cord && (
                  <p>
                    <span className="font-semibold text-foreground">Manja Cord:</span> {product.manja_cord}
                  </p>
                )}
              </div>
            </div>
          </div>
        </section>

        {/* Customer Reviews Section */}
        <div id="customer-reviews" className="scroll-mt-16">
          {/* General reviews: shown the same on every product page */}
          <CustomerReviews />
        </div>

        {/* Related */}
        {related.length > 0 && (
          <section className="max-w-7xl mx-auto px-4 lg:px-6 pb-16">
            <h2 className="text-2xl sm:text-3xl font-bold font-display mb-6 text-foreground">You may also like</h2>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6">
              {related.map((r) => (
                <Link key={r.id} to="/product/$slug" params={{ slug: r.slug }} className="group bg-card rounded-2xl overflow-hidden border border-border hover:shadow-xl transition">
                  <div className="aspect-square overflow-hidden bg-secondary">
                    <img src={r.img} alt={r.name} loading="lazy" className="product-photo" />
                  </div>
                  <div className="p-3 sm:p-4">
                    <h3 title={r.name} className="text-xs sm:text-sm font-semibold font-sans leading-snug line-clamp-2 min-h-[2lh] text-foreground">{cardTitle(r.name)}</h3>
                    <div className="mt-2 text-base font-bold text-primary">{hasOptions(r) && "From "}₹{r.price}</div>
                    <PackNote p={r} className="mt-1" />
                  </div>
                </Link>
              ))}
            </div>
          </section>
        )}
      </main>
      <Footer />
    </div>
  );
}
