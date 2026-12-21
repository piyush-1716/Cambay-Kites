import { Link } from "@tanstack/react-router";
import { ShieldCheck, MessageCircle, PackageCheck, Award, ArrowRight } from "lucide-react";
import { WHATSAPP_NUMBER } from "@/config";

export function WhyChooseUs() {
  return (
    <section className="bg-[#F8FAFC] py-14 sm:py-16 border-t border-slate-200">
      <div className="max-w-7xl mx-auto px-4 lg:px-6">
        <div className="text-center max-w-2xl mx-auto mb-10">
          <h2
            className="text-2xl sm:text-3xl font-bold text-[#2B1B17]"
            style={{ fontFamily: "var(--font-display)" }}
          >
            Why Khambhati Kites?
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Real craftsmanship from Gujarat and Bareilly — no middlemen, no synthetic nylon
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Card 1 */}
          <div className="bg-white rounded-xl p-6 border border-slate-200 shadow-xs flex flex-col justify-between">
            <div>
              <div className="h-10 w-10 rounded-full bg-orange-100 text-[#E8590C] flex items-center justify-center mb-4">
                <ShieldCheck className="h-5 w-5" />
              </div>
              <h3 className="text-base font-bold text-[#2B1B17] mb-2">
                Curated Directly from Master Workshops
              </h3>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                We source directly from seasoned coaters in Khambhat, Bareilly, and Surat. You receive freshly coated tournament batches with optimal glass sharpness, not stale warehouse surplus.
              </p>
            </div>
            <div className="mt-4 pt-4 border-t border-slate-100 text-xs font-semibold text-[#E8590C]">
              0% Plastic Nylon • 100% Legal Cotton
            </div>
          </div>

          {/* Card 2 */}
          <div className="bg-white rounded-xl p-6 border border-slate-200 shadow-xs flex flex-col justify-between">
            <div>
              <div className="h-10 w-10 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mb-4">
                <MessageCircle className="h-5 w-5" />
              </div>
              <h3 className="text-base font-bold text-[#2B1B17] mb-2">
                Honest WhatsApp Flyer Support
              </h3>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                Not sure whether 6-cord or 9-cord fits your local afternoon wind? Unsure which kite size works for your roof? Message our veteran flyers directly and get straightforward advice.
              </p>
            </div>
            <div className="mt-4 pt-4 border-t border-slate-100">
              <a
                href={`https://wa.me/${WHATSAPP_NUMBER}`}
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs font-bold text-emerald-600 hover:text-emerald-700 inline-flex items-center gap-1"
              >
                Chat with Flyer Support →
              </a>
            </div>
          </div>

          {/* Card 3 */}
          <div className="bg-white rounded-xl p-6 border border-slate-200 shadow-xs flex flex-col justify-between">
            <div>
              <div className="h-10 w-10 rounded-full bg-amber-100 text-amber-600 flex items-center justify-center mb-4">
                <PackageCheck className="h-5 w-5" />
              </div>
              <h3 className="text-base font-bold text-[#2B1B17] mb-2">
                Rigid Damage-Proof Packaging
              </h3>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                Kites are vulnerable in regular parcels. Every Khambhati Kites shipment is packed inside reinforced hardboard shells and heavy carton tubes so every kite arrives crisp and ready to fly.
              </p>
            </div>
            <div className="mt-4 pt-4 border-t border-slate-100 text-xs font-semibold text-amber-700">
              Zero-Damage Guarantee Across India
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
