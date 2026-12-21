import { createFileRoute } from "@tanstack/react-router";
import { Header } from "@/components/site/Header";
import { HeroSection } from "@/components/site/HeroSection";
import { TrustBar } from "@/components/site/TrustBar";
import { TopCategories } from "@/components/site/TopCategories";
import { FeaturedProducts } from "@/components/site/FeaturedProducts";
import { FestivalBanner } from "@/components/site/FestivalBanner";
import { WhyChooseUs } from "@/components/site/WhyChooseUs";
import { KiteGuide } from "@/components/site/KiteGuide";
import { OurStory } from "@/components/site/OurStory";
import { CustomerReviews } from "@/components/site/CustomerReviews";
import { Footer } from "@/components/site/Footer";
import { WhatsAppFloat } from "@/components/site/WhatsAppFloat";
import { JsonLd } from "@/components/seo/JsonLd";
import { CONTACT_EMAIL } from "@/config";
import { canonical, og, twitter, SITE_URL, SITE_NAME, DEFAULT_DESCRIPTION } from "@/lib/seo";

const HOME_TITLE = "Kite Shop and Manja Shop Online — Khambhati Kites | Pure Cotton Manjha India";

const HOME_SCHEMA = [
  {
    "@context": "https://schema.org",
    "@type": "Organization",
    "@id": `${SITE_URL}/#organization`,
    name: SITE_NAME,
    url: SITE_URL,
    logo: { "@type": "ImageObject", url: `${SITE_URL}/web-app-manifest-512x512.png` },
    foundingDate: "2010",
    description:
      "Handcrafted kites, tournament-grade pure cotton Manja, wooden firkis and festival combo kits from Khambhat, Gujarat.",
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
      email: CONTACT_EMAIL,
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
  return (
    <div className="min-h-screen bg-white flex flex-col font-sans text-slate-900">
      <JsonLd data={HOME_SCHEMA} />
      <Header />
      <main className="overflow-x-hidden">
        {/* PatangDori Style Dual Showcase Hero */}
        <HeroSection />

        {/* 4-Column Master Curator Trust Bar */}
        <TrustBar />

        {/* Circular Avatar Category Row */}
        <TopCategories />

        {/* Product Shelves: Thread, Kites & Accessories */}
        <FeaturedProducts />

        {/* Direct Wholesale / Club Booking Strip */}
        <FestivalBanner />

        {/* Why Khambhati Kites 3-Card Value Proposition */}
        <WhyChooseUs />

        {/* Questions Flyers Ask (Accordion FAQ) */}
        <KiteGuide />

        {/* Artisan Heritage Story from Khambhat, Gujarat */}
        <OurStory />

        {/* Verified Customer Reviews */}
        <CustomerReviews />
      </main>
      <Footer />
      <WhatsAppFloat />
    </div>
  );
}
