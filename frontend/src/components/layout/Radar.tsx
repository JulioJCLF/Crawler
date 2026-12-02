"use client";

import { useEffect, useRef, useState } from "react";
import { Product } from "@/types";
import { ProductCard } from "@/components/ProductCard";
import { ChevronDown, ChevronLeft, ChevronRight } from "lucide-react";

export function Radar({ products }: { products: Product[] }) {
  const [isOpen, setIsOpen] = useState(true);
  const trackRef = useRef<HTMLDivElement>(null);
  const pausedRef = useRef(false);

  // Pegamos apenas produtos que tiveram mudança recente ou são novos
  const highlights = products.filter(p => p.changeType === "new" || p.changeType === "restock").slice(0, 10);

  // Passa sozinho: avança um card a cada 4s, pausa com mouse/dedo/foco em cima e volta ao início no fim.
  useEffect(() => {
    if (!isOpen || highlights.length < 2) return;
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;
    const timer = setInterval(() => {
      const track = trackRef.current;
      if (!track || pausedRef.current) return;
      const atEnd = track.scrollLeft + track.clientWidth >= track.scrollWidth - 4;
      const step = (track.firstElementChild as HTMLElement | null)?.offsetWidth ?? track.clientWidth;
      if (atEnd) track.scrollTo({ left: 0, behavior: "smooth" });
      else track.scrollBy({ left: step + 24, behavior: "smooth" });
    }, 4000);
    return () => clearInterval(timer);
  }, [isOpen, highlights.length]);

  if (highlights.length === 0) return null;

  const scrollBy = (direction: 1 | -1) => {
    const track = trackRef.current;
    if (track) track.scrollBy({ left: direction * track.clientWidth * 0.8, behavior: "smooth" });
  };

  return (
    <section className="mb-12">
      <div className="flex items-baseline justify-between gap-4 mb-5">
        <button
          type="button"
          onClick={() => setIsOpen(!isOpen)}
          aria-expanded={isOpen}
          className="flex items-baseline gap-3 cursor-pointer group text-left"
        >
          <h2 className="text-3xl md:text-4xl font-medium tracking-[-0.02em] text-foreground">Novidades</h2>
          <span className="text-[13px] text-muted-foreground">{highlights.length} nas últimas 24h</span>
          <ChevronDown
            className={`w-4 h-4 self-center text-muted-foreground group-hover:text-foreground transition-transform ${isOpen ? "" : "-rotate-90"}`}
          />
        </button>

        {isOpen && (
          <div className="hidden sm:flex gap-1.5">
            <button
              type="button"
              onClick={() => scrollBy(-1)}
              aria-label="Novidades anteriores"
              className="p-2 rounded-sm border border-border text-muted-foreground hover:text-khaki hover:border-khaki transition-colors cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => scrollBy(1)}
              aria-label="Próximas novidades"
              className="p-2 rounded-sm border border-border text-muted-foreground hover:text-khaki hover:border-khaki transition-colors cursor-pointer"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>

      {isOpen && (
        <div
          ref={trackRef}
          onPointerEnter={() => (pausedRef.current = true)}
          onPointerLeave={() => (pausedRef.current = false)}
          onFocus={() => (pausedRef.current = true)}
          onBlur={() => (pausedRef.current = false)}
          className="flex gap-6 overflow-x-auto pb-2 scrollbar-hide snap-x snap-mandatory">
          {highlights.map(product => (
            <div key={product.id} className="snap-start flex-none w-[260px] md:w-[300px]">
              <ProductCard product={product} />
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
