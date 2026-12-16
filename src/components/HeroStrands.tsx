"use client";

import dynamic from "next/dynamic";

const HeroStrandsCanvas = dynamic(
  () => import("@/components/HeroStrandsCanvas"),
  { ssr: false },
);

export default function HeroStrands() {
  return <HeroStrandsCanvas />;
}
