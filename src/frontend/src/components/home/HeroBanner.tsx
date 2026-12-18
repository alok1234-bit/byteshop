import { Button } from "@/components/ui/button";
import { Link } from "@tanstack/react-router";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useCallback, useEffect, useState } from "react";

interface Slide {
  id: string;
  badge: string;
  heading: string;
  subheading: string;
  cta: string;
  ctaCategory: string;
  gradient: string;
  accentColor: string;
}

const SLIDES: Slide[] = [
  {
    id: "slide-1",
    badge: "New Season Drop",
    heading: "Premium Tech,\nRedefined.",
    subheading:
      "Experience cutting-edge electronics crafted for those who demand the best. Unbox the future today.",
    cta: "Shop Electronics",
    ctaCategory: "electronics",
    gradient:
      "from-[oklch(0.067_0_0)] via-[oklch(0.12_0.08_265)] to-[oklch(0.24_0.15_265)]",
    accentColor: "text-primary",
  },
  {
    id: "slide-2",
    badge: "Limited Time Offer",
    heading: "Style That\nMoves You.",
    subheading:
      "Explore our curated clothing & fashion collection — where modern cuts meet timeless quality.",
    cta: "Explore Fashion",
    ctaCategory: "clothing",
    gradient:
      "from-[oklch(0.067_0_0)] via-[oklch(0.12_0.08_265)] to-[oklch(0.24_0.15_265)]",
    accentColor: "text-primary",
  },
  {
    id: "slide-3",
    badge: "Home Upgrade",
    heading: "Your Space,\nElevated.",
    subheading:
      "Transform every room with furniture and gadgets designed for modern living. Quality you can feel.",
    cta: "Shop Home",
    ctaCategory: "home-garden",
    gradient:
      "from-[oklch(0.067_0_0)] via-[oklch(0.12_0.08_265)] to-[oklch(0.24_0.15_265)]",
    accentColor: "text-primary",
  },
];

export function HeroBanner() {
  const [current, setCurrent] = useState(0);
  const [isAnimating, setIsAnimating] = useState(false);

  const goTo = useCallback(
    (index: number) => {
      if (isAnimating) return;
      setIsAnimating(true);
      setCurrent(index);
      setTimeout(() => setIsAnimating(false), 150);
    },
    [isAnimating],
  );

  const prev = useCallback(
    () => goTo((current - 1 + SLIDES.length) % SLIDES.length),
    [current, goTo],
  );
  const next = useCallback(
    () => goTo((current + 1) % SLIDES.length),
    [current, goTo],
  );

  useEffect(() => {
    const id = setInterval(() => {
      setCurrent((c) => (c + 1) % SLIDES.length);
    }, 5000);
    return () => clearInterval(id);
  }, []);

  const slide = SLIDES[current];

  return (
    <section
      className="relative w-full overflow-hidden rounded-2xl"
      style={{ minHeight: "420px" }}
      aria-label="Promotional hero banner"
      data-ocid="hero.section"
    >
      {/* Background image with overlay */}
      <div className="absolute inset-0">
        <img
          src="/assets/generated/hero-banner.dim_1600x600.jpg"
          alt=""
          className="w-full h-full object-cover"
          aria-hidden="true"
        />
        <div
          className={`absolute inset-0 bg-gradient-to-r ${slide.gradient} opacity-90 transition-all duration-150`}
        />
      </div>

      {/* Content */}
      <div className="relative z-10 flex flex-col justify-center h-full px-8 md:px-16 py-12 md:py-20 max-w-3xl">
        {/* Badge */}
        <span
          className={`inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-widest mb-4 ${slide.accentColor} transition-all duration-150`}
        >
          <span className="w-6 h-px bg-current" />
          {slide.badge}
        </span>

        {/* Heading */}
        <h1 className="font-display text-4xl md:text-6xl font-bold text-foreground leading-tight mb-4 transition-all duration-150 whitespace-pre-line">
          {slide.heading}
        </h1>

        {/* Subheading */}
        <p className="text-muted-foreground text-base md:text-lg max-w-xl mb-8 leading-relaxed transition-all duration-150">
          {slide.subheading}
        </p>

        {/* CTA buttons */}
        <div className="flex flex-wrap gap-3">
          <Button
            asChild
            size="lg"
            className="font-semibold shadow-lg shadow-primary/20 hover:shadow-primary/40 transition-all duration-150"
            data-ocid="hero.primary_button"
          >
            <Link to="/products" search={{ category: slide.ctaCategory }}>
              {slide.cta}
            </Link>
          </Button>
          <Button
            asChild
            variant="outline"
            size="lg"
            className="border-border/60 hover:border-primary/60 transition-all duration-150"
            data-ocid="hero.secondary_button"
          >
            <Link to="/products">Browse All</Link>
          </Button>
        </div>
      </div>

      {/* Navigation arrows */}
      <button
        type="button"
        onClick={prev}
        className="absolute left-4 top-1/2 -translate-y-1/2 z-20 w-10 h-10 rounded-full bg-card/70 border border-border/50 flex items-center justify-center text-foreground hover:bg-card hover:border-primary/50 transition-smooth"
        aria-label="Previous slide"
        data-ocid="hero.prev_button"
      >
        <ChevronLeft className="w-5 h-5" />
      </button>
      <button
        type="button"
        onClick={next}
        className="absolute right-4 top-1/2 -translate-y-1/2 z-20 w-10 h-10 rounded-full bg-card/70 border border-border/50 flex items-center justify-center text-foreground hover:bg-card hover:border-primary/50 transition-smooth"
        aria-label="Next slide"
        data-ocid="hero.next_button"
      >
        <ChevronRight className="w-5 h-5" />
      </button>

      {/* Dot indicators */}
      <div
        className="absolute bottom-5 left-1/2 -translate-x-1/2 z-20 flex gap-2"
        role="tablist"
        aria-label="Slide indicators"
      >
        {SLIDES.map((s, i) => (
          <button
            key={s.id}
            type="button"
            role="tab"
            aria-selected={i === current}
            aria-label={`Go to slide ${i + 1}`}
            onClick={() => goTo(i)}
            className={`rounded-full transition-all duration-150 ${
              i === current
                ? "w-6 h-2 bg-primary"
                : "w-2 h-2 bg-foreground/30 hover:bg-foreground/50"
            }`}
            data-ocid={`hero.indicator.${i + 1}`}
          />
        ))}
      </div>
    </section>
  );
}
