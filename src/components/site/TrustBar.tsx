import { Palette, PlusCircle, PackageCheck } from "lucide-react";

const promises = [
  { icon: Palette, title: "Mix & Match", desc: "Many designs, one order", tint: "bg-pink-100 text-pink-700" },
  { icon: PlusCircle, title: "Add in 5s", desc: "Each extra 5 kites at a small price", tint: "bg-orange-100 text-[#E8590C]" },
  { icon: PackageCheck, title: "Safe Packing", desc: "Rigid boxes, delivered all over India", tint: "bg-sky-100 text-[#1B4F8C]" },
];

/** The three promises, right under the hero so every visitor reads them first. */
export function TrustBar() {
  return (
    <section className="relative z-10 -mt-12 sm:-mt-14 px-4 lg:px-6">
      <div className="max-w-5xl mx-auto grid grid-cols-3 gap-2 sm:gap-4 rounded-2xl bg-white p-3 sm:p-5 shadow-xl shadow-slate-900/10 border border-slate-100">
        {promises.map((p) => (
          <div key={p.title} className="flex flex-col sm:flex-row items-center sm:items-start gap-2 sm:gap-3 text-center sm:text-left">
            <div className={`h-11 w-11 sm:h-12 sm:w-12 shrink-0 rounded-full flex items-center justify-center ${p.tint}`}>
              <p.icon className="h-5 w-5 sm:h-6 sm:w-6" />
            </div>
            <div>
              <h3 className="text-sm sm:text-base font-bold text-[#2B1B17] leading-tight">{p.title}</h3>
              <p className="hidden sm:block text-xs sm:text-sm text-slate-500 mt-0.5">{p.desc}</p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
