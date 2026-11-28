"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import {
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import {
  Box3,
  BufferGeometry,
  Float32BufferAttribute,
  Mesh,
  Texture,
  Vector3,
} from "three";
import type { Group, Material } from "three";

let webGLAvailable: boolean | undefined;

function getWebGLSnapshot() {
  if (typeof window === "undefined") return false;
  if (webGLAvailable !== undefined) return webGLAvailable;

  try {
    const testCanvas = document.createElement("canvas");
    const context = testCanvas.getContext("webgl2") ?? testCanvas.getContext("webgl");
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

function disposeModel(scene: Group) {
  const geometries = new Set<BufferGeometry>();
  const materials = new Set<Material>();
  const textures = new Set<Texture>();

  scene.traverse((object) => {
    if (!(object instanceof Mesh)) return;
    geometries.add(object.geometry);
    const meshMaterials = Array.isArray(object.material)
      ? object.material
      : [object.material];
    meshMaterials.forEach((material) => {
      materials.add(material);
      Object.values(material).forEach((value) => {
        if (value instanceof Texture) textures.add(value);
      });
    });
  });

  geometries.forEach((geometry) => geometry.dispose());
  materials.forEach((material) => material.dispose());
  textures.forEach((texture) => texture.dispose());
}

function SalonModel({ scene }: { scene: Group }) {
  const layout = useMemo(() => {
    scene.updateWorldMatrix(true, true);
    const bounds = new Box3().setFromObject(scene);
    const center = bounds.getCenter(new Vector3());
    const size = bounds.getSize(new Vector3());

    if (size.length() === 0) {
      throw new Error("The salon GLB has empty model bounds.");
    }

    return {
      center,
      scale: Math.min(1, 7.2 / Math.max(size.x, size.z)),
    };
  }, [scene]);

  return (
    <group
      position={[
        -layout.center.x * layout.scale,
        -layout.center.y * layout.scale,
        -layout.center.z * layout.scale,
      ]}
      scale={layout.scale}
    >
      <primitive object={scene} dispose={null} />
    </group>
  );
}

function SalonCamera({
  reducedMotion,
}: {
  reducedMotion: boolean;
}) {
  const { camera } = useThree();
  const cameraTarget = useRef(new Vector3(0, -0.15, 0));

  useEffect(() => {
    camera.lookAt(cameraTarget.current);
  }, [camera]);

  useFrame(({ camera, clock, pointer }) => {
    if (reducedMotion) return;

    const drift = clock.elapsedTime;
    const targetX = 0.12 + pointer.x * 0.1 + Math.sin(drift * 0.16) * 0.025;
    const targetY = 0.9 - pointer.y * 0.055 + Math.sin(drift * 0.12) * 0.018;
    camera.position.x += (targetX - camera.position.x) * 0.025;
    camera.position.y += (targetY - camera.position.y) * 0.025;
    camera.lookAt(
      cameraTarget.current.x + pointer.x * 0.025,
      cameraTarget.current.y - pointer.y * 0.02,
      cameraTarget.current.z,
    );
  });

  return null;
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
    const count = isSmallScreen ? 6 : 18;
    const positions = new Float32Array(count * 3);

    for (let index = 0; index < count; index += 1) {
      positions[index * 3] = ((index * 37) % 101) / 101 * 4.6 - 2.3;
      positions[index * 3 + 1] = ((index * 61) % 97) / 97 * 3.8 - 1.9;
      positions[index * 3 + 2] = -1.2 + (index % 6) * 0.42;
    }

    const bufferGeometry = new BufferGeometry();
    bufferGeometry.setAttribute(
      "position",
      new Float32BufferAttribute(positions, 3),
    );
    return bufferGeometry;
  }, [isSmallScreen]);

  useFrame(({ clock }) => {
    if (!reducedMotion && points.current) {
      points.current.rotation.y = Math.sin(clock.elapsedTime * 0.1) * 0.012;
    }
  });

  return (
    <group ref={points}>
      <points geometry={geometry}>
        <pointsMaterial
          color="#d3ae83"
          size={0.018}
          transparent
          opacity={0.4}
          depthWrite={false}
          sizeAttenuation
        />
      </points>
    </group>
  );
}

