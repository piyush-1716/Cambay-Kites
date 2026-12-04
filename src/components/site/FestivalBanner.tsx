import { Link } from "@tanstack/react-router";
import { ArrowRight, Package, PhoneCall } from "lucide-react";
import { CONTACT_PHONE } from "@/config";

export function FestivalBanner() {
  return (
    <section className="max-w-7xl mx-auto px-4 lg:px-6 my-8">
      <div className="rounded-2xl bg-[#2B1B17] text-white p-6 sm:p-10 flex flex-col md:flex-row items-center justify-between gap-6 shadow-md border border-slate-800">
        <div className="max-w-2xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-orange-900/60 text-orange-300 text-xs font-semibold mb-3 border border-orange-700/50">
            <span>✨ Makar Sankranti & Uttarayan Bulk Booking</span>
          </div>

          <h2
            className="text-2xl sm:text-3xl font-bold tracking-tight leading-tight text-white mb-2"
            style={{ fontFamily: "var(--font-display)" }}
          >
            Direct Wholesale & Festival Club Supplies
          </h2>

          <p className="text-xs sm:text-sm text-slate-300 leading-relaxed mb-4">
            Supplying kite clubs, tournament flyers, corporate events, and retailers across India with custom batches of 500 to 10,000+ kites and master manja reels.
          </p>

          <div className="flex flex-wrap items-center gap-3">
            <Link
              to="/wholesale"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#E8590C] hover:bg-[#C2410C] text-white font-bold text-xs sm:text-sm transition-colors shadow-sm"
            >
              <Package className="h-4 w-4" />
              <span>Wholesale Pricing Tiers</span>
              <ArrowRight className="h-4 w-4" />
            </Link>

            <a
              href={`tel:+91${CONTACT_PHONE}`}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold text-xs sm:text-sm border border-slate-700 transition-colors"
            >
              <PhoneCall className="h-4 w-4 text-emerald-400" />
              <span>Call: +91 {CONTACT_PHONE}</span>
            </a>
          </div>
        </div>

        <div className="hidden lg:block shrink-0">
          <div className="w-56 h-36 rounded-xl overflow-hidden border border-slate-700">
            <img
              src="https://images.unsplash.com/photo-1596704017254-9b121068fb31?w=400&auto=format&fit=crop&q=80"
              alt="Festival kites"
              className="w-full h-full object-cover"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
