import { CONTACT_EMAIL, CONTACT_PHONE } from "@/config"; // page description for search engines only
import { useSettings } from "@/lib/settings";
import { createFileRoute } from "@tanstack/react-router";
import { Mail, Phone, MapPin } from "lucide-react";
import { PageBanner } from "@/components/PageBanner";
import { ContactForm } from "@/components/ContactForm";
import { StaticPageLayout } from "@/components/site/StaticPageLayout";
import { canonical, og, twitter } from "@/lib/seo";

export const Route = createFileRoute("/contact-us")({
  head: () => {
    const title = "Contact Us — Khambhati Kites | Khambhat Workshop & Support";
    const description = `Contact Khambhati Kites via email ${CONTACT_EMAIL}, phone +91 ${CONTACT_PHONE}, or visit our workshop in Khambhat, Gujarat, India.`;
    return {
      meta: [
        { title },
        { name: "description", content: description.slice(0, 160) },
        ...og({ title, description: description.slice(0, 160), url: "/contact-us" }),
        ...twitter({ title, description: description.slice(0, 160) }),
      ],
      links: [canonical("/contact-us")],
    };
  },
  component: ContactPage,
});

function ContactPage() {
  const { email, phone, address } = useSettings();
  const details = [
    { icon: Mail, label: "Email Support", value: email, href: `mailto:${email}` },
    { icon: Phone, label: "Phone / WhatsApp Desk", value: `+91 ${phone}`, href: `tel:+91${phone}` },
    { icon: MapPin, label: "Workshop & Showroom", value: address, href: `https://maps.google.com/?q=${encodeURIComponent(address)}` },
  ];
  return (
    <StaticPageLayout>
      <PageBanner
        title="Contact Khambhati Kites"
        crumb="Contact Us"
        subtitle="Get in touch for custom festival packs, wholesale bulk queries, or general support."
      />
      <div className="mx-auto grid max-w-5xl gap-10 px-4 py-12 lg:grid-cols-2">
        <div className="space-y-6">
          {details.map((d) => (
            <div key={d.label} className="flex items-start gap-4 rounded-2xl border border-border bg-card p-5 shadow-sm">
              <div className="flex h-11 w-11 items-center justify-center rounded-full bg-primary/10 text-primary">
                <d.icon size={20} />
              </div>
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">{d.label}</p>
                {d.href ? (
                  <a href={d.href} className="text-foreground hover:text-primary font-medium mt-0.5 inline-block">{d.value}</a>
                ) : (
                  <p className="text-foreground font-medium mt-0.5">{d.value}</p>
                )}
              </div>
            </div>
          ))}
          <div className="p-6 rounded-2xl bg-secondary/60 border border-border">
            <h3 className="font-bold text-foreground text-sm">Festive Season Hours</h3>
            <p className="text-xs text-muted-foreground mt-1 leading-relaxed">
              During December and January (Uttarayan peak season), our dispatch and WhatsApp desks operate 7 days a week from 8:00 AM to 10:00 PM IST.
            </p>
          </div>
        </div>
        <div className="rounded-2xl border border-border bg-card p-6 shadow-sm">
          <h2 className="text-xl font-bold text-foreground">Send us a Message</h2>
          <ContactForm messagePlaceholder="How can we assist you with your kite & manja order?" />
        </div>
      </div>
    </StaticPageLayout>
  );
}
