import { useQuery } from "@tanstack/react-query";
import { productsQuery } from "@/lib/products";
import { isPack, PACK_STEP } from "@/lib/packPrice";

/** Three steps that explain mixing designs in one order. The order minimum is shown only in the cart. */
export function HowToOrder() {
  const { data } = useQuery(productsQuery);
  const moq = (data?.products ?? []).find((p) => p.available && isPack(p))?.min_wholesale_qty ?? 20;

  const steps = [
    { emoji: "🪁", title: "Pick your designs", desc: "Choose as many kite designs as you like" },
    { emoji: "➕", title: "Choose how many", desc: `${moq} kites per design, then add ${PACK_STEP} at a time` },
    { emoji: "📦", title: "Checkout once", desc: "All designs in one order, one delivery" },
  ];

  return (
    <section className="max-w-5xl mx-auto px-4 lg:px-6 pt-12">
      <h2 className="text-center text-2xl sm:text-3xl font-bold text-[#2B1B17]" style={{ fontFamily: "var(--font-display)" }}>
        How ordering works
      </h2>
      <ol className="relative mt-6 grid gap-3 sm:grid-cols-3 sm:gap-6">
        {/* dashed kite-string connecting the steps on wide screens */}
        <span className="hidden sm:block absolute top-8 left-[16%] right-[16%] border-t-2 border-dashed border-orange-300" aria-hidden />
        {steps.map((s, i) => (
          <li key={s.title} className="relative flex sm:flex-col items-center gap-4 sm:gap-3 rounded-2xl bg-orange-50/70 sm:bg-transparent p-4 sm:p-0 sm:text-center">
            <span className="relative flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-white text-3xl shadow-md ring-4 ring-orange-100">
              {s.emoji}
              <span className="absolute -top-1 -right-1 flex h-6 w-6 items-center justify-center rounded-full bg-[#E8590C] text-xs font-bold text-white">
                {i + 1}
              </span>
            </span>
            <div>
              <h3 className="font-bold text-[#2B1B17]">{s.title}</h3>
              <p className="text-sm text-slate-600">{s.desc}</p>
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}
