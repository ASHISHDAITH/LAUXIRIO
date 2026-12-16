"use client";

import dynamic from "next/dynamic";

const FinalParticlesCanvas = dynamic(
  () => import("@/components/FinalParticlesCanvas"),
  { ssr: false },
);

export default function FinalParticles() {
  return <FinalParticlesCanvas />;
}
