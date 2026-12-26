"use client";

import { Canvas, useFrame } from "@react-three/fiber";
import {
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
  type RefObject,
} from "react";
import {
  CatmullRomCurve3,
  Group,
  Quaternion,
  Vector3,
  TubeGeometry,
} from "three";
import { craftScrollState } from "@/lib/craft-scroll";

/** Original procedural salon study. It depicts illustrative characters, not real people. */

let webGLAvailable: boolean | undefined;

function getWebGLSnapshot() {
  if (typeof window === "undefined") return false;
  if (webGLAvailable !== undefined) return webGLAvailable;
  try {
    const canvas = document.createElement("canvas");
    const context = canvas.getContext("webgl2") ?? canvas.getContext("webgl");
    webGLAvailable = Boolean(context);
    context?.getExtension("WEBGL_lose_context")?.loseContext();
  } catch {
    webGLAvailable = false;
  }
  return webGLAvailable;
}

function subscribeToWebGL() {
  return () => {};
}

function clamp01(value: number) {
  return Math.max(0, Math.min(1, value));
}

function ease(value: number) {
  const t = clamp01(value);
  return t * t * (3 - 2 * t);
}

function FirstFrameSignal({ onFirstFrame }: { onFirstFrame: () => void }) {
  const sent = useRef(false);
  useFrame(() => {
    if (sent.current) return;
    sent.current = true;
    requestAnimationFrame(() => requestAnimationFrame(onFirstFrame));
  });
  return null;
}

function Segment({
  from,
  to,
  radius,
  color,
}: {
  from: [number, number, number];
  to: [number, number, number];
  radius: number;
  color: string;
}) {
  const a = new Vector3(...from);
  const b = new Vector3(...to);
  const delta = b.clone().sub(a);
  const position: [number, number, number] = [
    (a.x + b.x) * 0.5,
    (a.y + b.y) * 0.5,
    (a.z + b.z) * 0.5,
  ];
  const q = new Quaternion().setFromUnitVectors(
    new Vector3(0, 1, 0),
    delta.clone().normalize(),
  );
  const quaternion: [number, number, number, number] = [q.x, q.y, q.z, q.w];

  return (
    <mesh position={position} quaternion={quaternion}>
      <cylinderGeometry args={[radius, radius, delta.length(), 14]} />
      <meshStandardMaterial color={color} roughness={0.48} />
    </mesh>
  );
}

function makeHair(count: number, length: number, radius: number, seed: number, spread: number) {
  const locks = Array.from({ length: count }, (_, index) => {
    const angle = (index / count) * Math.PI * 2 + seed * 0.13;
    const side = Math.cos(angle);
    const front = Math.sin(angle);

    // Keep the centre-front hairline open. Locks fall from the temples and crown
    // around the sides and back, rather than cutting across the client's face.
    if (front > 0.18 && Math.abs(side) < 0.94) return null;

    const phase = index * 1.63 + seed;
    const rootRadius = 0.16 + ((index * 17) % 9) * 0.004;
    const endRadius = spread * (0.82 + ((index * 7) % 9) * 0.035);
    const rear = -0.055 + Math.max(0, front) * 0.018;
    const points = [
      new Vector3(side * rootRadius, 0.20, rear - 0.015),
      new Vector3(side * 0.225, -0.035, rear - 0.012),
      new Vector3(
        side * (0.245 + endRadius * 0.38),
        -length * 0.40,
        rear - 0.025,
      ),
      new Vector3(
        side * (0.245 + endRadius * 0.78) + Math.sin(phase) * 0.022,
        -length * 0.74,
        rear + Math.cos(phase) * 0.012,
      ),
      new Vector3(
        side * (0.235 + endRadius) + Math.sin(phase * 0.8) * 0.035,
        -length,
        rear + 0.035,
      ),
    ];
    return new TubeGeometry(new CatmullRomCurve3(points), 30, radius, 6, false);
  });
  return locks.filter((geometry): geometry is TubeGeometry => geometry !== null);
}
function HairStrands({
  count,
  length,
  radius,
  seed,
  spread,
  colour = false,
}: {
  count: number;
  length: number;
  radius: number;
  seed: number;
  spread: number;
  colour?: boolean;
}) {
  const geometries = useMemo(
    () => makeHair(count, length, radius, seed, spread),
    [count, length, radius, seed, spread],
  );
  useEffect(() => () => geometries.forEach((geometry) => geometry.dispose()), [geometries]);

  return (
    <group>
      {geometries.map((geometry, index) => (
        <mesh key={index} geometry={geometry}>
          <meshStandardMaterial
            color={
              colour
                ? index % 3 === 0
                  ? "#dfbb83"
                  : "#aa7548"
                : ["#21130e", "#382016", "#4b2a1b", "#2b1912"][index % 4]
            }
            roughness={colour ? 0.32 : 0.29}
            metalness={colour ? 0.13 : 0.06}
          />
        </mesh>
      ))}
    </group>
  );
}

