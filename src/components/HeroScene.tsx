"use client";

import dynamic from "next/dynamic";

const SalonHeroScene = dynamic(() => import("@/components/SalonHeroScene"), {
  ssr: false,
  loading: () => (
    <div className="salon-scene-status" role="status" aria-live="polite">
      Loading the stylized 3D concept
    </div>
  ),
});

export default function HeroScene() {
  return <SalonHeroScene />;
}
