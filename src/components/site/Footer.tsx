import { CONTACT_EMAIL, CONTACT_PHONE, WHATSAPP_NUMBER } from "@/config";
import { Link } from "@tanstack/react-router";
import { Mail, Phone, MessageCircle, MapPin, ShieldCheck, Truck, CheckCircle2 } from "lucide-react";

export function Footer() {
  return (
    <footer className="bg-[#2B1B17] text-slate-300 mt-16 border-t border-slate-800">
      {/* PatangDori Style Trust Strip */}
      <div className="border-b border-slate-800/80 bg-[#1A100D] py-4 px-4">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-4 text-xs sm:text-[13px] font-medium text-slate-300">
          <div className="flex items-center gap-2">
            <Truck className="h-4 w-4 text-[#E8590C]" />
            <span>Free Shipping Across India (Orders ₹499+)</span>
          </div>
          <div className="flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 text-emerald-400" />
            <span>All Prices Include GST</span>
          </div>
          <div className="flex items-center gap-2">
            <ShieldCheck className="h-4 w-4 text-orange-400" />
            <span>Multi-layer Rigid Safe Packaging</span>
          </div>
          <div className="flex items-center gap-2">
            <MessageCircle className="h-4 w-4 text-emerald-400" />
            <span>Instant WhatsApp Support</span>
          </div>
        </div>
      </div>

      {/* Main Footer Links */}
      <div className="max-w-7xl mx-auto px-4 lg:px-6 py-12 sm:py-14 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-10">
        {/* Brand & Address */}
        <div>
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
            Khambhat's trusted kite house since 2010. Handcrafting tournament-grade pure cotton manja, authentic paper patangs, and seasoned sheesham firkis.
          </p>

          <div className="space-y-2 text-xs text-slate-300">
            <div className="flex items-start gap-2">
              <MapPin className="h-4 w-4 text-[#E8590C] shrink-0 mt-0.5" />
              <span>Workshop: Ghasari Bazaar, Khambhat, Anand District, Gujarat — 388620, India</span>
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

        {/* Kite Flying Thread */}
        <div>
          <h3 className="text-sm font-bold text-white uppercase tracking-wider mb-3">
            Kite Flying Thread (Manja)
          </h3>
          <ul className="space-y-2 text-xs sm:text-sm">
            <li>
              <Link to="/category/$slug" params={{ slug: "manja-threads" }} className="hover:text-[#E8590C] transition-colors">
                6 Cord Manja — Fine Cotton
              </Link>
            </li>
            <li>
              <Link to="/category/$slug" params={{ slug: "manja-threads" }} className="hover:text-[#E8590C] transition-colors">
                9 Cord Manja — Tournament Grade
              </Link>
            </li>
            <li>
              <Link to="/category/$slug" params={{ slug: "manja-threads" }} className="hover:text-[#E8590C] transition-colors">
                12 Cord Manja — Super Sharp
              </Link>
            </li>
            <li>
              <Link to="/category/$slug" params={{ slug: "manja-threads" }} className="hover:text-[#E8590C] transition-colors">
                16 Cord Manja — Extra Tension
              </Link>
            </li>
            <li>
              <Link to="/category/$slug" params={{ slug: "manja-threads" }} className="hover:text-[#E8590C] transition-colors">
                Surati & Bareilly Heritage Manja
              </Link>
            </li>
            <li>
              <Link to="/category/$slug" params={{ slug: "manja-threads" }} className="hover:text-[#E8590C] transition-colors">
                Panda 8400 Cotton Dor
              </Link>
            </li>
          </ul>
        </div>

        {/* Kites (Patang) */}
        <div>
          <h3 className="text-sm font-bold text-white uppercase tracking-wider mb-3">
            Kites (Patang) & Firkis
          </h3>
          <ul className="space-y-2 text-xs sm:text-sm">
            <li>
              <Link to="/category/$slug" params={{ slug: "kites" }} className="hover:text-[#E8590C] transition-colors">
                Pauni Patang (0.75 Tawa)
              </Link>
            </li>
            <li>
              <Link to="/category/$slug" params={{ slug: "kites" }} className="hover:text-[#E8590C] transition-colors">
                Addhi Patang (Half Sheet)
              </Link>
            </li>
            <li>
              <Link to="/category/$slug" params={{ slug: "kites" }} className="hover:text-[#E8590C] transition-colors">
                Starter Pack of 10 Kites
              </Link>
            </li>
            <li>
              <Link to="/category/$slug" params={{ slug: "kites" }} className="hover:text-[#E8590C] transition-colors">
                MultiColor Bana Tournament Kites
              </Link>
            </li>
            <li>
              <Link to="/category/$slug" params={{ slug: "accessories" }} className="hover:text-[#E8590C] transition-colors">
                12 Reel Wooden Charkhis (Firki)
              </Link>
            </li>
            <li>
              <Link to="/category/$slug" params={{ slug: "accessories" }} className="hover:text-[#E8590C] transition-colors">
                Foldable Kite Bags (250 Cap.)
              </Link>
            </li>
          </ul>
        </div>

        {/* Customer Help & Orders */}
        <div>
          <h3 className="text-sm font-bold text-white uppercase tracking-wider mb-3">
            Customer Support & Policies
          </h3>
          <ul className="space-y-2 text-xs sm:text-sm">
            <li>
              <Link to="/order-tracking" className="hover:text-[#E8590C] transition-colors">
                Track Your Shipment
              </Link>
            </li>
            <li>
              <Link to="/wholesale" className="hover:text-[#E8590C] transition-colors">
                Wholesale & Bulk Inquiries
              </Link>
            </li>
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

          <div className="mt-4 pt-3 border-t border-slate-800">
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
      </div>

      {/* Copyright */}
      <div className="border-t border-slate-800/80 py-4 px-4 text-center text-xs text-slate-500">
        <p>© {new Date().getFullYear()} Khambhati Kites. All rights reserved. Handcrafted with pride in Khambhat, Gujarat, India.</p>
      </div>
    </footer>
  );
}
