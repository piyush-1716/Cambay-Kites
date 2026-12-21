import { useState } from "react";
import { ChevronDown } from "lucide-react";

const faqs = [
  {
    q: "Is 9 cord stronger than 6 cord manjha?",
    a: "Yes. Cord count is the number of fine cotton strands twisted together into the core thread. 9-cord is thicker, has higher tensile strength, and takes significantly more wind pull than 6-cord. Most casual flyers prefer 6-cord for easy release, while competitive tournament flyers use 9 or 12-cord.",
  },
  {
    q: "How do you package kites so they don't get creased or torn in transit?",
    a: "Kites cannot be shipped in regular soft parcel bags. Every Khambhati Kites order is carefully layered between rigid multi-ply corrugated stiffeners inside a reinforced heavy-duty box or rigid shipping tube. They arrive as crisp, flat, and fly-ready as they were in the Khambhat workshop.",
  },
  {
    q: "Why do you never sell Chinese nylon manja?",
    a: "Chinese manja is made of non-biodegradable synthetic nylon and metallic wire compounds that are both illegal and dangerous to humans and birds. We strictly sell 100% legal, pure cotton thread coated with traditional organic rice-starch, natural adhesives, and micro-refined glass powder.",
  },
  {
    q: "What is the difference between Addhi and Pauni kites?",
    a: "Addhi (half-sheet, ~18×18 inches) is lightweight, extremely responsive, and ideal for quick turns and light to moderate winds. Pauni (0.75 tawa, ~22×22 inches) is the universal tournament standard across Gujarat — it provides greater pull, sky presence, and stability in heavier afternoon winds.",
  },
  {
    q: "Do you ship across India, and how long does delivery take?",
    a: "Yes, we ship to all pin codes across India with free shipping on orders above ₹499. Orders are packed and dispatched within 24 hours. Metro deliveries typically arrive in 2–4 business days, and other regions within 4–6 business days.",
  },
];

export function KiteGuide() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <section className="bg-white py-12 sm:py-16 border-t border-slate-200">
      <div className="max-w-4xl mx-auto px-4 lg:px-6">
        <div className="text-center mb-10">
          <h2
            className="text-2xl sm:text-3xl font-bold text-[#2B1B17]"
            style={{ fontFamily: "var(--font-display)" }}
          >
            Questions flyers ask
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Straight answers, no sales talk
          </p>
        </div>

        <div className="divide-y divide-slate-200 border-y border-slate-200">
          {faqs.map((faq, idx) => {
            const isOpen = openIndex === idx;
            return (
              <div key={faq.q} className="py-4 sm:py-5">
                <button
                  onClick={() => setOpenIndex(isOpen ? null : idx)}
                  className="w-full flex items-center justify-between gap-4 text-left group"
                >
                  <h3 className="text-sm sm:text-base font-bold text-[#2B1B17] group-hover:text-[#E8590C] transition-colors">
                    {faq.q}
                  </h3>
                  <ChevronDown
                    className={`h-5 w-5 text-slate-400 group-hover:text-[#E8590C] transition-transform duration-200 shrink-0 ${isOpen ? "rotate-180 text-[#E8590C]" : ""
                      }`}
                  />
                </button>
                {isOpen && (
                  <p className="mt-3 text-xs sm:text-sm text-slate-600 leading-relaxed pr-6">
                    {faq.a}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
