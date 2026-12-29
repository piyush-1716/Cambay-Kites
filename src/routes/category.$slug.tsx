import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { Header } from "@/components/site/Header";
import { Footer } from "@/components/site/Footer";
import {
  fetchCategoryBySlug,
  fetchCategories,
  fetchProductsByCategory,
  cardTitle,
  type Category,
  type Product,
} from "@/lib/products";
import { useCart } from "@/lib/cart";
import { ChooseOptions, PackNote } from "@/components/site/PackNote";
import { hasOptions } from "@/lib/packPrice";
import { ComingSoon } from "@/components/site/ComingSoon";
import { ChevronRight, SlidersHorizontal, ShoppingBag, X } from "lucide-react";
import { useState } from "react";
import { JsonLd } from "@/components/seo/JsonLd";
import { NotFoundHead } from "@/components/seo/NotFoundHead";
import { canonical, noindex, og, twitter, breadcrumbSchema, collectionPageSchema } from "@/lib/seo";

export const Route = createFileRoute("/category/$slug")({
  loader: async ({ params }) => {
    const [category, allCategories, products] = await Promise.all([
      fetchCategoryBySlug(params.slug),
      fetchCategories(),
      fetchProductsByCategory(params.slug),
    ]);
    if (!category) throw notFound();
    return { category, allCategories, products };
  },
  head: ({ loaderData }) => {
    const cat = loaderData?.category;
    if (!cat) return {}; // not found or backend down: never publish a canonical for "/category/"
    const isKites = cat.slug === "kites";
    const title = isKites ? "Buy Khambhati Kites Online | Handmade Patang from Khambhat" : `${cat.name} — Khambhati Kites`;
    const description = isKites
      ? "Shop handmade Khambhati kites (patang) in many sizes and designs, straight from Khambhat, Gujarat. Sold in packs and delivered all over India."
      : cat.description ?? `Shop ${cat.name} at Khambhati Kites. Explore kite supplies from Khambhat, Gujarat.`;
    const path = `/category/${cat.slug}`;
    return {
      meta: [
        { title },
        { name: "description", content: description.slice(0, 160) },
        ...og({ title, description: description.slice(0, 160), url: path, image: cat.img }),
        ...twitter({ title, description: description.slice(0, 160), image: cat.img }),
        ...(loaderData.products.length ? [] : noindex()), // "coming soon" pages stay out of Google until stocked
      ],
      links: [canonical(path)],
    };
  },
  component: CategoryPage,
  notFoundComponent: () => (
    <div className="min-h-screen flex flex-col">
      <NotFoundHead />
      <Header />
      <div className="flex-1 flex items-center justify-center p-8 text-center">
        <div>
          <h1 className="text-3xl font-semibold mb-2">Category not found</h1>
          <Link to="/" className="text-primary underline">Back to home</Link>
        </div>
      </div>
      <Footer />
    </div>
  ),
});

