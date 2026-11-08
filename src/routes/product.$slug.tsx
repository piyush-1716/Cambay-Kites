import { createFileRoute, Link, notFound, useNavigate } from "@tanstack/react-router";
import { useState, useCallback } from "react";
import { Star, Heart, Minus, Plus, Truck, ShieldCheck, Sparkles, ChevronRight, ChevronLeft, ShoppingBag, ArrowRight } from "lucide-react";
import { Header } from "@/components/site/Header";
import { Footer } from "@/components/site/Footer";
import { CustomerReviews } from "@/components/reviews/CustomerReviews";
import { fetchProductBySlug, fetchProducts, type Product } from "@/lib/products";
import { useCart } from "@/lib/cart";
import { useWishlist } from "@/lib/wishlist";
import { JsonLd } from "@/components/seo/JsonLd";
import { canonical, og, twitter, productSchema, breadcrumbSchema, SITE_URL } from "@/lib/seo";

export const Route = createFileRoute("/product/$slug")({
  head: ({ loaderData }: { loaderData?: { product?: Product; related?: Product[] } }) => {
    const product = loaderData?.product as Product | undefined;
    const title = product ? `${product.name} — Cambay Kites` : "Product — Cambay Kites";
    const description = product?.shortDescription
      ? product.shortDescription.slice(0, 160)
      : "Shop premium authentic kites, tournament-grade Manja, and festival kits from Cambay Kites. Free delivery on orders above ₹499!";
    const path = `/product/${product?.slug ?? ""}`;
    return {
      meta: [
        { title },
        { name: "description", content: description },
        ...og({
          title,
          description,
          url: path,
          image: product?.img,
          type: "product",
          ...(product ? { priceCurrency: "INR", priceAmount: product.price } : {}),
        }),
        ...twitter({ title, description, image: product?.img }),
      ],
      links: [canonical(path)],
    };
  },
  loader: async ({ params }) => {
    const product = await fetchProductBySlug(params.slug);
    if (!product) throw notFound();
    const allProducts = await fetchProducts();
    const related = allProducts.filter((p) => p.slug !== params.slug).slice(0, 4);
    return { product, related };
  },
  notFoundComponent: () => (
    <div className="min-h-screen flex flex-col">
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
        <img src={gallery[0]} alt={productName} className="w-full h-full object-cover" />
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
          className="w-full h-full object-cover transition-opacity duration-200"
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
            <img src={src} alt="" className="w-full h-full object-cover" />
          </button>
        ))}
      </div>
    </div>
  );
}

// ─── Main Page ───────────────────────────────────────────────────────────────

