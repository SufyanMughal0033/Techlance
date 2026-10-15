
"use client";

import { useMemo, useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Stars } from "@react-three/drei";
import * as THREE from "three";
import "./TechGlobe.css";

const GOLD = "#d9b45e";
const BRIGHT_GOLD = "#ffe2a0";
const RADIUS = 1.5;

// Generate a stable digital Earth texture without external images.
function createGoldTexture() {
  const width = 1536;
  const height = 768;
  const canvas = document.createElement("canvas");

  canvas.width = width;
  canvas.height = height;

  const ctx = canvas.getContext("2d");

  if (!ctx) return null;

  ctx.fillStyle = "#08090b";
  ctx.fillRect(0, 0, width, height);

  // Approximate world continent silhouettes.
  const continents = [
    // North America
    [
      [.035, .20], [.08, .12], [.15, .10], [.21, .16],
      [.24, .24], [.20, .31], [.17, .37], [.14, .48],
      [.105, .43], [.09, .34], [.05, .31],
    ],
    // South America
    [
      [.17, .46], [.22, .48], [.24, .57], [.225, .68],
      [.20, .82], [.18, .92], [.155, .77], [.15, .61],
    ],
    // Europe
    [
      [.43, .20], [.47, .15], [.52, .17], [.55, .22],
      [.53, .29], [.49, .31], [.46, .27],
    ],
    // Africa
    [
      [.44, .31], [.51, .30], [.55, .39], [.535, .52],
      [.50, .68], [.46, .77], [.43, .63], [.415, .47],
    ],
    // Asia
    [
      [.52, .18], [.60, .12], [.69, .14], [.77, .17],
      [.85, .22], [.92, .29], [.89, .37], [.82, .40],
      [.77, .34], [.71, .42], [.65, .35], [.59, .38],
      [.55, .30],
    ],
    // India and Southeast Asia
    [
      [.64, .36], [.69, .39], [.71, .48], [.68, .55],
      [.65, .47],
    ],
    // Australia
    [
      [.78, .55], [.84, .52], [.90, .57], [.89, .66],
      [.84, .70], [.79, .65],
    ],
    // Greenland
    [
      [.29, .10], [.34, .08], [.37, .15], [.34, .23],
      [.30, .20],
    ],
  ];

  // Stable pseudo-random generator for consistent dots.
  let seed = 123456789;

  const random = () => {
    seed = (1664525 * seed + 1013904223) >>> 0;
    return seed / 4294967296;
  };

  // Longitude and latitude grid.
  ctx.strokeStyle = "rgba(217,180,94,0.14)";
  ctx.lineWidth = 1;

  for (let x = 0; x <= width; x += 64) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, height);
    ctx.stroke();
  }

  for (let y = 0; y <= height; y += 48) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(width, y);
    ctx.stroke();
  }

  // Draw continent shapes and dense digital dots.
  for (const polygon of continents) {
    const points = polygon.map(([x, y]) => [
      x * width,
      y * height,
    ]);

    ctx.beginPath();

    points.forEach(([x, y], index) => {
      if (index === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });

    ctx.closePath();

    ctx.save();
    ctx.fillStyle = "rgba(190,143,53,0.18)";
    ctx.fill();
    ctx.clip();

    const minX = Math.min(...points.map(p => p[0]));
    const maxX = Math.max(...points.map(p => p[0]));
    const minY = Math.min(...points.map(p => p[1]));
    const maxY = Math.max(...points.map(p => p[1]));

    for (let y = minY; y <= maxY; y += 4) {
      for (let x = minX; x <= maxX; x += 4) {
        const brightness = random();

        ctx.globalAlpha = 0.35 + brightness * 0.65;
        ctx.fillStyle =
          brightness > 0.94 ? BRIGHT_GOLD : GOLD;

        const size = brightness > 0.97 ? 2.5 : 1.25;

        ctx.fillRect(
          x + random() * 1.5,
          y + random() * 1.5,
          size,
          size
        );
      }
    }

    ctx.restore();
  }

  // Global digital network connections.
  const network = [
    [[.08, .27], [.15, .21], [.21, .29]],
    [[.17, .52], [.205, .60], [.19, .74]],
    [[.45, .24], [.50, .20], [.56, .26]],
    [[.47, .37], [.52, .42], [.49, .55]],
    [[.57, .23], [.67, .20], [.78, .27]],
    [[.62, .39], [.72, .34], [.83, .38]],
    [[.69, .46], [.77, .53], [.85, .59]],
    [[.48, .48], [.59, .52], [.68, .46]],
  ];

  for (const path of network) {
    ctx.beginPath();

    path.forEach(([x, y], index) => {
      if (index === 0) ctx.moveTo(x * width, y * height);
      else ctx.lineTo(x * width, y * height);
    });

    ctx.strokeStyle = "rgba(229,188,98,0.8)";
    ctx.lineWidth = 1.5;
    ctx.stroke();

    for (const [x, y] of path) {
      ctx.beginPath();
      ctx.arc(x * width, y * height, 3.2, 0, Math.PI * 2);
      ctx.fillStyle = BRIGHT_GOLD;
      ctx.fill();
    }
  }

  const texture = new THREE.CanvasTexture(canvas);

  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;

  return texture;
}

