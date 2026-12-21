import { Link, useNavigate } from "@tanstack/react-router";
import { Search, ShoppingBag, Menu, Heart, X, Phone, Truck } from "lucide-react";
import { useState, useRef, useEffect } from "react";
import { useCart } from "@/lib/cart";
import { useWishlist } from "@/lib/wishlist";
import { useAuth } from "@/lib/auth";
import { AUTH_ENABLED } from "@/config/features";
import { supabase } from "@/lib/supabase";
import { normaliseProductForSearch, type SearchResult } from "@/lib/search";
import { CONTACT_PHONE, WHATSAPP_NUMBER } from "@/config";
import { FALLBACK_PRODUCTS } from "@/lib/products";

const navItems = [
  { label: "Home", to: "/" },
  { label: "6 Cord Manja", to: "/category/$slug", params: { slug: "manja-threads" } },
  { label: "9 Cord Manja", to: "/category/$slug", params: { slug: "manja-threads" } },
  { label: "12 Cord Manja", to: "/category/$slug", params: { slug: "manja-threads" } },
  { label: "Kites & Patang", to: "/category/$slug", params: { slug: "kites" } },
  { label: "Firkis & Accessories", to: "/category/$slug", params: { slug: "accessories" } },
  { label: "Festival Packs", to: "/festival-collections" },
  { label: "Wholesale", to: "/wholesale" },
];

