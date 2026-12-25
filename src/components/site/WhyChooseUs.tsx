import { Factory, Boxes, Truck } from "lucide-react";

const POINTS = [
  {
    icon: Factory,
    color: "bg-orange-100 text-[#E8590C]",
    title: "Direct Manufacturer",
    text: "We make our kites in our own workshops in Khambhat, Gujarat. No middlemen, so you get fresh stock at the best price.",
  },
  {
    icon: Boxes,
    color: "bg-emerald-100 text-emerald-600",
    title: "Wholesale & Bulk Orders",
    text: "Shops, retailers and kite clubs can buy in bulk at wholesale rates. Small and large orders are both welcome.",
  },
  {
    icon: Truck,
    color: "bg-amber-100 text-amber-600",
    title: "Sourcing & Supply All Over India",
    text: "We source the best kites, manja and firkis from Gujarat and across India, and supply to customers all over India.",
  },
];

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
          <p className="text-sm text-slate-500 mt-1">
            Kite makers, wholesalers and suppliers from Khambhat, Gujarat
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {POINTS.map(({ icon: Icon, color, title, text }) => (
            <div key={title} className="bg-white rounded-xl p-6 border border-slate-200 shadow-xs">
              <div className={`h-10 w-10 rounded-full flex items-center justify-center mb-4 ${color}`}>
                <Icon className="h-5 w-5" />
              </div>
              <h3 className="text-base font-bold text-[#2B1B17] mb-2">{title}</h3>
              <p className="text-sm text-slate-600 leading-relaxed">{text}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
