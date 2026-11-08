import { Link } from "@tanstack/react-router";
import { Sparkles, Calendar, ArrowRight } from "lucide-react";

export function FestivalBanner() {
  return (
    <section className="max-w-7xl mx-auto px-4 lg:px-6 my-10 sm:my-14">
      <div className="relative overflow-hidden rounded-2xl sm:rounded-3xl bg-gradient-to-r from-orange-600 via-amber-600 to-red-600 text-white p-6 sm:p-10 md:p-12 shadow-xl">
        {/* Subtle decorative circles */}
        <div className="absolute -right-16 -top-16 w-64 h-64 rounded-full bg-white/10 blur-2xl pointer-events-none" />
        <div className="absolute -left-16 -bottom-16 w-64 h-64 rounded-full bg-black/10 blur-xl pointer-events-none" />

        <div className="relative z-10 max-w-2xl">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/20 backdrop-blur-md text-xs sm:text-sm font-semibold mb-4 border border-white/20">
            <Sparkles className="h-4 w-4 text-yellow-300" />
            <span>Uttarayan & Makar Sankranti Special</span>
          </div>

          <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold font-display tracking-tight leading-tight mb-3">
            Celebrate The Festival of Kites with Cambay's Finest
          </h2>

          <p className="text-sm sm:text-base text-white/90 leading-relaxed mb-6">
            Get tournament-ready with hand-crafted patangs, polished cotton & nylon manja, and sturdy wooden firkis. Pan-India fast delivery guaranteed before Makar Sankranti.
          </p>

          <div className="flex flex-wrap items-center gap-3.5">
            <Link
              to="/festival-collections"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-white text-gray-950 font-semibold text-sm hover:bg-white/90 transition-all shadow-md hover:shadow-lg"
            >
              <span>Explore Festival Kits</span>
              <ArrowRight className="h-4 w-4 text-primary" />
            </Link>

            <Link
              to="/wholesale"
              className="inline-flex items-center gap-2 px-5 py-3 rounded-full bg-black/20 hover:bg-black/30 border border-white/30 text-white font-medium text-sm transition-colors"
            >
              <Calendar className="h-4 w-4" />
              <span>Bulk / Club Bookings</span>
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}

