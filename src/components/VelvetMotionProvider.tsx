"use client";

import { useEffect, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import Lenis from "lenis";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

function splitHeadingLines(heading: HTMLElement): HTMLElement[] {
  if (heading.dataset.linesSplit === "true") {
    return Array.from(heading.querySelectorAll<HTMLElement>(".vh-line-inner"));
  }

  const groups: Node[][] = [[]];
  Array.from(heading.childNodes).forEach((node) => {
    if (node.nodeType === Node.ELEMENT_NODE && (node as HTMLElement).tagName === "BR") {
      groups.push([]);
    } else {
      groups[groups.length - 1].push(node);
    }
  });

  const nonEmptyGroups = groups.filter((group) =>
    group.some((n) => (n.textContent ?? "").trim().length > 0),
  );
  if (nonEmptyGroups.length === 0) return [];

  heading.innerHTML = "";
  const inners: HTMLElement[] = [];

  nonEmptyGroups.forEach((nodes) => {
    const lineMask = document.createElement("span");
    lineMask.className = "vh-line-mask";
    const lineInner = document.createElement("span");
    lineInner.className = "vh-line-inner";
    nodes.forEach((n) => lineInner.appendChild(n));
    lineMask.appendChild(lineInner);
    heading.appendChild(lineMask);
    inners.push(lineInner);
  });

  heading.dataset.linesSplit = "true";
  return inners;
}

export default function VelvetMotionProvider({ children }: { children: ReactNode }) {
  const pathname = usePathname();

  useEffect(() => {
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reducedMotion) return;

    const lenis = new Lenis({
      duration: 1.15,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      orientation: "vertical",
      gestureOrientation: "vertical",
      smoothWheel: true,
    });

    // Ensure route navigation starts cleanly at the top without jumping down.
    if (!window.location.hash) {
      window.scrollTo(0, 0);
      lenis.scrollTo(0, { immediate: true });
    }

    const onAnchorClick = (e: MouseEvent) => {
      const link = (e.target as HTMLElement | null)?.closest<HTMLAnchorElement>("a[href^='#']");
      if (!link) return;
      const hash = link.getAttribute("href");
      if (!hash || hash === "#") return;
      const target = document.querySelector<HTMLElement>(hash);
      if (!target) return;
      e.preventDefault();
      lenis.scrollTo(target, { duration: 1.0 });
    };
    document.addEventListener("click", onAnchorClick);

    lenis.on("scroll", ScrollTrigger.update);

    const onTick = (time: number) => {
      lenis.raf(time * 1000);
    };

    gsap.ticker.add(onTick);
    gsap.ticker.lagSmoothing(0);

    const ctx = gsap.context(() => {
      const headings = document.querySelectorAll<HTMLElement>(
        ".velvet-home h2, .inner-page h2",
      );

      headings.forEach((heading) => {
        const lines = splitHeadingLines(heading);
        if (lines.length === 0) return;

        gsap.fromTo(
          lines,
          { yPercent: 105, opacity: 0 },
          {
            yPercent: 0,
            opacity: 1,
            duration: 0.95,
            stagger: 0.11,
            ease: "power3.out",
            clearProps: "transform",
            scrollTrigger: {
              trigger: heading,
              start: "top 86%",
              once: true,
            },
          },
        );
      });

      const innerCards = document.querySelectorAll<HTMLElement>(
        ".inner-page .artist-card, .inner-page .journal-card, .inner-page .experience-card, .inner-page .contact-card",
      );
      if (innerCards.length > 0) {
        gsap.fromTo(
          innerCards,
          { y: 22, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.85,
            stagger: 0.1,
            ease: "power3.out",
            clearProps: "transform,opacity",
            scrollTrigger: {
              trigger: innerCards[0],
              start: "top 86%",
              once: true,
            },
          },
        );
      }
    });

    ScrollTrigger.refresh();

    const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    const magneticCleanups: Array<() => void> = [];
    if (finePointer) {
      const magneticButtons = document.querySelectorAll<HTMLElement>(".vh-button");
      magneticButtons.forEach((btn) => {
        const onMove = (e: PointerEvent) => {
          const rect = btn.getBoundingClientRect();
          if (!rect.width || !rect.height) return;
          const dx = ((e.clientX - rect.left) / rect.width - 0.5) * 10;
          const dy = ((e.clientY - rect.top) / rect.height - 0.5) * 10;
          gsap.to(btn, {
            x: dx,
            y: dy,
            duration: 0.45,
            ease: "power3.out",
          });
        };
        const onLeave = () => {
          gsap.to(btn, {
            x: 0,
            y: 0,
            duration: 0.65,
            ease: "power3.out",
          });
        };
        btn.addEventListener("pointermove", onMove);
        btn.addEventListener("pointerleave", onLeave);
        magneticCleanups.push(() => {
          btn.removeEventListener("pointermove", onMove);
          btn.removeEventListener("pointerleave", onLeave);
          gsap.killTweensOf(btn);
        });
      });
    }

    return () => {
      magneticCleanups.forEach((fn) => fn());
      document.removeEventListener("click", onAnchorClick);
      ctx.revert();
      gsap.ticker.remove(onTick);
      lenis.destroy();
    };
  }, [pathname]);

  return <>{children}</>;
}
