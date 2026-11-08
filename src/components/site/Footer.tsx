import { CONTACT_EMAIL, CONTACT_PHONE, WHATSAPP_NUMBER } from "@/config";
import { Link } from "@tanstack/react-router";
import { Instagram, Facebook, Youtube, Mail, Phone, MessageCircle } from "lucide-react";

const shopLinks = [
  { to: "/category/kites", label: "Kites" },
  { to: "/category/manja-threads", label: "Manja & Threads" },
  { to: "/category/accessories", label: "Accessories & Firki" },
  { to: "/festival-collections", label: "Festival Packs" },
  { to: "/wholesale", label: "Wholesale & Bulk" },
  { to: "/kite-guide", label: "Kite Buying Guide" },
] as const;

const quickLinks = [
  { to: "/about-us", label: "About Us" },
  { to: "/contact-us", label: "Contact Us" },
  { to: "/faq", label: "FAQ" },
  { to: "/order-tracking", label: "Order Tracking" },
  { to: "/bulk-order", label: "Bulk Inquiry" },
] as const;

const policyLinks = [
  { to: "/privacy-policy", label: "Privacy Policy" },
  { to: "/terms-conditions", label: "Terms & Conditions" },
  { to: "/returns-refund-policy", label: "Returns & Refund Policy" },
  { to: "/shipping-policy", label: "Shipping Policy" },
] as const;

export function Footer() {
  return (
    <footer style={{ backgroundColor: "#1A1513", color: "#F8F3EE" }} className="mt-16">
      <div className="max-w-7xl mx-auto px-4 lg:px-6 py-14 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-10">
        {/* Brand */}
        <div>
          <h3 className="text-2xl font-display font-semibold mb-3 flex items-center gap-1.5">
            <span>🪁</span> Cambay<span className="text-primary">Kites</span>
          </h3>
          <p className="text-sm leading-relaxed" style={{ color: "rgba(248,243,238,0.70)" }}>
            Premium kites, authentic Manja threads & accessories from Khambhat, Gujarat — the heartland of Indian kite culture.
          </p>
          <div className="flex gap-3 mt-5">
            <a
              href="https://www.instagram.com/cambaykites"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Instagram"
              className="p-2 rounded-full transition-colors bg-white/10 hover:bg-primary"
            >
              <Instagram className="h-4 w-4" />
            </a>
            <a
              href="#"
              aria-label="Facebook"
              className="p-2 rounded-full transition-colors bg-white/10 hover:bg-primary"
            >
              <Facebook className="h-4 w-4" />
            </a>
            <a
              href="#"
              aria-label="YouTube"
              className="p-2 rounded-full transition-colors bg-white/10 hover:bg-primary"
            >
              <Youtube className="h-4 w-4" />
            </a>
            <a
              href={`https://wa.me/${WHATSAPP_NUMBER}?text=Hi%20Cambay%20Kites!`}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="WhatsApp"
              className="p-2 rounded-full transition-colors bg-white/10 hover:bg-[#25D366]"
            >
              <MessageCircle className="h-4 w-4" />
            </a>
          </div>
        </div>

        {/* Shop */}
        <div>
          <h4 className="text-sm uppercase tracking-wider mb-4 font-semibold text-white">Collections</h4>
          <ul className="space-y-2 text-sm" style={{ color: "rgba(248,243,238,0.70)" }}>
            {shopLinks.map((l) => (
              <li key={l.to}>
                <Link to={l.to} className="hover:text-primary transition-colors">{l.label}</Link>
              </li>
            ))}
          </ul>
        </div>

        {/* Help & Links */}
        <div>
          <h4 className="text-sm uppercase tracking-wider mb-4 font-semibold text-white">Quick Links</h4>
          <ul className="space-y-2 text-sm" style={{ color: "rgba(248,243,238,0.70)" }}>
            {quickLinks.map((l) => (
              <li key={l.to}>
                <Link to={l.to} className="hover:text-primary transition-colors">{l.label}</Link>
              </li>
            ))}
          </ul>
        </div>

        {/* Contact */}
        <div>
          <h4 className="text-sm uppercase tracking-wider mb-4 font-semibold text-white">Contact Us</h4>
          <p className="text-sm mb-3" style={{ color: "rgba(248,243,238,0.70)" }}>
            Need help choosing the right kites or placing a bulk order?
          </p>
          <div className="space-y-2.5 text-sm" style={{ color: "rgba(248,243,238,0.70)" }}>
            <div className="flex items-center gap-2">
              <Phone className="h-4 w-4 text-primary" />
              <a href={`tel:+91${CONTACT_PHONE}`} className="hover:text-white transition-colors">+91 {CONTACT_PHONE}</a>
            </div>
            <div className="flex items-center gap-2">
              <Mail className="h-4 w-4 text-primary" />
              <a href={`mailto:${CONTACT_EMAIL}`} className="hover:text-white transition-colors">{CONTACT_EMAIL}</a>
            </div>
            <div className="pt-2 text-xs text-white/50">
              📍 Khambhat (Cambay), Gujarat, India
            </div>
          </div>
        </div>
      </div>

      <div className="border-t border-white/10 max-w-7xl mx-auto px-4 lg:px-6 py-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs" style={{ color: "rgba(248,243,238,0.50)" }}>
        <p>© {new Date().getFullYear()} Cambay Kites. All rights reserved.</p>
        <div className="flex flex-wrap gap-4">
          {policyLinks.map((p) => (
            <Link key={p.to} to={p.to} className="hover:text-white transition-colors">{p.label}</Link>
          ))}
        </div>
      </div>
    </footer>
  );
}
