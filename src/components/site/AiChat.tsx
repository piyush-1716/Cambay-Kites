import { CONTACT_EMAIL, CONTACT_PHONE, WHATSAPP_NUMBER } from "@/config";
import { useState } from "react";
import { MessageCircle, X, Mail, MessageSquare } from "lucide-react";

export function AiChat() {
  const [open, setOpen] = useState(false);

  const whatsappUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
    "Hi! I have an inquiry about Cambay Kites & Manja. 🪁"
  )}`;
  const mailtoUrl = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(
    "Inquiry – Cambay Kites"
  )}&body=${encodeURIComponent("Hi Cambay Kites team,\n\nI would like to know more about your kites and wholesale options.\n\nThank you!")}`;

  return (
    <>
      {/* Contact popup */}
      <div
        className={`fixed bottom-24 right-4 sm:right-6 z-50 w-[calc(100vw-2rem)] sm:w-80 transition-all duration-300 origin-bottom-right ${
          open ? "scale-100 opacity-100 pointer-events-auto" : "scale-90 opacity-0 pointer-events-none"
        }`}
      >
        <div className="bg-card border border-border rounded-2xl shadow-2xl flex flex-col overflow-hidden">
          {/* Header */}
          <div className="px-4 py-3 flex items-center justify-between flex-shrink-0 bg-primary text-primary-foreground">
            <div className="flex items-center gap-2">
              <span className="text-xl">🪁</span>
              <div>
                <p className="font-semibold text-sm leading-none">Cambay Kites Help</p>
                <p className="text-[10px] opacity-90 mt-0.5">Festival & Wholesale Desk</p>
              </div>
            </div>
            <button
              onClick={() => setOpen(false)}
              className="p-1 rounded-full transition-colors hover:bg-white/20"
              aria-label="Close"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {/* Body */}
          <div className="p-5 space-y-4">
            <div className="rounded-xl px-4 py-3 text-sm leading-relaxed bg-secondary text-foreground">
              <p className="font-semibold mb-1">Direct Flying & Sourcing Support</p>
              <p className="opacity-80 text-xs">
                Need guidance on kite sizes, Manja cord ratings, or bulk event orders? Chat with our team directly.
              </p>
            </div>

            {/* WhatsApp */}
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-3 p-3 rounded-xl border border-border hover:border-[#25D366] bg-card hover:bg-secondary/40 transition group"
            >
              <div className="h-9 w-9 rounded-full bg-[#25D366]/15 flex items-center justify-center shrink-0 text-[#25D366]">
                <MessageSquare className="h-4 w-4" />
              </div>
              <div className="text-left">
                <p className="text-xs font-semibold text-foreground group-hover:text-[#25D366] transition">Chat on WhatsApp</p>
                <p className="text-[10px] text-muted-foreground">+91 {CONTACT_PHONE}</p>
              </div>
            </a>

            {/* Email */}
            <a
              href={mailtoUrl}
              className="flex items-center gap-3 p-3 rounded-xl border border-border hover:border-primary bg-card hover:bg-secondary/40 transition group"
            >
              <div className="h-9 w-9 rounded-full bg-primary/10 flex items-center justify-center shrink-0 text-primary">
                <Mail className="h-4 w-4" />
              </div>
              <div className="text-left">
                <p className="text-xs font-semibold text-foreground group-hover:text-primary transition">Email Our Desk</p>
                <p className="text-[10px] text-muted-foreground">{CONTACT_EMAIL}</p>
              </div>
            </a>
          </div>
        </div>
      </div>
    </>
  );
}