export default function SalonHeroScene() {
  const hostRef = useRef<HTMLDivElement>(null);
  const [isVisible, setIsVisible] = useState(true);
  const [isSmallScreen, setIsSmallScreen] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [status, setStatus] = useState("Loading the stylized 3D concept");
  const [model, setModel] = useState<Group | null>(null);
  const canRenderWebGL = useSyncExternalStore(
    subscribeToWebGL,
    getWebGLSnapshot,
    () => false,
  );

  useEffect(() => {
    const motionPreference = window.matchMedia("(prefers-reduced-motion: reduce)");
    const smallScreenPreference = window.matchMedia("(max-width: 700px)");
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
    if (!canRenderWebGL) return;

    let active = true;
    let loadedScene: Group | null = null;
    const loader = new GLTFLoader();

    loader.load(
      "/models/salon-colour-session.glb",
      (gltf) => {
        loadedScene = gltf.scene;
        if (!active) {
          disposeModel(gltf.scene);
          return;
        }

        setModel(gltf.scene);
        setStatus("Stylized 3D salon concept · no embedded animation");
      },
      (event) => {
        if (active && event.total > 0) {
          setStatus(
            `Loading the stylized 3D concept · ${Math.round((event.loaded / event.total) * 100)}%`,
          );
        }
      },
      (error: unknown) => {
        if (!active) return;
        console.error("Unable to load the local salon GLB scene.", error);
        setStatus(
          "The 3D concept could not load; the campaign poster remains visible.",
        );
      },
    );

    return () => {
      active = false;
      if (loadedScene) disposeModel(loadedScene);
    };
  }, [canRenderWebGL]);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;

    if (!("IntersectionObserver" in window)) {
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => setIsVisible(entry.isIntersecting),
      { rootMargin: "120px" },
    );
    observer.observe(host);
    return () => observer.disconnect();
  }, []);

  return (
    <div className="salon-scene" ref={hostRef}>
      {canRenderWebGL ? (
        <Canvas
          aria-hidden="true"
          dpr={[1, isSmallScreen ? 1.15 : 1.5]}
          camera={{
            position: [0.12, 0.9, isSmallScreen ? 7.8 : 8.6],
            fov: isSmallScreen ? 36 : 34,
            near: 0.1,
            far: 60,
          }}
          frameloop={!isVisible ? "never" : reducedMotion ? "demand" : "always"}
          gl={{
            alpha: true,
            antialias: !isSmallScreen,
            powerPreference: "low-power",
          }}
          fallback={
            <div className="salon-scene-unavailable" role="status">
              WebGL is unavailable. The campaign poster remains visible.
            </div>
          }
        >
          <hemisphereLight args={["#ead9c5", "#17110d", 1.35]} />
          <directionalLight
            color="#f4d5b1"
            intensity={2.2}
            position={[-3.5, 5.5, 5]}
          />
          <pointLight
            color="#d5965c"
            intensity={35}
            distance={11}
            position={[2.8, 2.6, -1.3]}
          />
          <pointLight
            color="#ffe4cb"
            intensity={12}
            distance={8}
            position={[-1.5, 2, 4]}
          />
          <SalonCamera reducedMotion={reducedMotion} />
          <AmbientDust
            isSmallScreen={isSmallScreen}
            reducedMotion={reducedMotion}
          />
          {model ? <SalonModel scene={model} /> : null}
        </Canvas>
      ) : (
        <div className="salon-scene-unavailable" aria-hidden="true" />
      )}
      <div className="salon-scene-status" role="status" aria-live="polite">
        {!canRenderWebGL
          ? "WebGL is unavailable; the campaign poster remains visible."
          : status}
      </div>
    </div>
  );
}
