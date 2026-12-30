// SOT Pathfinders - the hero's 3D "journey" scene (lazy-loaded; three.js is a heavy
// dependency, so it is only fetched for the landing). Three nodes on a curved path -
// find a senior, book a call, join SOT - float and drift in brand red. Decorative only
// (pointer-events are disabled by the container), and still when reduced motion is on.
import { useMemo, useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Float, Line, ContactShadows } from "@react-three/drei";
import * as THREE from "three";

const RED = "#e31e24";
const RED_DARK = "#a3141a";

const NODES = [
  { pos: [-1.8, -1.05, 0], r: 0.26, color: "#ffffff", emissive: "#ffced0" },
  { pos: [0.1, 0.0, 0.35], r: 0.3, color: RED, emissive: RED_DARK },
  { pos: [1.75, 1.05, 0], r: 0.44, color: RED, emissive: RED_DARK },
];

function Journey({ animate }) {
  const group = useRef();

  useFrame((_, delta) => {
    if (animate && group.current) {
      group.current.rotation.y += delta * 0.16;
    }
  });

  const curve = useMemo(() => {
    const path = new THREE.CatmullRomCurve3(NODES.map((n) => new THREE.Vector3(...n.pos)));
    return path.getPoints(64);
  }, []);

  return (
    <group ref={group}>
      <Line points={curve} color={RED} lineWidth={2.4} dashed dashSize={0.14} gapSize={0.1} transparent opacity={0.55} />
      {NODES.map((node, i) => (
        <Float
          key={i}
          speed={animate ? 1.3 + i * 0.25 : 0}
          rotationIntensity={animate ? 0.5 : 0}
          floatIntensity={animate ? 0.7 : 0}
        >
          <mesh position={node.pos}>
            <icosahedronGeometry args={[node.r, 4]} />
            <meshStandardMaterial
              color={node.color}
              emissive={node.emissive}
              emissiveIntensity={0.14}
              roughness={0.25}
              metalness={0.15}
            />
          </mesh>
        </Float>
      ))}
    </group>
  );
}

export default function HeroScene({ animate = true }) {
  return (
    <Canvas
      dpr={[1, 1.6]}
      camera={{ position: [0, 0.2, 5.2], fov: 42 }}
      gl={{ antialias: true, alpha: true }}
      style={{ width: "100%", height: "100%" }}
    >
      <ambientLight intensity={0.8} />
      <directionalLight position={[4, 6, 5]} intensity={1.3} />
      <pointLight position={[-4, -2, -2]} intensity={0.5} color={RED} />
      <Journey animate={animate} />
      <ContactShadows position={[0, -1.75, 0]} opacity={0.22} scale={9} blur={2.6} far={3} />
    </Canvas>
  );
}
