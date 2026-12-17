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
    const stepItems = Array.from(wrapper.querySelectorAll<HTMLElement>("[data-craft-step]"));
    if (!section) return;

    const setActiveStep = (activeIndex: number) => {
      stepItems.forEach((item, idx) => {
        item.classList.toggle("is-active", idx === activeIndex);
      });
    };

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
              setActiveStep(0);
            } else if (self.progress < 0.66) {
              stageCount.textContent = "02 — 03 · Wavy";
              setActiveStep(1);
            } else {
              stageCount.textContent = "03 — 03 · Curled";
              setActiveStep(2);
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
