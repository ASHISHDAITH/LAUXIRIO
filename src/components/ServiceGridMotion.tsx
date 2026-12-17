"use client";

import { useEffect, useRef, type ReactNode } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

export default function ServiceGridMotion({ children }: { children: ReactNode }) {
  const gridRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const grid = gridRef.current;
    if (!grid) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reducedMotion) return;

    const cards = Array.from(grid.querySelectorAll<HTMLElement>(".vh-service-card"));
    const images = Array.from(
      grid.querySelectorAll<HTMLElement>(".vh-service-card-visual img"),
    );

    const ctx = gsap.context(() => {
      if (cards.length > 0) {
        gsap.fromTo(
          cards,
          { y: 28, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.9,
            stagger: 0.12,
            ease: "power3.out",
            clearProps: "transform,opacity",
            scrollTrigger: {
              trigger: grid,
              start: "top 84%",
              once: true,
            },
          },
        );
      }

      if (images.length > 0) {
        gsap.fromTo(
          images,
          { yPercent: -4, scale: 1.08 },
          {
            yPercent: 4,
            scale: 1.08,
            ease: "none",
            scrollTrigger: {
              trigger: grid,
              start: "top bottom",
              end: "bottom top",
              scrub: true,
            },
          },
        );
      }
    }, grid);

    const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    const cleanups: Array<() => void> = [];

    if (finePointer) {
      cards.forEach((card) => {
        const onMove = (e: PointerEvent) => {
          const rect = card.getBoundingClientRect();
          if (!rect.width || !rect.height) return;
          const nx = (e.clientX - rect.left) / rect.width;
          const ny = (e.clientY - rect.top) / rect.height;
          const ry = (nx - 0.5) * 12; // max ±6deg
          const rx = (0.5 - ny) * 12; // max ±6deg
          card.style.setProperty("--tilt-rx", `${rx.toFixed(2)}deg`);
          card.style.setProperty("--tilt-ry", `${ry.toFixed(2)}deg`);
          card.style.setProperty("--sheen-x", `${(nx * 100).toFixed(1)}%`);
          card.style.setProperty("--sheen-y", `${(ny * 100).toFixed(1)}%`);
          card.classList.add("is-tilting");
        };

        const onLeave = () => {
          card.style.setProperty("--tilt-rx", "0deg");
          card.style.setProperty("--tilt-ry", "0deg");
          card.classList.remove("is-tilting");
        };

        card.addEventListener("pointermove", onMove);
        card.addEventListener("pointerleave", onLeave);
        cleanups.push(() => {
          card.removeEventListener("pointermove", onMove);
          card.removeEventListener("pointerleave", onLeave);
        });
      });
    }

    return () => {
      cleanups.forEach((fn) => fn());
      ctx.revert();
    };
  }, []);

  return (
    <div ref={gridRef} className="vh-service-grid-wrap">
      {children}
    </div>
  );
}
