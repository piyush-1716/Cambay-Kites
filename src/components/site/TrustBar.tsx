import { ShieldCheck, PackageCheck, Award, MessageCircle } from "lucide-react";
import { WHATSAPP_NUMBER } from "@/config";

const trustItems = [
  {
    icon: ShieldCheck,
    title: "Straight from Master Curators",
    desc: "Khambhat, Bareilly & Surat workshops. Never resold surplus stock.",
  },
  {
    icon: PackageCheck,
    title: "Damage-Proof Rigid Packaging",
    desc: "Reinforced hardboard packing so kites arrive ready to fly without a crease.",
  },
  {
    icon: Award,
    title: "100% Cotton & Safe Threads",
    desc: "Razor-sharp tournament coating. 0% Chinese nylon, completely legal & safe.",
  },
  {
    icon: MessageCircle,
    title: "Flyer Advice on WhatsApp",
    desc: "Unsure between 6 cord or 9 cord? Chat with kite masters directly.",
    link: `https://wa.me/${WHATSAPP_NUMBER}?text=Hi%20Khambhati%20Kites!%20Need%20guidance%20choosing%20kites%20or%20manja.`,
  },
];

export function TrustBar() {
  return (
    <section className="border-y border-slate-200 bg-[#F8FAFC] py-6 sm:py-7">
      <div className="max-w-7xl mx-auto px-4 lg:px-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
          {trustItems.map((item) => {
            const Content = (
              <div className="flex items-start gap-3.5 p-2 rounded-xl">
                <div className="h-10 w-10 rounded-full flex items-center justify-center shrink-0 bg-orange-100 text-[#E8590C] mt-0.5">
                  <item.icon className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-[#2B1B17] leading-tight">
                    {item.title}
                  </h3>
                  <p className="text-xs text-[#4A5460] mt-1 leading-relaxed">
                    {item.desc}
                  </p>
                </div>
              </div>
            );

            return item.link ? (
              <a
                key={item.title}
                href={item.link}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:opacity-90 transition-opacity"
              >
                {Content}
              </a>
            ) : (
              <div key={item.title}>{Content}</div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

