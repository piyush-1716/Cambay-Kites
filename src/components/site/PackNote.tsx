import { Truck } from "lucide-react";
import { packLabel } from "@/lib/packPrice";

/** The line under a card's price: "Pack of 40 kites · Free delivery". */
export function PackNote({ p, className = "" }: { p: Parameters<typeof packLabel>[0]; className?: string }) {
  const pack = packLabel(p);
  return (
    <p className={`flex flex-wrap items-center gap-x-2 text-[11px] sm:text-xs text-slate-500 ${className}`}>
      {pack && <span className="font-semibold text-[#2B1B17]">{pack}</span>}
      <span className="inline-flex items-center gap-1 font-medium text-emerald-700">
        <Truck className="h-3 w-3" /> Free delivery
      </span>
    </p>
  );
}
