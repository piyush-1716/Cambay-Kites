import { Link } from "@tanstack/react-router";
import { useScrollReveal } from "@/hooks/useScrollReveal";
import { ArrowRight, Sparkles } from "lucide-react";

export function OurStory() {
  const { ref, isVisible } = useScrollReveal();

  return (
    <section className="bg-secondary/40 py-14 sm:py-20">
      <div className="max-w-7xl mx-auto px-4 lg:px-6">
        <div
          ref={ref}
          className="grid md:grid-cols-2 gap-10 lg:gap-16 items-center"
        >
          {/* Left side — visual illustration / festive panel */}
          <div
            className="relative transition-all duration-700 ease-out will-change-transform"
            style={{
              opacity: isVisible ? 1 : 0,
              transform: isVisible ? "translateX(0)" : "translateX(-40px)",
            }}
          >
            <div className="aspect-[4/3] rounded-3xl bg-gradient-to-tr from-amber-600 via-orange-500 to-red-600 p-8 sm:p-12 text-white flex flex-col justify-between shadow-xl relative overflow-hidden">
              <div className="absolute right-4 bottom-4 text-8xl sm:text-9xl opacity-20 select-none">
                🪁
              </div>
              <div>
                <span className="px-3 py-1 rounded-full bg-white/20 text-xs font-semibold uppercase tracking-wider backdrop-blur-md">
                  Heritage of Cambay (Khambhat)
                </span>
                <h3 className="text-2xl sm:text-3xl font-bold font-display mt-4 leading-snug">
                  Preserving Gujarat's Kite Craft Since 2010
                </h3>
              </div>
              <p className="text-xs sm:text-sm text-white/90 max-w-sm">
                Each kite balances decades of ancestral techniques with modern precision paper and spine geometry.
              </p>
            </div>
          </div>

          {/* Right side — story text */}
          <div
            className="transition-all duration-700 ease-out will-change-transform"
            style={{
              opacity: isVisible ? 1 : 0,
              transform: isVisible ? "translateX(0)" : "translateX(40px)",
            }}
          >
            <div className="flex items-center gap-2 text-primary font-bold text-xs sm:text-sm uppercase tracking-[0.25em] mb-2">
              <Sparkles className="h-4 w-4" />
              <span>Our Heritage</span>
            </div>
            <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold font-display mb-6 leading-tight text-foreground">
              Born from the Skies of Khambhat
            </h2>

            <p className="text-sm sm:text-base leading-relaxed text-muted-foreground mb-4">
              Khambhat (Cambay), Gujarat is universally celebrated for its vibrant artisan communities. For generations, the skyline during Makar Sankranti has been transformed by the dance of colorful fighter kites and the thrill of cut-and-thrust battles.
            </p>
            <p className="text-sm sm:text-base leading-relaxed text-muted-foreground mb-8">
              Cambay Kites was established to bridge this legendary artisan craft directly to kite flyers across India. We eliminate middlemen, ensuring craftsmen receive fair value while flyers receive authentic, tested kites and tournament-ready manja right at their doorstep.
            </p>

            <Link
              to="/about-us"
              className="inline-flex items-center justify-center gap-2 rounded-full px-6 py-3 text-sm sm:text-base font-semibold border-2 border-primary text-primary hover:bg-primary hover:text-primary-foreground transition-all duration-300"
            >
              <span>Read Full Story</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
