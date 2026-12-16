"use client";

import { useGLTF } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { Component, Suspense, useRef, type ReactNode } from "react";
import type { Group } from "three";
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
    // Passes smoothly from crown to tips along the hair strands on scroll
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
      {/* Pedestal base */}
      <mesh position={[0, -0.75, 0]}>
        <cylinderGeometry args={[0.48, 0.52, 0.06, 36]} />
        <meshStandardMaterial color="#c8a878" metalness={0.88} roughness={0.22} />
      </mesh>
      {/* Hydraulic column */}
      <mesh position={[0, -0.4, 0]}>
        <cylinderGeometry args={[0.08, 0.08, 0.68, 24]} />
        <meshStandardMaterial color="#b3946e" metalness={0.85} roughness={0.28} />
      </mesh>
      {/* Seat cushion */}
      <mesh position={[0, -0.02, 0]}>
        <boxGeometry args={[0.78, 0.14, 0.72]} />
        <meshStandardMaterial color="#1a1916" metalness={0.15} roughness={0.74} />
      </mesh>
      {/* Backrest */}
      <mesh position={[0, 0.42, -0.32]} rotation={[-0.12, 0, 0]}>
        <boxGeometry args={[0.74, 0.78, 0.12]} />
        <meshStandardMaterial color="#1a1916" metalness={0.15} roughness={0.74} />
      </mesh>
      {/* Gold armrests */}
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
    <ModelErrorBoundary fallback={<ProceduralScissors />}>
      <Suspense fallback={<ProceduralScissors />}>
        <GltfAsset url="/models/salon-scissors.glb" scale={0.65} />
      </Suspense>
    </ModelErrorBoundary>
  );
}

export function SalonCombModel() {
  return (
    <ModelErrorBoundary fallback={<ProceduralComb />}>
      <Suspense fallback={<ProceduralComb />}>
        <GltfAsset url="/models/salon-comb.glb" scale={0.75} />
      </Suspense>
    </ModelErrorBoundary>
  );
}

export function SalonChairModel() {
  return (
    <ModelErrorBoundary fallback={<ProceduralChair />}>
      <Suspense fallback={<ProceduralChair />}>
        <GltfAsset url="/models/salon-chair.glb" scale={0.85} />
      </Suspense>
    </ModelErrorBoundary>
  );
}
