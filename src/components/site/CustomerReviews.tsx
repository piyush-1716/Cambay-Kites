import { useCallback, useEffect, useState } from "react";
import useEmblaCarousel from "embla-carousel-react";
import { ChevronLeft, ChevronRight, Star, CheckCircle } from "lucide-react";
import { useScrollReveal } from "@/hooks/useScrollReveal";
import { fetchReviews, type ApiReview } from "@/services/api";

// Same reviews as product pages (added in Admin → Reviews), in the admin's chosen order.
export function CustomerReviews() {
  const { ref, isVisible } = useScrollReveal();
  const [reviews, setReviews] = useState<ApiReview[]>([]);

  useEffect(() => {
    fetchReviews(undefined, 1, 12).then((r) => r.data && setReviews(r.data.reviews ?? []));
  }, []);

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
    const onInit = () => { setScrollSnaps(emblaApi.scrollSnapList()); onSelect(); };
    emblaApi.on("select", onSelect);
    emblaApi.on("reInit", onInit); // slides arrive after the fetch
    onSelect();

    return () => {
      emblaApi.off("select", onSelect);
      emblaApi.off("reInit", onInit);
    };
  }, [emblaApi]);

  if (!reviews.length) return null;

  return (
    <section className="bg-secondary/40 py-10 sm:py-14">
      <div
        ref={ref}
        className={`max-w-7xl mx-auto px-4 lg:px-6 will-change-transform transition-all duration-700 ease-out ${
          isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"
        }`}
      >
        {/* Header */}
        <div className="text-center mb-6 sm:mb-8">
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
                  key={review.id}
                  className="flex-[0_0_100%] min-w-0 sm:flex-[0_0_calc(50%-12px)] lg:flex-[0_0_calc(33.333%-16px)]"
                >
                  <div className="bg-card rounded-2xl border border-border p-5 h-full flex flex-col justify-between relative shadow-sm">
                    {/* Top primary accent stripe */}
                    <div className="absolute top-0 left-0 right-0 h-1 bg-primary rounded-t-2xl" />

                    <div>
                      {/* Stars */}
                      <div className="flex gap-1 mb-3 mt-1">
                        {Array.from({ length: review.rating }).map((_, idx) => (
                          <Star
                            key={idx}
                            className="h-4 w-4 fill-amber-400 text-amber-400"
                          />
                        ))}
                      </div>

                      {review.title && (
                        <p className="font-semibold text-foreground mb-1.5">{review.title}</p>
                      )}
                      {review.body && (
                        <p className="text-foreground/85 text-sm sm:text-base leading-relaxed mb-4 line-clamp-5">
                          &ldquo;{review.body}&rdquo;
                        </p>
                      )}
                    </div>

                    {/* Customer info */}
                    <div>
                      <p className="font-bold text-foreground">
                        {review.reviewer_name}
                      </p>
                      {review.verified && (
                        <span className="inline-flex items-center gap-1 mt-2 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-100 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400">
                          <CheckCircle className="h-3 w-3" />
                          Verified Buyer
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Dot indicators */}
        <div className="flex justify-center gap-2 mt-5">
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
