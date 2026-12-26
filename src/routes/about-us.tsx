import { useSettings } from "@/lib/settings";
import { createFileRoute } from "@tanstack/react-router";
import { PageBanner } from "@/components/PageBanner";
import { StaticPageLayout } from "@/components/site/StaticPageLayout";
import { canonical, og, twitter } from "@/lib/seo";

export const Route = createFileRoute("/about-us")({
  head: () => {
    const title = "About Us — Khambhati Kites | Khambhat's Authentic Kite Makers";
    const description =
      "Khambhati Kites is rooted in Khambhat, Gujarat — crafting authentic paper patangs, tournament-grade Manja and Makar Sankranti festival kits since 2010.";
    return {
      meta: [
        { title },
        { name: "description", content: description },
        ...og({ title, description, url: "/about-us" }),
        ...twitter({ title, description }),
      ],
      links: [canonical("/about-us")],
    };
  },
  component: AboutPage,
});

function AboutPage() {
  const { phone: CONTACT_PHONE, email: CONTACT_EMAIL } = useSettings();
  return (
    <StaticPageLayout>
      <PageBanner
        title="About Khambhati Kites"
        crumb="About Us"
        subtitle="Heritage craftsmanship, balanced flight, and the vibrant spirit of Uttarayan."
      />
      <article className="prose-policy mx-auto max-w-3xl px-4 py-12">
        <h2>What We Do</h2>
        <p>
          Khambhati Kites is India's dedicated online destination for authentic handcrafted kites, competition-grade Manja, and comprehensive festival kits. We cater to everyone from rooftop holiday flyers to tournament champion kite fighters, shipping direct from the artisan workshops of Gujarat and Bareilly.
        </p>

        <h2>Rooted in Khambhat (Cambay), Gujarat</h2>
        <p>
          Khambhat (historically known as Cambay) has been a vital center of Indian handicraft, maritime commerce and festival culture for centuries. Every year, as winter winds announce the arrival of Makar Sankranti, our narrow lanes come alive with the rustle of tissue paper, the aroma of boiled rice paste, and the rhythmic balancing of seasoned bamboo canes (kamani).
        </p>
        <p>
          By maintaining workshops right here in Khambhat, we directly preserve ancestral kite-making techniques while ensuring fair compensation for master artisans.
        </p>

        <h2>Our Core Offerings</h2>
        <ul>
          <li><strong>Traditional Indian Paper Kites:</strong> Hand-cut tissue paper Addhi, Pauni, Bana and Cheel patangs.</li>
          <li><strong>Manja &amp; Flying Threads:</strong> 6-cord, 9-cord, 12-cord and 16-cord Surati and Bareilly glass-glazed cotton &amp; synthetic threads.</li>
          <li><strong>Firki &amp; Reels:</strong> Smooth-bearing wooden charkhis and heavy-duty polymer reels.</li>
          <li><strong>Ready-To-Fly Kits:</strong> Curated family and party packs containing kites, thread, and safety accessories.</li>
          <li><strong>Wholesale &amp; Custom Branding:</strong> Supplying retail shops, event planners and corporate campaigns with custom-printed kites.</li>
        </ul>

        <h2>Quality &amp; Safe Delivery Commitment</h2>
        <p>
          Paper kites are delicate by nature. To solve the age-old problem of transit tearing, Khambhati Kites developed custom multi-layer corrugated box packaging. Every single order is padded, bound, and inspected before leaving our facility, ensuring your kites arrive pristine and ready to take to the skies.
        </p>

        <h2>Contact Us</h2>
        <p>
          Have questions or want to partner for wholesale distribution? Reach out to us at{" "}
          <a href={`mailto:${CONTACT_EMAIL}`} className="text-primary font-semibold underline">{CONTACT_EMAIL}</a>
          {" "}or call us at <strong>+91 {CONTACT_PHONE}</strong>.
        </p>
      </article>
    </StaticPageLayout>
  );
}
