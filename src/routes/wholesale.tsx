import { createFileRoute } from "@tanstack/react-router";
import { Header } from "@/components/site/Header";
import { Footer } from "@/components/site/Footer";
import { PageBanner } from "@/components/PageBanner";
import { ContactForm } from "@/components/ContactForm";
import { WhatsAppFloat } from "@/components/site/WhatsAppFloat";
import { canonical, og, twitter } from "@/lib/seo";
import { CheckCircle2, TrendingUp, Truck, ShieldCheck, PhoneCall } from "lucide-react";
import { useSettings } from "@/lib/settings";

const tiers = [
  {
    name: "Club & Event Starter",
    qty: "50 – 199 Kites",
    discount: "15% OFF",
    desc: "Ideal for schools, societies, rooftop parties and enthusiast groups.",
    features: [
      "Assorted color selections",
      "Reinforced heavy cardboard packaging",
      "Standard priority courier shipping",
      "GST invoice provided",
    ],
    popular: false,
  },
  {
    name: "Retailer Wholesale Pack",
    qty: "200 – 999 Kites",
    discount: "25% OFF",
    desc: "For local retail shops, gift shops, and seasonal Uttarayan stalls.",
    features: [
      "Custom kite size ratios (Addhi / Pauni)",
      "Choice of 6, 9 & 12 cord Manja reels",
      "Fast tracked dispatch within 24 hours",
      "Dedicated WhatsApp account manager",
    ],
    popular: true,
  },
  {
    name: "Distributor & Bulk Master",
    qty: "1,000+ Kites",
    discount: "35% OFF",
    desc: "Maximum margins for state distributors, festival organizers and wholesalers.",
    features: [
      "Direct factory-rate pricing",
      "Custom branding or logos available on request",
      "Free surface cargo freight across major cities",
      "Flexible split-dispatch scheduling",
    ],
    popular: false,
  },
];

export const Route = createFileRoute("/wholesale")({
  head: () => ({
    meta: [
      { title: "Wholesale Kites & Manja — Khambhati Kites | Direct Bulk Sourcing India" },
      {
        name: "description",
        content:
          "Buy kites and manja threads at factory wholesale rates. Tiered bulk discounts for retailers, corporate events & Uttarayan festivals with pan-India transport.",
      },
      ...og({
        title: "Wholesale Kites & Manja — Khambhati Kites",
        description: "Direct factory wholesale pricing on kites, manja and firkis.",
      }),
      ...twitter({
        title: "Wholesale Kites & Manja — Khambhati Kites",
        description: "Direct factory wholesale pricing on kites, manja and firkis.",
      }),
    ],
    links: [canonical("/wholesale")],
  }),
  component: WholesalePage,
});

