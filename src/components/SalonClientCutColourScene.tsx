"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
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
  return Array.from({ length: count }, (_, index) => {
    const angle = (index / count) * Math.PI * 2 + seed * 0.13;
    const phase = index * 1.63 + seed;
    const side = Math.cos(angle);
    const front = Math.sin(angle);
    const rootRadius = 0.15 + ((index * 17) % 9) * 0.005;
    const endRadius = spread * (0.82 + ((index * 7) % 9) * 0.035);
    const points = [
      new Vector3(side * rootRadius, 0.19, front * 0.17),
      new Vector3(side * 0.22, -0.08, front * 0.20),
      new Vector3(side * (0.24 + endRadius * 0.45), -length * 0.42, front * 0.18),
      new Vector3(
        side * (0.22 + endRadius * 0.82) + Math.sin(phase) * 0.035,
        -length * 0.76,
        front * 0.12 + Math.cos(phase) * 0.03,
      ),
      new Vector3(
        side * (0.19 + endRadius) + Math.sin(phase * 0.8) * 0.045,
        -length,
        front * 0.045,
      ),
    ];
    return new TubeGeometry(new CatmullRomCurve3(points), 26, radius, 5, false);
  });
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
        <mesh position={[0, 0.14, -0.005]} scale={[0.255, 0.205, 0.22]}>
          <sphereGeometry args={[1, 28, 22]} />
          <meshStandardMaterial color="#21130e" roughness={0.27} />
        </mesh>
        <HairStrands count={40} length={1.18} radius={0.014} seed={12} spread={0.34} />
        <HairStrands count={18} length={1.08} radius={0.006} seed={42} spread={0.38} />
      </group>
      <group ref={shortHair} visible={false} scale={0.001}>
        <mesh position={[0, 0.14, -0.005]} scale={[0.255, 0.205, 0.22]}>
          <sphereGeometry args={[1, 28, 22]} />
          <meshStandardMaterial color="#21130e" roughness={0.27} />
        </mesh>
        <HairStrands count={34} length={0.63} radius={0.014} seed={19} spread={0.30} />
        <HairStrands count={16} length={0.54} radius={0.006} seed={55} spread={0.34} />
      </group>
      <group ref={colourHair} visible={false} scale={0.001}>
        <HairStrands count={20} length={0.60} radius={0.0065} seed={83} spread={0.32} colour />
      </group>
    </group>
  );
}

