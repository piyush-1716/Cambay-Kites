import { FESTIVAL_ORDER_BY } from "@/config";
import { createFileRoute, Link } from "@tanstack/react-router";
import { Header } from "@/components/site/Header";
import { Footer } from "@/components/site/Footer";
import { PageBanner } from "@/components/PageBanner";
import { WhatsAppFloat } from "@/components/site/WhatsAppFloat";
import { canonical, og, twitter } from "@/lib/seo";
import { ArrowRight, Sparkles, Flame, Gift, Clock } from "lucide-react";
import { useSettings } from "@/lib/settings";

export const Route = createFileRoute("/festival-collections")({
  head: () => ({
    meta: [
      { title: "Uttarayan & Makar Sankranti Kite Specials — Khambhati Kites" },
      {
        name: "description",
        content:
          "Shop exclusive Uttarayan 2027 and Makar Sankranti festival kite collections. Ready-to-fly kits, combo packs, tournament manja and celebratory gift boxes.",
      },
      ...og({
        title: "Uttarayan & Makar Sankranti Kite Specials — Khambhati Kites",
        description: "Celebrate the international kite festival with authentic Gujarat kites.",
      }),
      ...twitter({
        title: "Uttarayan & Makar Sankranti Kite Specials — Khambhati Kites",
        description: "Celebrate the international kite festival with authentic Gujarat kites.",
      }),
    ],
    links: [canonical("/festival-collections")],
  }),
  component: FestivalCollectionsPage,
});

const featuredKits = [
  {
    title: "Family Rooftop Starter Kit",
    items: "15 Addhi Paper Kites + 3-Reel Cotton Manja + 1 Wooden Firki",
    price: "₹899",
    tag: "Most Popular",
    link: "/category/kites",
    gradient: "from-orange-500 to-amber-500",
  },
  {
    title: "Makar Sankranti Battle Box",
    items: "30 Fighter Patangs + 6-Reel 9-Cord Bareilly Manja + Sturdy Firki",
    price: "₹1,799",
    tag: "Fighter Edition",
    link: "/category/manja-threads",
    gradient: "from-red-600 to-rose-500",
  },
  {
    title: "Grand Society Mega Pack",
    items: "100 Assorted Kites + 2 x 12-Cord Tournament Manja + 2 Firkis",
    price: "₹4,499",
    tag: "Best Value",
    link: "/wholesale",
    gradient: "from-emerald-600 to-teal-500",
  },
];