function CategoryPage() {
  const { category, allCategories, products } = Route.useLoaderData() as {
    category: Category;
    allCategories: Category[];
    products: Product[];
  };
  const [sort, setSort] = useState("popularity");
  const [categoryModalOpen, setCategoryModalOpen] = useState(false);
  const { add } = useCart();

  const sorted = [...products].sort((a, b) => {
    if (sort === "price-asc")  return a.price - b.price;
    if (sort === "price-desc") return b.price - a.price;
    if (sort === "name")       return a.name.localeCompare(b.name);
    return 0;
  });

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Header />
      <main className="flex-1">
        <JsonLd data={[
          collectionPageSchema({
            name: category.name,
            description: category.description,
            url: `/category/${category.slug}`,
            image: category.img,
          }),
          breadcrumbSchema([
            { name: "Home", url: "/" },
            { name: "All Categories", url: "/categories" },
            { name: category.name, url: `/category/${category.slug}` },
          ]),
        ]} />
        {/* Hero banner */}
        <div className="bg-secondary/60 border-b border-border">
          <div className="max-w-7xl mx-auto px-4 lg:px-6 py-8 sm:py-12">
            <nav className="flex items-center gap-1 text-xs sm:text-sm text-muted-foreground mb-3">
              <Link to="/" className="hover:text-primary">Home</Link>
              <ChevronRight className="h-3 w-3" />
              <Link to="/categories" className="hover:text-primary">All Categories</Link>
              <ChevronRight className="h-3 w-3" />
              <span className="text-foreground font-medium">{category.name}</span>
            </nav>
            <div className="flex items-center gap-6">
              {category.img && (
                <img
                  src={category.img}
                  alt={category.name}
                  className="h-20 w-20 rounded-2xl object-cover hidden sm:block"
                />
              )}
              <div>
                <h1 className="text-3xl sm:text-4xl md:text-5xl font-semibold">{category.name}</h1>
                {category.description && (
                  <p className="mt-3 max-w-2xl text-sm sm:text-base text-muted-foreground">
                    {category.description}
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>

        <div className="max-w-7xl mx-auto px-4 lg:px-6 py-8 lg:py-12">
          {/* Product grid */}
          <div>
            <div className="flex items-center justify-between mb-6 gap-3 flex-wrap">
              <button
                onClick={() => setCategoryModalOpen(true)}
                className="inline-flex items-center gap-2 text-sm border border-border rounded-full px-5 py-2.5 hover:bg-secondary transition-colors"
              >
                <SlidersHorizontal className="h-4 w-4" /> Browse Categories
              </button>
              {sorted.length > 0 && <>
              <p className="text-sm text-muted-foreground">
                <span className="hidden sm:inline">Showing </span><span className="text-foreground font-medium">{sorted.length}</span> products
              </p>
              <select
                value={sort}
                onChange={(e) => setSort(e.target.value)}
                className="ml-auto bg-background border border-border rounded-full px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
              >
                <option value="popularity">Sort by popularity</option>
                <option value="price-asc">Price: low to high</option>
                <option value="price-desc">Price: high to low</option>
                <option value="name">Name: A to Z</option>
              </select>
              </>}
            </div>

            {sorted.length === 0 ? (
              <ComingSoon slug={category.slug} name={category.name}>
                {category.slug !== "kites" && (
                  <Link
                    to="/category/$slug"
                    params={{ slug: "kites" }}
                    className="mt-6 inline-flex bg-primary text-primary-foreground rounded-full px-6 py-3 text-sm font-medium hover:bg-primary/90 transition-colors"
                  >
                    <span><span lang="gu">પતંગ જુઓ</span> · Shop kites</span>
                  </Link>
                )}
              </ComingSoon>
            ) : (
              <div className="grid grid-cols-2 md:grid-cols-3 gap-3 sm:gap-5">
                {sorted.map((p) => {
                  const discount = p.old ? Math.round(((p.old - p.price) / p.old) * 100) : 0;
                  return (
                    <div
                      key={p.id}
                      className="group bg-card rounded-2xl overflow-hidden border border-border hover:shadow-xl transition-all"
                    >
                      <Link to="/product/$slug" params={{ slug: p.slug }} className="block">
                        <div className="relative aspect-square overflow-hidden bg-secondary">
                          <img
                            src={p.img}
                            alt={p.name}
                            loading="lazy"
                            className="product-photo"
                          />
                          {p.tag && (
                            <span className="absolute top-2 left-2 sm:top-3 sm:left-3 bg-primary text-primary-foreground text-[10px] uppercase tracking-wider px-2 py-1 rounded-full">
                              {p.tag}
                            </span>
                          )}
                          {discount > 0 && (
                            <span
                              className="absolute top-2 right-2 sm:top-3 sm:right-3 text-[10px] uppercase tracking-wider px-2 py-1 rounded-full font-semibold"
                              style={{ backgroundColor: "#C8A96B", color: "#2E2B26" }}
                            >
                              {discount}% OFF
                            </span>
                          )}
                        </div>
                        <div className="p-3 sm:p-4">
                          <h3 title={p.name} className="text-xs sm:text-sm font-medium font-sans leading-snug line-clamp-2 min-h-[2lh]">{cardTitle(p.name)}</h3>
                          <div className="mt-2 flex items-baseline gap-2">
                            <span className="text-base sm:text-lg font-semibold">{hasOptions(p) && <span className="text-xs font-medium">From </span>}₹{p.price.toLocaleString()}</span>
                            {p.old && <span className="text-xs text-muted-foreground line-through">₹{p.old.toLocaleString()}</span>}
                          </div>
                          <PackNote p={p} className="mt-1" />
                        </div>
                      </Link>
                      <div className="px-3 sm:px-4 pb-3 sm:pb-4">
                        {hasOptions(p) ? <ChooseOptions slug={p.slug} /> : <button
                          onClick={() => add(p.slug, 1)}
                          className="w-full flex items-center justify-center gap-1.5 sm:gap-2 text-[11px] sm:text-xs uppercase tracking-wider font-medium border border-primary text-primary rounded-full py-3 sm:py-2 hover:bg-primary hover:text-white transition-colors"
                        >
                          <ShoppingBag className="h-3 w-3" />
                          Add to Cart
                        </button>}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Categories Modal */}
        {categoryModalOpen && (
          <div className="fixed inset-0 z-[60] flex items-center justify-center bg-background/80 backdrop-blur-sm p-4">
            <div className="bg-card w-full max-w-md rounded-2xl shadow-xl border border-border overflow-hidden flex flex-col max-h-[80vh]">
              <div className="p-4 border-b border-border flex items-center justify-between">
                <h3 className="font-semibold text-lg">Select Category</h3>
                <button onClick={() => setCategoryModalOpen(false)} className="p-2 hover:bg-secondary rounded-full transition-colors">
                  <X className="h-5 w-5" />
                </button>
              </div>
              <div className="overflow-y-auto p-4 flex-1">
                <ul className="space-y-2">
                  {allCategories.map((c) => (
                    <li key={c.slug}>
                      <Link
                        to="/category/$slug"
                        params={{ slug: c.slug }}
                        onClick={() => setCategoryModalOpen(false)}
                        className={`flex items-center gap-4 p-3 rounded-xl hover:bg-secondary transition-colors ${
                          c.slug === category.slug ? "bg-secondary border-primary/20 border" : "border border-transparent"
                        }`}
                      >
                        {c.img && (
                          <img src={c.img} alt={c.name} className="h-10 w-10 rounded-lg object-cover" />
                        )}
                        <span className={c.slug === category.slug ? "font-semibold text-primary" : "font-medium"}>{c.name}</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        )}
      </main>
      <Footer />
    </div>
  );
}
