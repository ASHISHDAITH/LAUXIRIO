"use client";

import { useGLTF } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { Component, Suspense, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { CatmullRomCurve3, Group, TubeGeometry, Vector2, Vector3 } from "three";
import { craftScrollState } from "@/lib/craft-scroll";

class ModelErrorBoundary extends Component<
  { fallback: ReactNode; children: ReactNode },
  { hasError: boolean }
> {
  state = { hasError: false };
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  render() {
    return this.state.hasError ? this.props.fallback : this.props.children;
  }
}

function GltfAsset({ url, scale = 1 }: { url: string; scale?: number }) {
  const { scene } = useGLTF(url);
  return <primitive object={scene} scale={scale} />;
}

function OptionalGltfModel({
  url,
  scale = 1,
  fallback,
}: {
  url: string;
  scale?: number;
  fallback: ReactNode;
}) {
  const [available, setAvailable] = useState(false);

  useEffect(() => {
    let active = true;
    fetch(url, { method: "HEAD" })
      .then((res) => {
        if (active && res.ok) setAvailable(true);
      })
      .catch(() => {
        // Keep procedural placeholder when .glb is not yet present
      });
    return () => {
      active = false;
    };
  }, [url]);

  if (!available) return <>{fallback}</>;

  return (
    <ModelErrorBoundary fallback={fallback}>
      <Suspense fallback={fallback}>
        <GltfAsset url={url} scale={scale} />
      </Suspense>
    </ModelErrorBoundary>
  );
}

function ProceduralScissors() {
  const bladeA = useRef<Group>(null);
  const bladeB = useRef<Group>(null);
  const root = useRef<Group>(null);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    const openAngle = 0.14 + Math.sin(t * 0.75) * 0.1;
    if (bladeA.current) bladeA.current.rotation.z = openAngle;
    if (bladeB.current) bladeB.current.rotation.z = -openAngle;
    if (root.current) {
      root.current.position.y = 0.65 + Math.sin(t * 0.55) * 0.08;
      root.current.rotation.y = Math.sin(t * 0.35) * 0.25 - 0.35;
    }
  });

  return (
    <group ref={root} position={[-1.45, 0.65, 0.45]} rotation={[0.15, -0.35, 0.2]} scale={0.55}>
      <group ref={bladeA}>
        <mesh position={[0, 0.42, 0]}>
          <boxGeometry args={[0.045, 0.85, 0.015]} />
          <meshStandardMaterial color="#c8a878" metalness={0.86} roughness={0.22} />
        </mesh>
        <mesh position={[0.09, -0.2, 0]} rotation={[0, 0, 0]}>
          <torusGeometry args={[0.11, 0.02, 10, 28]} />
          <meshStandardMaterial color="#1a1916" metalness={0.2} roughness={0.68} />
        </mesh>
      </group>
      <group ref={bladeB}>
        <mesh position={[0, 0.42, 0.016]}>
          <boxGeometry args={[0.045, 0.85, 0.015]} />
          <meshStandardMaterial color="#e6d3b3" metalness={0.88} roughness={0.2} />
        </mesh>
        <mesh position={[-0.09, -0.2, 0.016]}>
          <torusGeometry args={[0.11, 0.02, 10, 28]} />
          <meshStandardMaterial color="#1a1916" metalness={0.2} roughness={0.68} />
        </mesh>
      </group>
    </group>
  );
}

function ProceduralComb() {
  const combRef = useRef<Group>(null);
  const teeth = Array.from({ length: 14 }, (_, i) => -0.325 + i * 0.05);

  useFrame(({ clock }) => {
    if (!combRef.current) return;
    const p = craftScrollState.progress;
    const t = clock.getElapsedTime();
    combRef.current.position.y = 1.05 - p * 1.9 + Math.sin(t * 0.5) * 0.03;
    combRef.current.position.x = 0.72 + Math.sin(p * Math.PI) * 0.28;
    combRef.current.rotation.z = -0.28 + p * 0.22;
  });

  return (
    <group ref={combRef} position={[0.72, 1.05, 0.65]} scale={0.75}>
      <mesh position={[0, 0.14, 0]}>
        <boxGeometry args={[0.76, 0.07, 0.035]} />
        <meshStandardMaterial color="#1a1916" metalness={0.18} roughness={0.7} />
      </mesh>
      {teeth.map((x, idx) => (
        <mesh key={idx} position={[x, -0.02, 0]}>
          <boxGeometry args={[0.016, 0.26, 0.018]} />
          <meshStandardMaterial color="#c8a878" metalness={0.85} roughness={0.25} />
        </mesh>
      ))}
    </group>
  );
}

