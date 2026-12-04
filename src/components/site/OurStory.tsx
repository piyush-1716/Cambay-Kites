import { Link } from "@tanstack/react-router";
import { ArrowRight, Check } from "lucide-react";

export function OurStory() {
  return (
    <section className="bg-white py-14 sm:py-16 border-t border-slate-200">
      <div className="max-w-7xl mx-auto px-4 lg:px-6">
        <div className="grid md:grid-cols-2 gap-10 lg:gap-14 items-center">
          {/* Photo side */}
          <div className="relative rounded-2xl overflow-hidden border border-slate-200 shadow-sm aspect-[4/3] bg-slate-100">
            <img
              src="https://images.unsplash.com/photo-1513151233558-d860c5398176?w=900&auto=format&fit=crop&q=80"
              alt="Artisans preparing kites in Khambhat"
              className="w-full h-full object-cover"
            />
            <div className="absolute bottom-4 left-4 right-4 bg-white/95 backdrop-blur-xs p-4 rounded-xl border border-slate-200 shadow-sm">
              <p className="text-xs font-bold text-[#2B1B17]">
                Traditional Khambhat (Cambay) Artisan Heritage
              </p>
              <p className="text-[11px] text-slate-500 mt-0.5">
                Every kite is hand-measured, aligned with natural bamboo bow tension, and cut for true wind stability.
              </p>
            </div>
          </div>

          {/* Text story */}
          <div>
            <div className="inline-block text-xs font-bold uppercase tracking-wider text-[#E8590C] mb-2">
              Khambhat Kite Craft
            </div>

            <h2
              className="text-2xl sm:text-3xl font-bold text-[#2B1B17] leading-snug mb-4"
              style={{ fontFamily: "var(--font-display)" }}
            >
              Preserving Gujarat's Kite & Manja Tradition Since 2010
            </h2>

            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed mb-4">
              Khambhat (historically Cambay) is situated on the Gulf of Khambhat in Gujarat — renowned for centuries as India's premier center of kite design. Here, kite making is not an automated assembly line; it is an ancestral discipline where each bamboo reed is hand-peeled, aged, and balanced to achieve the perfect center of gravity.
            </p>

            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed mb-6">
              Our manja partners in Bareilly and Surat follow the same dedication — using pure 6, 9, and 12-cord cotton threads seasoned with organic starches and diamond glass powder for devastating cutting sharpness without the lethal hazards of Chinese plastic nylon.
            </p>

            <div className="grid grid-cols-2 gap-3 mb-6 text-xs font-semibold text-[#2B1B17]">
              <div className="flex items-center gap-2">
                <Check className="h-4 w-4 text-[#E8590C]" />
                <span>Peeled Seasoned Bamboo</span>
              </div>
              <div className="flex items-center gap-2">
                <Check className="h-4 w-4 text-[#E8590C]" />
                <span>German & Indian Butter Paper</span>
              </div>
              <div className="flex items-center gap-2">
                <Check className="h-4 w-4 text-[#E8590C]" />
                <span>100% Cotton Base Thread</span>
              </div>
              <div className="flex items-center gap-2">
                <Check className="h-4 w-4 text-[#E8590C]" />
                <span>Direct Artisan Pricing</span>
              </div>
            </div>

            <Link
              to="/about-us"
              className="inline-flex items-center gap-2 text-xs sm:text-sm font-bold text-[#E8590C] hover:text-[#C2410C] transition-colors"
            >
              <span>Learn more about our heritage</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
