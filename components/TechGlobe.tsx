
"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import "./TechGlobe.css";

const GOLD = "#d9b45e";
const BRIGHT_GOLD = "#ffe2a0";
const RADIUS = 1.5;
const FPS_INTERVAL = 1000 / 24;

type OrbitProps = {
  radius: number;
  tilt: number;
  speed: number;
  opacity?: number;
};

function createGoldTexture(): THREE.CanvasTexture | null {
  const width = 768;
  const height = 384;
  const canvas = document.createElement("canvas");

  canvas.width = width;
  canvas.height = height;

  const ctx = canvas.getContext("2d");
  if (!ctx) return null;

  ctx.fillStyle = "#08090b";
  ctx.fillRect(0, 0, width, height);

  const continents: number[][][] = [
    [[0.035, 0.2], [0.08, 0.12], [0.15, 0.1], [0.21, 0.16], [0.24, 0.24], [0.2, 0.31], [0.17, 0.37], [0.14, 0.48], [0.105, 0.43], [0.09, 0.34], [0.05, 0.31]],
    [[0.17, 0.46], [0.22, 0.48], [0.24, 0.57], [0.225, 0.68], [0.2, 0.82], [0.18, 0.92], [0.155, 0.77], [0.15, 0.61]],
    [[0.43, 0.2], [0.47, 0.15], [0.52, 0.17], [0.55, 0.22], [0.53, 0.29], [0.49, 0.31], [0.46, 0.27]],
    [[0.44, 0.31], [0.51, 0.3], [0.55, 0.39], [0.535, 0.52], [0.5, 0.68], [0.46, 0.77], [0.43, 0.63], [0.415, 0.47]],
    [[0.52, 0.18], [0.6, 0.12], [0.69, 0.14], [0.77, 0.17], [0.85, 0.22], [0.92, 0.29], [0.89, 0.37], [0.82, 0.4], [0.77, 0.34], [0.71, 0.42], [0.65, 0.35], [0.59, 0.38], [0.55, 0.3]],
    [[0.64, 0.36], [0.69, 0.39], [0.71, 0.48], [0.68, 0.55], [0.65, 0.47]],
    [[0.78, 0.55], [0.84, 0.52], [0.9, 0.57], [0.89, 0.66], [0.84, 0.7], [0.79, 0.65]],
    [[0.29, 0.1], [0.34, 0.08], [0.37, 0.15], [0.34, 0.23], [0.3, 0.2]],
  ];

  ctx.strokeStyle = "rgba(217,180,94,0.11)";
  ctx.lineWidth = 0.8;

  for (let x = 0; x <= width; x += 48) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, height);
    ctx.stroke();
  }

  for (let y = 0; y <= height; y += 24) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(width, y);
    ctx.stroke();
  }

  let seed = 123456789;

  const random = () => {
    seed = (1664525 * seed + 1013904223) >>> 0;
    return seed / 4294967296;
  };

  for (const polygon of continents) {
    const points = polygon.map(([x, y]) => [
      x * width,
      y * height,
    ]);

    ctx.beginPath();

    points.forEach(([x, y], i) => {
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });

    ctx.closePath();
    ctx.save();
    ctx.fillStyle = "rgba(190,143,53,0.14)";
    ctx.fill();
    ctx.clip();

    const minX = Math.min(...points.map(([x]) => x));
    const maxX = Math.max(...points.map(([x]) => x));
    const minY = Math.min(...points.map(([, y]) => y));
    const maxY = Math.max(...points.map(([, y]) => y));

    for (let y = minY; y <= maxY; y += 7) {
      for (let x = minX; x <= maxX; x += 7) {
        const brightness = random();

        ctx.globalAlpha = 0.4 + brightness * 0.6;
        ctx.fillStyle =
          brightness > 0.94 ? BRIGHT_GOLD : GOLD;

        const size = brightness > 0.97 ? 2 : 1.2;
        ctx.fillRect(x, y, size, size);
      }
    }

    ctx.restore();
  }

  ctx.globalAlpha = 1;

  const network = [
    [[0.08, 0.27], [0.15, 0.21], [0.21, 0.29]],
    [[0.17, 0.52], [0.205, 0.6], [0.19, 0.74]],
    [[0.45, 0.24], [0.5, 0.2], [0.56, 0.26]],
    [[0.47, 0.37], [0.52, 0.42], [0.49, 0.55]],
    [[0.57, 0.23], [0.67, 0.2], [0.78, 0.27]],
    [[0.62, 0.39], [0.72, 0.34], [0.83, 0.38]],
    [[0.69, 0.46], [0.77, 0.53], [0.85, 0.59]],
  ];

  ctx.strokeStyle = "rgba(229,188,98,0.72)";
  ctx.lineWidth = 1.1;

  for (const path of network) {
    ctx.beginPath();

    path.forEach(([x, y], i) => {
      if (i === 0) ctx.moveTo(x * width, y * height);
      else ctx.lineTo(x * width, y * height);
    });

    ctx.stroke();

    for (const [x, y] of path) {
      ctx.beginPath();
      ctx.arc(x * width, y * height, 2, 0, Math.PI * 2);
      ctx.fillStyle = BRIGHT_GOLD;
      ctx.fill();
    }
  }

  const texture = new THREE.CanvasTexture(canvas);

  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 1;
  texture.generateMipmaps = false;
  texture.minFilter = THREE.LinearFilter;
  texture.magFilter = THREE.LinearFilter;

  return texture;
}

