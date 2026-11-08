import { Link } from "@tanstack/react-router";
import { CheckCircle, ArrowRight } from "lucide-react";
import { useScrollReveal } from "@/hooks/useScrollReveal";

const features = [
  "Crafted with Authentic Gujarat Bamboo",
  "Balanced Aerodynamics for Effortless Flight",
  "High Tensile Strength Glass-Coated Manja",
  "Damage-Resistant Reinforced Packaging",
  "Direct Artisan Sourcing with No Middlemen",
  "Dedicated B2B Wholesale Pricing Tiers",
  "Rapid Same-Day & Next-Day Dispatch",
  "Friendly WhatsApp & Phone Customer Support",
] as const;

const highlightCards = [
  { title: "Direct Artisan Workshops", desc: "Crafted in Khambhat, Bareilly & Surat", bg: "from-orange-500/20 to-red-500/10", border: "border-orange-500/30", emoji: "🏮" },
  { title: "Zero Transit Damage", desc: "Reinforced corrugated kite protection", bg: "from-amber-500/20 to-yellow-500/10", border: "border-amber-500/30", emoji: "📦" },
  { title: "Tested Wind Balance", desc: "True symmetrical spines for stability", bg: "from-emerald-500/20 to-teal-500/10", border: "border-emerald-500/30", emoji: "🪁" },
  { title: "Festival-Scale Ready", desc: "Supplying 100,000+ kites each season", bg: "from-blue-500/20 to-indigo-500/10", border: "border-blue-500/30", emoji: "🚀" },
] as const;

function FeatureItem({ text, index }: { text: string; index: number }) {
  const { ref, isVisible } = useScrollReveal({ threshold: 0.1 });

  return (
    <div
      ref={ref}
      className="flex items-center gap-3 transition-all duration-500 ease-out will-change-transform"
      style={{
        opacity: isVisible ? 1 : 0,
        transform: isVisible ? "translateY(0)" : "translateY(12px)",
        transitionDelay: `${index * 60}ms`,
      }}
    >
      <CheckCircle className="h-5 w-5 shrink-0 text-primary" />
      <span className="text-sm sm:text-base font-medium text-foreground">
        {text}
      </span>
    </div>
  );
}

export function WhyChooseUs() {
  const { ref: sectionRef, isVisible: sectionVisible } = useScrollReveal();

  return (
    <section className="bg-background py-14 sm:py-20 border-t border-border">
      <div className="max-w-7xl mx-auto px-4 lg:px-6">
        <div
          ref={sectionRef}
          className="grid md:grid-cols-2 gap-10 lg:gap-16 items-center"
        >
          {/* Left column — text */}
          <div
            className="transition-all duration-700 ease-out will-change-transform"
            style={{
              opacity: sectionVisible ? 1 : 0,
              transform: sectionVisible ? "translateX(0)" : "translateX(-30px)",
            }}
          >
            <p className="text-xs sm:text-sm uppercase tracking-[0.25em] text-primary font-bold mb-2">
              The Cambay Difference
            </p>
            <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold font-display mb-6 sm:mb-8 leading-tight text-foreground">
              Why Fly With Cambay Kites?
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {features.map((f, i) => (
                <FeatureItem key={f} text={f} index={i} />
              ))}
            </div>

            <div className="mt-8 sm:mt-10 flex flex-wrap gap-4">
              <Link
                to="/categories"
                className="inline-flex items-center justify-center gap-2 rounded-full px-6 py-3 text-sm sm:text-base font-semibold bg-primary text-primary-foreground hover:bg-primary/90 transition-all shadow-md hover:shadow-lg"
              >
                <span>Explore Catalog</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                to="/kite-guide"
                className="inline-flex items-center justify-center gap-2 rounded-full px-6 py-3 text-sm sm:text-base font-semibold border border-border bg-card text-foreground hover:bg-secondary transition-colors"
              >
                Read Buying Guide
              </Link>
            </div>
          </div>

          {/* Right column — 2×2 highlight card grid */}
          <div
            className="grid grid-cols-1 sm:grid-cols-2 gap-4 transition-all duration-700 ease-out will-change-transform"
            style={{
              opacity: sectionVisible ? 1 : 0,
              transform: sectionVisible ? "translateX(0)" : "translateX(30px)",
            }}
          >
            {highlightCards.map((card) => (
              <div
                key={card.title}
                className={`p-6 rounded-2xl bg-gradient-to-br ${card.bg} border ${card.border} backdrop-blur-sm shadow-sm hover:shadow-md transition-all flex flex-col justify-between min-h-[160px]`}
              >
                <div className="text-3xl mb-3">{card.emoji}</div>
                <div>
                  <h3 className="font-bold text-foreground text-base mb-1">{card.title}</h3>
                  <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">{card.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
