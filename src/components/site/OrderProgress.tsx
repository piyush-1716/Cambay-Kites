import { Check } from "lucide-react";
import { useCart } from "@/lib/cart";

/** The two order rules, shown before and during shopping. The number follows Admin → Settings. */
export function MoqRules({ className = "" }: { className?: string }) {
  const { minKites } = useCart();
  if (!minKites) return null;
  const rules = [
    { emoji: "🪁", name: "પતંગ", gu: `ઓછામાં ઓછી કુલ ${minKites} (ડિઝાઇન મિક્સ કરો)`, en: `Kites: minimum ${minKites} in total, mix designs` },
    { emoji: "🧵", name: "માંજો", gu: "1 પણ મળશે!", en: "Manja: buy even 1" },
  ];
  return (
    <ul aria-label="Minimum order" className={`rounded-2xl border-2 border-[#E8590C] bg-orange-50 divide-y divide-orange-200 text-left ${className}`}>
      {rules.map((r) => (
        <li key={r.name} className="flex items-start gap-3 px-4 py-3">
          <span aria-hidden className="text-xl leading-6">{r.emoji}</span>
          <span>
            <span lang="gu" className="block text-base leading-6 text-[#2B1B17]"><b className="text-[#B84300]">{r.name}:</b> <span className="font-semibold">{r.gu}</span></span>
            <span className="block text-xs text-slate-700">{r.en}</span>
          </span>
        </li>
      ))}
    </ul>
  );
}

/** Live kite counter for cart and checkout. */
export function OrderProgress({ className = "" }: { className?: string }) {
  const { kites, minKites, kitesShort } = useCart();
  if (!kites || !minKites) return null;

  if (!kitesShort) {
    return (
      <p className={`flex items-center gap-2 rounded-xl border-2 border-emerald-600 bg-emerald-50 px-3 py-2.5 text-base font-semibold text-emerald-800 ${className}`}>
        <Check className="h-5 w-5 shrink-0" />
        <span><span lang="gu">{kites} પતંગ, મિનિમમ પૂરું!</span> <span className="block text-sm font-medium">Minimum order reached</span></span>
      </p>
    );
  }
  return (
    <div className={`rounded-xl border-2 border-[#E8590C] bg-orange-50 px-3 py-3 text-left ${className}`}>
      <p className="text-base font-bold text-[#2B1B17]">
        🎯 <span lang="gu">બસ {kitesShort} પતંગ બાકી!</span> <span className="whitespace-nowrap">({kites}/{minKites})</span>
      </p>
      <p lang="gu" className="text-sm text-[#2B1B17]">કોઈ પણ ડિઝાઇન ઉમેરો.</p>
      <div className="mt-2 h-3 rounded-full bg-orange-200 overflow-hidden" role="progressbar" aria-label="Kites added" aria-valuemin={0} aria-valuemax={minKites} aria-valuenow={kites}>
        <div className="h-full rounded-full bg-[#E8590C] transition-all" style={{ width: `${(kites / minKites) * 100}%` }} />
      </div>
    </div>
  );
}
