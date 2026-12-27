import { createFileRoute, Link } from "@tanstack/react-router";
import { Header } from "@/components/site/Header";
import { Footer } from "@/components/site/Footer";
import { PageBanner } from "@/components/PageBanner";
import { WhatsAppFloat } from "@/components/site/WhatsAppFloat";
import { canonical, og, twitter } from "@/lib/seo";
import { CheckCircle, Wind, ShieldAlert, Sparkles, ArrowRight } from "lucide-react";

export const Route = createFileRoute("/kite-guide")({
  head: () => ({
    meta: [
      { title: "Kite & Manja Buying Guide — Khambhati Kites | Everything You Need to Know" },
      {
        name: "description",
        content:
          "Complete guide to choosing Indian fighter kites (Addhi, Pauni), cord thread strengths (6, 9, 12, 16 cord manja), firkis and essential flying safety tips.",
      },
      ...og({
        title: "Kite & Manja Buying Guide — Khambhati Kites",
        description: "Choose the right kite size and manja strength for Uttarayan.",
      }),
      ...twitter({
        title: "Kite & Manja Buying Guide — Khambhati Kites",
        description: "Choose the right kite size and manja strength for Uttarayan.",
      }),
    ],
    links: [canonical("/kite-guide")],
  }),
  component: KiteGuidePage,
});

const kiteTypes = [
  {
    name: "Addhi Patang",
    size: "Approx 18 × 18 inches",
    idealWind: "Light to Medium Breeze",
    desc: "The standard light-weight paper kite most popular across Gujarat and Maharashtra. Agile, quick turning, and effortless to steer.",
  },
  {
    name: "Pauni Patang",
    size: "Approx 22 × 22 inches",
    idealWind: "Moderate to High Wind",
    desc: "3/4 size fighter kite with a heavier backbone. Provides extreme pulling torque for long-distance cutting duels.",
  },
  {
    name: "Bana & Cheel",
    size: "Approx 26 × 26 inches+",
    idealWind: "Strong Terrace Gusts",
    desc: "Large aerodynamic profile designed for commanding altitude and heavy cord manja (12 to 16 cord).",
  },
  {
    name: "Fancy & Designer Kites",
    size: "Various (Shapes, Birds, Characters)",
    idealWind: "Any Mild Breeze",
    desc: "Reinforced ripstop or heavy tissue kites built for effortless lift, longevity and eye-catching festive visuals.",
  },
];

const cordGuide = [
  { cords: "6-Cord Cotton Manja", bestFor: "Casual & Family Flying", skill: "Beginner", stretch: "Moderate", strength: "Light" },
  { cords: "9-Cord Surati Manja", bestFor: "Street & Terrace Battles", skill: "Intermediate", stretch: "Low", strength: "High" },
  { cords: "12-Cord Bareilly Manja", bestFor: "Long-Range Competitive Cutting", skill: "Advanced", stretch: "Very Low", strength: "Very High" },
  { cords: "16-Cord Championship", bestFor: "Heavy Wind & Tournament Duels", skill: "Expert", stretch: "Zero", strength: "Maximum" },
];

