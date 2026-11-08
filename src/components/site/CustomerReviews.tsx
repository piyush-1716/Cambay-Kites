import { useCallback, useEffect, useState } from "react";
import useEmblaCarousel from "embla-carousel-react";
import { ChevronLeft, ChevronRight, Star, CheckCircle } from "lucide-react";
import { useScrollReveal } from "@/hooks/useScrollReveal";

const reviews = [
  {
    rating: 5,
    text: "The 12-cord Surati manja was razor sharp and perfectly balanced. Won all our neighbourhood kite battles on Uttarayan!",
    name: "Rahul Shah",
    city: "Ahmedabad, Gujarat",
    date: "Jan 2026",
  },
  {
    rating: 5,
    text: "Ordered 50 traditional Addhi kites for our Makar Sankranti family gathering. Arrived in pristine box packaging without a single bend.",
    name: "Pooja Trivedi",
    city: "Surat, Gujarat",
    date: "Jan 2026",
  },
  {
    rating: 5,
    text: "Exceptional wholesale service. Fast dispatch to Mumbai and the wooden firkis were solid, smooth-turning and pre-loaded properly.",
    name: "Vikram Malhotra",
    city: "Mumbai, Maharashtra",
    date: "Dec 2025",
  },
  {
    rating: 5,
    text: "The Ready-To-Fly combo kit had everything. My kids were flying within 10 minutes of unboxing. Best festival purchase this year.",
    name: "Amit Joshi",
    city: "Jaipur, Rajasthan",
    date: "Jan 2026",
  },
  {
    rating: 5,
    text: "Authentic Bareilly thread with deep glass glazing. Authentic craftsmanship that is hard to find in local commercial shops now.",
    name: "Harshil Patel",
    city: "Vadodara, Gujarat",
    date: "Jan 2026",
  },
  {
    rating: 5,
    text: "Outstanding customer support on WhatsApp. They guided me through choosing cord strengths for windy terrace conditions.",
    name: "Sneha Sen",
    city: "Delhi NCR",
    date: "Nov 2025",
  },
] as const;

export function CustomerReviews() {
  const { ref, isVisible } = useScrollReveal();

  const [emblaRef, emblaApi] = useEmblaCarousel({
    align: "start",
    loop: true,
    slidesToScroll: 1,
  });

  const [selectedIndex, setSelectedIndex] = useState(0);
  const [scrollSnaps, setScrollSnaps] = useState<number[]>([]);

  const scrollPrev = useCallback(() => emblaApi?.scrollPrev(), [emblaApi]);
  const scrollNext = useCallback(() => emblaApi?.scrollNext(), [emblaApi]);
  const scrollTo = useCallback(
    (index: number) => emblaApi?.scrollTo(index),
    [emblaApi],
  );

  useEffect(() => {
    if (!emblaApi) return;

    const onSelect = () => setSelectedIndex(emblaApi.selectedScrollSnap());
    setScrollSnaps(emblaApi.scrollSnapList());
    emblaApi.on("select", onSelect);
    onSelect();

    return () => {
      emblaApi.off("select", onSelect);
    };
  }, [emblaApi]);

  return (
    <section className="bg-secondary/40 py-14 sm:py-20">
      <div
        ref={ref}
        className={`max-w-7xl mx-auto px-4 lg:px-6 will-change-transform transition-all duration-700 ease-out ${
          isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"
        }`}
      >
        {/* Header */}
        <div className="text-center mb-10 sm:mb-12">
          <p className="text-xs sm:text-sm uppercase tracking-[0.25em] text-primary font-bold mb-2">
            Flyer Experiences
          </p>
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold font-display text-foreground">
            Trusted by Thousands Across India
          </h2>
        </div>

        {/* Carousel */}
        <div className="relative">
          {/* Arrows */}
          <button
            onClick={scrollPrev}
            className="absolute left-1 sm:-left-4 top-1/2 -translate-y-1/2 z-10 rounded-full p-2.5 min-h-[44px] min-w-[44px] flex items-center justify-center bg-card shadow-lg hover:bg-secondary transition-colors text-foreground border border-border"
            aria-label="Previous review"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>
          <button
            onClick={scrollNext}
            className="absolute right-1 sm:-right-4 top-1/2 -translate-y-1/2 z-10 rounded-full p-2.5 min-h-[44px] min-w-[44px] flex items-center justify-center bg-card shadow-lg hover:bg-secondary transition-colors text-foreground border border-border"
            aria-label="Next review"
          >
            <ChevronRight className="h-5 w-5" />
          </button>

          {/* Embla viewport */}
          <div className="overflow-hidden mx-8 sm:mx-10" ref={emblaRef}>
            <div className="flex gap-4 sm:gap-6">
              {reviews.map((review) => (
                <div
                  key={review.name}
                  className="flex-[0_0_100%] min-w-0 sm:flex-[0_0_calc(50%-12px)] lg:flex-[0_0_calc(33.333%-16px)]"
                >
                  <div className="bg-card rounded-2xl border border-border p-6 h-full flex flex-col justify-between relative shadow-sm">
                    {/* Top primary accent stripe */}
                    <div className="absolute top-0 left-0 right-0 h-1 bg-primary rounded-t-2xl" />

                    <div>
                      {/* Stars */}
                      <div className="flex gap-1 mb-4 mt-2">
                        {Array.from({ length: review.rating }).map((_, idx) => (
                          <Star
                            key={idx}
                            className="h-4 w-4 fill-amber-400 text-amber-400"
                          />
                        ))}
                      </div>

                      {/* Review text */}
                      <p className="text-foreground text-sm sm:text-base leading-relaxed mb-6">
                        &ldquo;{review.text}&rdquo;
                      </p>
                    </div>

                    {/* Customer info */}
                    <div>
                      <p className="font-bold text-foreground">
                        {review.name}
                      </p>
                      <p className="text-muted-foreground text-xs sm:text-sm">
                        {review.city}
                      </p>
                      <div className="flex items-center gap-3 mt-3">
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-100 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400">
                          <CheckCircle className="h-3 w-3" />
                          Verified Buyer
                        </span>
                        <span className="text-muted-foreground text-xs">
                          {review.date}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Dot indicators */}
        <div className="flex justify-center gap-2 mt-8">
          {scrollSnaps.map((_, idx) => (
            <button
              key={idx}
              onClick={() => scrollTo(idx)}
              className="h-2 rounded-full transition-all duration-300"
              style={{
                width: selectedIndex === idx ? "2rem" : "0.5rem",
                backgroundColor:
                  selectedIndex === idx ? "var(--color-primary)" : "var(--color-border)",
              }}
              aria-label={`Go to slide ${idx + 1}`}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
