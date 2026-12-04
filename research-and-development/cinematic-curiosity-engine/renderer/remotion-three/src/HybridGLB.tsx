import React, { useEffect, useState } from 'react';
import { ThreeCanvas } from '@remotion/three';
import { useCurrentFrame, useVideoConfig, interpolate, Easing, staticFile, delayRender, continueRender, AbsoluteFill } from 'remotion';
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';

// Hybrid path test: the Blender-built protagonist (GLB) driven frame-accurately inside Remotion.
// Bones and mouth morph targets are animated from the frame number, then composited with DOM typography.
const useGLB = (file: string) => {
  const [gltf, setGltf] = useState<any>(null);
  const [handle] = useState(() => delayRender('load ' + file));
  useEffect(() => {
    new GLTFLoader().load(staticFile(file), (g) => { setGltf(g); continueRender(handle); }, undefined, (e) => { throw e; });
  }, [file, handle]);
  return gltf;
};

const MOUTH_SEQ: [number, Record<string, number>][] = [
  [0, {}], [30, { smile: 0.8 }], [55, { O: 0.8, open: 0.5 }], [80, { grimace: 0.9 }], [105, { smile: 1, open: 0.5, wide: 0.25 }], [119, { smile: 1, open: 0.5, wide: 0.25 }],
];

export const HybridGLB: React.FC = () => {
  const frame = useCurrentFrame(); const { width, height } = useVideoConfig();
  const gltf = useGLB('protagonist_v01.glb');
  if (gltf) {
    const scene: THREE.Object3D = gltf.scene;
    // Bones must be posed RELATIVE to their glTF rest orientation (absolute rotations discard the rest pose).
    const pose = (name: string, x: number, y: number, z: number) => {
      const b = scene.getObjectByName(name) ?? scene.getObjectByName(name.replace('.', ''));
      if (!b) return;
      if (!b.userData.rest) b.userData.rest = b.quaternion.clone();
      b.quaternion.copy(b.userData.rest).multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(x, y, z, 'XYZ')));
    };
    const turn = interpolate(frame, [0, 40, 80, 119], [0, 0.45, -0.35, 0], { easing: Easing.inOut(Easing.cubic) });
    pose('head', 0.08 * Math.sin(frame / 12), turn, 0);
    pose('neck', 0, turn * 0.3, 0);
    const lower = interpolate(frame, [0, 30], [0, -0.62], { extrapolateRight: 'clamp', easing: Easing.inOut(Easing.cubic) });
    const wave = interpolate(frame, [60, 85], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.inOut(Easing.cubic) });
    pose('upper_arm.R', 0.1, 0, -lower);                           // right arm relaxed down (mirrored axis)
    pose('upper_arm.L', 0.1 + 0.5 * wave, 0, lower + 1.5 * wave);   // left arm lowers, then rises to a wave
    pose('forearm.L', 1.2 * wave + 0.25 * wave * Math.sin(frame / 3), 0, 0);
    scene.traverse((o: any) => {
      if (o.morphTargetDictionary) {
        let a = MOUTH_SEQ[0], b = MOUTH_SEQ[MOUTH_SEQ.length - 1];
        for (let i = 0; i < MOUTH_SEQ.length - 1; i++) if (frame >= MOUTH_SEQ[i][0] && frame <= MOUTH_SEQ[i + 1][0]) { a = MOUTH_SEQ[i]; b = MOUTH_SEQ[i + 1]; }
        const t = Easing.inOut(Easing.cubic)((frame - a[0]) / Math.max(1, b[0] - a[0]));
        for (const [k, idx] of Object.entries(o.morphTargetDictionary as Record<string, number>)) {
          o.morphTargetInfluences[idx] = (a[1][k] ?? 0) + ((b[1][k] ?? 0) - (a[1][k] ?? 0)) * t;
        }
      }
    });
  }
  const camA = interpolate(frame, [0, 119], [-0.5, 0.5]);
  return (
    <AbsoluteFill style={{ background: '#F8F5ED' }}>
      <AbsoluteFill style={{ alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ width: 760, height: 760, borderRadius: '50%', background: '#2639ED', marginTop: -380 }} />
      </AbsoluteFill>
      <ThreeCanvas width={width} height={height} gl={{ alpha: true }}
        camera={{ fov: 26, position: [Math.sin(camA) * 4.4, 1.35, Math.cos(camA) * 4.4] }}
        onCreated={({ camera }) => camera.lookAt(0, 1.05, 0)}>
        <ambientLight intensity={1.6} />
        <directionalLight position={[-2, 3, -3]} intensity={2.2} />
        <directionalLight position={[2, 1, 2]} intensity={1.2} color="#2639ED" />
        {gltf && <primitive object={gltf.scene} />}
      </ThreeCanvas>
      <div style={{ position: 'absolute', bottom: 40, width: '100%', textAlign: 'center', fontFamily: 'monospace', fontSize: 18, letterSpacing: 4, color: '#171717' }}>
        R&amp;D · HYBRID GLB TEST · NOT FOR PUBLICATION
      </div>
    </AbsoluteFill>
  );
};