function KiteGuidePage() {
  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Header />
      <PageBanner
        title="Kite & Thread Buying Guide"
        crumb="Buying Guide"
        subtitle="Master the terminology, cord strengths, wind aerodynamics, and safety precautions."
      />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 lg:px-6 py-12 sm:py-16 space-y-16">
        {/* Intro */}
        <div className="max-w-3xl mx-auto text-center space-y-3">
          <span className="text-xs uppercase tracking-widest text-primary font-bold">Expert Advice</span>
          <h2 className="text-2xl sm:text-3xl font-bold font-display text-foreground">
            Selecting the Right Equipment for Your Skill & Wind
          </h2>
          <p className="text-sm sm:text-base text-muted-foreground leading-relaxed">
            Kite flying during Makar Sankranti is an art of balance. The weight of the paper, flexibility of the bamboo cane (kamani), and cord thickness of the manja must work in unison.
          </p>
        </div>

        {/* Kite Types Grid */}
        <div>
          <div className="flex items-center gap-2 mb-6">
            <Wind className="h-6 w-6 text-primary" />
            <h3 className="text-xl sm:text-2xl font-bold font-display text-foreground">
              1. Understanding Kite Shapes & Sizes (Patang Anatomy)
            </h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {kiteTypes.map((k) => (
              <div key={k.name} className="p-6 rounded-2xl bg-card border border-border space-y-3">
                <div className="flex items-center justify-between">
                  <h4 className="text-lg font-bold text-foreground">{k.name}</h4>
                  <span className="text-xs px-2.5 py-1 rounded-full bg-secondary font-medium text-foreground">
                    {k.size}
                  </span>
                </div>
                <p className="text-xs font-semibold text-primary">Wind Suitability: {k.idealWind}</p>
                <p className="text-sm text-muted-foreground leading-relaxed">{k.desc}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Manja Cord Chart */}
        <div>
          <div className="flex items-center gap-2 mb-6">
            <Sparkles className="h-6 w-6 text-amber-500" />
            <h3 className="text-xl sm:text-2xl font-bold font-display text-foreground">
              2. Understanding Manja Cord Ratings (Strand Count)
            </h3>
          </div>
          <p className="mb-4 text-sm font-semibold text-primary">Our manja and firkis are coming soon this season.</p>

          <div className="overflow-x-auto rounded-2xl border border-border bg-card">
            <table className="w-full text-left text-sm">
              <thead className="bg-secondary text-foreground text-xs uppercase tracking-wider border-b border-border">
                <tr>
                  <th className="p-4">Thread Grade</th>
                  <th className="p-4">Best For</th>
                  <th className="p-4">Recommended Skill</th>
                  <th className="p-4">Cutting Power</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border text-muted-foreground">
                {cordGuide.map((c) => (
                  <tr key={c.cords} className="hover:bg-secondary/40 transition-colors">
                    <td className="p-4 font-semibold text-foreground">{c.cords}</td>
                    <td className="p-4">{c.bestFor}</td>
                    <td className="p-4">
                      <span className="text-xs font-medium px-2 py-0.5 rounded-full bg-primary/10 text-primary">
                        {c.skill}
                      </span>
                    </td>
                    <td className="p-4 font-medium text-foreground">{c.strength}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Safety & Best Practices */}
        <div className="p-8 rounded-3xl bg-secondary border border-border space-y-6">
          <div className="flex items-center gap-2.5 text-amber-600 dark:text-amber-400">
            <ShieldAlert className="h-6 w-6" />
            <h3 className="text-xl font-bold font-display text-foreground">Safety Guidelines for Rooftop Flying</h3>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm text-muted-foreground">
            <div className="flex items-start gap-3">
              <CheckCircle className="h-5 w-5 text-primary shrink-0 mt-0.5" />
              <span>Always wear protective medical or cloth finger tape when reeling high-tension manja to prevent abrasions.</span>
            </div>
            <div className="flex items-start gap-3">
              <CheckCircle className="h-5 w-5 text-primary shrink-0 mt-0.5" />
              <span>Never fly kites near electric cables, transformers or active high-voltage wires.</span>
            </div>
            <div className="flex items-start gap-3">
              <CheckCircle className="h-5 w-5 text-primary shrink-0 mt-0.5" />
              <span>Ensure roof parapet walls are high enough before engaging in fast backward steps during dogfights.</span>
            </div>
            <div className="flex items-start gap-3">
              <CheckCircle className="h-5 w-5 text-primary shrink-0 mt-0.5" />
              <span>Use cotton Saddi for the initial bridle knot (kanni) to allow proper flex without tearing paper.</span>
            </div>
          </div>
        </div>

        {/* Quick CTA */}
        <div className="text-center py-6">
          <Link
            to="/category/$slug"
            params={{ slug: "kites" }}
            className="inline-flex items-center gap-2 px-8 py-3.5 rounded-full bg-primary text-primary-foreground font-bold text-sm hover:bg-primary/90 transition-all shadow-lg"
          >
            <span>Shop Kites</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </main>

      <Footer />
      <WhatsAppFloat />
    </div>
  );
}