/**
 * Rendering only runs while the globe is near the viewport.
 * Canvas remains mounted, preventing scroll-related flicker.
 */
function RenderThrottle({ visible }: { visible: boolean }) {
  const invalidate = useThree((state) => state.invalidate);

  useEffect(() => {
    if (!visible) return;

    const updateRendering = () => {
      if (document.visibilityState === "visible") {
        invalidate();
      }
    };

    updateRendering();

    const timer = setInterval(updateRendering, FPS_INTERVAL);

    document.addEventListener("visibilitychange", updateRendering);

    return () => {
      clearInterval(timer);
      document.removeEventListener(
        "visibilitychange",
        updateRendering
      );
    };
  }, [visible, invalidate]);

  return null;
}

function Atmosphere() {
  const uniforms = useMemo(
    () => ({
      glowColor: { value: new THREE.Color("#d8a743") },
      glowStrength: { value: 0.19 },
    }),
    []
  );

  return (
    <mesh>
      <sphereGeometry args={[RADIUS + 0.055, 32, 32]} />

      <shaderMaterial
        transparent
        depthWrite={false}
        blending={THREE.AdditiveBlending}
        side={THREE.BackSide}
        uniforms={uniforms}
        vertexShader={`
          varying vec3 vNormal;
          varying vec3 vViewPosition;

          void main() {
            vec4 viewPosition = modelViewMatrix * vec4(position, 1.0);
            vNormal = normalize(normalMatrix * normal);
            vViewPosition = -viewPosition.xyz;
            gl_Position = projectionMatrix * viewPosition;
          }
        `}
        fragmentShader={`
          uniform vec3 glowColor;
          uniform float glowStrength;

          varying vec3 vNormal;
          varying vec3 vViewPosition;

          void main() {
            vec3 normal = normalize(vNormal);
            vec3 viewDirection = normalize(vViewPosition);
            float fresnel = 1.0 - max(dot(normal, viewDirection), 0.0);
            float glow = pow(fresnel, 3.0) * glowStrength;
            gl_FragColor = vec4(glowColor, glow);
          }
        `}
      />
    </mesh>
  );
}

function Orbit({
  radius,
  tilt,
  speed,
  opacity = 0.45,
}: OrbitProps) {
  const orbitRef = useRef<THREE.Group>(null);

  const { geometry, material, line } = useMemo(() => {
    const curve = new THREE.EllipseCurve(
      0,
      0,
      radius,
      radius,
      0,
      Math.PI * 2,
      false,
      0
    );

    const points = curve.getPoints(64).map(
      (point) => new THREE.Vector3(point.x, point.y, 0)
    );

    const nextGeometry =
      new THREE.BufferGeometry().setFromPoints(points);

    const nextMaterial = new THREE.LineBasicMaterial({
      color: GOLD,
      transparent: true,
      opacity,
      depthWrite: false,
    });

    const nextLine = new THREE.Line(
      nextGeometry,
      nextMaterial
    );

    return {
      geometry: nextGeometry,
      material: nextMaterial,
      line: nextLine,
    };
  }, [radius, opacity]);

  useEffect(() => {
    return () => {
      geometry.dispose();
      material.dispose();
    };
  }, [geometry, material]);

  useFrame((_, delta) => {
    if (orbitRef.current) {
      orbitRef.current.rotation.z += delta * speed;
    }
  });

  return (
    <group
      ref={orbitRef}
      rotation={[tilt, tilt * 0.35, tilt]}
    >
      <primitive object={line} />

      <mesh position={[radius, 0, 0]}>
        <sphereGeometry args={[0.032, 8, 8]} />
        <meshBasicMaterial color={BRIGHT_GOLD} />
      </mesh>
    </group>
  );
}

