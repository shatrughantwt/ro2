"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";

export function HeroImage() {
  const imageRef = useRef<HTMLImageElement>(null);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let frame = 0;

    const onScroll = () => {
      window.cancelAnimationFrame(frame);
      frame = window.requestAnimationFrame(() => {
        const scrolled = window.scrollY;
        if (scrolled < window.innerHeight && imageRef.current) {
          imageRef.current.style.transform = `scale(${1 + scrolled * 0.0003}) translateY(${scrolled * 0.3}px)`;
        }
      });
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <div className="hero-bg">
      <Image
        ref={imageRef}
        src="/images/hero.png"
        alt="Shape Squad interior — premium fitness center in Rewa, India"
        fill
        priority
        sizes="100vw"
      />
    </div>
  );
}
