"use client";

import { useEffect, useRef, type ReactNode } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { craftScrollState } from "@/lib/craft-scroll";

gsap.registerPlugin(ScrollTrigger);

export default function CraftSectionMotion({
  children,
}: {
  children: ReactNode;
}) {
  const wrapperRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const wrapper = wrapperRef.current;
    if (!wrapper) return;

    const section = wrapper.querySelector<HTMLElement>(".vh-craft");
    const stageCount = wrapper.querySelector<HTMLElement>("[data-craft-stage-index]");
    if (!section) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reducedMotion) {
      craftScrollState.progress = 0;
      return;
    }

    const mm = gsap.matchMedia();

    mm.add("(min-width: 821px)", () => {
      const trigger = ScrollTrigger.create({
        trigger: section,
        start: "top top",
        end: "+=135%",
        pin: true,
        scrub: 0.75,
        onUpdate: (self) => {
          craftScrollState.progress = self.progress;
          if (stageCount) {
            if (self.progress < 0.33) {
              stageCount.textContent = "01 — 03 · Straight";
            } else if (self.progress < 0.66) {
              stageCount.textContent = "02 — 03 · Wavy";
            } else {
              stageCount.textContent = "03 — 03 · Curled";
            }
          }
        },
      });

      return () => {
        trigger.kill();
        craftScrollState.progress = 0;
      };
    });

    mm.add("(max-width: 820px)", () => {
      const trigger = ScrollTrigger.create({
        trigger: section,
        start: "top bottom",
        end: "bottom top",
        scrub: true,
        onUpdate: (self) => {
          craftScrollState.progress = self.progress;
        },
      });

      return () => {
        trigger.kill();
        craftScrollState.progress = 0;
      };
    });

    return () => {
      mm.revert();
      craftScrollState.progress = 0;
    };
  }, []);

  return <div ref={wrapperRef}>{children}</div>;
}