function NetworkNodes() {
  const positions = useMemo(() => {
    const points: number[] = [];
    const count = 140;

    for (let i = 0; i < count; i++) {
      const y = 1 - (i / (count - 1)) * 2;
      const ringRadius = Math.sqrt(1 - y * y);
      const angle = Math.PI * (3 - Math.sqrt(5)) * i;

      points.push(
        Math.cos(angle) * ringRadius * (RADIUS + 0.012),
        y * (RADIUS + 0.012),
        Math.sin(angle) * ringRadius * (RADIUS + 0.012)
      );
    }

    return new Float32Array(points);
  }, []);

  return (
    <points>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          args={[positions, 3]}
        />
      </bufferGeometry>

      <pointsMaterial
        color={BRIGHT_GOLD}
        size={0.014}
        sizeAttenuation
        transparent
        opacity={0.7}
        depthWrite={false}
      />
    </points>
  );
}

function Globe() {
  const groupRef = useRef<THREE.Group>(null);
  const texture = useMemo(() => createGoldTexture(), []);

  useEffect(() => {
    return () => texture?.dispose();
  }, [texture]);

  useFrame((state, delta) => {
    if (!groupRef.current) return;

    groupRef.current.rotation.y += delta * 0.09;

    groupRef.current.position.y =
      Math.sin(state.clock.elapsedTime * 0.6) * 0.025;
  });

  return (
    <group ref={groupRef}>
      <mesh>
        <sphereGeometry args={[RADIUS, 48, 48]} />

        <meshStandardMaterial
          map={texture || undefined}
          color="#d5b36a"
          metalness={0.28}
          roughness={0.78}
          emissive="#704719"
          emissiveMap={texture || undefined}
          emissiveIntensity={0.28}
        />
      </mesh>

      <mesh>
        <sphereGeometry args={[RADIUS + 0.006, 24, 24]} />

        <meshBasicMaterial
          color={GOLD}
          wireframe
          transparent
          opacity={0.055}
          depthWrite={false}
        />
      </mesh>

      <NetworkNodes />
      <Atmosphere />

      <Orbit
        radius={1.73}
        tilt={0.55}
        speed={0.075}
        opacity={0.38}
      />

      <Orbit
        radius={1.81}
        tilt={-0.85}
        speed={-0.055}
        opacity={0.25}
      />
    </group>
  );
}

export default function TechGlobe() {
  const [isVisible, setIsVisible] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const element = containerRef.current;
    if (!element) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        setIsVisible(entry.isIntersecting);
      },
      {
        rootMargin: "100px",
        threshold: 0,
      }
    );

    observer.observe(element);

    return () => observer.disconnect();
  }, []);

  return (
    <div ref={containerRef} className="tech-globe">
      <Canvas
        frameloop="demand"
        dpr={1}
        camera={{ position: [0, 0, 5.1], fov: 42 }}
        gl={{
          alpha: true,
          antialias: false,
          powerPreference: "low-power",
          stencil: false,
          depth: true,
        }}
        performance={{ min: 0.5 }}
      >
        <RenderThrottle visible={isVisible} />

        <ambientLight intensity={1.25} />

        <directionalLight
          position={[3, 2, 4]}
          intensity={1.5}
          color="#ffe5a7"
        />

        <pointLight
          position={[-3, -1, 2]}
          intensity={0.85}
          color="#bd8730"
        />

        <Globe />
      </Canvas>
    </div>
  );
}
