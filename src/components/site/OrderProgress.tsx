import { useCart } from "@/lib/cart";

/** Live kite counter for cart and checkout. */
export function OrderProgress({ className = "" }: { className?: string }) {
  const { items, getProduct, kites, minKites, kitesShort } = useCart();
  if (!kitesShort) return null; // nothing to say once the minimum is met: a tick reads like a limit

  // A buyer with manja in the cart has a second way out: manja alone has no minimum.
  const hasManja = items.some((i) => getProduct(i.slug, i.size)?.categorySlug === "manja-threads");
  return (
    <div className={`rounded-xl border-2 border-[#E8590C] bg-orange-50 px-3 py-3 text-left ${className}`}>
      <p className="text-base font-bold text-[#2B1B17]">
        🎯 <span lang="gu">બસ {kitesShort} પતંગ બાકી!</span> <span className="whitespace-nowrap">({kites}/{minKites})</span>
      </p>
      {hasManja ? (
        <ol className="mt-1 list-decimal space-y-1.5 pl-5 text-sm text-[#2B1B17]">
          <li>
            <span lang="gu" className="block font-semibold">બીજા {kitesShort} પતંગ ઉમેરો, માંજો અને પતંગ સાથે મંગાવો.</span>
            <span className="block text-xs text-slate-700">Add {kitesShort} more kites and order both together.</span>
          </li>
          <li>
            <span lang="gu" className="block font-semibold">ફક્ત માંજો જોઈએ? કાર્ટમાંથી પતંગ કાઢી નાખો.</span>
            <span className="block text-xs text-slate-700">Only want manja? Remove the kites from your cart.</span>
          </li>
        </ol>
      ) : (
        <p lang="gu" className="text-sm text-[#2B1B17]">કોઈ પણ ડિઝાઇન ઉમેરો.</p>
      )}
      <div className="mt-2 h-3 rounded-full bg-orange-200 overflow-hidden" role="progressbar" aria-label="Kites added" aria-valuemin={0} aria-valuemax={minKites} aria-valuenow={kites}>
        <div className="h-full rounded-full bg-[#E8590C] transition-all" style={{ width: `${(kites / minKites) * 100}%` }} />
      </div>
    </div>
  );
}