function Hair({
  longHair,
  shortHair,
  colourHair,
}: {
  longHair: RefObject<Group | null>;
  shortHair: RefObject<Group | null>;
  colourHair: RefObject<Group | null>;
}) {
  return (
    <group position={[0, 0.5, 0.04]}>
      <group ref={longHair}>
        <mesh position={[0, 0.15, -0.065]} scale={[0.282, 0.225, 0.245]}>
          <sphereGeometry args={[1, 40, 30]} />
          <meshStandardMaterial color="#21130e" roughness={0.25} />
        </mesh>
        <HairStrands count={58} length={1.18} radius={0.015} seed={12} spread={0.34} />
        <HairStrands count={26} length={1.10} radius={0.007} seed={42} spread={0.38} />
      </group>
      <group ref={shortHair} visible={false} scale={0.001}>
        <mesh position={[0, 0.15, -0.065]} scale={[0.282, 0.225, 0.245]}>
          <sphereGeometry args={[1, 40, 30]} />
          <meshStandardMaterial color="#21130e" roughness={0.25} />
        </mesh>
        <HairStrands count={46} length={0.63} radius={0.015} seed={19} spread={0.30} />
        <HairStrands count={22} length={0.56} radius={0.007} seed={55} spread={0.34} />
      </group>
      <group ref={colourHair} visible={false} scale={0.001}>
        <HairStrands count={26} length={0.60} radius={0.007} seed={83} spread={0.32} colour />
      </group>
    </group>
  );
}
function SalonChair() {
  return (
    <group position={[0, -0.65, -0.23]}>
      <mesh position={[0, -0.82, 0]}>
        <cylinderGeometry args={[0.43, 0.48, 0.07, 40]} />
        <meshStandardMaterial color="#a88760" metalness={0.84} roughness={0.22} />
      </mesh>
      <mesh position={[0, -0.48, 0]}>
        <cylinderGeometry args={[0.075, 0.09, 0.64, 24]} />
        <meshStandardMaterial color="#8d6d4b" metalness={0.78} roughness={0.26} />
      </mesh>
      <mesh position={[0, -0.1, 0]}>
        <boxGeometry args={[0.82, 0.17, 0.70]} />
        <meshStandardMaterial color="#171411" roughness={0.44} />
      </mesh>
      <mesh position={[0, 0.31, -0.30]} rotation={[-0.08, 0, 0]}>
        <boxGeometry args={[0.76, 0.84, 0.16]} />
        <meshStandardMaterial color="#211b17" roughness={0.46} />
      </mesh>
      <mesh position={[0, 0.73, -0.30]}>
        <sphereGeometry args={[1, 26, 18]} />
        <meshStandardMaterial color="#211b17" roughness={0.46} />
      </mesh>
      {[-1, 1].map((side) => (
        <group key={side}>
          <mesh position={[side * 0.45, 0.12, 0]}>
            <boxGeometry args={[0.13, 0.11, 0.58]} />
            <meshStandardMaterial color="#171411" roughness={0.42} />
          </mesh>
          <mesh position={[side * 0.45, 0.18, 0.20]}>
            <cylinderGeometry args={[0.025, 0.025, 0.35, 16]} />
            <meshStandardMaterial color="#a88760" metalness={0.8} roughness={0.24} />
          </mesh>
        </group>
      ))}
    </group>
  );
}
function ClientFigure({
  longHair,
  shortHair,
  colourHair,
}: {
  longHair: RefObject<Group | null>;
  shortHair: RefObject<Group | null>;
  colourHair: RefObject<Group | null>;
}) {
  return (
    <group position={[-0.12, 0, 0]}>
      <SalonChair />
      <mesh position={[0, -0.54, 0.03]} scale={[0.38, 0.53, 0.28]}>
        <sphereGeometry args={[1, 36, 28]} />
        <meshStandardMaterial color="#29211c" roughness={0.62} />
      </mesh>
      <mesh position={[0, -0.44, 0.035]} scale={[0.43, 0.19, 0.29]}>
        <sphereGeometry args={[1, 36, 24]} />
        <meshStandardMaterial color="#2a221d" roughness={0.68} />
      </mesh>
      <mesh position={[0, -0.79, 0.11]} rotation={[0.04, 0, 0]}>
        <cylinderGeometry args={[0.35, 0.47, 0.82, 48, 2, true]} />
        <meshStandardMaterial color="#171513" roughness={0.7} side={2} />
      </mesh>
      <mesh position={[0, -1.205, 0.11]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.465, 0.018, 10, 48]} />
        <meshStandardMaterial color="#9f805a" metalness={0.5} roughness={0.38} />
      </mesh>
      <mesh position={[0, -0.20, 0.10]} scale={[0.10, 0.18, 0.10]}>
        <sphereGeometry args={[1, 24, 18]} />
        <meshStandardMaterial color="#b98265" roughness={0.5} />
      </mesh>
      <mesh position={[0, 0.49, 0.055]} scale={[0.255, 0.315, 0.205]}>
        <sphereGeometry args={[1, 40, 30]} />
        <meshStandardMaterial color="#c58f73" roughness={0.46} />
      </mesh>
      {[-1, 1].map((side) => (
        <group key={side}>
          <mesh position={[side * 0.093, 0.54, 0.241]} scale={[0.035, 0.020, 0.013]}>
            <sphereGeometry args={[1, 20, 14]} />
            <meshStandardMaterial color="#f3e5d6" roughness={0.32} />
          </mesh>
          <mesh position={[side * 0.093, 0.54, 0.254]} scale={[0.013, 0.016, 0.010]}>
            <sphereGeometry args={[1, 16, 12]} />
            <meshStandardMaterial color="#3e2a20" roughness={0.3} />
          </mesh>
          <mesh position={[side * 0.095, 0.59, 0.241]} rotation={[0, 0, side * -0.08]}>
            <boxGeometry args={[0.078, 0.009, 0.012]} />
            <meshStandardMaterial color="#493027" roughness={0.52} />
          </mesh>
          <mesh position={[side * 0.265, 0.47, 0.025]} scale={[0.045, 0.072, 0.045]}>
            <sphereGeometry args={[1, 20, 16]} />
            <meshStandardMaterial color="#b98265" roughness={0.48} />
          </mesh>
        </group>
      ))}
      <mesh position={[0, 0.45, 0.258]} scale={[0.026, 0.058, 0.026]}>
        <sphereGeometry args={[1, 20, 16]} />
        <meshStandardMaterial color="#b98265" roughness={0.46} />
      </mesh>
      <mesh position={[0, 0.36, 0.252]} scale={[0.057, 0.016, 0.012]}>
        <sphereGeometry args={[1, 20, 14]} />
        <meshStandardMaterial color="#a65f5b" roughness={0.4} />
      </mesh>
      <Hair longHair={longHair} shortHair={shortHair} colourHair={colourHair} />
    </group>
  );
}
type Point3 = [number, number, number];

