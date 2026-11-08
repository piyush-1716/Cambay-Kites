import { useEffect, useState, useRef, useCallback } from "react";
import { ChevronLeft, ChevronRight, ArrowRight } from "lucide-react";
import { Link, useNavigate } from "@tanstack/react-router";

const slides = [
  {
    tag: "🎉 Uttarayan 2027 Special",
    headline: "Fly High With Handcrafted Kites",
    subtitle: "500+ authentic paper patangs & designer kites crafted by Gujarat's master artisans.",
    cta: "Shop Kites Collection",
    link: "/category/kites",
    bgClass: "from-[#FF4E27] via-[#FF7A00] to-[#FFA800]",
    accentEmoji: "🪁",
  },
  {
    tag: "🧵 High Performance",
    headline: "Tournament-Grade Manja & Threads",
    subtitle: "Precision 6-cord, 9-cord, 12-cord & 16-cord Surati & Bareilly Manja for champions.",
    cta: "Explore Manja & Spools",
    link: "/category/manja-threads",
    bgClass: "from-[#8B1A1A] via-[#C93312] to-[#E85D04]",
    accentEmoji: "🧵",
  },
  {
    tag: "🎁 Complete Sets",
    headline: "Ready-To-Fly Festival Combo Packs",
    subtitle: "Kites, seasoned manja and wooden firki all in one sturdy package. Zero preparation needed.",
    cta: "Browse Festival Kits",
    link: "/festival-collections",
    bgClass: "from-[#0D5C3A] via-[#1B8A5A] to-[#3BB273]",
    accentEmoji: "✨",
  },
  {
    tag: "🏭 B2B & Bulk Supply",
    headline: "Direct Wholesale & Quantity Discounts",
    subtitle: "Supplying corporate events, retailers, and kite clubs across India with tiered pricing.",
    cta: "Wholesale Inquiry",
    link: "/wholesale",
    bgClass: "from-[#1F2937] via-[#374151] to-[#4B5563]",
    accentEmoji: "📦",
  },
];

export function HeroSlider() {
  const navigate = useNavigate();
  const [i, setI] = useState(0);
  const touchStartX = useRef<number | null>(null);

  const nextSlide = useCallback(() => {
    setI((prev) => (prev + 1) % slides.length);
  }, []);

  const prevSlide = useCallback(() => {
    setI((prev) => (prev - 1 + slides.length) % slides.length);
  }, []);

  useEffect(() => {
    const t = setInterval(nextSlide, 6000);
    return () => clearInterval(t);
  }, [i, nextSlide]);

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current === null) return;
    const diff = touchStartX.current - e.changedTouches[0].clientX;
    if (Math.abs(diff) > 40) {
      if (diff > 0) nextSlide();
      else prevSlide();
    }
    touchStartX.current = null;
  };

  return (
    <section
      className="group relative w-full overflow-hidden select-none"
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
    >
      <div className="relative min-h-[380px] sm:min-h-[440px] md:min-h-[480px] lg:min-h-[520px] w-full">
        {slides.map((s, idx) => (
          <div
            key={idx}
            className={`absolute inset-0 transition-opacity duration-700 ease-in-out bg-gradient-to-r ${s.bgClass} flex items-center ${
              i === idx
                ? "opacity-100 pointer-events-auto z-10"
                : "opacity-0 pointer-events-none z-0"
            }`}
            aria-hidden={i !== idx}
          >
            {/* Pattern Overlay */}
            <div className="absolute inset-0 opacity-10 bg-[radial-gradient(#fff_1px,transparent_1px)] [background-size:16px_16px]" />

            <div className="max-w-7xl mx-auto px-6 sm:px-10 lg:px-16 py-12 w-full grid grid-cols-1 md:grid-cols-12 gap-8 items-center relative z-10 text-white">
              <div className="md:col-span-8 lg:col-span-7 space-y-4 sm:space-y-6">
                <span className="inline-block text-xs sm:text-sm font-semibold tracking-wider uppercase px-3.5 py-1.5 rounded-full bg-white/20 backdrop-blur-md border border-white/25">
                  {s.tag}
                </span>

                <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-bold font-display tracking-tight leading-tight drop-shadow-sm">
                  {s.headline}
                </h1>

                <p className="text-sm sm:text-base md:text-lg text-white/90 max-w-xl leading-relaxed">
                  {s.subtitle}
                </p>

                <div className="pt-2 flex flex-wrap gap-4">
                  <Link
                    to={s.link}
                    className="inline-flex items-center gap-2.5 px-6 py-3.5 rounded-full bg-white text-gray-900 font-semibold text-sm hover:bg-white/90 shadow-lg hover:shadow-xl transition-all transform hover:-translate-y-0.5 active:translate-y-0"
                  >
                    <span>{s.cta}</span>
                    <ArrowRight className="h-4 w-4 text-primary" />
                  </Link>

                  <Link
                    to="/wholesale"
                    className="inline-flex items-center gap-2 px-5 py-3.5 rounded-full bg-black/20 hover:bg-black/30 border border-white/30 text-white font-medium text-sm transition-colors"
                  >
                    Bulk Orders
                  </Link>
                </div>
              </div>

              {/* Graphic element */}
              <div className="hidden md:flex md:col-span-4 lg:col-span-5 items-center justify-center">
                <div className="w-56 h-56 lg:w-72 lg:h-72 rounded-full bg-white/10 backdrop-blur-xl border border-white/20 flex items-center justify-center shadow-2xl relative animate-pulse">
                  <span className="text-7xl lg:text-9xl drop-shadow-2xl select-none">{s.accentEmoji}</span>
                  <div className="absolute -top-3 -right-3 px-3 py-1 bg-yellow-400 text-black text-xs font-bold rounded-full shadow-md">
                    GENUINE
                  </div>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Nav Arrows */}
      <button
        onClick={prevSlide}
        className="absolute left-3 sm:left-6 top-1/2 -translate-y-1/2 z-20 w-10 h-10 sm:w-12 sm:h-12 flex items-center justify-center rounded-full bg-black/30 hover:bg-black/50 text-white backdrop-blur-md border border-white/20 transition-all opacity-80 hover:opacity-100"
        aria-label="Previous slide"
      >
        <ChevronLeft className="h-5 w-5 sm:h-6 sm:w-6" />
      </button>

      <button
        onClick={nextSlide}
        className="absolute right-3 sm:right-6 top-1/2 -translate-y-1/2 z-20 w-10 h-10 sm:w-12 sm:h-12 flex items-center justify-center rounded-full bg-black/30 hover:bg-black/50 text-white backdrop-blur-md border border-white/20 transition-all opacity-80 hover:opacity-100"
        aria-label="Next slide"
      >
        <ChevronRight className="h-5 w-5 sm:h-6 sm:w-6" />
      </button>

      {/* Dots */}
      <div className="absolute bottom-4 sm:bottom-6 left-1/2 -translate-x-1/2 z-20 flex items-center gap-2 bg-black/30 backdrop-blur-md px-3.5 py-1.5 rounded-full border border-white/20">
        {slides.map((_, idx) => (
          <button
            key={idx}
            onClick={() => setI(idx)}
            className="h-2 rounded-full transition-all duration-300"
            style={{
              width: i === idx ? "1.75rem" : "0.5rem",
              backgroundColor: i === idx ? "#FFF" : "rgba(255, 255, 255, 0.45)",
            }}
            aria-label={`Slide ${idx + 1}`}
          />
        ))}
      </div>
    </section>
  );
}