function ProductPage() {
  const { product, related } = Route.useLoaderData();
  const navigate = useNavigate();
  const { add: addToCart, openSidebar } = useCart();
  const { toggle: wishlistToggle, has: isWishlistedCheck } = useWishlist();

  const [qty, setQty] = useState(1);
  const [size, setSize] = useState<string | undefined>(product.sizes?.[0]);
  const [tab, setTab] = useState<"desc" | "tips">("desc");

  const isWishlisted = isWishlistedCheck(product.slug);

  const handleAddToCart = () => {
    addToCart(product.slug, qty, size);
    openSidebar();
  };

  const handleOrderNow = () => {
    addToCart(product.slug, qty, size);
    navigate({ to: "/checkout" });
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
            ...(product.rating !== undefined && product.reviews
              ? { rating: product.rating, reviewCount: product.reviews }
              : {}),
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

              {/* Rating */}
              {product.rating !== undefined && (
                <a
                  href="#customer-reviews"
                  className="inline-flex items-center gap-2 mb-4 hover:opacity-85 transition cursor-pointer group"
                >
                  <div className="flex">
                    {[1, 2, 3, 4, 5].map((s) => (
                      <Star
                        key={s}
                        className={`h-4 w-4 ${
                          s <= Math.round(product.rating ?? 0)
                            ? "fill-amber-400 text-amber-400"
                            : "text-muted-foreground/30 fill-transparent"
                        }`}
                      />
                    ))}
                  </div>
                  <span className="text-sm text-muted-foreground group-hover:text-primary transition-colors">
                    {product.rating} ({product.reviews} reviews)
                  </span>
                </a>
              )}

              {/* Price */}
              <div className="flex items-center gap-3 mb-6">
                <span className="text-3xl font-bold text-foreground">₹{product.price.toLocaleString()}</span>
                {product.old && (
                  <>
                    <span className="text-lg text-muted-foreground line-through">₹{product.old}</span>
                    <span className="text-sm bg-primary/10 text-primary px-2.5 py-0.5 rounded-full font-bold">
                      Save ₹{product.old - product.price}
                    </span>
                  </>
                )}
              </div>

              {product.shortDescription && (
                <p className="text-muted-foreground text-sm sm:text-base mb-6 leading-relaxed">
                  {product.shortDescription}
                </p>
              )}

              {/* Size / Variant selector */}
              {product.sizes && product.sizes.length > 0 && (
                <div className="mb-6">
                  <p className="text-sm font-semibold mb-2 text-foreground">Size / Reel Option</p>
                  <div className="flex flex-wrap gap-2">
                    {product.sizes.map((s) => (
                      <button
                        key={s}
                        onClick={() => setSize(s)}
                        className={`px-3.5 py-1.5 text-sm font-medium border rounded-full transition ${size === s ? "border-primary bg-primary text-primary-foreground font-semibold" : "border-border hover:border-primary text-foreground"}`}
                      >
                        {s}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Quantity selector */}
              <div className="flex items-center gap-4 mb-6">
                <div className="flex items-center border border-border rounded-full overflow-hidden bg-card">
                  <button onClick={() => setQty(Math.max(1, qty - 1))} className="px-4 py-2.5 hover:bg-secondary transition" aria-label="Decrease quantity">
                    <Minus className="h-4 w-4" />
                  </button>
                  <span className="px-4 py-2.5 min-w-[3rem] text-center font-bold">{qty}</span>
                  <button onClick={() => setQty(qty + 1)} className="px-4 py-2.5 hover:bg-secondary transition" aria-label="Increase quantity">
                    <Plus className="h-4 w-4" />
                  </button>
                </div>
                <button
                  onClick={() => wishlistToggle(product.slug)}
                  aria-label={isWishlisted ? "Remove from wishlist" : "Add to wishlist"}
                  className="p-3 border border-border rounded-full transition-colors hover:border-primary"
                  style={isWishlisted ? { borderColor: "#ef4444" } : {}}
                >
                  <Heart className={`h-5 w-5 transition-colors ${isWishlisted ? "fill-red-500 text-red-500" : "text-muted-foreground"}`} />
                </button>
              </div>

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
                <p className="text-muted-foreground">Mention your preferred color mix, spool tension or custom bridal knot needs in the order notes at checkout.</p>
              </div>

              <div className="grid grid-cols-3 gap-3 text-center text-xs">
                <div className="p-3 border border-border rounded-xl bg-card">
                  <Truck className="h-5 w-5 mx-auto mb-1 text-primary" />
                  <span className="font-medium text-foreground">Fast Dispatch</span>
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
                {product.kite_size && (
                  <p>
                    <span className="font-semibold text-foreground">Kite Size:</span> {product.kite_size}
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

        {/* Product Details & Flying Tips */}
        <section className="max-w-7xl mx-auto px-4 lg:px-6 pb-6">
          <div className="border-b border-border flex gap-6">
            {[
              { id: "desc", label: "Product Description" },
              { id: "tips", label: "Specifications & Flying Tips" },
            ].map((t) => (
              <button
                key={t.id}
                onClick={() => setTab(t.id as "desc" | "tips")}
                className={`py-3 text-sm font-semibold whitespace-nowrap border-b-2 -mb-px transition ${
                  tab === t.id
                    ? "border-primary text-primary"
                    : "border-transparent text-muted-foreground hover:text-foreground"
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          <div className="py-6 prose max-w-none">
            {tab === "tips" ? (
              <div className="space-y-4 text-sm sm:text-base text-foreground/85">
                <h3 className="text-lg font-bold text-foreground">
                  Pro Tips for Flying & Handling {product.name}
                </h3>
                <ul className="list-disc pl-5 space-y-2 text-muted-foreground">
                  <li><strong>Bridal Knot (Kanni):</strong> Tie the top hole about 3 finger-widths below the top arch and the bottom hole 4 finger-widths above the tail. Ensure equal diagonal tension.</li>
                  <li><strong>Wind Assessment:</strong> If the kite spins violently, check the bow curvature or slightly curve the bamboo tips backward.</li>
                  <li><strong>Finger Safety:</strong> Always apply cloth protective tape around index fingers before engaging in high-tension kite cutting.</li>
                </ul>
              </div>
            ) : (
              <div className="space-y-4 text-sm sm:text-base text-foreground/85">
                <p className="text-muted-foreground leading-relaxed">{product.description ?? "Crafted with handpicked Gujarat bamboo and lightweight tissue paper for superior aerodynamic balance."}</p>
              </div>
            )}
          </div>
        </section>

        {/* Customer Reviews Section */}
        <div id="customer-reviews" className="scroll-mt-16">
          <CustomerReviews
            productId={product.id}
            productName={product.name}
            initialRating={product.rating ?? 4.8}
            initialReviewsCount={product.reviews ?? 0}
          />
        </div>

        {/* Related */}
        {related.length > 0 && (
          <section className="max-w-7xl mx-auto px-4 lg:px-6 pb-16">
            <h2 className="text-2xl sm:text-3xl font-bold font-display mb-6 text-foreground">You may also like</h2>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6">
              {related.map((r) => (
                <Link key={r.id} to="/product/$slug" params={{ slug: r.slug }} className="group bg-card rounded-2xl overflow-hidden border border-border hover:shadow-xl transition">
                  <div className="aspect-square overflow-hidden bg-secondary">
                    <img src={r.img} alt={r.name} loading="lazy" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                  </div>
                  <div className="p-3 sm:p-4">
                    <h3 className="text-xs sm:text-sm font-semibold line-clamp-2 min-h-[2.5rem] text-foreground">{r.name}</h3>
                    <div className="mt-2 text-base font-bold text-primary">₹{r.price}</div>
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
