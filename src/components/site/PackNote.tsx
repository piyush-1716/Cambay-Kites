import { Link } from "@tanstack/react-router";
import { isPack, PACK_STEP, perKite } from "@/lib/packPrice";

/**
 * Lines under a card's price: "for 20 kites (₹32/kite)" and "Extra kites just ₹10 each".
 * Extra kites cost less per kite than the first 20 — worth showing. Nothing for non-pack products.
 * The home page hides the "(₹32/kite)" part.
 */
export function PackNote({ p, className = "", hidePerKite = false }: { p: Parameters<typeof isPack>[0]; className?: string; hidePerKite?: boolean }) {
  if (!isPack(p)) return null;
  const moq = p.min_wholesale_qty!;
  return (
    <div className={`space-y-1 ${className}`}>
      <p className="text-[11px] sm:text-xs text-slate-600">
        for <span className="font-semibold text-[#2B1B17]">{moq} kites</span>{!hidePerKite && <> (₹{perKite(Number(p.price), moq)}/kite)</>}
      </p>
      <p className="inline-flex rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] sm:text-xs font-semibold text-emerald-700">
        Extra kites just ₹{perKite(Number(p.step_price), PACK_STEP)} each
      </p>
    </div>
  );
}

/** Replaces a card's "Add to cart" when the buyer must pick a length and cord first. */
export function ChooseOptions({ slug }: { slug: string }) {
  return (
    <Link
      to="/product/$slug"
      params={{ slug }}
      className="block w-full rounded-full border border-primary bg-primary py-3 text-center text-[11px] sm:py-2 sm:text-xs font-medium uppercase tracking-wider text-white transition-colors hover:bg-primary/90"
    >
      Choose options
    </Link>
  );
}

/** One-tap quantities, so nobody has to press +5 again and again. */
export function QtyPicks({ p, qty, onPick }: { p: Parameters<typeof isPack>[0]; qty: number; onPick: (n: number) => void }) {
  if (!isPack(p)) return null;
  return (
    <div className="flex gap-1.5">
      {[50, 100].filter((n) => n > p.min_wholesale_qty!).map((n) => (
        <button
          key={n}
          type="button"
          onClick={() => onPick(n)}
          aria-pressed={qty === n}
          className={`flex-1 whitespace-nowrap rounded-full border px-2.5 py-2 text-xs font-bold transition ${
            qty === n ? "border-[#1B4F8C] bg-[#1B4F8C] text-white" : "border-slate-300 bg-white text-[#1B4F8C] hover:border-[#1B4F8C]"
          }`}
        >
          {n} kites
        </button>
      ))}
    </div>
  );
}