function ProceduralChair() {
  const chairRef = useRef<Group>(null);

  useFrame(({ clock }) => {
    if (!chairRef.current) return;
    chairRef.current.rotation.y = clock.getElapsedTime() * 0.22;
  });

  return (
    <group ref={chairRef} position={[0, -0.35, 0]} scale={0.9}>
      <mesh position={[0, -0.75, 0]}>
        <cylinderGeometry args={[0.48, 0.52, 0.06, 36]} />
        <meshStandardMaterial color="#c8a878" metalness={0.88} roughness={0.22} />
      </mesh>
      <mesh position={[0, -0.4, 0]}>
        <cylinderGeometry args={[0.08, 0.08, 0.68, 24]} />
        <meshStandardMaterial color="#b3946e" metalness={0.85} roughness={0.28} />
      </mesh>
      <mesh position={[0, -0.02, 0]}>
        <boxGeometry args={[0.78, 0.14, 0.72]} />
        <meshStandardMaterial color="#1a1916" metalness={0.15} roughness={0.74} />
      </mesh>
      <mesh position={[0, 0.42, -0.32]} rotation={[-0.12, 0, 0]}>
        <boxGeometry args={[0.74, 0.78, 0.12]} />
        <meshStandardMaterial color="#1a1916" metalness={0.15} roughness={0.74} />
      </mesh>
      <mesh position={[-0.41, 0.22, -0.02]}>
        <boxGeometry args={[0.05, 0.06, 0.6]} />
        <meshStandardMaterial color="#c8a878" metalness={0.86} roughness={0.24} />
      </mesh>
      <mesh position={[0.41, 0.22, -0.02]}>
        <boxGeometry args={[0.05, 0.06, 0.6]} />
        <meshStandardMaterial color="#c8a878" metalness={0.86} roughness={0.24} />
      </mesh>
    </group>
  );
}

export function SalonScissorsModel() {
  return (
    <OptionalGltfModel
      url="/models/salon-scissors.glb"
      scale={0.65}
      fallback={<ProceduralScissors />}
    />
  );
}

export function SalonCombModel() {
  return (
    <OptionalGltfModel
      url="/models/salon-comb.glb"
      scale={0.75}
      fallback={<ProceduralComb />}
    />
  );
}

export function SalonChairModel() {
  return (
    <OptionalGltfModel
      url="/models/salon-chair.glb"
      scale={0.85}
      fallback={<ProceduralChair />}
    />
  );
}

function ProceduralFeminineHairSculpture() {
  const rootRef = useRef<Group>(null);

  const bustProfile = useMemo(
    () => [
      new Vector2(0, -0.85),
      new Vector2(0.52, -0.85),
      new Vector2(0.42, -0.58),
      new Vector2(0.18, -0.32),
      new Vector2(0.16, -0.1),
      new Vector2(0.24, 0.14),
      new Vector2(0.22, 0.38),
      new Vector2(0, 0.48),
    ],
    [],
  );

  const hairRibbons = useMemo(() => {
    const geometries: TubeGeometry[] = [];
    const count = 16;
    for (let i = 0; i < count; i++) {
      const angle = (i / count) * Math.PI * 1.45 - Math.PI * 0.725 + Math.PI;
      const spread = 0.25 + (i % 3) * 0.04;
      const points: Vector3[] = [];
      for (let s = 0; s <= 6; s++) {
        const u = s / 6;
        const r = 0.14 + Math.sin(u * Math.PI * 0.85) * spread;
        const wave = Math.sin(u * Math.PI * 2.2 + i * 0.6) * 0.055;
        points.push(
          new Vector3(
            Math.sin(angle) * r + wave,
            0.46 - u * 1.15,
            Math.cos(angle) * r * 0.88 - 0.04,
          ),
        );
      }
      geometries.push(new TubeGeometry(new CatmullRomCurve3(points), 28, 0.014, 6, false));
    }
    return geometries;
  }, []);

  useEffect(() => {
    return () => {
      hairRibbons.forEach((g) => g.dispose());
    };
  }, [hairRibbons]);

  useFrame(({ clock }) => {
    if (!rootRef.current) return;
    const t = clock.getElapsedTime();
    rootRef.current.rotation.y = Math.sin(t * 0.35) * 0.45;
    rootRef.current.position.y = Math.sin(t * 0.6) * 0.04;
  });

  return (
    <group ref={rootRef} position={[0, 0.08, 0]} scale={0.95}>
      <mesh>
        <latheGeometry args={[bustProfile, 40]} />
        <meshStandardMaterial color="#1f1a16" metalness={0.22} roughness={0.58} />
      </mesh>
      {hairRibbons.map((geo, idx) => (
        <mesh key={idx} geometry={geo}>
          <meshStandardMaterial
            color={idx % 3 === 0 ? "#e6d3b3" : idx % 3 === 1 ? "#d4a988" : "#c8a878"}
            metalness={0.78}
            roughness={0.24}
          />
        </mesh>
      ))}
    </group>
  );
}

export function SalonFeminineHairModel() {
  return (
    <OptionalGltfModel
      url="/models/salon-female-hair.glb"
      scale={0.95}
      fallback={<ProceduralFeminineHairSculpture />}
    />
  );
}