function SalonChair() {
  return (
    <group position={[0, -0.65, -0.23]}>
      <mesh position={[0, -0.82, 0]}>
        <cylinderGeometry args={[0.43, 0.48, 0.07, 36]} />
        <meshStandardMaterial color="#a88760" metalness={0.84} roughness={0.24} />
      </mesh>
      <mesh position={[0, -0.48, 0]}>
        <cylinderGeometry args={[0.075, 0.085, 0.64, 22]} />
        <meshStandardMaterial color="#8d6d4b" metalness={0.78} roughness={0.28} />
      </mesh>
      <mesh position={[0, -0.1, 0]}>
        <boxGeometry args={[0.78, 0.15, 0.68]} />
        <meshStandardMaterial color="#171411" roughness={0.48} />
      </mesh>
      <mesh position={[0, 0.32, -0.29]} rotation={[-0.09, 0, 0]}>
        <boxGeometry args={[0.74, 0.83, 0.14]} />
        <meshStandardMaterial color="#1c1713" roughness={0.5} />
      </mesh>
      {[-1, 1].map((side) => (
        <mesh key={side} position={[side * 0.43, 0.12, 0]}>
          <boxGeometry args={[0.12, 0.09, 0.58]} />
          <meshStandardMaterial color="#171411" roughness={0.46} />
        </mesh>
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
    <group>
      <SalonChair />
      <mesh position={[0, -0.57, 0.03]} scale={[0.34, 0.48, 0.24]}>
        <sphereGeometry args={[1, 28, 22]} />
        <meshStandardMaterial color="#9b795e" roughness={0.58} />
      </mesh>
      <mesh position={[0, -0.78, 0.11]} rotation={[0.08, 0, 0]}>
        <cylinderGeometry args={[0.16, 0.48, 0.76, 40, 1, true]} />
        <meshStandardMaterial color="#171513" roughness={0.72} side={2} />
      </mesh>
      <mesh position={[0, -0.26, 0.1]}>
        <torusGeometry args={[0.17, 0.024, 10, 36]} />
        <meshStandardMaterial color="#b39169" metalness={0.55} roughness={0.34} />
      </mesh>
      <mesh position={[0, 0.2, 0.05]} scale={[0.095, 0.18, 0.09]}>
        <sphereGeometry args={[1, 22, 18]} />
        <meshStandardMaterial color="#b98265" roughness={0.5} />
      </mesh>
      <mesh position={[0, 0.49, 0.055]} scale={[0.245, 0.31, 0.2]}>
        <sphereGeometry args={[1, 36, 28]} />
        <meshStandardMaterial color="#c58f73" roughness={0.48} />
      </mesh>
      {[-1, 1].map((side) => (
        <group key={side}>
          <mesh position={[side * 0.092, 0.53, 0.239]} scale={[0.031, 0.017, 0.012]}>
            <sphereGeometry args={[1, 18, 14]} />
            <meshStandardMaterial color="#eee0d0" roughness={0.34} />
          </mesh>
          <mesh position={[side * 0.092, 0.53, 0.251]} scale={[0.012, 0.014, 0.009]}>
            <sphereGeometry args={[1, 14, 10]} />
            <meshStandardMaterial color="#4a3024" roughness={0.32} />
          </mesh>
          <mesh position={[side * 0.26, 0.47, 0.02]} scale={[0.045, 0.07, 0.04]}>
            <sphereGeometry args={[1, 18, 14]} />
            <meshStandardMaterial color="#b98265" roughness={0.5} />
          </mesh>
          <mesh position={[side * 0.093, 0.585, 0.238]} rotation={[0, 0, side * -0.08]}>
            <boxGeometry args={[0.075, 0.008, 0.012]} />
            <meshStandardMaterial color="#493027" roughness={0.55} />
          </mesh>
        </group>
      ))}
      <mesh position={[0, 0.45, 0.259]} scale={[0.025, 0.052, 0.026]}>
        <sphereGeometry args={[1, 18, 14]} />
        <meshStandardMaterial color="#b98265" roughness={0.48} />
      </mesh>
      <mesh position={[0, 0.365, 0.243]} scale={[0.055, 0.014, 0.011]}>
        <sphereGeometry args={[1, 18, 14]} />
        <meshStandardMaterial color="#9f5d59" roughness={0.42} />
      </mesh>
      <Hair longHair={longHair} shortHair={shortHair} colourHair={colourHair} />
    </group>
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
      <mesh position={[0, 0.67, -0.62]} scale={[0.46, 0.68, 0.22]}>
        <sphereGeometry args={[1, 26, 20]} />
        <meshStandardMaterial color="#11100f" roughness={0.68} />
      </mesh>
      <mesh position={[0, 1.18, -0.58]} scale={[0.2, 0.25, 0.18]}>
        <sphereGeometry args={[1, 22, 18]} />
        <meshStandardMaterial color="#b98265" roughness={0.5} />
      </mesh>
      <Segment from={[-0.43, 1.04, -0.34]} to={[-0.34, 0.86, 0.02]} radius={0.09} color="#141210" />
      <Segment from={[-0.34, 0.86, 0.02]} to={[-0.19, 0.76, 0.43]} radius={0.064} color="#bd8d70" />
      <Segment from={[0.43, 1.04, -0.34]} to={[0.34, 0.88, 0.02]} radius={0.09} color="#141210" />
      <Segment from={[0.34, 0.88, 0.02]} to={[0.2, 0.82, 0.42]} radius={0.064} color="#bd8d70" />
      {[-1, 1].map((side) => (
        <mesh key={side} position={[side * 0.2, 0.79, 0.44]} scale={[0.07, 0.055, 0.06]}>
          <sphereGeometry args={[1, 18, 14]} />
          <meshStandardMaterial color="#bd8d70" roughness={0.48} />
        </mesh>
      ))}

      <group ref={scissors} position={[-0.31, 0.77, 0.57]} rotation={[0.04, 0, 0.24]}>
        <mesh>
          <sphereGeometry args={[0.025, 14, 10]} />
          <meshStandardMaterial color="#c9a675" metalness={0.88} roughness={0.2} />
        </mesh>
        <group ref={bladeLeft}>
          <mesh position={[0, 0.17, 0]}>
            <boxGeometry args={[0.018, 0.34, 0.012]} />
            <meshStandardMaterial color="#e7dfd2" metalness={0.92} roughness={0.18} />
          </mesh>
          <mesh position={[-0.045, -0.1, 0]}>
            <torusGeometry args={[0.052, 0.009, 8, 20]} />
            <meshStandardMaterial color="#b9976e" metalness={0.84} roughness={0.24} />
          </mesh>
        </group>
        <group ref={bladeRight}>
          <mesh position={[0, 0.17, 0.012]}>
            <boxGeometry args={[0.018, 0.34, 0.012]} />
            <meshStandardMaterial color="#c6c2ba" metalness={0.94} roughness={0.16} />
          </mesh>
          <mesh position={[0.045, -0.1, 0.012]}>
            <torusGeometry args={[0.052, 0.009, 8, 20]} />
            <meshStandardMaterial color="#b9976e" metalness={0.84} roughness={0.24} />
          </mesh>
        </group>
      </group>

      <group position={[-0.49, 0.69, 0.44]} rotation={[0, 0, -0.75]}>
        <mesh>
          <boxGeometry args={[0.28, 0.035, 0.025]} />
          <meshStandardMaterial color="#241a14" roughness={0.36} />
        </mesh>
        {Array.from({ length: 12 }, (_, index) => (
          <mesh key={index} position={[-0.125 + index * 0.023, -0.065, 0]}>
            <boxGeometry args={[0.008, 0.11, 0.012]} />
            <meshStandardMaterial color="#c4a174" metalness={0.28} roughness={0.4} />
          </mesh>
        ))}
      </group>

      <group ref={brush} position={[0.43, 0.8, 0.51]} rotation={[0, 0, 0.32]}>
        <mesh position={[0, -0.11, 0]}>
          <cylinderGeometry args={[0.018, 0.022, 0.28, 14]} />
          <meshStandardMaterial color="#302018" roughness={0.34} />
        </mesh>
        <mesh position={[0, 0.045, 0]}>
          <cylinderGeometry args={[0.025, 0.025, 0.055, 14]} />
          <meshStandardMaterial color="#b9976e" metalness={0.84} roughness={0.22} />
        </mesh>
        <mesh position={[0, 0.12, 0]}>
          <coneGeometry args={[0.045, 0.13, 14]} />
          <meshStandardMaterial color="#b47b4c" roughness={0.58} />
        </mesh>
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
  const { camera } = useThree();

  useFrame(({ clock, pointer }) => {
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
      scissors.current.position.y = 0.77 + Math.sin(time * 7.5) * 0.012;
    }
    const open = progress < 0.34 ? Math.sin(time * 9) * 0.22 : 0;
    if (bladeLeft.current) bladeLeft.current.rotation.z = open;
    if (bladeRight.current) bladeRight.current.rotation.z = -open;
    if (brush.current) {
      brush.current.visible = progress >= 0.32 && progress <= 0.72;
      brush.current.position.x = 0.43 - colour * 0.28;
      brush.current.position.y = 0.8 - colour * 0.47;
      brush.current.rotation.z = 0.32 - colour * 0.4;
    }
    if (finish.current) {
      finish.current.visible = progress > 0.66;
      finish.current.scale.setScalar(0.65 + finishProgress * 0.35);
      finish.current.rotation.y = finishProgress * 0.24;
    }
    if (!reducedMotion) {
      camera.position.x += (pointer.x * 0.12 - camera.position.x) * 0.018;
      camera.position.y += (0.08 - pointer.y * 0.045 - camera.position.y) * 0.018;
      camera.lookAt(0, -0.13, 0);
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
            position: [0, 0.12, isSmallScreen ? 7.0 : 6.4],
            fov: 34,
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
