import { Truck } from "lucide-react";
import { FESTIVAL_CUTOFF, SHIPS_IN } from "@/config";

/** Fast-delivery promise for Gujarat buyers. Disappears by itself once the last order date has passed. */
export function OrderByNote({ className = "" }: { className?: string }) {
  if (Date.now() > Date.parse(FESTIVAL_CUTOFF)) return null;
  return (
    <p className={`flex items-start gap-2.5 rounded-xl border border-emerald-300 bg-emerald-50 px-3 py-2.5 text-left text-emerald-900 ${className}`}>
      <Truck className="mt-0.5 h-5 w-5 shrink-0 text-emerald-700" aria-hidden />
      <span>
        <span lang="gu" className="block text-sm font-bold leading-snug">ઝડપી ડિલિવરી: ખંભાતથી તમારા ધાબે, રવાના થયા પછી 2 દિવસમાં!</span>
        <span className="block text-xs">Fast delivery in Gujarat: at your home within 2 days of shipping. Ships in {SHIPS_IN}.</span>
        <span lang="gu" className="mt-1 block text-xs font-semibold">ઉત્તરાયણ માટે છેલ્લો ઓર્ડર: 9 જાન્યુઆરી (ગુજરાત)</span>
      </span>
    </p>
  );
}
