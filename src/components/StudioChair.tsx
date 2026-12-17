"use client";

import dynamic from "next/dynamic";

const StudioChairCanvas = dynamic(
  () => import("@/components/StudioChairCanvas"),
  { ssr: false },
);

export default function StudioChair() {
  return <StudioChairCanvas />;
}
