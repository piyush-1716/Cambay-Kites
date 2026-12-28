import { useSettings } from "@/lib/settings";
import { Link } from "@tanstack/react-router";
import { Mail, Phone, MessageCircle, MapPin } from "lucide-react";

export function Footer() {
  const { phone: CONTACT_PHONE, email: CONTACT_EMAIL, whatsapp: WHATSAPP_NUMBER, address } = useSettings();
  return (
    <footer className="bg-[#2B1B17] text-slate-300 mt-16 border-t border-slate-800">
      <div className="max-w-7xl mx-auto px-4 lg:px-6 py-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-[2fr_1fr_1fr] gap-8 lg:gap-10">
        {/* Brand & Address */}
        <div className="sm:col-span-2 lg:col-span-1 max-w-md">
          <div className="flex items-center gap-1.5 mb-3">
            <span
              className="text-2xl font-bold text-white tracking-tight"
              style={{ fontFamily: "var(--font-display)" }}
            >
              Khambhati<span className="text-[#E8590C]">Kites</span>
            </span>
            <span className="text-xl">🪁</span>
          </div>
          <p className="text-xs sm:text-sm text-slate-400 leading-relaxed mb-4">
            Khambhat's trusted kite house since 2010. Handcrafted paper patangs, with pure cotton manja and wooden firkis coming soon this season.
          </p>

          <div className="space-y-2 text-xs text-slate-300">
            <div className="flex items-start gap-2">
              <MapPin className="h-4 w-4 text-[#E8590C] shrink-0 mt-0.5" />
              <span>{address}</span>
            </div>
            <div className="flex items-center gap-2">
              <Phone className="h-4 w-4 text-emerald-400 shrink-0" />
              <span>Call / WhatsApp: +91 {CONTACT_PHONE}</span>
            </div>
            <div className="flex items-center gap-2">
              <Mail className="h-4 w-4 text-orange-400 shrink-0" />
              <span>{CONTACT_EMAIL}</span>
            </div>
          </div>
        </div>

        <div>
          <h3 className="text-sm font-bold text-white uppercase tracking-wider mb-3">
            Customer Support
          </h3>
          <ul className="space-y-2 text-xs sm:text-sm">
            <li>
              <Link to="/contact-us" className="hover:text-[#E8590C] transition-colors">
                Contact Us
              </Link>
            </li>
            <li>
              <Link to="/about-us" className="hover:text-[#E8590C] transition-colors">
                About Us
              </Link>
            </li>
            <li>
              <Link to="/wholesale" className="hover:text-[#E8590C] transition-colors">
                Wholesale Kites
              </Link>
            </li>
            <li>
              <Link to="/kite-guide" className="hover:text-[#E8590C] transition-colors">
                Kite Buying Guide
              </Link>
            </li>
            <li>
              <Link to="/faq" className="hover:text-[#E8590C] transition-colors">
                FAQs
              </Link>
            </li>
            <li>
              <Link to="/order-tracking" className="hover:text-[#E8590C] transition-colors">
                Track Your Shipment
              </Link>
            </li>
          </ul>
          <div className="mt-4">
            <a
              href={`https://wa.me/${WHATSAPP_NUMBER}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold transition-colors"
            >
              <MessageCircle className="h-3.5 w-3.5" />
              <span>WhatsApp Us: +91 {CONTACT_PHONE}</span>
            </a>
          </div>
        </div>

        <div>
          <h3 className="text-sm font-bold text-white uppercase tracking-wider mb-3">
            Policies
          </h3>
          <ul className="space-y-2 text-xs sm:text-sm">
            <li>
              <Link to="/shipping-policy" className="hover:text-[#E8590C] transition-colors">
                Shipping & Box Packaging Policy
              </Link>
            </li>
            <li>
              <Link to="/returns-refund-policy" className="hover:text-[#E8590C] transition-colors">
                Returns & Refund Policy
              </Link>
            </li>
            <li>
              <Link to="/terms-conditions" className="hover:text-[#E8590C] transition-colors">
                Terms of Service
              </Link>
            </li>
            <li>
              <Link to="/privacy-policy" className="hover:text-[#E8590C] transition-colors">
                Privacy Policy
              </Link>
            </li>
          </ul>
        </div>
      </div>

      {/* Copyright */}
      <div className="border-t border-slate-800/80 py-4 px-4 text-center text-xs text-slate-500">
        <p className="mb-1.5 text-sm font-semibold text-orange-300">
          <span lang="gu">ફરી પધારજો!</span> <span className="text-slate-400 font-normal">· Visit us again 🪁</span>
        </p>
        <p>© {new Date().getFullYear()} Khambhati Kites. All rights reserved. Handcrafted with pride in Khambhat, Gujarat, India.</p>
      </div>
    </footer>
  );
}
