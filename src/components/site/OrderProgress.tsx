import { Check } from "lucide-react";
import { useCart } from "@/lib/cart";

/** Order-minimum bar for cart and checkout: "60 of 100 kites — add 40 more (mix any designs)". */
export function OrderProgress({ className = "" }: { className?: string }) {
  const { kites, minKites, kitesShort } = useCart();
  if (!kites || !minKites) return null;

  if (!kitesShort) {
    return (
      <p className={`flex items-center gap-1.5 rounded-xl bg-emerald-50 px-3 py-2 text-sm font-semibold text-emerald-700 ${className}`}>
        <Check className="h-4 w-4" /> {kites} kites — minimum order reached
      </p>
    );
  }
  return (
    <div className={`rounded-xl border border-orange-200 bg-orange-50 px-3 py-2.5 ${className}`}>
      <p className="text-sm font-semibold text-[#2B1B17]">
        🪁 <span lang="gu">બસ {kitesShort} પતંગ બાકી!</span> Just {kitesShort} more kites to go
      </p>
      <p className="text-xs text-slate-600">{kites} of {minKites} kites · minimum order is {minKites}. Mix any designs to reach it.</p>
      <div className="mt-2 h-2 rounded-full bg-orange-100 overflow-hidden" role="progressbar" aria-valuemin={0} aria-valuemax={minKites} aria-valuenow={kites}>
        <div className="h-full rounded-full bg-[#E8590C] transition-all" style={{ width: `${(kites / minKites) * 100}%` }} />
      </div>
    </div>
  );
}
