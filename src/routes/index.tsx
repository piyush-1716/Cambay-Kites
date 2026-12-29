import { createFileRoute } from "@tanstack/react-router";
import { Header } from "@/components/site/Header";
import { MoqRules } from "@/components/site/OrderProgress";
import { HeroSection } from "@/components/site/HeroSection";
import { TrustBar } from "@/components/site/TrustBar";
import { FeaturedProducts } from "@/components/site/FeaturedProducts";
import { HowToOrder } from "@/components/site/HowToOrder";
import { OurStory } from "@/components/site/OurStory";
import { CustomerReviews } from "@/components/site/CustomerReviews";
import { Footer } from "@/components/site/Footer";
import { JsonLd } from "@/components/seo/JsonLd";
import { useSettings } from "@/lib/settings";
import { canonical, og, twitter, SITE_URL, SITE_NAME, DEFAULT_DESCRIPTION } from "@/lib/seo";

const HOME_TITLE = "Khambhati Patang & Kites Online | Handmade in Khambhat, Gujarat";

const homeSchema = (phone: string, email: string) => [
  {
    "@context": "https://schema.org",
    "@type": "Organization",
    "@id": `${SITE_URL}/#organization`,
    name: SITE_NAME,
    url: SITE_URL,
    logo: { "@type": "ImageObject", url: `${SITE_URL}/web-app-manifest-512x512.png` },
    foundingDate: "2010",
    description:
      "Handmade paper kites from Khambhat, Gujarat.",
    address: {
      "@type": "PostalAddress",
      addressLocality: "Khambhat",
      addressRegion: "Gujarat",
      addressCountry: "IN",
    },
    contactPoint: {
      "@type": "ContactPoint",
      telephone: `+91-${phone}`,
      contactType: "customer service",
      email,
      availableLanguage: ["English", "Hindi", "Gujarati"],
    },
    sameAs: [
      "https://www.instagram.com/khambhati_kites",
    ],
  },
  {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": `${SITE_URL}/#website`,
    url: SITE_URL,
    name: SITE_NAME,
    publisher: { "@id": `${SITE_URL}/#organization` },
    potentialAction: {
      "@type": "SearchAction",
      target: {
        "@type": "EntryPoint",
        urlTemplate: `${SITE_URL}/search?q={search_term_string}`,
      },
      "query-input": "required name=search_term_string",
    },
  },
];

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: HOME_TITLE },
      { name: "description", content: DEFAULT_DESCRIPTION },
      ...og({ title: HOME_TITLE, description: DEFAULT_DESCRIPTION }),
      ...twitter({ title: HOME_TITLE, description: DEFAULT_DESCRIPTION }),
    ],
    links: [canonical("/")],
  }),
  component: Index,
});

function Index() {
  const { phone, email } = useSettings();
  return (
    <div className="min-h-screen bg-white flex flex-col font-sans text-slate-900">
      <JsonLd data={homeSchema(phone, email)} />
      <Header />
      <main className="overflow-x-hidden">
        {/* Kai Po Che sky + Uttarayan countdown */}
        <HeroSection />

        {/* Mix & match · Add in 5s · Safe packing */}
        <TrustBar />

        <MoqRules className="mx-auto my-4 max-w-xl max-sm:mx-3" />

        {/* Pick designs → choose how many → checkout once */}
        <HowToOrder />

        {/* Kite packs (with design chips), then thread & accessories */}
        <FeaturedProducts />

        <CustomerReviews />

        {/* Artisan story from Khambhat */}
        <OurStory />
      </main>
      <Footer />
    </div>
  );
}
