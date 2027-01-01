import { Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useEffect, useState, type CSSProperties } from "react";
import { ArrowRight } from "lucide-react";
import { OrderByNote } from "@/components/site/OrderByNote";
import { productsQuery } from "@/lib/products";
import { isPack } from "@/lib/packPrice";
import { useSettings } from "@/lib/settings";
import { uttarayanStatus, type UttarayanStatus } from "@/lib/uttarayan";

/** A patang: diamond sail, bamboo spine + bow, a small tail, and a string running down to the terraces. */
function Patang({ color, accent, design }: { color: string; accent: string; design: "eye" | "heart" | "chand" | "half" }) {
  return (
    <svg viewBox="0 0 100 130" className="w-full h-auto overflow-visible drop-shadow-[0_10px_14px_rgba(43,27,23,0.25)]" aria-hidden>
      <path d="M50 60 C 30 200, -120 520, -420 1400" stroke="#2B1B17" strokeOpacity="0.35" strokeWidth="0.8" fill="none" vectorEffect="non-scaling-stroke" />
      <path d="M50 2 L96 46 L50 104 L4 46 Z" fill={color} />
      {design === "half" && <path d="M50 2 L96 46 L50 104 Z" fill={accent} />}
      {design === "eye" && <><ellipse cx="50" cy="48" rx="20" ry="11" fill="#fff" /><circle cx="50" cy="48" r="7" fill={accent} /></>}
      {design === "heart" && <path d="M50 66 C 30 52, 34 34, 50 44 C 66 34, 70 52, 50 66 Z" fill={accent} />}
      {design === "chand" && <><circle cx="50" cy="48" r="15" fill={accent} /><circle cx="57" cy="44" r="13" fill={color} /></>}
      <path d="M50 2 V104" stroke="#6B4423" strokeWidth="1.6" />
      <path d="M4 46 Q50 14 96 46" stroke="#6B4423" strokeWidth="1.6" fill="none" />
      <path d="M50 104 L40 126 L60 126 Z" fill={accent} />
    </svg>
  );
}

const KITES = [
  { color: "#E8590C", accent: "#FDE047", design: "eye", pos: "bottom-[17%] right-[5%] sm:bottom-auto sm:top-[8%] sm:right-[6%] w-20 sm:w-32 lg:w-40", dur: "6s", delay: "0s" },
  { color: "#1B4F8C", accent: "#F472B6", design: "heart", pos: "top-[38%] right-[30%] w-16 sm:w-20 lg:w-24", dur: "7.5s", delay: "-2s" },
  { color: "#16A34A", accent: "#FFFFFF", design: "chand", pos: "top-[14%] right-[46%] w-12 sm:w-16", dur: "5.5s", delay: "-1s" },
  { color: "#DB2777", accent: "#1B4F8C", design: "half", pos: "top-[48%] right-[4%] w-14 sm:w-20 lg:w-24", dur: "8s", delay: "-3s" },
  { color: "#FACC15", accent: "#E8590C", design: "eye", pos: "top-[4%] right-[24%] w-10 sm:w-14", dur: "6.5s", delay: "-4s" },
] as const;

/** Gujarat pol-style terraces with water tanks along the bottom of the sky. */
function Terraces() {
  return (
    <svg viewBox="0 0 1440 90" preserveAspectRatio="none" className="absolute bottom-0 left-0 w-full h-14 sm:h-20 text-[#2B1B17]" aria-hidden>
      <path
        fill="currentColor"
        d="M0 90 V52 H70 V38 H95 V30 H115 V38 H160 V58 H230 V34 H250 V24 H275 V34 H320 V48 H400 V28 H470 V44 H540 V20 H560 V12 H585 V20 H620 V50 H700 V36 H760 V54 H840 V26 H862 V16 H888 V26 H930 V46 H1010 V32 H1080 V52 H1150 V22 H1172 V14 H1196 V22 H1240 V44 H1310 V30 H1380 V48 H1440 V90 Z"
      />
    </svg>
  );
}

function Countdown() {
  // Set after mount so the time is always the visitor's clock.
  const [status, setStatus] = useState<UttarayanStatus>(null);
  useEffect(() => {
    const tick = () => setStatus(uttarayanStatus(new Date()));
    tick();
    const t = setInterval(tick, 1000);
    return () => clearInterval(t);
  }, []);

  if (!status) return null;
  if (status.festival) {
    return (
      <div className="inline-flex items-center gap-2 rounded-full bg-white/80 backdrop-blur px-4 py-2 text-sm font-bold text-[#C2410C] shadow-sm">
        🎉 Happy Uttarayan! <span lang="gu">ઉત્તરાયણની શુભેચ્છાઓ</span>
      </div>
    );
  }
  const units = [
    [status.d, "દિવસ"],
    [status.h, "કલાક"],
    [status.m, "મિનિટ"],
    [status.s, "સેકન્ડ"],
  ] as const;
  return (
    <div className="inline-flex flex-wrap items-center gap-3 rounded-2xl bg-white/75 backdrop-blur px-4 py-2.5 shadow-sm">
      <span className="text-sm font-bold text-[#2B1B17]">☀️ <span lang="gu">ઉત્તરાયણ</span> in</span>
      <div className="flex gap-1.5" role="timer" aria-label={`${status.d} days to Uttarayan`}>
        {units.map(([n, label]) => (
          <span key={label} className="min-w-[3rem] rounded-lg bg-[#2B1B17] px-2 py-1 text-center text-white leading-none">
            <span className="block text-base sm:text-lg font-bold tabular-nums">{String(n).padStart(2, "0")}</span>
            <span lang="gu" className="block text-[10px] text-orange-300">{label}</span>
          </span>
        ))}
      </div>
    </div>
  );
}

