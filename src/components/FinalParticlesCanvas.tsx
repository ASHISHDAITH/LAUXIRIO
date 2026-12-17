"use client";

import { Canvas, useFrame } from "@react-three/fiber";
import { useEffect, useMemo, useRef, useState } from "react";
import { BufferGeometry, Float32BufferAttribute, Points } from "three";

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

function seeded(index: number): number {
  const raw = Math.sin(index * 78.233 + 41.91) * 43758.5453;
  return raw - Math.floor(raw);
}

function GoldDust({ count }: { count: number }) {
  const pointsRef = useRef<Points>(null);

  const geometry = useMemo(() => {
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      positions[i * 3] = (seeded(i * 3 + 1) - 0.5) * 9.5;
      positions[i * 3 + 1] = (seeded(i * 3 + 2) - 0.5) * 4.8;
      positions[i * 3 + 2] = (seeded(i * 3 + 3) - 0.5) * 2.4;
    }
    const geo = new BufferGeometry();
    geo.setAttribute("position", new Float32BufferAttribute(positions, 3));
    return geo;
  }, [count]);

  useEffect(() => () => geometry.dispose(), [geometry]);

  useFrame(({ clock }) => {
    const pts = pointsRef.current;
    if (!pts) return;
    const t = clock.getElapsedTime();
    pts.rotation.y = Math.sin(t * 0.08) * 0.06;
    pts.position.y = Math.sin(t * 0.18) * 0.08;
  });

  return (
    <points ref={pointsRef} geometry={geometry}>
      <pointsMaterial
        color="#d8be96"
        size={0.032}
        transparent
        opacity={0.42}
        depthWrite={false}
        sizeAttenuation
      />
    </points>
  );
}

export default function FinalParticlesCanvas() {
  const hostRef = useRef<HTMLDivElement>(null);
  const [inView, setInView] = useState(false);
  const [isMobile, setIsMobile] = useState(() =>
    typeof window !== "undefined"
      ? window.matchMedia("(max-width: 760px)").matches
      : false,
  );
  const [reducedMotion, setReducedMotion] = useState(() =>
    typeof window !== "undefined"
      ? window.matchMedia("(prefers-reduced-motion: reduce)").matches
      : false,
  );
  const [webGLOk, setWebGLOk] = useState(() => detectWebGL());

  useEffect(() => {
    const mqMobile = window.matchMedia("(max-width: 760px)");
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

  if (!webGLOk || reducedMotion) {
    return null;
  }

  return (
    <div ref={hostRef} className="vh-final-particles" aria-hidden="true">
      <Canvas
        dpr={[1, 1.5]}
        camera={{ position: [0, 0, 4.5], fov: 45 }}
        gl={{ alpha: true, antialias: false, powerPreference: "low-power" }}
        frameloop={inView ? "always" : "never"}
        onCreated={({ gl }) => {
          gl.domElement.addEventListener("webglcontextlost", (e) => {
            e.preventDefault();
            setWebGLOk(false);
          });
        }}
      >
        <GoldDust count={isMobile ? 22 : 56} />
      </Canvas>
    </div>
  );
}
