import { Link } from "@tanstack/react-router";
import { ArrowRight, Compass, Shield, Package } from "lucide-react";

const guideCards = [
  {
    icon: Compass,
    title: "Choosing Your Kite 🪁",
    desc: "From traditional Addhi & Pauni paper kites to unbreakable nylon fighter & fancy designer shapes. Find the ideal aerodynamic balance for your flying skill.",
    link: "/category/kites",
    linkText: "Browse Kites",
    accent: "border-l-primary",
  },
  {
    icon: Shield,
    title: "Understanding Manja 🧵",
    desc: "6-cord for beginners & family flying, 9 & 12-cord for enthusiasts, and 16-cord tournament grade for competitive kite battles. Know your thread tension.",
    link: "/category/manja-threads",
    linkText: "Explore Manja",
    accent: "border-l-amber-500",
  },
  {
    icon: Package,
    title: "Festival Combo Packs 🎁",
    desc: "Everything you need in one box — balanced kites, pre-rolled manja, protective tape & wooden firkis. Ready for rooftop fun with friends & family.",
    link: "/festival-collections",
    linkText: "View Combo Packs",
    accent: "border-l-emerald-600",
  },
];

export function KiteGuide() {
  return (
    <section className="max-w-7xl mx-auto px-4 lg:px-6 py-12 sm:py-16">
      <div className="text-center max-w-2xl mx-auto mb-10 sm:mb-12">
        <span className="text-xs sm:text-sm font-semibold text-primary uppercase tracking-wider">
          New to Kite Flying?
        </span>
        <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold font-display tracking-tight text-foreground mt-1">
          Kite & Thread Buying Guide
        </h2>
        <p className="text-sm sm:text-base text-muted-foreground mt-2">
          Make the right choice for casual fun or competitive kite fighting.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {guideCards.map((card) => (
          <div
            key={card.title}
            className={`bg-card rounded-2xl p-6 sm:p-7 border border-border border-l-4 ${card.accent} shadow-sm hover:shadow-md transition-shadow flex flex-col justify-between`}
          >
            <div>
              <div className="h-12 w-12 rounded-xl bg-secondary flex items-center justify-center mb-4 text-foreground">
                <card.icon className="h-6 w-6 text-primary" />
              </div>
              <h3 className="text-lg font-bold text-foreground mb-2">{card.title}</h3>
              <p className="text-sm text-muted-foreground leading-relaxed">
                {card.desc}
              </p>
            </div>

            <div className="pt-6">
              <Link
                to={card.link}
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:underline"
              >
                <span>{card.linkText}</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

