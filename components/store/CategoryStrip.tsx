"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import { STORE_CATEGORIES } from "@/lib/store/categories";
import { GarmentTile } from "./Garment";

export function CategoryStrip() {
  const stripRef = useRef<HTMLDivElement>(null);
  const hoverRef = useRef(false);
  const holdUntilRef = useRef(0);
  const posRef = useRef(0);
  const lastRef = useRef(0);

  useEffect(() => {
    const strip = stripRef.current;
    if (!strip) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (reduce.matches) return;

    let frame = 0;
    let prev = 0;
    const tick = (now: number) => {
      const dt = Math.min(now - prev, 50);
      prev = now;
      const first = strip.children[0] as HTMLElement | undefined;
      const second = strip.children[STORE_CATEGORIES.length] as HTMLElement | undefined;
      const width = first && second ? second.offsetLeft - first.offsetLeft : 0;

      if (Math.abs(strip.scrollLeft - lastRef.current) > 2) {
        posRef.current = strip.scrollLeft;
        lastRef.current = posRef.current;
        holdUntilRef.current = Math.max(holdUntilRef.current, now + 600);
      }

      if (!hoverRef.current && now > holdUntilRef.current && width > 0) {
        posRef.current = (posRef.current + dt * 0.05) % width;
        strip.scrollLeft = posRef.current;
        lastRef.current = strip.scrollLeft;
      }
      frame = window.requestAnimationFrame(tick);
    };
    frame = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(frame);
  }, []);

  return (
    <section className="cats" id="categories" aria-label="Shop by category">
      <div
        className="cat-track"
        ref={stripRef}
        tabIndex={0}
        onPointerEnter={(event) => {
          if (event.pointerType === "mouse") hoverRef.current = true;
        }}
        onPointerLeave={() => {
          hoverRef.current = false;
        }}
        onTouchStart={() => {
          holdUntilRef.current = performance.now() + 1500;
        }}
        onWheel={() => {
          holdUntilRef.current = performance.now() + 1500;
        }}
      >
        {[0, 1, 2].map((copy) =>
          STORE_CATEGORIES.map((category) => (
            <Link
              className="cat"
              key={`${copy}-${category.name}`}
              href={`/store?category=${encodeURIComponent(category.name)}#shop`}
              aria-hidden={copy ? true : undefined}
              tabIndex={copy ? -1 : undefined}
            >
              <GarmentTile garment={category.garment} back={category.back} front={category.front} />
              <span>{category.name}</span>
            </Link>
          )),
        )}
      </div>
    </section>
  );
}
