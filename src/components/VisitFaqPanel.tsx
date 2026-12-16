"use client";

import { useEffect, useRef, type ReactNode } from "react";
import gsap from "gsap";

export default function VisitFaqPanel({ children }: { children: ReactNode }) {
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const panel = panelRef.current;
    if (!panel) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reducedMotion) return;

    const detailsList = Array.from(panel.querySelectorAll<HTMLDetailsElement>("details"));
    const cleanups: Array<() => void> = [];

    detailsList.forEach((details) => {
      const summary = details.querySelector<HTMLElement>("summary");
      const content = details.querySelector<HTMLElement>("p");
      if (!summary || !content) return;

      let animating = false;

      const onClick = (e: MouseEvent) => {
        e.preventDefault();
        if (animating) return;
        animating = true;

        if (details.open) {
          gsap.to(content, {
            height: 0,
            opacity: 0,
            duration: 0.45,
            ease: "power3.out",
            onComplete: () => {
              details.open = false;
              gsap.set(content, { clearProps: "height,opacity,overflow" });
              animating = false;
            },
          });
        } else {
          details.open = true;
          const targetHeight = content.scrollHeight;
          gsap.set(content, { height: 0, opacity: 0, overflow: "hidden" });
          gsap.to(content, {
            height: targetHeight,
            opacity: 1,
            duration: 0.55,
            ease: "power3.out",
            onComplete: () => {
              gsap.set(content, { clearProps: "height,opacity,overflow" });
              animating = false;
            },
          });
        }
      };

      summary.addEventListener("click", onClick);
      cleanups.push(() => {
        summary.removeEventListener("click", onClick);
        gsap.killTweensOf(content);
      });
    });

    return () => {
      cleanups.forEach((fn) => fn());
    };
  }, []);

  return (
    <div ref={panelRef} className="vh-visit-panel">
      {children}
    </div>
  );
}
