"use client";

import { useEffect, useRef } from "react";

const STATS = [
  { target: 500, label: "Active Members" },
  { target: 2, label: "Sections — Ladies & Gents" },
  { target: 7, label: "Days Open Every Week" },
  { target: 15, label: "Expert Trainers" },
];

export function StatCounters() {
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const numbers = Array.from(root.querySelectorAll<HTMLElement>(".stat-number[data-target]"));

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    numbers.forEach((element) => {
      element.textContent = "0";
    });

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const element = entry.target as HTMLElement;
          const target = Number.parseInt(element.dataset.target ?? "0", 10);
          const start = performance.now();
          const duration = 2000;

          const update = (now: number) => {
            const progress = Math.min((now - start) / duration, 1);
            const eased = 1 - Math.pow(1 - progress, 3);
            element.textContent = `${Math.floor(eased * target)}${target > 10 ? "+" : ""}`;
            if (progress < 1) window.requestAnimationFrame(update);
          };

          window.requestAnimationFrame(update);
          observer.unobserve(element);
        });
      },
      { threshold: 0.5 },
    );

    numbers.forEach((element) => observer.observe(element));
    return () => observer.disconnect();
  }, []);

  return (
    <div className="stats-grid" ref={rootRef}>
      {STATS.map((stat) => (
        <div className="stat-card reveal-3d" key={stat.label}>
          <div className="stat-number" data-target={stat.target}>
            {stat.target}
            {stat.target > 10 ? "+" : ""}
          </div>
          <div className="stat-label">{stat.label}</div>
        </div>
      ))}
    </div>
  );
}