export function Header() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<SearchResult[]>([]);
  const [searchLoading, setSearchLoading] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const searchRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const navigate = useNavigate();
  const { count, subtotal, openSidebar } = useCart();
  const { count: wishlistCount } = useWishlist();
  const { user, isLoggedIn, showLoginModal } = useAuth();

  // Debounced search with fallback
  useEffect(() => {
    if (!searchQuery.trim()) {
      setSearchResults([]);
      setSearchLoading(false);
      return;
    }
    setSearchLoading(true);
    const timer = setTimeout(async () => {
      try {
        const { data } = await supabase
          .from("products")
          .select("id, title, price, old_price, image_url, slug")
          .ilike("title", `%${searchQuery.trim()}%`)
          .eq("available", true)
          .limit(6);

        if (data && data.length > 0) {
          setSearchResults(data.map(normaliseProductForSearch));
        } else {
          // Search fallback data
          const q = searchQuery.toLowerCase().trim();
          const matches = FALLBACK_PRODUCTS.filter(
            (p) =>
              p.title.toLowerCase().includes(q) ||
              (p.manja_cord && p.manja_cord.toLowerCase().includes(q)) ||
              (p.kite_size && p.kite_size.toLowerCase().includes(q))
          ).slice(0, 6);
          setSearchResults(
            matches.map((p) => ({
              slug: p.slug,
              name: p.title,
              price: p.price,
              old: p.old,
              img: p.img,
            }))
          );
        }
      } catch {
        const q = searchQuery.toLowerCase().trim();
        const matches = FALLBACK_PRODUCTS.filter(
          (p) =>
            p.title.toLowerCase().includes(q) ||
            (p.manja_cord && p.manja_cord.toLowerCase().includes(q))
        ).slice(0, 6);
        setSearchResults(
          matches.map((p) => ({
            slug: p.slug,
            name: p.title,
            price: p.price,
            old: p.old,
            img: p.img,
          }))
        );
      } finally {
        setSearchLoading(false);
      }
    }, 280);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  // Close dropdown on click outside
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) {
        setSearchOpen(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;
    setSearchOpen(false);
    setMenuOpen(false);
    navigate({ to: "/search", search: { q: searchQuery.trim() } });
    setSearchQuery("");
  };

  const handleResultClick = (slug: string) => {
    setSearchOpen(false);
    setSearchQuery("");
    navigate({ to: "/product/$slug", params: { slug } });
  };

  return (
    <header className="sticky top-0 z-50 bg-white border-b border-slate-200 shadow-xs">
      {/* Top Announcement Bar — PatangDori Clean Style */}
      <div className="bg-[#2B1B17] text-slate-100 text-[12px] sm:text-[13px] py-1.5 px-4 font-normal tracking-wide">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 truncate">
            <span className="font-medium text-orange-400">🪁 Free Shipping Across India</span>
            <span className="text-slate-400 hidden md:inline">|</span>
            <span className="hidden md:inline text-slate-300">Orders above ₹499 packed in rigid box cartons</span>
            <span className="text-slate-400 hidden sm:inline">|</span>
            <span className="hidden sm:inline text-slate-300">All Prices Include GST</span>
          </div>
          <div className="flex items-center gap-4 shrink-0 text-slate-300">
            <a
              href={`https://wa.me/${WHATSAPP_NUMBER}`}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-white flex items-center gap-1.5 transition-colors"
            >
              <Phone className="h-3 w-3 text-emerald-400" />
              <span>WhatsApp: +91 {CONTACT_PHONE}</span>
            </a>
            <span className="text-slate-600 hidden sm:inline">|</span>
            <Link to="/order-tracking" className="hover:text-white hidden sm:flex items-center gap-1 transition-colors">
              <Truck className="h-3 w-3" />
              <span>Track Order</span>
            </Link>
          </div>
        </div>
      </div>

      {/* Main Header Bar */}
      <div className="max-w-7xl mx-auto px-3 sm:px-4 lg:px-6 py-3 sm:py-3.5 flex items-center gap-1.5 sm:gap-4 lg:gap-8">
        {/* Mobile menu toggle */}
        <button
          onClick={() => setMenuOpen(!menuOpen)}
          className="lg:hidden p-2 -ml-2 text-slate-700 hover:text-slate-900 focus:outline-hidden"
          aria-label="Toggle Menu"
        >
          {menuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>

        {/* Brand Logo & Tagline */}
        <Link to="/" className="flex flex-col shrink-0 group">
          <div className="flex items-center gap-1.5">
            <span className="text-[clamp(1rem,5.4vw,1.5rem)] sm:text-[28px] font-extrabold tracking-tight text-[#2B1B17]" style={{ fontFamily: "var(--font-display)" }}>
              Khambhati<span className="text-[#E8590C]">Kites</span>
            </span>
            <span className="hidden min-[380px]:inline text-xl">🪁</span>
          </div>
          <span className="text-[10px] sm:text-[11px] font-medium text-slate-500 uppercase tracking-wider -mt-1 hidden sm:block">
            Khambhat Kite House • Est. 2010
          </span>
        </Link>

        {/* Big Search Bar (E-Commerce style like PatangDori) */}
        <div ref={searchRef} className="relative flex-1 max-w-2xl hidden md:block">
          <form onSubmit={handleSearchSubmit} className="relative flex items-center">
            <input
              ref={searchInputRef}
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setSearchOpen(true);
              }}
              onFocus={() => setSearchOpen(true)}
              className="w-full bg-[#F4FBFE] text-[#2B1B17] placeholder-slate-400 text-sm rounded-full pl-4 pr-12 py-2.5 border border-[#E2E8F0] focus:border-[#E8590C] focus:bg-white focus:outline-hidden transition-all shadow-xs"
              placeholder="Search 6 cord, 9 cord, 12 cord, Pauni patang, wooden firki..."
            />
            <button
              type="submit"
              className="absolute right-1.5 p-2 bg-[#E8590C] hover:bg-[#C2410C] text-white rounded-full transition-colors flex items-center justify-center shadow-xs"
              aria-label="Search"
            >
              <Search className="h-4 w-4" />
            </button>
          </form>

          {/* Search Dropdown */}
          {searchOpen && searchQuery.trim() && (
            <div className="absolute top-full mt-2 left-0 right-0 bg-white border border-slate-200 rounded-2xl shadow-xl overflow-hidden z-50">
              {searchLoading ? (
                <div className="p-4 text-sm text-center text-slate-500">Searching kites and manja…</div>
              ) : searchResults.length > 0 ? (
                <>
                  <ul className="divide-y divide-slate-100 max-h-80 overflow-y-auto">
                    {searchResults.map((r) => (
                      <li key={r.slug}>
                        <button
                          onClick={() => handleResultClick(r.slug)}
                          className="flex items-center gap-3 w-full px-4 py-2.5 hover:bg-orange-50/60 transition-colors text-left"
                        >
                          <img
                            src={r.img}
                            alt={r.name}
                            className="h-11 w-11 rounded-lg object-cover shrink-0 bg-slate-100 border border-slate-200"
                          />
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-semibold text-[#2B1B17] line-clamp-1">{r.name}</p>
                            <div className="flex items-center gap-2 mt-0.5">
                              <span className="text-sm font-bold text-[#E8590C]">₹{r.price}</span>
                              {r.old && (
                                <span className="text-xs text-slate-400 line-through">₹{r.old}</span>
                              )}
                            </div>
                          </div>
                        </button>
                      </li>
                    ))}
                  </ul>
                  <button
                    onClick={handleSearchSubmit as unknown as React.MouseEventHandler}
                    className="w-full py-2.5 text-xs font-semibold text-[#E8590C] bg-[#F4FBFE] hover:bg-orange-100/70 transition-colors border-t border-slate-200 text-center"
                  >
                    View all results for "{searchQuery}" →
                  </button>
                </>
              ) : (
                <div className="p-4 text-sm text-center text-slate-500">
                  No kite or manja found for "{searchQuery}". Try "9 cord" or "Pauni".
                </div>
              )}
            </div>
          )}
        </div>

        {/* Right Action Icons */}
        <div className="ml-auto flex items-center gap-2 sm:gap-4 shrink-0">
          {/* Mobile search toggle */}
          <Link
            to="/search"
            className="md:hidden p-2 text-slate-700 hover:text-[#E8590C] transition-colors"
            aria-label="Search"
          >
            <Search className="h-5 w-5" />
          </Link>

          {/* Wishlist */}
          <Link
            to="/wishlist"
            className="relative p-2 text-slate-700 hover:text-[#E8590C] transition-colors hidden sm:flex items-center"
            aria-label="Wishlist"
          >
            <Heart className="h-5 w-5" />
            {wishlistCount > 0 && (
              <span className="absolute -top-0.5 -right-0.5 text-[10px] font-bold rounded-full h-4 w-4 flex items-center justify-center bg-[#E8590C] text-white">
                {wishlistCount}
              </span>
            )}
          </Link>

          {/* User Account / Login — hidden while AUTH_ENABLED is false (config/features.ts) */}
          {!AUTH_ENABLED ? null : isLoggedIn ? (
            <Link
              to="/profile"
              className="p-1 flex items-center gap-1.5"
              aria-label="My Account"
            >
              <span className="h-8 w-8 rounded-full flex items-center justify-center text-xs font-bold bg-[#2B1B17] text-white">
                {(user?.first_name?.[0] || user?.email?.[0] || "U").toUpperCase()}
              </span>
            </Link>
          ) : (
            <button
              onClick={() => showLoginModal()}
              className="hidden sm:inline-flex items-center gap-1.5 text-xs font-semibold text-slate-700 hover:text-[#E8590C] py-1.5 px-3 rounded-full border border-slate-200 hover:border-[#E8590C] transition-colors"
              aria-label="Log in"
            >
              <span>Login</span>
            </button>
          )}

          {/* Cart Button with Count Badge & Subtotal (PatangDori Style) */}
          <button
            onClick={() => openSidebar()}
            className="flex items-center gap-2 bg-[#E8590C] hover:bg-[#C2410C] text-white px-3.5 py-2 rounded-full font-semibold text-xs sm:text-sm shadow-xs transition-colors"
            aria-label="Open Shopping Cart"
          >
            <div className="relative">
              <ShoppingBag className="h-4 w-4" />
              {count > 0 && (
                <span className="absolute -top-2 -right-2 text-[9px] font-black rounded-full h-3.5 w-3.5 flex items-center justify-center bg-amber-400 text-slate-950">
                  {count}
                </span>
              )}
            </div>
            <span className="hidden sm:inline">Cart</span>
            {subtotal > 0 && (
              <span className="hidden md:inline pl-1 border-l border-white/30 text-white font-bold">
                ₹{subtotal}
              </span>
            )}
          </button>
        </div>
      </div>

      {/* Category Navigation Bar (Desktop) — PatangDori Clean Style */}
      <div className="border-t border-slate-100 bg-[#F8FAFC] hidden lg:block">
        <div className="max-w-7xl mx-auto px-4 lg:px-6">
          <nav className="flex items-center gap-7 text-[13.5px] font-semibold text-slate-700 py-2.5">
            {navItems.map((n) => (
              <Link
                key={n.label}
                to={n.to}
                params={"params" in n ? n.params : undefined}
                className="hover:text-[#E8590C] transition-colors whitespace-nowrap"
              >
                {n.label}
              </Link>
            ))}
            <Link
              to="/categories"
              className="ml-auto text-[13px] font-bold text-[#E8590C] hover:text-[#C2410C] flex items-center gap-1 transition-colors"
            >
              All Categories →
            </Link>
          </nav>
        </div>
      </div>

      {/* Mobile Drawer Menu */}
      {menuOpen && (
        <div className="lg:hidden border-t border-slate-200 bg-white px-4 py-4 space-y-3">
          <form onSubmit={handleSearchSubmit} className="relative">
            <input
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-[#F4FBFE] text-sm rounded-full pl-4 pr-10 py-2 border border-slate-200 focus:outline-hidden"
              placeholder="Search kites, manja, firki..."
            />
            <button type="submit" className="absolute right-3 top-2.5 text-slate-500">
              <Search className="h-4 w-4" />
            </button>
          </form>

          <nav className="flex flex-col divide-y divide-slate-100 text-sm font-medium text-slate-700 pt-2">
            {navItems.map((n) => (
              <Link
                key={n.label}
                to={n.to}
                params={"params" in n ? n.params : undefined}
                onClick={() => setMenuOpen(false)}
                className="py-2.5 hover:text-[#E8590C] transition-colors"
              >
                {n.label}
              </Link>
            ))}
            <Link
              to="/categories"
              onClick={() => setMenuOpen(false)}
              className="py-2.5 text-[#E8590C] font-bold"
            >
              Browse All Categories →
            </Link>
            <Link
              to="/wholesale"
              onClick={() => setMenuOpen(false)}
              className="py-2.5 font-bold text-amber-600"
            >
              🏭 Wholesale & Bulk Orders
            </Link>
          </nav>
        </div>
      )}
    </header>
  );
}
