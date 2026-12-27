import { createFileRoute } from "@tanstack/react-router";
import { Header } from "@/components/site/Header";
import { Footer } from "@/components/site/Footer";
import { PageBanner } from "@/components/PageBanner";
import { ContactForm } from "@/components/ContactForm";
import { WhatsAppFloat } from "@/components/site/WhatsAppFloat";
import { canonical, og, twitter } from "@/lib/seo";
import { useSettings } from "@/lib/settings";

export const Route = createFileRoute("/wholesale")({
  head: () => ({
    meta: [
      { title: "Wholesale Kites — Khambhati Kites" },
      {
        name: "description",
        content:
          "Wholesale kites from Khambhat. Contact us for the price.",
      },
      ...og({
        title: "Wholesale Kites — Khambhati Kites",
        description: "Wholesale kites from Khambhat. Contact us for the price.",
      }),
      ...twitter({
        title: "Wholesale Kites — Khambhati Kites",
        description: "Wholesale kites from Khambhat. Contact us for the price.",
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
      <PageBanner title="Wholesale Orders" crumb="Wholesale" subtitle="Contact us for price." />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 lg:px-6 py-12 sm:py-16">
        <div className="grid md:grid-cols-12 gap-8 items-start">
          <div className="md:col-span-5 space-y-4">
            <h2 className="text-2xl font-bold font-display text-foreground">Contact us for price</h2>
            <p className="text-sm text-muted-foreground leading-relaxed">
              Tell us which kites you need, how many, and where to deliver. Send the form, call or WhatsApp us.
            </p>
            <a href={`tel:+91${CONTACT_PHONE}`} className="block text-primary font-bold">📞 +91 {CONTACT_PHONE}</a>
            <a
              href={`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent("Hi! I want the price for a wholesale kite order.")}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex px-6 py-3 rounded-full bg-primary text-primary-foreground font-semibold text-sm hover:bg-primary/90 transition-colors"
            >
              WhatsApp Us
            </a>
          </div>

          <div className="md:col-span-7 bg-card p-6 sm:p-8 rounded-2xl border border-border shadow-sm">
            <ContactForm
              inquiryType="wholesale-enquiry"
              submitLabel="Submit Wholesale Inquiry"
              messageLabel="Requirement Details"
              messagePlaceholder="Which kites, how many, and the delivery city..."
            />
          </div>
        </div>
      </main>

      <Footer />
      <WhatsAppFloat />
    </div>
  );
}
