"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";

const SalonHeroScene = dynamic(() => import("@/components/SalonHeroScene"), {
  ssr: false,
  loading: () => (
    <div className="salon-scene-status" role="status" aria-live="polite">
      Composing the sculptural scene
    </div>
  ),
});

export default function HeroScene() {
  const [renderDesktopScene, setRenderDesktopScene] = useState(false);

  useEffect(() => {
    const desktopViewport = window.matchMedia("(min-width: 821px)");
    const updateSceneVisibility = () => {
      setRenderDesktopScene(desktopViewport.matches);
    };

    updateSceneVisibility();
    desktopViewport.addEventListener("change", updateSceneVisibility);

    return () => {
      desktopViewport.removeEventListener("change", updateSceneVisibility);
    };
  }, []);

  if (!renderDesktopScene) {
    return (
      <div className="salon-scene" aria-hidden="true" data-scene-status="fallback">
        <div className="salon-scene-unavailable" />
      </div>
    );
  }

  return <SalonHeroScene />;
}