function ArticulatedFinger({
  points,
  radius = 0.012,
  color = "#bd896e",
}: {
  points: [Point3, Point3, Point3];
  radius?: number;
  color?: string;
}) {
  return (
    <>
      <Segment from={points[0]} to={points[1]} radius={radius} color={color} />
      <mesh position={points[1]}>
        <sphereGeometry args={[radius * 1.12, 14, 10]} />
        <meshStandardMaterial color={color} roughness={0.48} />
      </mesh>
      <Segment from={points[1]} to={points[2]} radius={radius * 0.88} color={color} />
      <mesh position={points[2]}>
        <sphereGeometry args={[radius * 0.9, 14, 10]} />
        <meshStandardMaterial color={color} roughness={0.48} />
      </mesh>
    </>
  );
}

function StylistAndTools({
  scissors,
  bladeLeft,
  bladeRight,
  brush,
}: {
  scissors: RefObject<Group | null>;
  bladeLeft: RefObject<Group | null>;
  bladeRight: RefObject<Group | null>;
  brush: RefObject<Group | null>;
}) {
  return (
    <group>
      {/* The stylist stands just behind and to the client's right. The face,
          shoulders and apron are kept separate from the client's silhouette. */}
      <group position={[0.68, 0.12, -0.58]}>
        <mesh position={[0, 0.25, 0]} scale={[0.42, 0.56, 0.235]}>
          <sphereGeometry args={[1, 32, 26]} />
          <meshStandardMaterial color="#302925" roughness={0.64} />
        </mesh>
        <mesh position={[0, 0.62, 0.015]} scale={[0.53, 0.19, 0.255]}>
          <sphereGeometry args={[1, 32, 22]} />
          <meshStandardMaterial color="#38302a" roughness={0.58} />
        </mesh>
        <mesh position={[0, 0.98, 0.07]} scale={[0.19, 0.255, 0.17]}>
          <sphereGeometry args={[1, 36, 28]} />
          <meshStandardMaterial color="#bd896e" roughness={0.46} />
        </mesh>
        <mesh position={[0, 1.12, 0.005]} scale={[0.205, 0.15, 0.18]}>
          <sphereGeometry args={[1, 32, 22]} />
          <meshStandardMaterial color="#241712" roughness={0.3} />
        </mesh>
        <mesh position={[-0.16, 1.12, -0.005]} scale={[0.085, 0.095, 0.09]}>
          <sphereGeometry args={[1, 22, 18]} />
          <meshStandardMaterial color="#281a14" roughness={0.36} />
        </mesh>
        {[-1, 1].map((side) => (
          <group key={side}>
            <mesh position={[side * 0.066, 1.015, 0.226]} scale={[0.024, 0.014, 0.012]}>
              <sphereGeometry args={[1, 16, 12]} />
              <meshStandardMaterial color="#f0dfcf" roughness={0.34} />
            </mesh>
            <mesh position={[side * 0.066, 1.015, 0.236]} scale={[0.010, 0.012, 0.008]}>
              <sphereGeometry args={[1, 14, 10]} />
              <meshStandardMaterial color="#392920" roughness={0.3} />
            </mesh>
          </group>
        ))}
        <mesh position={[0, 0.94, 0.239]} scale={[0.022, 0.044, 0.018]}>
          <sphereGeometry args={[1, 16, 12]} />
          <meshStandardMaterial color="#b27a61" roughness={0.42} />
        </mesh>
      </group>

      {/* Sleeves and forearms form one continuous reach toward the client's head. */}
      <Segment from={[0.38, 0.87, -0.40]} to={[0.14, 0.72, 0.015]} radius={0.105} color="#302925" />
      <Segment from={[0.14, 0.72, 0.015]} to={[-0.39, 0.70, 0.43]} radius={0.061} color="#bd896e" />
      <Segment from={[1.00, 0.87, -0.40]} to={[0.73, 0.75, 0.015]} radius={0.105} color="#302925" />
      <Segment from={[0.73, 0.75, 0.015]} to={[0.36, 0.74, 0.43]} radius={0.061} color="#bd896e" />

      {/* Palm volumes sit over the forearm ends; individual fingers curl around
          the two scissor loops and the colour-brush handle. */}
      <mesh position={[-0.39, 0.70, 0.465]} scale={[0.078, 0.052, 0.047]} rotation={[0.1, 0, -0.12]}>
        <sphereGeometry args={[1, 28, 20]} />
        <meshStandardMaterial color="#c18c70" roughness={0.46} />
      </mesh>
      <ArticulatedFinger points={[[-0.435, 0.715, 0.505], [-0.43, 0.675, 0.548], [-0.404, 0.635, 0.548]]} />
      <ArticulatedFinger points={[[-0.39, 0.72, 0.51], [-0.355, 0.679, 0.548], [-0.308, 0.635, 0.548]]} />
      <ArticulatedFinger points={[[-0.45, 0.695, 0.493], [-0.47, 0.735, 0.53], [-0.437, 0.765, 0.55]]} radius={0.014} />
      <ArticulatedFinger points={[[-0.345, 0.704, 0.49], [-0.325, 0.675, 0.535], [-0.315, 0.655, 0.55]]} radius={0.010} />

      <mesh position={[0.36, 0.74, 0.465]} scale={[0.078, 0.052, 0.047]} rotation={[0.08, 0, 0.1]}>
        <sphereGeometry args={[1, 28, 20]} />
        <meshStandardMaterial color="#c18c70" roughness={0.46} />
      </mesh>
      <ArticulatedFinger points={[[0.30, 0.76, 0.505], [0.31, 0.72, 0.548], [0.345, 0.69, 0.56]]} />
      <ArticulatedFinger points={[[0.33, 0.785, 0.51], [0.35, 0.75, 0.555], [0.375, 0.71, 0.56]]} />
      <ArticulatedFinger points={[[0.39, 0.775, 0.505], [0.407, 0.735, 0.548], [0.402, 0.70, 0.56]]} />
      <ArticulatedFinger points={[[0.43, 0.735, 0.505], [0.412, 0.705, 0.552], [0.382, 0.695, 0.565]]} radius={0.014} />

      <group ref={scissors} position={[-0.36, 0.73, 0.53]} rotation={[0.08, 0.04, -0.66]}>
        <mesh>
          <sphereGeometry args={[0.024, 16, 12]} />
          <meshStandardMaterial color="#c9a675" metalness={0.9} roughness={0.18} />
        </mesh>
        <group ref={bladeLeft}>
          <mesh position={[0, 0.16, 0]}>
            <boxGeometry args={[0.016, 0.31, 0.012]} />
            <meshStandardMaterial color="#e8e1d7" metalness={0.95} roughness={0.16} />
          </mesh>
          <mesh position={[-0.044, -0.095, 0]}>
            <torusGeometry args={[0.047, 0.009, 8, 24]} />
            <meshStandardMaterial color="#c4a273" metalness={0.86} roughness={0.2} />
          </mesh>
        </group>
        <group ref={bladeRight}>
          <mesh position={[0.01, 0.16, 0.012]}>
            <boxGeometry args={[0.016, 0.31, 0.012]} />
            <meshStandardMaterial color="#c9c4bc" metalness={0.96} roughness={0.15} />
          </mesh>
          <mesh position={[0.052, -0.095, 0.012]}>
            <torusGeometry args={[0.047, 0.009, 8, 24]} />
            <meshStandardMaterial color="#c4a273" metalness={0.86} roughness={0.2} />
          </mesh>
        </group>
      </group>

      <group ref={brush} position={[0.36, 0.74, 0.53]} rotation={[0.05, 0.02, 0.58]}>
        <mesh position={[0, -0.105, 0]}>
          <cylinderGeometry args={[0.018, 0.022, 0.27, 16]} />
          <meshStandardMaterial color="#302018" roughness={0.34} />
        </mesh>
        <mesh position={[0, 0.045, 0]}>
          <cylinderGeometry args={[0.026, 0.026, 0.055, 16]} />
          <meshStandardMaterial color="#c19b6f" metalness={0.86} roughness={0.2} />
        </mesh>
        <mesh position={[0, 0.12, 0]}>
          <coneGeometry args={[0.048, 0.13, 16]} />
          <meshStandardMaterial color="#b47b4c" roughness={0.52} />
        </mesh>
        {Array.from({ length: 7 }, (_, index) => {
          const offset = (index - 3) * 0.010;
          return (
            <mesh
              key={index}
              position={[offset, 0.185 - Math.abs(offset) * 0.18, 0.003]}
              rotation={[0, 0, offset * 1.8]}
            >
              <cylinderGeometry args={[0.0022, 0.0032, 0.075, 6]} />
              <meshStandardMaterial color="#e0c49a" roughness={0.72} />
            </mesh>
          );
        })}
      </group>
    </group>
  );
}
function ActionTimeline({ reducedMotion }: { reducedMotion: boolean }) {
  const longHair = useRef<Group>(null);
  const shortHair = useRef<Group>(null);
  const colourHair = useRef<Group>(null);
  const scissors = useRef<Group>(null);
  const bladeLeft = useRef<Group>(null);
  const bladeRight = useRef<Group>(null);
  const brush = useRef<Group>(null);
  const finish = useRef<Group>(null);
  useFrame(({ clock, pointer, camera }) => {
    const progress = reducedMotion ? 0 : clamp01(craftScrollState.progress);
    const cut = ease(progress / 0.34);
    const colour = ease((progress - 0.33) / 0.34);
    const finishProgress = ease((progress - 0.66) / 0.34);
    const time = clock.elapsedTime;

    if (longHair.current) {
      longHair.current.visible = progress < 0.39;
      longHair.current.scale.y = 1 - cut * 0.48;
    }
    if (shortHair.current) {
      const reveal = ease((progress - 0.27) / 0.12);
      shortHair.current.visible = progress >= 0.27;
      shortHair.current.scale.setScalar(Math.max(0.001, reveal));
    }
    if (colourHair.current) {
      colourHair.current.visible = progress >= 0.33;
      colourHair.current.scale.set(1, Math.max(0.001, colour), 1);
    }
    if (scissors.current) {
      scissors.current.visible = progress < 0.36;
      scissors.current.position.y = 0.73 + Math.sin(time * 7.5) * 0.012;
    }
    const open = progress < 0.34 ? Math.sin(time * 9) * 0.22 : 0;
    if (bladeLeft.current) bladeLeft.current.rotation.z = open;
    if (bladeRight.current) bladeRight.current.rotation.z = -open;
    if (brush.current) {
      brush.current.visible = progress >= 0.32 && progress <= 0.72;
      brush.current.position.x = 0.36 - colour * 0.12;
      brush.current.position.y = 0.74 - colour * 0.28;
      brush.current.rotation.z = 0.32 - colour * 0.4;
    }
    if (finish.current) {
      finish.current.visible = progress > 0.66;
      finish.current.scale.setScalar(0.65 + finishProgress * 0.35);
      finish.current.rotation.y = finishProgress * 0.24;
    }
    if (!reducedMotion) {
      camera.position.x += (0.34 + pointer.x * 0.10 - camera.position.x) * 0.018;
      camera.position.y += (0.12 - pointer.y * 0.045 - camera.position.y) * 0.018;
      camera.lookAt(0.16, 0.02, 0);
    }
  });

  return (
    <>
      <ClientFigure longHair={longHair} shortHair={shortHair} colourHair={colourHair} />
      <StylistAndTools scissors={scissors} bladeLeft={bladeLeft} bladeRight={bladeRight} brush={brush} />
      <group ref={finish} visible={false}>
        {[
          [-0.48, 0.28, 0.22],
          [0.46, 0.12, 0.17],
          [0.28, -0.34, 0.12],
          [-0.31, -0.22, 0.16],
        ].map((position, index) => (
          <mesh key={index} position={position as [number, number, number]} scale={0.012}>
            <octahedronGeometry args={[1, 0]} />
            <meshBasicMaterial color="#d6b27b" transparent opacity={0.62} />
          </mesh>
        ))}
      </group>
    </>
  );
}

