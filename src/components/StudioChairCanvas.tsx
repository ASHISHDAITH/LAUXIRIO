"use client";

import { Canvas } from "@react-three/fiber";
import { useEffect, useRef, useState } from "react";
import { SalonFeminineHairModel } from "@/components/SalonModelLoader";

function detectWebGL(): boolean {
  if (typeof window === "undefined") return false;
  try {
    const c = document.createElement("canvas");
    const gl = c.getContext("webgl2") ?? c.getContext("webgl");
    const ok = Boolean(gl);
    gl?.getExtension("WEBGL_lose_context")?.loseContext();
    return ok;
  } catch {
    return false;
  }
}

export default function StudioChairCanvas() {
  const hostRef = useRef<HTMLDivElement>(null);
  const [inView, setInView] = useState(false);
  const [isMobile, setIsMobile] = useState(() =>
    typeof window !== "undefined"
      ? window.matchMedia("(max-width: 820px)").matches
      : false,
  );
  const [reducedMotion, setReducedMotion] = useState(() =>
    typeof window !== "undefined"
      ? window.matchMedia("(prefers-reduced-motion: reduce)").matches
      : false,
  );
  const [webGLOk, setWebGLOk] = useState(() => detectWebGL());

  useEffect(() => {
    const mqMobile = window.matchMedia("(max-width: 820px)");
    const mqMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

    const onMobile = (e: MediaQueryListEvent) => setIsMobile(e.matches);
    const onMotion = (e: MediaQueryListEvent) => setReducedMotion(e.matches);

    mqMobile.addEventListener("change", onMobile);
    mqMotion.addEventListener("change", onMotion);

    const el = hostRef.current;
    const observer =
      el && typeof IntersectionObserver !== "undefined"
        ? new IntersectionObserver(
            ([entry]) => setInView(entry.isIntersecting),
            { threshold: 0.05 },
          )
        : null;
    if (el && observer) observer.observe(el);

    return () => {
      mqMobile.removeEventListener("change", onMobile);
      mqMotion.removeEventListener("change", onMotion);
      observer?.disconnect();
    };
  }, []);

  if (!webGLOk || reducedMotion || isMobile) {
    return null;
  }

  return (
    <div ref={hostRef} className="vh-studio-chair" aria-hidden="true">
      <Canvas
        dpr={[1, 1.5]}
        camera={{ position: [0, 0.4, 3.2], fov: 36 }}
        gl={{ alpha: true, antialias: true, powerPreference: "high-performance" }}
        frameloop={inView ? "always" : "never"}
        onCreated={({ gl }) => {
          gl.domElement.addEventListener("webglcontextlost", (e) => {
            e.preventDefault();
            setWebGLOk(false);
          });
        }}
      >
        <ambientLight intensity={0.7} />
        <directionalLight position={[3, 4, 3]} intensity={1.8} color="#f4efe7" />
        <directionalLight position={[-3, 1, -2]} intensity={0.9} color="#9c8061" />
        <SalonFeminineHairModel />
      </Canvas>
    </div>
  );
}
