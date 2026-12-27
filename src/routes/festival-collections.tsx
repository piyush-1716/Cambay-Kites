import { FESTIVAL_ORDER_BY } from "@/config";
import { createFileRoute, Link } from "@tanstack/react-router";
import { Header } from "@/components/site/Header";
import { Footer } from "@/components/site/Footer";
import { PageBanner } from "@/components/PageBanner";
import { WhatsAppFloat } from "@/components/site/WhatsAppFloat";
import { canonical, og, twitter } from "@/lib/seo";
import { ArrowRight, Flame, Gift, Clock } from "lucide-react";
import { useSettings } from "@/lib/settings";

export const Route = createFileRoute("/festival-collections")({
  head: () => ({
    meta: [
      { title: "Uttarayan & Makar Sankranti Kite Specials — Khambhati Kites" },
      {
        name: "description",
        content:
          "Shop handmade Khambhat kites for Uttarayan 2027 and Makar Sankranti. Mix any designs in one order, delivered all over India.",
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

function FestivalCollectionsPage() {
  const { whatsapp: WHATSAPP_NUMBER } = useSettings();
  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Header />
      <PageBanner
        title="Festival Collections"
        crumb="Festival Collections"
        subtitle="Handmade Khambhat kites for Uttarayan & Makar Sankranti."
      />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 lg:px-6 py-12 sm:py-16 space-y-16">
        {/* Urgent Alert Banner */}
        <div className="p-4 sm:p-5 rounded-2xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-between gap-4 flex-wrap">
          <div className="flex items-center gap-3">
            <Clock className="h-5 w-5 text-amber-600 shrink-0" />
            <p className="text-sm font-medium text-foreground">
              <strong>Uttarayan Shipping Notice:</strong> Please order {FESTIVAL_ORDER_BY}. Earlier is safer.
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
        <div>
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
                Handmade kites from Khambhat for the windy skies of Gujarat.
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

        </div>

        {/* WhatsApp Customization */}
        <div className="rounded-2xl bg-secondary p-8 text-center max-w-2xl mx-auto space-y-4">
          <Gift className="h-8 w-8 text-primary mx-auto" />
          <h4 className="text-xl font-bold text-foreground">Planning a Society or Corporate Event?</h4>
          <p className="text-sm text-muted-foreground">
            Tell us how many kites you need and when, and we will share the price.
          </p>
          <div className="pt-2">
            <a
              href={`https://wa.me/${WHATSAPP_NUMBER}?text=Hi!%20We%20are%20planning%20a%20Makar%20Sankranti%20event%20and%20would%20like%20a%20price%20for%20kites.`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#25D366] text-white font-semibold text-sm hover:bg-[#20ba59] transition-colors"
            >
              WhatsApp Us
            </a>
          </div>
        </div>
      </main>

      <Footer />
      <WhatsAppFloat />
    </div>
  );
}