// Creates smooth curved orbital paths around the globe.
function Orbit({ radius, tilt, speed, opacity = 0.65 }) {
  const orbitRef = useRef();

  const geometry = useMemo(() => {
    const curve = new THREE.EllipseCurve(
      0, 0,
      radius, radius,
      0, Math.PI * 2,
      false,
      0
    );

    const points = curve.getPoints(180).map(
      point => new THREE.Vector3(point.x, point.y, 0)
    );

    return new THREE.BufferGeometry().setFromPoints(points);
  }, [radius]);

  useFrame((_, delta) => {
    if (orbitRef.current) {
      orbitRef.current.rotation.z += delta * speed;
    }
  });

  return (
    <group rotation={[tilt, tilt * 0.35, tilt]} ref={orbitRef}>
      <line geometry={geometry}>
        <lineBasicMaterial
          color={GOLD}
          transparent
          opacity={opacity}
          depthWrite={false}
        />
      </line>

      <mesh position={[radius, 0, 0]}>
        <sphereGeometry args={[0.045, 16, 16]} />
        <meshBasicMaterial color={BRIGHT_GOLD} />
      </mesh>
    </group>
  );
}

function NetworkNodes() {
  const positions = useMemo(() => {
    const points = [];
    const count = 900;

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
        size={0.012}
        sizeAttenuation
        transparent
        opacity={0.7}
        depthWrite={false}
      />
    </points>
  );
}

function Globe() {
  const groupRef = useRef();

  const texture = useMemo(() => createGoldTexture(), []);

  useFrame((state, delta) => {
    if (!groupRef.current) return;

    // Slow, continuous 360-degree rotation.
    groupRef.current.rotation.y += delta * 0.13;

    // Gentle vertical floating motion.
    groupRef.current.position.y =
      Math.sin(state.clock.elapsedTime * 0.6) * 0.035;
  });

  return (
    <group ref={groupRef}>
      {/* Main golden digital Earth */}
      <mesh>
        <sphereGeometry args={[RADIUS, 128, 128]} />

        <meshStandardMaterial
          map={texture || undefined}
          color="#d5b36a"
          metalness={0.45}
          roughness={0.65}
          emissive="#7b5017"
          emissiveMap={texture || undefined}
          emissiveIntensity={0.5}
        />
      </mesh>

      {/* Fine globe grid */}
      <mesh>
        <sphereGeometry args={[RADIUS + 0.008, 48, 48]} />

        <meshBasicMaterial
          color={GOLD}
          wireframe
          transparent
          opacity={0.12}
          depthWrite={false}
        />
      </mesh>

      {/* Dense digital network points */}
      <NetworkNodes />

      {/* Atmospheric golden shell */}
      <mesh>
        <sphereGeometry args={[RADIUS + 0.12, 64, 64]} />

        <meshBasicMaterial
          color="#d8a743"
          transparent
          opacity={0.055}
          side={THREE.BackSide}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </mesh>

      {/* Animated orbital arcs */}
      <Orbit radius={1.78} tilt={0.55} speed={0.12} />
      <Orbit radius={1.88} tilt={-0.85} speed={-0.09} opacity={0.45} />
      <Orbit radius={1.7} tilt={1.15} speed={0.07} opacity={0.3} />
    </group>
  );
}

export default function TechGlobe() {
  return (
    <div className="tech-globe">
      <Canvas
        dpr={[1, 1.5]}
        camera={{ position: [0, 0, 4.7], fov: 38 }}
        gl={{ alpha: true, antialias: true }}
      >
        <ambientLight intensity={1.8} />

        <directionalLight
          position={[3, 2, 4]}
          intensity={2.4}
          color="#ffe5a7"
        />

        <pointLight
          position={[-3, -1, 2]}
          intensity={2}
          color="#bd8730"
        />

        <Stars
          radius={8}
          depth={4}
          count={160}
          factor={1.5}
          saturation={0}
          fade
          speed={0.2}
        />

        <Globe />
      </Canvas>
    </div>
  );
}
