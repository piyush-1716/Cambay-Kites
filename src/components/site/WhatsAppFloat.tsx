import { useSettings } from "@/lib/settings";
import { useCart } from "@/lib/cart";
import { MessageCircle } from "lucide-react";

export function WhatsAppFloat() {
  const { whatsapp: WHATSAPP_NUMBER } = useSettings();
  const { count } = useCart();
  const message = encodeURIComponent("Hi Khambhati Kites! I'd like to inquire about your kites, manja and wholesale deals.");
  const href = `https://wa.me/${WHATSAPP_NUMBER}?text=${message}`;

  return (
    <aside aria-label="Quick WhatsApp support" className={`fixed right-6 z-30 ${count ? "bottom-24" : "bottom-6"}`}>
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Chat with us on WhatsApp"
        className="group flex items-center gap-2.5 bg-[#25D366] hover:bg-[#20ba59] text-white px-4 py-3 rounded-full shadow-2xl hover:shadow-[#25D366]/40 transition-all duration-300 transform hover:scale-105 active:scale-95"
      >
        <MessageCircle className="h-6 w-6 fill-current" />
        <span className="hidden sm:inline-block text-xs sm:text-sm font-semibold tracking-wide">
          WhatsApp Inquiry
        </span>
      </a>
    </aside>
  );
}

