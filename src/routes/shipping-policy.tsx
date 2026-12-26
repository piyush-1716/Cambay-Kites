import { createFileRoute } from "@tanstack/react-router";
import { PageBanner } from "@/components/PageBanner";
import { StaticPageLayout } from "@/components/site/StaticPageLayout";
import { canonical, og, twitter } from "@/lib/seo";
import { useSettings } from "@/lib/settings";

const TITLE = "Shipping Policy — Khambhati Kites";
const DESC = "Khambhati Kites shipping policy: nationwide and global delivery via reputed courier services, shipped within 3-7 working days.";

export const Route = createFileRoute("/shipping-policy")({
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESC },
      ...og({ title: TITLE, description: DESC, url: "/shipping-policy" }),
      ...twitter({ title: TITLE, description: DESC }),
    ],
    links: [canonical("/shipping-policy")],
  }),
  component: ShippingPage,
});

function ShippingPage() {
  const { delivery_charge } = useSettings();
  return (
    <StaticPageLayout>
      <PageBanner title="Shipping Policy" crumb="Shipping Policy" />
      <article className="prose-policy mx-auto max-w-3xl px-4 py-12">
        <p>All products are carefully packaged as we deliver products nationally and globally.</p>
        <p>
          Khambhati Kites sends all packages via reputed courier services such as Fedex, Delhivery, Blue
          Dart, First Flight, India Post etc.
        </p>
        <p>
          A flat delivery & packing charge of ₹{delivery_charge.toLocaleString()} is added once per order, anywhere in India —
          however many kites or designs you order.
        </p>
        <p>Once an order is placed, the product would be shipped within 3-7 working days.</p>
      </article>
    </StaticPageLayout>
  );
}
