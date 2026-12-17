"use client";

import { Canvas, useFrame } from "@react-three/fiber";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  CatmullRomCurve3,
  Group,
  MeshPhysicalMaterial,
  TubeGeometry,
  Vector3,
} from "three";

const STRAND_PALETTE = [
  { color: "#e6d3b3", roughness: 0.28, metalness: 0.35 },
  { color: "#c8a878", roughness: 0.32, metalness: 0.42 },
  { color: "#9c8061", roughness: 0.38, metalness: 0.3 },
] as const;

function seeded(index: number): number {
  const raw = Math.sin(index * 91.345 + 17.13) * 47453.5453;
  return raw - Math.floor(raw);
}

function SilkStrands({
  count,
  pointerRef,
}: {
  count: number;
  pointerRef: React.MutableRefObject<{ x: number; y: number }>;
}) {
  const groupRef = useRef<Group>(null);

  const strands = useMemo(() => {
    const items: Array<{
      geometry: TubeGeometry;
      material: MeshPhysicalMaterial;
      phase: number;
      speed: number;
      amp: number;
      baseX: number;
    }> = [];

    for (let i = 0; i < count; i++) {
      const t = i / Math.max(1, count - 1);
      const baseX = -2.2 + t * 4.4 + (seeded(i * 3 + 1) - 0.5) * 0.35;
      const baseZ = (seeded(i * 3 + 2) - 0.5) * 1.4;
      const curvePoints: Vector3[] = [];

      for (let p = 0; p < 6; p++) {
        const py = 2.8 - p * 1.12;
        const px =
          baseX +
          Math.sin(p * 0.75 + t * Math.PI * 1.6) * 0.42 +
          (seeded(i * 7 + p) - 0.5) * 0.14;
        const pz = baseZ + Math.cos(p * 0.65 + t * 3.1) * 0.28;
        curvePoints.push(new Vector3(px, py, pz));
      }

      const curve = new CatmullRomCurve3(curvePoints);
      const radius = 0.007 + seeded(i * 11) * 0.008;
      const geometry = new TubeGeometry(curve, 44, radius, 6, false);
      const spec = STRAND_PALETTE[i % STRAND_PALETTE.length];
      const material = new MeshPhysicalMaterial({
        color: spec.color,
        roughness: spec.roughness,
        metalness: spec.metalness,
        clearcoat: 0.45,
        clearcoatRoughness: 0.25,
        transparent: true,
        opacity: 0.72,
      });

      items.push({
        geometry,
        material,
        phase: seeded(i * 5) * Math.PI * 2,
        speed: 0.35 + seeded(i * 9) * 0.25,
        amp: 0.04 + seeded(i * 13) * 0.05,
        baseX,
      });
    }

    return items;
  }, [count]);

  useEffect(() => {
    return () => {
      strands.forEach((s) => {
        s.geometry.dispose();
        s.material.dispose();
      });
    };
  }, [strands]);

  useFrame(({ clock }, delta) => {
    const group = groupRef.current;
    if (!group) return;

    const elapsed = clock.getElapsedTime();
    const targetRotY = pointerRef.current.x * 0.14;
    const targetRotX = -pointerRef.current.y * 0.08;

    group.rotation.y += (targetRotY - group.rotation.y) * Math.min(1, delta * 3.2);
    group.rotation.x += (targetRotX - group.rotation.x) * Math.min(1, delta * 3.2);

    group.children.forEach((child, idx) => {
      const meta = strands[idx];
      if (!meta) return;
      child.rotation.z = Math.sin(elapsed * meta.speed + meta.phase) * meta.amp;
      child.position.x =
        Math.cos(elapsed * meta.speed * 0.7 + meta.phase) * meta.amp * 0.65;
    });
  });

  return (
    <group ref={groupRef}>
      {strands.map((s, idx) => (
        <mesh key={idx} geometry={s.geometry} material={s.material} />
      ))}
    </group>
  );
}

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

export default function HeroStrandsCanvas() {
  const containerRef = useRef<HTMLDivElement>(null);
  const pointerRef = useRef({ x: 0, y: 0 });
  const [inView, setInView] = useState(true);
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

    const onMobileChange = (e: MediaQueryListEvent) => setIsMobile(e.matches);
    const onMotionChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches);

    mqMobile.addEventListener("change", onMobileChange);
    mqMotion.addEventListener("change", onMotionChange);

    const onPointerMove = (e: PointerEvent) => {
      pointerRef.current.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointerRef.current.y = (e.clientY / window.innerHeight) * 2 - 1;
    };
    window.addEventListener("pointermove", onPointerMove, { passive: true });

    const el = containerRef.current;
    const observer =
      el && typeof IntersectionObserver !== "undefined"
        ? new IntersectionObserver(
            ([entry]) => setInView(entry.isIntersecting),
            { threshold: 0.05 },
          )
        : null;
    if (el && observer) observer.observe(el);

    return () => {
      mqMobile.removeEventListener("change", onMobileChange);
      mqMotion.removeEventListener("change", onMotionChange);
      window.removeEventListener("pointermove", onPointerMove);
      observer?.disconnect();
    };
  }, []);

  if (!webGLOk || reducedMotion) {
    return null;
  }

  return (
    <div ref={containerRef} className="vh-hero-strands" aria-hidden="true">
      <Canvas
        dpr={[1, 1.5]}
        camera={{ position: [0, 0, 5.2], fov: 42 }}
        gl={{ alpha: true, antialias: !isMobile, powerPreference: "high-performance" }}
        frameloop={inView ? "always" : "never"}
        onCreated={({ gl }) => {
          gl.domElement.addEventListener("webglcontextlost", (e) => {
            e.preventDefault();
            setWebGLOk(false);
          });
        }}
      >
        <ambientLight intensity={0.75} />
        <directionalLight position={[4, 5, 4]} intensity={1.8} color="#f5e6cc" />
        <directionalLight position={[-3, -2, 2]} intensity={0.7} color="#9c8061" />
        <SilkStrands count={isMobile ? 10 : 24} pointerRef={pointerRef} />
      </Canvas>
    </div>
  );
}
