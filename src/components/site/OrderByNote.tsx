import { Truck } from "lucide-react";
import { FESTIVAL_CUTOFF, TRANSIT_GUJARAT } from "@/config";

/** "Order by 9 January" promise for Gujarat buyers. Disappears by itself once the date has passed. */
export function OrderByNote({ className = "" }: { className?: string }) {
  if (Date.now() > Date.parse(FESTIVAL_CUTOFF)) return null;
  return (
    <p className={`flex items-start gap-2.5 rounded-xl border border-emerald-300 bg-emerald-50 px-3 py-2.5 text-left text-emerald-900 ${className}`}>
      <Truck className="mt-0.5 h-5 w-5 shrink-0 text-emerald-700" aria-hidden />
      <span>
        <span lang="gu" className="block text-sm font-bold leading-snug">9 જાન્યુઆરી સુધીમાં ઓર્ડર કરો, ઉત્તરાયણ પહેલાં મેળવો (ગુજરાતમાં)</span>
        <span className="block text-xs">Order by 9 January, get it before Uttarayan in Gujarat. Delivery takes {TRANSIT_GUJARAT} after shipping.</span>
      </span>
    </p>
  );
}
