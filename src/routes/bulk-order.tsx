import { createFileRoute } from "@tanstack/react-router";
import { PageBanner } from "@/components/PageBanner";
import { ContactForm } from "@/components/ContactForm";
import { StaticPageLayout } from "@/components/site/StaticPageLayout";
import { canonical, og, twitter } from "@/lib/seo";

const TITLE = "Bulk Kite Orders & Corporate Event Supply — Khambhati Kites";
const DESC = "Order bulk kites, customized corporate branding kites, and tournament manja spools directly from Gujarat with pan-India transport.";

export const Route = createFileRoute("/bulk-order")({
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESC },
      ...og({ title: TITLE, description: DESC, url: "/bulk-order" }),
      ...twitter({ title: TITLE, description: DESC }),
    ],
    links: [canonical("/bulk-order")],
  }),
  component: BulkOrderPage,
});

function BulkOrderPage() {
  return (
    <StaticPageLayout>
      <PageBanner
        title="Bulk & Event Orders"
        crumb="Bulk Order"
        subtitle="Specialist supply for schools, resident welfare associations, corporate celebrations & kite clubs."
      />
      <div className="mx-auto max-w-3xl px-4 py-12">
        <article className="prose-policy">
          <p>
            Khambhati Kites is Gujarat's premier partner for large-scale kite distributions and festival events. Whether you need 100 kites for a local society celebration or 50,000+ custom-printed logo kites for a corporate marketing campaign, our Khambhat manufacturing facilities are equipped to deliver.
          </p>
          <p>
            We supply authentic hand-crafted Addhi and Pauni kites, unglazed safety cotton Saddi for beginner events, professional Bareilly/Surati competition manja, and sturdy wooden firkis.
          </p>
          <h4>Our Bulk Capabilities:</h4>
          <ul>
            <li>Custom screen-printed logos & festive artwork on paper or polyester kites</li>
            <li>Reinforced heavy-gauge crate packing to ensure zero transit damage</li>
            <li>Direct pan-India surface cargo and express air logistics</li>
            <li>GST invoice compliance and formal vendor billing</li>
          </ul>
        </article>
        <div className="mt-8 rounded-2xl border border-border bg-card p-6 sm:p-8 shadow-sm">
          <h2 className="text-xl font-bold text-foreground">
            Request a Bulk Quote
          </h2>
          <p className="text-xs text-muted-foreground mt-1 mb-4">
            Share your quantity, preferred kite sizes, manja requirements and deadline. We respond within 24 hours.
          </p>
          <ContactForm
            messageLabel="Requirement Details"
            messagePlaceholder="Tell us the kite types, quantities, spool lengths, custom logo needs and delivery location..."
            submitLabel="Submit Bulk Order Request"
            inquiryType="bulk-order"
          />
        </div>
      </div>
    </StaticPageLayout>
  );
}