export function HeroSection() {
  const { min_order_kites: minKites } = useSettings();
  const { data } = useQuery(productsQuery);
  const packs = (data?.products ?? []).filter((p) => p.available && isPack(p));
  // Price and pack size must come from the same product.
  const cheapest = [...packs].sort((a, b) => a.price - b.price)[0];

  return (
    <section className="relative overflow-hidden bg-gradient-to-b from-[#6EC1F0] via-[#BEE5FB] to-[#FFF1D6] min-h-[520px] sm:min-h-[560px] lg:min-h-[600px]">
      {/* Sun */}
      <div className="absolute -top-16 left-[55%] h-72 w-72 rounded-full bg-[radial-gradient(circle,#FFF7C2_0%,#FFD66B_35%,rgba(255,214,107,0)_70%)]" aria-hidden />
      {/* Clouds */}
      {[
        { top: "12%", w: "w-48", dur: "110s", delay: "-20s" },
        { top: "30%", w: "w-32", dur: "80s", delay: "-60s" },
        { top: "6%", w: "w-64", dur: "140s", delay: "-90s" },
      ].map((c, i) => (
        <div
          key={i}
          className={`cloud-drift absolute left-0 ${c.w} h-10 rounded-full bg-white/70 blur-md`}
          style={{ top: c.top, "--dur": c.dur, "--delay": c.delay } as CSSProperties}
          aria-hidden
        />
      ))}
      {/* Kites (phones show one, beside the button, so the headline stays clear) */}
      {KITES.map((k, i) => (
        <div
          key={i}
          className={`kite-sway absolute ${k.pos} ${i > 0 ? "hidden sm:block" : ""}`}
          style={{ "--dur": k.dur, "--delay": k.delay } as CSSProperties}
          aria-hidden
        >
          <Patang color={k.color} accent={k.accent} design={k.design} />
        </div>
      ))}
      <Terraces />

      <div className="relative z-10 max-w-7xl mx-auto px-4 lg:px-6 pt-10 sm:pt-16 pb-28 sm:pb-32">
        <div className="max-w-xl space-y-5">
          <p className="inline-flex items-center gap-2 rounded-full bg-white/60 backdrop-blur px-3 py-1 text-xs font-semibold text-[#1B4F8C]">
            🪁 Khambhati Kites · Online kite shop from Khambhat
          </p>

          <h1 style={{ fontFamily: "var(--font-display)" }} className="text-[#2B1B17]">
            <span className="block text-6xl sm:text-7xl lg:text-8xl font-extrabold tracking-tight leading-[0.9]">
              Kai Po <span className="text-[#E8590C]">Che!</span>
            </span>
            <span lang="gu" className="block mt-2 text-3xl sm:text-4xl font-bold text-[#E8590C]">કાઈ પો છે!</span>
            <span lang="gu" className="block mt-4 text-xl sm:text-2xl font-semibold leading-snug">
              ખંભાતના અસલી પતંગ, સીધા તમારા ધાબે!
            </span>
          </h1>

          <Countdown />
          <OrderByNote className="max-w-md" />

          {cheapest && (
            <p className="text-base sm:text-lg text-[#2B1B17]/80">
              From <span className="font-bold text-[#2B1B17]">₹{cheapest.price.toLocaleString()}</span> for {cheapest.min_wholesale_qty} handmade kites
              <span className="block text-sm sm:text-base">🎨 Mix any designs · min. {minKites} kites total</span>
            </p>
          )}

          <div className="flex flex-wrap items-center gap-x-5 gap-y-3 pt-1">
            <a
              href="#kites"
              className="inline-flex items-center gap-2.5 rounded-full bg-[#E8590C] hover:bg-[#C2410C] px-7 py-4 text-base font-bold text-white shadow-lg shadow-orange-600/30 transition-all hover:-translate-y-0.5"
            >
              Shop Kites <ArrowRight className="h-5 w-5" />
            </a>
            <Link to="/bulk-order" className="text-sm font-semibold text-[#1B4F8C] hover:underline">
              Need 500+ kites? Bulk orders →
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
