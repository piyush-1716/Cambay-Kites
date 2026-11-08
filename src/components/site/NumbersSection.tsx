import { useEffect, useRef, useState } from "react";
import { useScrollReveal } from "@/hooks/useScrollReveal";

const stats = [
  { target: 15, suffix: "+", label: "Years of Crafting" },
  { target: 500, suffix: "+", label: "Kite & Spool Designs" },
  { target: 50000, suffix: "+", label: "Kites Flown Nationwide" },
  { target: 99, suffix: "%", label: "Safe Delivery Rate" },
] as const;

function easeOutQuart(t: number): number {
  return 1 - Math.pow(1 - t, 4);
}

function useCountUp(target: number, shouldStart: boolean, duration = 2000) {
  const [value, setValue] = useState(0);
  const hasAnimated = useRef(false);

  useEffect(() => {
    if (!shouldStart || hasAnimated.current) return;
    hasAnimated.current = true;

    let startTime: number | null = null;
    let rafId: number;

    const animate = (timestamp: number) => {
      if (startTime === null) startTime = timestamp;
      const elapsed = timestamp - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const easedProgress = easeOutQuart(progress);

      setValue(Math.round(easedProgress * target));

      if (progress < 1) {
        rafId = requestAnimationFrame(animate);
      }
    };

    rafId = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(rafId);
  }, [shouldStart, target, duration]);

  return value;
}

function StatBlock({
  target,
  suffix,
  label,
  isVisible,
}: {
  target: number;
  suffix: string;
  label: string;
  isVisible: boolean;
}) {
  const count = useCountUp(target, isVisible);

  return (
    <div className="text-center p-4">
      <p className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-display font-bold leading-tight text-primary">
        {count.toLocaleString()}
        {suffix}
      </p>
      <div className="w-10 h-1 mx-auto mt-3 mb-2 rounded-full bg-amber-500" />
      <p className="text-sm sm:text-base font-medium text-muted-foreground mt-2">
        {label}
      </p>
    </div>
  );
}

export function NumbersSection() {
  const { ref, isVisible } = useScrollReveal();

  return (
    <section className="bg-card py-14 sm:py-20 border-y border-border">
      <div
        ref={ref}
        className={`max-w-7xl mx-auto px-4 lg:px-6 will-change-transform transition-all duration-700 ease-out ${
          isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"
        }`}
      >
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6 sm:gap-8 md:gap-10">
          {stats.map((stat) => (
            <StatBlock
              key={stat.label}
              target={stat.target}
              suffix={stat.suffix}
              label={stat.label}
              isVisible={isVisible}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
