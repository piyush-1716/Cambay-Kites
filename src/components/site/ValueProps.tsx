import { Truck, ShieldCheck, Award, Layers } from "lucide-react";

const items = [
  { icon: Truck, title: "Pan-India Free Shipping", desc: "Fast & safe delivery over ₹499" },
  { icon: ShieldCheck, title: "Authentic Craftsmanship", desc: "Genuine bamboo spine & balanced paper" },
  { icon: Award, title: "Tournament Grade", desc: "Sharpened 6 to 16 cord Manja options" },
  { icon: Layers, title: "Retail & Wholesale", desc: "Single pieces to 10,000+ bulk packs" },
];

export function ValueProps() {
  return (
    <section className="border-y border-border bg-card">
      <div className="max-w-7xl mx-auto px-4 lg:px-6 py-8 sm:py-10 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-6">
        {items.map((it) => (
          <div key={it.title} className="flex items-center gap-3.5">
            <div className="h-12 w-12 rounded-xl flex items-center justify-center shrink-0 bg-primary/10 text-primary">
              <it.icon className="h-6 w-6" />
            </div>
            <div>
              <h3 className="text-sm font-semibold text-foreground">{it.title}</h3>
              <p className="text-xs text-muted-foreground mt-0.5">{it.desc}</p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
