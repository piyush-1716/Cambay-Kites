import { createFileRoute } from "@tanstack/react-router";
import { Header } from "@/components/site/Header";
import { HeroSlider } from "@/components/site/HeroSlider";
import { ValueProps } from "@/components/site/ValueProps";
import { FestivalBanner } from "@/components/site/FestivalBanner";
import { TopCategories } from "@/components/site/TopCategories";
import { FeaturedProducts } from "@/components/site/FeaturedProducts";
import { KiteGuide } from "@/components/site/KiteGuide";
import { WhyChooseUs } from "@/components/site/WhyChooseUs";
import { OurStory } from "@/components/site/OurStory";
import { CustomerReviews } from "@/components/site/CustomerReviews";
import { NumbersSection } from "@/components/site/NumbersSection";
import { Footer } from "@/components/site/Footer";
import { WhatsAppFloat } from "@/components/site/WhatsAppFloat";
import { JsonLd } from "@/components/seo/JsonLd";
import { canonical, og, twitter, SITE_URL, DEFAULT_DESCRIPTION } from "@/lib/seo";

const HOME_TITLE = "Cambay Kites — Premium Kites, Manja & Accessories | Uttarayan Specials India";

const HOME_SCHEMA = [
  {
    "@context": "https://schema.org",
    "@type": "Organization",
    "@id": `${SITE_URL}/#organization`,
    name: "Cambay Kites",
    url: SITE_URL,
    logo: { "@type": "ImageObject", url: `${SITE_URL}/web-app-manifest-512x512.png` },
    foundingDate: "2010",
    description:
      "Handcrafted kites, tournament-grade Manja, wooden firkis and festival combo kits from Khambhat, Gujarat.",
    address: {
      "@type": "PostalAddress",
      addressLocality: "Khambhat",
      addressRegion: "Gujarat",
      addressCountry: "IN",
    },
    contactPoint: {
      "@type": "ContactPoint",
      telephone: "+91-9724617640",
      contactType: "customer service",
      email: "info@cambaykites.com",
    },
    sameAs: [
      "https://www.instagram.com/cambaykites",
      "https://www.facebook.com/cambaykites",
    ],
  },
  {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": `${SITE_URL}/#website`,
    url: SITE_URL,
    name: "Cambay Kites",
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
  return (
    <div className="min-h-screen bg-background flex flex-col">
      <JsonLd data={HOME_SCHEMA} />
      <Header />
      <main className="overflow-x-hidden">
        <HeroSlider />
        <ValueProps />
        <FestivalBanner />
        <TopCategories />
        <FeaturedProducts />
        <KiteGuide />
        <WhyChooseUs />
        <OurStory />
        <CustomerReviews />
        <NumbersSection />
      </main>
      <Footer />
      <WhatsAppFloat />
    </div>
  );
}
