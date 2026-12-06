"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { GarmentTile } from "./Garment";

const SLIDES = [
  {
    title: "Train hard. Wear your squad.",
    text: "Performance tees, training layers and gym essentials built for every workout.",
    action: { label: "Read the blog", href: "/blog" },
    tile: { garment: "graphic", back: "#e8e1d4", front: "#2f48e0" },
  },
  {
    title: "Made for the grind.",
    text: "Training tips, gear care and stories from the Shape Squad community.",
    action: { label: "Visit the shop", href: "#shop" },
    tile: { garment: "tank", back: "#20242c", front: "#e24869" },
  },
  {
    title: "Shop the new drop.",
    text: "Your latest pieces will be featured here.",
    action: { label: "See categories", href: "#categories" },
    tile: { garment: "tee", back: "#22202a", front: "#f06c9b" },
  },
  {
    title: "Hood up.",
    text: "Hoodies in easy colours for everyday wear.",
    action: { label: "See categories", href: "#categories" },
    tile: { garment: "hoodie", back: "#8a63d2", front: "#5f8f6e" },
  },
  {
    title: "Move through every rep.",
    text: "Lightweight training shorts made to move with you.",
    action: { label: "See categories", href: "#categories" },
    tile: { garment: "shorts", back: "#2d4a73", front: "#6f97c4" },
  },
  {
    title: "Pack for progress.",
    text: "Gym bags to carry your kit from warm-up to cooldown.",
    action: { label: "See categories", href: "#categories" },
    tile: { garment: "tote", back: "#1f6f5c", front: "#d94b45" },
  },
];

export function HeroSlider() {
  const trackRef = useRef<HTMLDivElement>(null);
  const settleRef = useRef<number | undefined>(undefined);
  const [current, setCurrent] = useState(0);
  const [paused, setPaused] = useState(false);

  const go = useCallback((index: number, instant = false) => {
    const track = trackRef.current;
    if (!track) return;
    const next = ((index % SLIDES.length) + SLIDES.length) % SLIDES.length;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    track.scrollTo({ left: next * track.clientWidth, behavior: instant || reduce ? "auto" : "smooth" });
    setCurrent(next);
  }, []);

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (reduce.matches) return;
    const timer = window.setInterval(() => {
      const track = trackRef.current;
      if (!track || document.hidden || paused) return;
      if (track.getBoundingClientRect().bottom < 120) return;
      setCurrent((value) => {
        const next = (value + 1) % SLIDES.length;
        track.scrollTo({ left: next * track.clientWidth, behavior: "smooth" });
        return next;
      });
    }, 4000);
    return () => window.clearInterval(timer);
  }, [paused]);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if ((event.target as HTMLElement)?.closest("input, select, textarea")) return;
      if (event.key === "ArrowRight") {
        event.preventDefault();
        go(current + 1);
      }
      if (event.key === "ArrowLeft") {
        event.preventDefault();
        go(current - 1);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [current, go]);

  return (
    <section className="hero">
      <div
        className="track"
        ref={trackRef}
        tabIndex={0}
        role="region"
        aria-label="Featured, scroll sideways"
        onPointerEnter={() => setPaused(true)}
        onPointerLeave={() => setPaused(false)}
        onScroll={() => {
          window.clearTimeout(settleRef.current);
          settleRef.current = window.setTimeout(() => {
            const track = trackRef.current;
            if (!track) return;
            let best = 0;
            let distance = Number.POSITIVE_INFINITY;
            const slides = Array.from(track.querySelectorAll<HTMLElement>(".slide"));
            slides.forEach((slide, index) => {
              const diff = Math.abs(slide.offsetLeft - track.scrollLeft);
              if (diff < distance) {
                distance = diff;
                best = index;
              }
            });
            setCurrent(best);
          }, 90);
        }}
      >
        {SLIDES.map((slide, index) => (
          <section className={`slide s${index + 1}`} aria-label={`Featured slide ${index + 1}`} key={slide.title}>
            <div>
              {index === 0 ? <h1>{slide.title}</h1> : <h2>{slide.title}</h2>}
              <p>{slide.text}</p>
              <Link className="cta" href={slide.action.href}>
                {slide.action.label}
              </Link>
            </div>
            <div className="pic" aria-hidden="true">
              <GarmentTile garment={slide.tile.garment} back={slide.tile.back} front={slide.tile.front} />
            </div>
          </section>
        ))}
      </div>
      <div className="controls">
        <div className="dots">
          {SLIDES.map((slide, index) => (
            <button
              type="button"
              key={slide.title}
              aria-label={`Slide ${index + 1}`}
              aria-current={index === current ? "true" : undefined}
              onClick={() => go(index)}
            />
          ))}
        </div>
        <div className="arrows">
          <button type="button" aria-label="Previous slide" onClick={() => go(current - 1)}>
            ←
          </button>
          <button type="button" aria-label="Next slide" onClick={() => go(current + 1)}>
            →
          </button>
        </div>
      </div>
    </section>
  );
}