function Lighting() {
  return (
    <>
      <hemisphereLight args={["#e9d8c1", "#100b08", 1.15]} />
      <ambientLight color="#a88562" intensity={0.28} />
      <directionalLight color="#f4e4cf" intensity={2.1} position={[-3.5, 4.5, 4]} />
      <directionalLight color="#bd8c5f" intensity={1.3} position={[3.4, 2.2, -2.5]} />
      <pointLight color="#d7b181" intensity={24} distance={8} position={[0, 1.8, 2.5]} />
    </>
  );
}

export default function SalonHeroScene() {
  const hostRef = useRef<HTMLDivElement>(null);
  const [isVisible, setIsVisible] = useState(true);
  const [isSmallScreen, setIsSmallScreen] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [firstFrame, setFirstFrame] = useState(false);
  const [contextLost, setContextLost] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const contextHandlerRef = useRef<((event: Event) => void) | null>(null);

  const canRenderWebGL = useSyncExternalStore(
    subscribeToWebGL,
    getWebGLSnapshot,
    () => false,
  );

  useEffect(() => {
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const small = window.matchMedia("(max-width: 820px)");
    const update = () => {
      setReducedMotion(motion.matches);
      setIsSmallScreen(small.matches);
    };
    update();
    motion.addEventListener("change", update);
    small.addEventListener("change", update);
    return () => {
      motion.removeEventListener("change", update);
      small.removeEventListener("change", update);
    };
  }, []);

  useEffect(() => {
    const element = hostRef.current;
    if (!element || !("IntersectionObserver" in window)) return;
    const observer = new IntersectionObserver(
      ([entry]) => setIsVisible(entry.isIntersecting),
      { rootMargin: "140px" },
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  useEffect(
    () => () => {
      const canvas = canvasRef.current;
      const handler = contextHandlerRef.current;
      if (canvas && handler) canvas.removeEventListener("webglcontextlost", handler);
    },
    [],
  );

  const sceneState = !canRenderWebGL
    ? "webgl-failed"
    : contextLost
      ? "fallback"
      : firstFrame
        ? "ready"
        : "booting";

  return (
    <div className="salon-scene" ref={hostRef} data-scene-status={sceneState}>
      <div
        className={firstFrame && !contextLost ? "salon-scene-fallback is-hidden" : "salon-scene-fallback"}
        aria-hidden="true"
      >
        <span />
      </div>
      {canRenderWebGL && !contextLost ? (
        <Canvas
          aria-hidden="true"
          dpr={[1, isSmallScreen ? 1.15 : 1.5]}
          camera={{
            position: [0.34, 0.12, isSmallScreen ? 6.9 : 6.35],
            fov: 32,
            near: 0.1,
            far: 40,
          }}
          frameloop={!isVisible ? "never" : reducedMotion ? "demand" : "always"}
          gl={{
            alpha: true,
            antialias: !isSmallScreen,
            powerPreference: "high-performance",
          }}
          onCreated={({ gl }) => {
            const canvas = gl.domElement;
            const onLost = (event: Event) => {
              event.preventDefault();
              setContextLost(true);
            };
            canvasRef.current = canvas;
            contextHandlerRef.current = onLost;
            canvas.addEventListener("webglcontextlost", onLost);
          }}
          fallback={
            <div className="salon-scene-unavailable" role="status">
              WebGL is unavailable. The original artwork remains visible.
            </div>
          }
        >
          <FirstFrameSignal onFirstFrame={() => setFirstFrame(true)} />
          <Lighting />
          <ActionTimeline reducedMotion={reducedMotion} />
        </Canvas>
      ) : (
        <div className="salon-scene-unavailable" aria-hidden="true" />
      )}
      <div className="salon-scene-status" role="status" aria-live="polite">
        {!canRenderWebGL
          ? "WebGL unavailable · original artwork remains visible"
          : contextLost
            ? "3D scene paused · original artwork remains visible"
            : firstFrame
              ? "Original procedural 3D cut and colour study"
              : "Preparing the salon study"}
      </div>
    </div>
  );
}
