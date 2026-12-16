"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { ContactShadows, Environment, Lightformer } from "@react-three/drei";
import {
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import {
  BufferGeometry,
  CatmullRomCurve3,
  Color,
  Float32BufferAttribute,
  Group,
  MeshPhysicalMaterial,
  PointLight,
  TubeGeometry,
  Vector2,
  Vector3,
} from "three";
import { craftScrollState } from "@/lib/craft-scroll";
import { SalonCombModel, SalonScissorsModel } from "@/components/SalonModelLoader";

/**
 * Velvet Salon and Spa — hero art direction object.
 *
 * This is a procedurally built sculptural installation: a falling mass of
 * satin hair strands settling into a polished basin, framed by soft studio
 * light. Every mesh is generated in code from owned geometry, so the scene
 * carries no third-party asset, licence or release obligation.
 *
 * It replaces the earlier `/models/salon-colour-session.glb` usage. That GLB is
 * a trimesh-generated low-poly concept with flat colours, 141 separate
 * toy-scale meshes, no image textures, no skeletal rig and no animation clips —
 * see production/THREE_D_MODEL_DIAGNOSTIC.md for the evidence.
 *
 * Motion here is scene movement only (turntable, float, shell drift, camera
 * parallax, restrained light variation). There is no rig and no clip, so no
 * character animation is created or implied.
 */

let webGLAvailable: boolean | undefined;

function getWebGLSnapshot() {
  if (typeof window === "undefined") return false;
  if (webGLAvailable !== undefined) return webGLAvailable;

  try {
    const testCanvas = document.createElement("canvas");
    const context =
      testCanvas.getContext("webgl2") ?? testCanvas.getContext("webgl");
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

/* ------------------------------------------------------------------ *
 * Geometry
 * ------------------------------------------------------------------ */

/**
 * Strand materials drawn from the house palette — warm stone through antique
 * bronze — so the sculpture reads as part of the same material world as the
 * page rather than as a separate yellow-gold prop.
 */
const STRAND_MATERIALS = [
  { color: "#e8dcc6", roughness: 0.3, metalness: 0.24 },
  { color: "#cdb28e", roughness: 0.33, metalness: 0.28 },
  { color: "#b3946e", roughness: 0.38, metalness: 0.26 },
  { color: "#9c8061", roughness: 0.44, metalness: 0.2 },
  { color: "#f4efe7", roughness: 0.27, metalness: 0.18 },
] as const;

/**
 * Three concentric shells give the mass its depth: a tight core, the main
 * body, and a wider, shorter outer veil. Grouping by shell also lets each
 * layer drift with its own phase offset, so the sculpture reads as one
 * coordinated object rather than a rigid cone.
 */
const SHELLS = [
  { crown: 0.68, splay: 0.6, drop: 1.02, radius: 0.82, y: 0.16, drift: 0.85, phase: 0.0 },
  { crown: 1.0, splay: 1.0, drop: 0.98, radius: 1.0, y: 0.0, drift: 1.0, phase: 1.15 },
  { crown: 1.36, splay: 1.3, drop: 0.86, radius: 1.22, y: -0.16, drift: 1.22, phase: 2.35 },
] as const;

const SHELL_STRANDS = 34; // per shell; 3 shells => 102 strands

/** Deterministic 0..1 pseudo-random so the sculpture is stable every render. */
function seeded(index: number) {
  const raw = Math.sin(index * 127.1 + 311.7) * 43758.5453;
  return raw - Math.floor(raw);
}

const STRAND_TOP = 1.4;
const STRAND_DROP = 2.9;
/** Resting height of the sculpture inside the hero viewport. */
const SCULPTURE_BASE_Y = -0.3;

function buildStrandGeometry(index: number, count: number) {
  const shell = SHELLS[index % SHELLS.length];
  const within = Math.floor(index / SHELLS.length);
  const t = count > 1 ? within / (count - 1) : 0;
  const jitter = seeded(index + 1);
  const crown = seeded(index + 91);

  // Each strand leaves the crown at its own angle, then falls with a soft
  // flare and a gentle drift — a flowing mass rather than a rigid cone.
  const angle = t * Math.PI * 2 + crown * 0.34 + shell.phase;
  const crownRadius = (0.085 + jitter * 0.12) * shell.crown;
  const length = STRAND_DROP * (0.93 + jitter * 0.1) * shell.drop;
  const drift = (0.13 + seeded(index + 5) * 0.15) * shell.drift;

  const points: Vector3[] = [];
  const segments = 16;

  for (let step = 0; step <= segments; step += 1) {
    const u = step / segments;
    // Crown → flare → slight gather at the tips: a soft, vase-like silhouette.
    const splay =
      crownRadius +
      Math.sin(u * Math.PI * 0.92) * (0.7 + jitter * 0.42) * shell.splay;
    const sway = Math.sin(u * Math.PI * 1.15 + crown * 2) * drift;
    const wobble = Math.sin(u * 5.4 + jitter * 6.283) * 0.022;

    points.push(
      new Vector3(
        Math.cos(angle) * splay + sway + wobble * 0.6,
        STRAND_TOP - u * length + shell.y,
        Math.sin(angle) * splay * 0.74 + wobble,
      ),
    );
  }

  const curve = new CatmullRomCurve3(points);
  // Outer-veil strands read finer so the silhouette stays delicate.
  const radius = (0.0085 + jitter * 0.013) * shell.radius;
  return new TubeGeometry(curve, 46, radius, 5, false);
}

/* ------------------------------------------------------------------ *
 * Scene pieces
 * ------------------------------------------------------------------ */

function Shell({
  index,
  materials,
  reducedMotion,
}: {
  index: number;
  materials: MeshPhysicalMaterial[];
  reducedMotion: boolean;
}) {
  const group = useRef<Group>(null);

  const geometries = useMemo(
    () =>
      Array.from({ length: SHELL_STRANDS }, (_, i) =>
        buildStrandGeometry(index + i * SHELLS.length, SHELL_STRANDS),
      ),
    [index],
  );

  useEffect(
    () => () => {
      geometries.forEach((geometry) => geometry.dispose());
    },
    [geometries],
  );

  const strands = useMemo(
    () =>
      geometries.map((geometry, i) => ({
        geometry,
        material:
          materials[Math.floor(seeded(index * 97 + i + 200) * materials.length)] ??
          materials[0],
        key: `strand-${index}-${i}`,
      })),
    [geometries, materials, index],
  );

  const phase = SHELLS[index].phase;

  useFrame(({ clock }) => {
    if (!group.current || reducedMotion) return;
    const t = clock.elapsedTime;
    const p = craftScrollState.progress;
    // Straight (0) -> Wavy (0.5) -> Curled (1.0): progressive shell twist + flare
    const curlFactor = Math.max(0, (p - 0.35) / 0.65);
    const waveFactor = Math.sin(Math.min(1, p * 1.5) * Math.PI);
    const shellSpread = 0.84 + p * 0.36;

    group.current.scale.set(
      shellSpread,
      1.08 - p * 0.16,
      shellSpread,
    );
    group.current.rotation.y =
      Math.sin(t * 0.28 + phase) * (0.02 + waveFactor * 0.06) +
      curlFactor * (0.35 + index * 0.42);
    group.current.rotation.x =
      Math.cos(t * 0.22 + phase) * (0.012 + waveFactor * 0.03);
  });

  return (
    <group ref={group}>
      {strands.map((strand) => (
        <mesh
          key={strand.key}
          geometry={strand.geometry}
          material={strand.material}
        />
      ))}
    </group>
  );
}

function Hairfall({
  materials,
  reducedMotion,
}: {
  materials: MeshPhysicalMaterial[];
  reducedMotion: boolean;
}) {
  return (
    <group>
      {SHELLS.map((_, index) => (
        <Shell
          key={`shell-${index}`}
          index={index}
          materials={materials}
          reducedMotion={reducedMotion}
        />
      ))}
    </group>
  );
}

function Basin() {
  const profile = useMemo(
    () => [
      new Vector2(0, 0),
      new Vector2(0.52, 0.015),
      new Vector2(0.84, 0.11),
      new Vector2(1.0, 0.3),
      new Vector2(1.04, 0.37),
      new Vector2(1.06, 0.4),
    ],
    [],
  );

  return (
    <group position={[0, -1.74, 0]}>
      <mesh>
        <latheGeometry args={[profile, 72]} />
        <meshPhysicalMaterial
          color="#b3946e"
          roughness={0.24}
          metalness={0.86}
          clearcoat={0.5}
          clearcoatRoughness={0.32}
          side={2}
        />
      </mesh>
      <mesh position={[0, 0.395, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[1.045, 0.011, 12, 96]} />
        <meshStandardMaterial
          color="#e8dcc6"
          roughness={0.22}
          metalness={0.92}
        />
      </mesh>
      <mesh position={[0, 0.09, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[0.95, 64]} />
        <meshStandardMaterial color="#211b17" roughness={0.72} metalness={0.2} />
      </mesh>
    </group>
  );
}

function AmbientDust({
  isSmallScreen,
  reducedMotion,
}: {
  isSmallScreen: boolean;
  reducedMotion: boolean;
}) {
  const points = useRef<Group>(null);

  const geometry = useMemo(() => {
    const count = isSmallScreen ? 5 : 14;
    const positions = new Float32Array(count * 3);

    for (let index = 0; index < count; index += 1) {
      positions[index * 3] = (((index * 37) % 101) / 101) * 4.4 - 2.2;
      positions[index * 3 + 1] = (((index * 61) % 97) / 97) * 3.6 - 1.8;
      positions[index * 3 + 2] = -1.1 + (index % 5) * 0.5;
    }

    const bufferGeometry = new BufferGeometry();
    bufferGeometry.setAttribute(
      "position",
      new Float32BufferAttribute(positions, 3),
    );
    return bufferGeometry;
  }, [isSmallScreen]);

  useEffect(() => () => geometry.dispose(), [geometry]);

  useFrame(({ clock }) => {
    if (!reducedMotion && points.current) {
      points.current.rotation.y = Math.sin(clock.elapsedTime * 0.09) * 0.02;
    }
  });

  return (
    <group ref={points}>
      <points geometry={geometry}>
        <pointsMaterial
          color="#e8dcc6"
          size={0.016}
          transparent
          opacity={0.36}
          depthWrite={false}
          sizeAttenuation
        />
      </points>
    </group>
  );
}

function CameraRig({ reducedMotion }: { reducedMotion: boolean }) {
  const { camera } = useThree();
  const pointer = useRef({ x: 0, y: 0 });
  const restY = 0.32;

  useEffect(() => {
    camera.position.set(0, restY, 6.4);
    camera.lookAt(0, -0.05, 0);
  }, [camera, restY]);

  // Listen at the window level so the scene layer itself can stay
  // `pointer-events: none` and never intercept hero links.
  useEffect(() => {
    if (reducedMotion) {
      pointer.current.x = 0;
      pointer.current.y = 0;
      return;
    }

    const onPointerMove = (event: PointerEvent) => {
      pointer.current.x = (event.clientX / window.innerWidth) * 2 - 1;
      pointer.current.y = (event.clientY / window.innerHeight) * 2 - 1;
    };

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    return () => window.removeEventListener("pointermove", onPointerMove);
  }, [reducedMotion]);

  useFrame(({ camera: activeCamera }, delta) => {
    if (reducedMotion) return;

    const ease = 1 - Math.pow(0.0025, Math.min(delta, 0.1));
    const targetX = pointer.current.x * 0.42;
    const targetY = restY - pointer.current.y * 0.22;

    activeCamera.position.x += (targetX - activeCamera.position.x) * ease;
    activeCamera.position.y += (targetY - activeCamera.position.y) * ease;
    activeCamera.lookAt(0, -0.05, 0);
  });

  return null;
}

/** Warm studio rig with a restrained, slow intensity variation. */
function LightRig({ reducedMotion }: { reducedMotion: boolean }) {
  const warmKey = useRef<PointLight>(null);
  const bronze = useRef<PointLight>(null);

  useFrame(({ clock }) => {
    if (reducedMotion) return;
    const t = clock.elapsedTime;
    if (warmKey.current) warmKey.current.intensity = 22 + Math.sin(t * 0.35) * 2.4;
    if (bronze.current) bronze.current.intensity = 14 + Math.cos(t * 0.27) * 1.6;
  });

  return (
    <>
      <hemisphereLight args={["#e8dcc6", "#11110f", 0.85]} />
      <directionalLight color="#f4efe7" intensity={2.4} position={[-3.2, 5, 4.2]} />
      <directionalLight color="#b3946e" intensity={1.15} position={[4, 2.4, -3]} />
      <pointLight
        ref={warmKey}
        color="#ded4c6"
        intensity={22}
        distance={13}
        position={[1.9, 1.7, 3.3]}
      />
      <pointLight
        ref={bronze}
        color="#9c8061"
        intensity={14}
        distance={11}
        position={[-2.3, -0.7, 2.2]}
      />
      <Environment resolution={128} frames={1}>
        <Lightformer
          form="rect"
          intensity={2.6}
          color="#f4efe7"
          position={[0, 3.2, 2.2]}
          scale={[6, 3, 1]}
        />
        <Lightformer
          form="rect"
          intensity={1.15}
          color="#b3946e"
          position={[-3.1, 0.6, 1]}
          rotation-y={Math.PI / 2.4}
          scale={[3, 5, 1]}
        />
        <Lightformer
          form="rect"
          intensity={0.9}
          color="#9c8061"
          position={[3.1, -1, -1]}
          rotation-y={-Math.PI / 2.4}
          scale={[3, 4, 1]}
        />
      </Environment>
    </>
  );
}

/**
 * Soft contact shadow pooled under the basin. The basin is rotationally
 * symmetric, so a single baked pass stays correct while the strands turn.
 * Skipped on small screens to protect mobile fill-rate.
 */
function Ground({ baseY, fit }: { baseY: number; fit: number }) {
  return (
    <ContactShadows
      position={[0, baseY + fit * -1.7, 0]}
      scale={fit * 3.4}
      opacity={0.34}
      blur={2.8}
      far={1.6}
      resolution={256}
      frames={1}
      color="#11110f"
    />
  );
}

function Sculpture({
  reducedMotion,
  baseY,
}: {
  reducedMotion: boolean;
  baseY: number;
}) {
  const group = useRef<Group>(null);
  const { viewport } = useThree();

  const materials = useMemo(
    () =>
      STRAND_MATERIALS.map(
        (entry) =>
          new MeshPhysicalMaterial({
            color: new Color(entry.color),
            roughness: entry.roughness,
            metalness: entry.metalness,
            sheen: 0.8,
            sheenRoughness: 0.5,
            sheenColor: new Color("#e8dcc6"),
            clearcoat: 0.22,
            clearcoatRoughness: 0.4,
          }),
      ),
    [],
  );

  useEffect(
    () => () => {
      materials.forEach((material) => material.dispose());
    },
    [materials],
  );

  // Fit the sculpture into whatever box the hero gives us. Tying the width
  // divisor to the canvas aspect keeps the sculpture at a consistent share of
  // the frame, so it never crowds the hero copy on narrower desktop canvases.
  const fit = Math.max(
    0.42,
    Math.min(viewport.width / 3.75, viewport.height / 3.7),
  );

  useFrame(({ clock }) => {
    if (!group.current || reducedMotion) return;
    const elapsed = clock.elapsedTime;
    const scrollRot = craftScrollState.progress * Math.PI * 1.5;
    group.current.rotation.y = elapsed * 0.1 + scrollRot;
    group.current.rotation.z = Math.sin(elapsed * 0.23) * 0.012;
    group.current.position.y = baseY + Math.sin(elapsed * 0.42) * 0.02;
  });

  return (
    <group ref={group} scale={fit} position={[0, baseY, 0]}>
      <Hairfall materials={materials} reducedMotion={reducedMotion} />
      <Basin />
      <SalonScissorsModel />
      <SalonCombModel />
    </group>
  );
}

/**
 * Signals the first successfully rendered frame. A mounted canvas or a created
 * renderer is not proof that a frame was drawn, so readiness is only declared
 * after `useFrame` has run and the browser has composited that frame (double
 * rAF). This is what browser tests wait on.
 */
function FirstFrameSignal({ onFirstFrame }: { onFirstFrame: () => void }) {
  const done = useRef(false);

  useFrame(() => {
    if (done.current) return;
    done.current = true;
    if (typeof requestAnimationFrame === "function") {
      requestAnimationFrame(() => requestAnimationFrame(onFirstFrame));
    } else {
      onFirstFrame();
    }
  });

  return null;
}

export default function SalonHeroScene() {
  const hostRef = useRef<HTMLDivElement>(null);
  const [isVisible, setIsVisible] = useState(true);
  const [isSmallScreen, setIsSmallScreen] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [painted, setPainted] = useState(false);
  const [firstFrame, setFirstFrame] = useState(false);
  const [timedOut, setTimedOut] = useState(false);
  const [contextLost, setContextLost] = useState(false);
  const glCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const contextLostHandlerRef = useRef<((event: Event) => void) | null>(null);
  const canRenderWebGL = useSyncExternalStore(
    subscribeToWebGL,
    getWebGLSnapshot,
    () => false,
  );

  useEffect(() => {
    const motionPreference = window.matchMedia("(prefers-reduced-motion: reduce)");
    const smallScreenPreference = window.matchMedia("(max-width: 820px)");
    const updatePreferences = () => {
      setReducedMotion(motionPreference.matches);
      setIsSmallScreen(smallScreenPreference.matches);
    };

    updatePreferences();
    motionPreference.addEventListener("change", updatePreferences);
    smallScreenPreference.addEventListener("change", updatePreferences);

    return () => {
      motionPreference.removeEventListener("change", updatePreferences);
      smallScreenPreference.removeEventListener("change", updatePreferences);
    };
  }, []);

  useEffect(() => {
    const host = hostRef.current;
    if (!host || !("IntersectionObserver" in window)) return;

    const observer = new IntersectionObserver(
      ([entry]) => setIsVisible(entry.isIntersecting),
      { rootMargin: "140px" },
    );
    observer.observe(host);
    return () => observer.disconnect();
  }, []);

  // Remove the WebGL context-loss listener on unmount so it never leaks.
  useEffect(
    () => () => {
      const canvas = glCanvasRef.current;
      const handler = contextLostHandlerRef.current;
      if (canvas && handler) {
        canvas.removeEventListener("webglcontextlost", handler);
      }
    },
    [],
  );

  const showScene = canRenderWebGL && !contextLost;

  // If the first frame has not landed within the budget, report a timeout so
  // tests and users are never left waiting on an indefinitely "booting" scene.
  useEffect(() => {
    if (!showScene || firstFrame) return;
    const timer = window.setTimeout(() => setTimedOut(true), 8000);
    return () => window.clearTimeout(timer);
  }, [showScene, firstFrame]);

  // Machine-readable, non-sensitive scene lifecycle state for browser tests.
  // READY is only reported after an actual rendered frame, never for a bare
  // canvas element.
  const sceneState = !canRenderWebGL
    ? "webgl-failed"
    : contextLost
      ? "fallback"
      : firstFrame
        ? "ready"
        : timedOut
          ? "timeout"
          : "booting";

  const status = !canRenderWebGL
    ? "WebGL is unavailable; the static artwork remains visible."
    : contextLost
      ? "The 3D scene stopped; the static artwork remains visible."
      : painted
        ? null
        : "Composing the sculptural scene";

  return (
    <div
      className="salon-scene"
      ref={hostRef}
      data-scene-status={sceneState}
    >
      <div
        className={
          firstFrame && !contextLost
            ? "salon-scene-fallback is-hidden"
            : "salon-scene-fallback"
        }
        aria-hidden="true"
      >
        <span />
      </div>
      {showScene ? (
        <Canvas
          aria-hidden="true"
          dpr={[1, isSmallScreen ? 1.25 : 1.5]}
          camera={{
            position: [0, 0.32, 6.4],
            fov: 34,
            near: 0.1,
            far: 60,
          }}
          frameloop={!isVisible ? "never" : reducedMotion ? "demand" : "always"}
          gl={{
            alpha: true,
            antialias: !isSmallScreen,
            powerPreference: "high-performance",
          }}
          onCreated={({ gl }) => {
            setPainted(true);
            // A lost WebGL context (GPU reset, driver crash) cannot be
            // recovered safely here; fall back to the poster instead of
            // leaving a dead canvas.
            const canvas = gl.domElement;
            const onContextLost = (event: Event) => {
              event.preventDefault();
              setContextLost(true);
            };
            glCanvasRef.current = canvas;
            contextLostHandlerRef.current = onContextLost;
            canvas.addEventListener("webglcontextlost", onContextLost);
          }}
          fallback={
            <div className="salon-scene-unavailable" role="status">
              WebGL is unavailable. The static artwork remains visible.
            </div>
          }
        >
          <FirstFrameSignal onFirstFrame={() => setFirstFrame(true)} />
          <LightRig reducedMotion={reducedMotion} />
          {!isSmallScreen && (
            <Ground
              baseY={SCULPTURE_BASE_Y}
              fit={Math.max(0.42, 1)}
            />
          )}
          <CameraRig reducedMotion={reducedMotion} />
          <AmbientDust
            isSmallScreen={isSmallScreen}
            reducedMotion={reducedMotion}
          />
          <Sculpture
            reducedMotion={reducedMotion}
            baseY={isSmallScreen ? 0.3 : SCULPTURE_BASE_Y}
          />
        </Canvas>
      ) : (
        <div className="salon-scene-unavailable" aria-hidden="true" />
      )}
      <div className="salon-scene-status" role="status" aria-live="polite">
        {status}
      </div>
    </div>
  );
}
