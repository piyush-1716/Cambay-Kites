import { useSettings } from "@/lib/settings";
import { createFileRoute } from "@tanstack/react-router";
import { PageBanner } from "@/components/PageBanner";
import { StaticPageLayout } from "@/components/site/StaticPageLayout";
import { canonical, og, twitter } from "@/lib/seo";

const faqs = [
  {
    q: "How do you protect delicate paper kites from tearing during courier transit?",
    a: "We pack all kites inside specialized heavy corrugated flat-crate boxes with edge protectors and internal moisture barriers. Our packaging has a 99%+ damage-free arrival record across all Indian pin codes.",
  },
  {
    q: "What cord strength of Manja should I purchase?",
    a: "For beginners and family terrace flying, 6-cord cotton is ideal and safe. For competitive flyers and breezy rooftops, 9-cord or 12-cord Bareilly/Surati thread provides ideal cutting power and wind control. For tournament dogfights, 16-cord provides maximum tensile tension.",
  },
  {
    q: "How early should I place an order for Makar Sankranti / Uttarayan?",
    a: "We strongly advise placing festival orders 10 to 14 days before January 14th. Delivery in Gujarat takes 2–3 business days, while pan-India delivery takes 4–6 business days depending on state transport volume.",
  },
  {
    q: "Do you offer wholesale prices for retailers and corporate events?",
    a: "Yes! We offer substantial tiered volume discounts starting from 50 pieces up to 50,000+ pieces. Visit our Wholesale page or message us directly on WhatsApp for an immediate proforma quote.",
  },
  {
    q: "Are your combo kits ready to fly right out of the box?",
    a: "Yes. Our Ready-To-Fly festival kits come with balanced kites, pre-wound manja on sturdy wooden or polymer firkis, and protective finger safety tape so you can fly immediately without complex knotting.",
  },
  {
    q: "Which online payment methods do you accept?",
    a: "We accept all major Indian payment methods through our secure Razorpay gateway: UPI (Google Pay, PhonePe, Paytm, BHIM), Credit/Debit Cards, and Net Banking across all Indian banks.",
  },
  {
    q: "How do I track my kite shipment?",
    a: "Once dispatched, you will receive an SMS and email with your live AWB tracking link. You can also visit our Order Tracking page at any time with your Order ID and billing email.",
  },
];

export const Route = createFileRoute("/faq")({
  head: () => {
    const title = "FAQ — Khambhati Kites | Shipping, Manja Grades & Uttarayan Orders";
    const description =
      "Frequently asked questions about Khambhati Kites: packaging safety, kite sizes, manja cord ratings, delivery timelines and wholesale orders.";
    return {
      meta: [
        { title },
        { name: "description", content: description },
        ...og({ title, description, url: "/faq" }),
        ...twitter({ title, description }),
      ],
      links: [canonical("/faq")],
    };
  },
  component: FaqPage,
});

function FaqPage() {
  const { phone: CONTACT_PHONE, email: CONTACT_EMAIL } = useSettings();
  return (
    <StaticPageLayout>
      <PageBanner
        title="Frequently Asked Questions"
        crumb="FAQ"
        subtitle="Answers to common questions about kite selection, thread strengths, and shipping."
      />
      <div className="mx-auto max-w-3xl px-4 py-12">
        <div className="space-y-5">
          {faqs.map((f, i) => (
            <div key={i} className="rounded-2xl border border-border bg-card p-6 shadow-sm">
              <h2 className="font-semibold text-foreground text-base">
                Q{i + 1}. {f.q}
              </h2>
              <p className="mt-2 text-muted-foreground text-sm leading-relaxed">{f.a}</p>
            </div>
          ))}

          <div className="rounded-2xl border border-border bg-card p-6 shadow-sm">
            <h2 className="font-semibold text-foreground text-base">Have additional questions?</h2>
            <p className="mt-2 text-muted-foreground text-sm leading-relaxed">
              We are available to help you choose the right kites and spools. Reach our Khambhat team directly at{" "}
              <a href={`mailto:${CONTACT_EMAIL}`} className="text-primary font-semibold underline">{CONTACT_EMAIL}</a>
              {" "}or call <strong>+91 {CONTACT_PHONE}</strong>.
            </p>
          </div>
        </div>
      </div>
    </StaticPageLayout>
  );
}
