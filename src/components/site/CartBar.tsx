import { useRouterState } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { useCart } from "@/lib/cart";

/** Bottom "View cart" bar, so adding kites never interrupts shopping. */
export function CartBar() {
  const { count, kites, minKites, kitesShort, subtotal, openSidebar } = useCart();
  const path = useRouterState({ select: (s) => s.location.pathname });
  if (!count || /^\/(cart|checkout|admin)/.test(path)) return null;

  return (
    <>
      {/* Keeps the end of the footer scrollable above the bar */}
      <div aria-hidden className="h-20 bg-[#2B1B17]" />
      <div className="fixed inset-x-0 bottom-0 z-30 px-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
        <button
          type="button"
          onClick={openSidebar}
          className="mx-auto flex w-full max-w-md items-center justify-between gap-3 rounded-2xl bg-[#1B4F8C] px-4 py-3 text-left text-white shadow-2xl hover:bg-[#153F72]"
        >
          <span aria-live="polite">
            <span className="block text-sm font-bold">
              {kites ? `${kites} kites` : `${count} items`} · ₹{subtotal.toLocaleString()}
            </span>
            {kites > 0 && minKites > 0 && (
              <span className="block text-xs text-sky-100">
                {kitesShort > 0 ? `${kitesShort} more to reach ${minKites}` : "✓ Minimum order reached"}
              </span>
            )}
          </span>
          <span className="flex shrink-0 items-center gap-1 text-sm font-bold">
            View cart <ArrowRight className="h-4 w-4" />
          </span>
        </button>
      </div>
    </>
  );
}