function FestivalCollectionsPage() {
  const { whatsapp: WHATSAPP_NUMBER } = useSettings();
  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Header />
      <PageBanner
        title="Festival Collections"
        crumb="Festival Packs"
        subtitle="Specially curated kits and competition-ready equipment for Uttarayan & Makar Sankranti."
      />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 lg:px-6 py-12 sm:py-16 space-y-16">
        {/* Urgent Alert Banner */}
        <div className="p-4 sm:p-5 rounded-2xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-between gap-4 flex-wrap">
          <div className="flex items-center gap-3">
            <Clock className="h-5 w-5 text-amber-600 shrink-0" />
            <p className="text-sm font-medium text-foreground">
              <strong>Uttarayan Shipping Notice:</strong> To get delivery before January 14th, please order {FESTIVAL_ORDER_BY}.
            </p>
          </div>
          <Link
            to="/category/kites"
            className="text-xs sm:text-sm font-bold text-primary hover:underline whitespace-nowrap"
          >
            Order Early Today →
          </Link>
        </div>

        {/* Major Festival Collections */}
        <div className="grid md:grid-cols-2 gap-8">
          {/* Uttarayan */}
          <div className="rounded-3xl p-8 sm:p-10 bg-gradient-to-br from-orange-600 via-amber-600 to-red-600 text-white flex flex-col justify-between shadow-xl min-h-[360px] relative overflow-hidden">
            <div className="relative z-10">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/20 text-xs font-semibold uppercase tracking-wider backdrop-blur-md mb-4">
                <Flame className="h-3.5 w-3.5 text-yellow-300" />
                <span>14th January Celebrations</span>
              </span>
              <h2 className="text-3xl sm:text-4xl font-bold font-display leading-tight mb-3">
                The Uttarayan Championship Range
              </h2>
              <p className="text-sm sm:text-base text-white/90 leading-relaxed max-w-md">
                Precision fighter kites and razor-honed glass and organic manjas tested in the windy skies of Gujarat.
              </p>
            </div>
            <div className="pt-6 relative z-10">
              <Link
                to="/category/kites"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-white text-gray-950 font-bold text-sm hover:bg-white/90 transition-all shadow-md"
              >
                <span>Shop Uttarayan Range</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>

          {/* Makar Sankranti */}
          <div className="rounded-3xl p-8 sm:p-10 bg-gradient-to-br from-emerald-600 via-teal-600 to-orange-600 text-white flex flex-col justify-between shadow-xl min-h-[360px] relative overflow-hidden">
            <div className="relative z-10">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/20 text-xs font-semibold uppercase tracking-wider backdrop-blur-md mb-4">
                <Sparkles className="h-3.5 w-3.5 text-yellow-300" />
                <span>Harvest & Harmony</span>
              </span>
              <h2 className="text-3xl sm:text-4xl font-bold font-display leading-tight mb-3">
                Makar Sankranti Gift Hampers
              </h2>
              <p className="text-sm sm:text-base text-white/90 leading-relaxed max-w-md">
                Beautiful festival combo boxes designed for rooftop gatherings, community events, and festive gifting.
              </p>
            </div>
            <div className="pt-6 relative z-10">
              <Link
                to="/category/accessories"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-white text-gray-950 font-bold text-sm hover:bg-white/90 transition-all shadow-md"
              >
                <span>Shop Gift Hampers</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </div>

        {/* Ready to fly festival kits */}
        <div>
          <div className="text-center max-w-2xl mx-auto mb-10">
            <h3 className="text-2xl sm:text-3xl font-bold font-display text-foreground">
              Ready-To-Fly Festival Kits
            </h3>
            <p className="text-sm text-muted-foreground mt-2">
              Everything in one box. No separate purchasing of strings, thread, or reels needed.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {featuredKits.map((kit) => (
              <div
                key={kit.title}
                className="rounded-2xl border border-border bg-card p-6 flex flex-col justify-between shadow-sm hover:shadow-md transition-shadow"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-primary/10 text-primary">
                      {kit.tag}
                    </span>
                    <span className="text-lg font-bold text-foreground">{kit.price}</span>
                  </div>
                  <h4 className="text-lg font-bold text-foreground mb-2">{kit.title}</h4>
                  <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
                    {kit.items}
                  </p>
                </div>

                <div className="pt-6">
                  <Link
                    to={kit.link}
                    className="w-full py-2.5 rounded-full bg-primary text-primary-foreground text-center font-semibold text-xs sm:text-sm block hover:bg-primary/90 transition-colors"
                  >
                    View Details & Buy
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* WhatsApp Customization */}
        <div className="rounded-2xl bg-secondary p-8 text-center max-w-2xl mx-auto space-y-4">
          <Gift className="h-8 w-8 text-primary mx-auto" />
          <h4 className="text-xl font-bold text-foreground">Planning a Society or Corporate Event?</h4>
          <p className="text-sm text-muted-foreground">
            We assemble custom festival packs with branded kites, safety tape, and bulk firkis tailored precisely to your participant headcount.
          </p>
          <div className="pt-2">
            <a
              href={`https://wa.me/${WHATSAPP_NUMBER}?text=Hi!%20We%20are%20planning%20a%20Makar%20Sankranti%20event%20and%20would%20like%20a%20custom%20kit%20quote.`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#25D366] text-white font-semibold text-sm hover:bg-[#20ba59] transition-colors"
            >
              WhatsApp Custom Kit Request
            </a>
          </div>
        </div>
      </main>

      <Footer />
      <WhatsAppFloat />
    </div>
  );
}

