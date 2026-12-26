"use client";

import { useEffect, useRef, type ReactNode } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { craftScrollState } from "@/lib/craft-scroll";

gsap.registerPlugin(ScrollTrigger);

const STAGES = [
  { label: "Cut", index: "01 — 03 · Cut" },
  { label: "Colour", index: "02 — 03 · Colour" },
  { label: "Finish", index: "03 — 03 · Finish" },
] as const;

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

    const setActiveStage = (progress: number) => {
      const activeIndex = progress < 0.34 ? 0 : progress < 0.67 ? 1 : 2;
      craftScrollState.progress = progress;
      if (stageCount) stageCount.textContent = STAGES[activeIndex].index;
      stepItems.forEach((item, index) => {
        item.classList.toggle("is-active", index === activeIndex);
      });
    };

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reducedMotion) {
      setActiveStage(0);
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
        onUpdate: (self) => setActiveStage(self.progress),
      });

      return () => {
        trigger.kill();
        setActiveStage(0);
      };
    });

    mm.add("(max-width: 820px)", () => {
      const trigger = ScrollTrigger.create({
        trigger: section,
        start: "top bottom",
        end: "bottom top",
        scrub: true,
        onUpdate: (self) => setActiveStage(self.progress),
      });

      return () => {
        trigger.kill();
        setActiveStage(0);
      };
    });

    return () => {
      mm.revert();
      setActiveStage(0);
    };
  }, []);

  return <div ref={wrapperRef}>{children}</div>;
}
