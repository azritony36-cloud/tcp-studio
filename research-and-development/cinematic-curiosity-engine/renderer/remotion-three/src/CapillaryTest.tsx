import React, { useMemo } from 'react';
import { ThreeCanvas } from '@remotion/three';
import { useCurrentFrame, useVideoConfig, interpolate, Easing } from 'remotion';
import * as THREE from 'three';

// Deterministic: everything derives from the frame number (no clocks, no Math.random at render time).
const rand = (i: number) => { const x = Math.sin(i * 127.1) * 43758.5453; return x - Math.floor(x); };
const PATH = new THREE.CatmullRomCurve3([
  new THREE.Vector3(-6, -1, -2), new THREE.Vector3(-2, 0.6, 0), new THREE.Vector3(1, -0.4, 0.5),
  new THREE.Vector3(4, 0.8, -1), new THREE.Vector3(8, 0, -3),
]);

const RBC: React.FC<{ i: number; t: number }> = ({ i, t }) => {
  const u = (rand(i) + t * (0.05 + rand(i + 9) * 0.03)) % 1;
  const p = PATH.getPointAt(u);
  const r = 0.35 * Math.sqrt(rand(i + 3)), a = rand(i + 5) * Math.PI * 2;
  const leak = i % 7 === 0 && u > 0.42 && u < 0.6; // a few cells escape through the "damaged" wall section
  const out = leak ? (u - 0.42) * 6 : 0;
  return (
    <mesh position={[p.x, p.y + Math.sin(a) * (r + out), p.z + Math.cos(a) * (r + out)]}
      rotation={[t * (1 + rand(i)) + i, t * 0.7 + i, 0]} scale={[1, 1, 0.45]}>
      <torusGeometry args={[0.11, 0.07, 12, 24]} />
      <meshStandardMaterial color={leak ? '#8E1B2A' : '#C8283A'} roughness={0.45} />
    </mesh>
  );
};

export const CapillaryTest: React.FC = () => {
  const frame = useCurrentFrame(); const { width, height, fps } = useVideoConfig();
  const t = frame / fps;
  const tube = useMemo(() => new THREE.TubeGeometry(PATH, 160, 0.55, 32, false), []);
  const camX = interpolate(frame, [0, 119], [-4.5, 1.2], { easing: Easing.inOut(Easing.cubic) });
  const camZ = interpolate(frame, [0, 119], [4.5, 2.4], { easing: Easing.inOut(Easing.cubic) });
  return (
    <ThreeCanvas linear width={width} height={height} style={{ background: '#1A0E14' }}
      camera={{ fov: 50, position: [camX, 0.8, camZ] }}
      onCreated={({ camera }) => camera.lookAt(camX + 2.5, 0, 0)}>
      <fog attach="fog" args={['#1A0E14', 4, 14]} />
      <ambientLight intensity={0.35} />
      <pointLight position={[camX + 1, 2.5, 3]} intensity={30} color="#FFE6D6" />
      <pointLight position={[4, -2, -2]} intensity={12} color="#2639ED" />
      <mesh geometry={tube}>
        <meshPhysicalMaterial color="#E8A3A0" transparent opacity={0.32} roughness={0.3} transmission={0} side={THREE.DoubleSide} />
      </mesh>
      {Array.from({ length: 70 }, (_, i) => <RBC key={i} i={i} t={t} />)}
      {/* surrounding tissue: soft cells */}
      {Array.from({ length: 40 }, (_, i) => (
        <mesh key={'c' + i} position={[-6 + rand(i + 50) * 14, -3 + rand(i + 60) * 6, -4 - rand(i + 70) * 3]}>
          <sphereGeometry args={[0.4 + rand(i + 80) * 0.5, 24, 16]} />
          <meshStandardMaterial color="#F2C7A2" roughness={0.8} />
        </mesh>
      ))}
    </ThreeCanvas>
  );
};