function WholesalePage() {
  const { phone: CONTACT_PHONE, whatsapp: WHATSAPP_NUMBER } = useSettings();
  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Header />
      <PageBanner
        title="Wholesale & Bulk Supply"
        crumb="Wholesale"
        subtitle="Direct artisan sourcing from Gujarat with volume discounts for retailers, schools, and festival events."
      />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 lg:px-6 py-12 sm:py-16 space-y-16">
        {/* Value Props */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="p-6 rounded-2xl bg-card border border-border flex items-start gap-4">
            <TrendingUp className="h-8 w-8 text-primary shrink-0" />
            <div>
              <h4 className="font-bold text-foreground text-sm">Tiered Margins</h4>
              <p className="text-xs text-muted-foreground mt-1">Up to 35% discount based on order quantity volume.</p>
            </div>
          </div>
          <div className="p-6 rounded-2xl bg-card border border-border flex items-start gap-4">
            <ShieldCheck className="h-8 w-8 text-primary shrink-0" />
            <div>
              <h4 className="font-bold text-foreground text-sm">Tested Balance</h4>
              <p className="text-xs text-muted-foreground mt-1">Every bulk batch is inspected for spine balance & glue durability.</p>
            </div>
          </div>
          <div className="p-6 rounded-2xl bg-card border border-border flex items-start gap-4">
            <Truck className="h-8 w-8 text-primary shrink-0" />
            <div>
              <h4 className="font-bold text-foreground text-sm">Pan-India Freight</h4>
              <p className="text-xs text-muted-foreground mt-1">Reliable transport partners with heavy corrugated safety crates.</p>
            </div>
          </div>
          <div className="p-6 rounded-2xl bg-card border border-border flex items-start gap-4">
            <PhoneCall className="h-8 w-8 text-primary shrink-0" />
            <div>
              <h4 className="font-bold text-foreground text-sm">Instant WhatsApp</h4>
              <p className="text-xs text-muted-foreground mt-1">Get immediate quotations and delivery time commitments.</p>
            </div>
          </div>
        </div>

        {/* Pricing Tiers Table/Cards */}
        <div>
          <div className="text-center max-w-2xl mx-auto mb-10">
            <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold font-display text-foreground">
              Volume Pricing Tiers
            </h2>
            <p className="text-sm text-muted-foreground mt-2">
              Select your expected order volume to see estimated tier savings.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8 items-stretch">
            {tiers.map((t) => (
              <div
                key={t.name}
                className={`rounded-2xl p-6 sm:p-8 flex flex-col justify-between relative bg-card border transition-all ${
                  t.popular
                    ? "border-primary shadow-xl ring-2 ring-primary/20 scale-[1.02]"
                    : "border-border shadow-sm hover:shadow-md"
                }`}
              >
                {t.popular && (
                  <span className="absolute -top-3 left-1/2 -translate-x-1/2 px-3 py-1 bg-primary text-primary-foreground text-xs font-bold rounded-full uppercase tracking-wider">
                    Most Popular
                  </span>
                )}
                <div>
                  <h3 className="font-bold text-lg text-foreground">{t.name}</h3>
                  <p className="text-xs text-muted-foreground mt-1">{t.desc}</p>

                  <div className="my-6 p-4 rounded-xl bg-secondary">
                    <p className="text-xs font-medium text-muted-foreground">Order Volume</p>
                    <p className="text-xl font-bold text-foreground">{t.qty}</p>
                    <p className="text-2xl font-black text-primary mt-1">{t.discount}</p>
                  </div>

                  <ul className="space-y-3 text-sm text-muted-foreground">
                    {t.features.map((f) => (
                      <li key={f} className="flex items-center gap-2.5">
                        <CheckCircle2 className="h-4 w-4 text-primary shrink-0" />
                        <span>{f}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="pt-8">
                  <a
                    href={`https://wa.me/${WHATSAPP_NUMBER}?text=Hi!%20I'm%20interested%20in%20the%20${encodeURIComponent(t.name)}%20(${encodeURIComponent(t.qty)}).`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`w-full py-3 px-4 rounded-full font-semibold text-sm text-center block transition-colors ${
                      t.popular
                        ? "bg-primary text-primary-foreground hover:bg-primary/90"
                        : "bg-secondary hover:bg-secondary/80 text-foreground"
                    }`}
                  >
                    Request Quote for This Tier
                  </a>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Wholesale Form & Direct Contacts */}
        <div className="grid md:grid-cols-12 gap-8 items-start pt-6 border-t border-border">
          <div className="md:col-span-5 space-y-4">
            <h3 className="text-2xl font-bold font-display text-foreground">
              Send a Wholesale Inquiry
            </h3>
            <p className="text-sm text-muted-foreground leading-relaxed">
              Tell us what kite types (traditional, fancy, fighter) or Manja cords you need, along with required delivery location and deadline.
            </p>
            <div className="p-5 rounded-2xl bg-secondary space-y-3 text-sm">
              <p className="font-semibold text-foreground">Need Urgent Quotes?</p>
              <p className="text-xs text-muted-foreground">
                Call our direct B2B desk or send us your inventory list on WhatsApp for a response within 1 hour.
              </p>
              <div className="pt-2 text-primary font-bold">
                📞 +91 {CONTACT_PHONE}
              </div>
            </div>
          </div>

          <div className="md:col-span-7 bg-card p-6 sm:p-8 rounded-2xl border border-border shadow-sm">
            <ContactForm
              inquiryType="wholesale-enquiry"
              submitLabel="Submit Wholesale Inquiry"
              messageLabel="Requirement Details"
              messagePlaceholder="Mention kite sizes (Addhi, Pauni), manja reels (6-cord, 9-cord), approximate quantities and shipping destination..."
            />
          </div>
        </div>
      </main>

      <Footer />
      <WhatsAppFloat />
    </div>
  );
}

