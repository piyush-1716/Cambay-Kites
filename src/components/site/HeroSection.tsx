import { Link } from "@tanstack/react-router";
import { ArrowRight, ShieldCheck, Check } from "lucide-react";

export function HeroSection() {
  return (
    <section className="max-w-7xl mx-auto px-4 lg:px-6 pt-5 pb-8">
      {/* Authentic Title matching PatangDori */}
      <h1
        className="text-[19px] sm:text-[22px] font-bold text-[#2B1B17] tracking-tight mb-4"
        style={{ fontFamily: "var(--font-display)" }}
      >
        Kite shop and manja shop online — Khambhati Kites
      </h1>

      {/* Dual Hero Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 sm:gap-6">
        {/* Card 1: Manja Feature */}
        <Link
          to="/product/$slug"
          params={{ slug: "maharana-heritage-manja-9-cord-6000m" }}
          className="group relative flex flex-col sm:flex-row overflow-hidden rounded-2xl bg-white border border-[#E2E8F0] shadow-sm hover:shadow-xl transition-all duration-300 min-h-[380px] sm:min-h-[420px]"
        >
          {/* Text half */}
          <div className="flex-1 p-6 sm:p-8 flex flex-col justify-between z-10 bg-white/95 sm:bg-transparent">
            <div>
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 text-xs font-bold mb-3 border border-emerald-200">
                <ShieldCheck className="h-3.5 w-3.5" />
                <span>100% Cotton — Zero Chinese Nylon</span>
              </div>

              <h2
                className="text-xl sm:text-2xl font-extrabold text-[#2B1B17] leading-snug tracking-tight mb-3 group-hover:text-[#E8590C] transition-colors"
                style={{ fontFamily: "var(--font-display)" }}
              >
                Beat Chinese Manja — Maharana Heritage Manja
              </h2>

              <ul className="space-y-2 mb-6 text-xs sm:text-[13.5px] font-medium text-[#4A5460]">
                <li className="flex items-center gap-2">
                  <Check className="h-4 w-4 text-[#E8590C] shrink-0" />
                  <span>Tournament Quality — Super Diamond Sharp</span>
                </li>
                <li className="flex items-center gap-2">
                  <Check className="h-4 w-4 text-[#E8590C] shrink-0" />
                  <span>6, 9, 12 & 16 Cord pure cotton thread</span>
                </li>
                <li className="flex items-center gap-2">
                  <Check className="h-4 w-4 text-[#E8590C] shrink-0" />
                  <span>1000m to 6000m length on seasoned wooden charkhi</span>
                </li>
              </ul>
            </div>

            <div>
              <span className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#1B4F8C] group-hover:bg-[#153F72] text-white text-xs sm:text-sm font-bold shadow-md transition-colors">
                <span>Order Tournament Manja</span>
                <ArrowRight className="h-4 w-4" />
              </span>
            </div>
          </div>

          {/* Image half */}
          <div className="flex-1 relative min-h-[220px] sm:min-h-full bg-slate-50 overflow-hidden">
            <img
              src="/images/homepage/maharana-heritage-manja.jpg"
              alt="Maharana Heritage Manja Wooden Charkhi Reel"
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
              onError={(e) => {
                (e.target as HTMLImageElement).src =
                  "https://hdzresjxhnakbzcmzqbr.supabase.co/storage/v1/object/public/products/maharana-heritage-manja-reel.jpg";
              }}
            />
            <div className="absolute inset-0 bg-gradient-to-t sm:bg-gradient-to-r from-white/80 via-transparent to-transparent pointer-events-none" />
            <div className="absolute top-3 right-3 bg-[#2B1B17]/80 backdrop-blur-xs text-white text-[11px] font-bold px-2.5 py-1 rounded-full">
              From ₹650
            </div>
          </div>
        </Link>

        {/* Card 2: Starter Pack Kites Feature */}
        <Link
          to="/product/$slug"
          params={{ slug: "starter-pack-of-10-kites" }}
          className="group relative flex flex-col sm:flex-row overflow-hidden rounded-2xl bg-white border border-[#E2E8F0] shadow-sm hover:shadow-xl transition-all duration-300 min-h-[380px] sm:min-h-[420px]"
        >
          {/* Text half */}
          <div className="flex-1 p-6 sm:p-8 flex flex-col justify-between z-10 bg-white/95 sm:bg-transparent">
            <div>
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-orange-50 text-[#C2410C] text-xs font-bold mb-3 border border-orange-200">
                <span>🪁 Ready To Fly Kits</span>
              </div>

              <h2
                className="text-xl sm:text-2xl font-extrabold text-[#2B1B17] leading-snug tracking-tight mb-3 group-hover:text-[#E8590C] transition-colors"
                style={{ fontFamily: "var(--font-display)" }}
              >
                Enjoy Your First Flight — Starter Pack of 10 Kites
              </h2>

              <ul className="space-y-2 mb-6 text-xs sm:text-[13.5px] font-medium text-[#4A5460]">
                <li className="flex items-center gap-2">
                  <Check className="h-4 w-4 text-[#E8590C] shrink-0" />
                  <span>5 Addhi Patang + 5 Manjoli Patang</span>
                </li>
                <li className="flex items-center gap-2">
                  <Check className="h-4 w-4 text-[#E8590C] shrink-0" />
                  <span>Crafted with seasoned bamboo spines & German butter paper</span>
                </li>
                <li className="flex items-center gap-2">
                  <Check className="h-4 w-4 text-[#E8590C] shrink-0" />
                  <span>Heavy-duty rigid corrugated packing (Zero-Damage Guarantee)</span>
                </li>
              </ul>
            </div>

            <div>
              <span className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#1B4F8C] group-hover:bg-[#153F72] text-white text-xs sm:text-sm font-bold shadow-md transition-colors">
                <span>Order Your Starter Pack</span>
                <ArrowRight className="h-4 w-4" />
              </span>
            </div>
          </div>

          {/* Image half */}
          <div className="flex-1 relative min-h-[220px] sm:min-h-full bg-slate-50 overflow-hidden">
            <img
              src="https://hdzresjxhnakbzcmzqbr.supabase.co/storage/v1/object/public/products/kite-832ab19f.jpg"
              alt="Starter Pack of 10 Handcrafted Kites"
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
            />
            <div className="absolute inset-0 bg-gradient-to-t sm:bg-gradient-to-r from-white/80 via-transparent to-transparent pointer-events-none" />
            <div className="absolute top-3 right-3 bg-amber-500 text-slate-950 text-[11px] font-bold px-2.5 py-1 rounded-full">
              ₹399 (Pack of 10)
            </div>
          </div>
        </Link>
      </div>
    </section>
  );
}

