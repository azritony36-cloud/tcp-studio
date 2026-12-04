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
    const head = scene.getObjectByName('head'); const neck = scene.getObjectByName('neck');
    const armL = scene.getObjectByName('upper_armL') ?? scene.getObjectByName('upper_arm.L');
    if (head) head.rotation.set(0, 0, 0);
    const turn = interpolate(frame, [0, 40, 80, 119], [0, 0.45, -0.35, 0], { easing: Easing.inOut(Easing.cubic) });
    if (head) { head.rotation.y = turn; head.rotation.x = 0.08 * Math.sin(frame / 12); }
    if (neck) neck.rotation.y = turn * 0.3;
    if (armL) armL.rotation.z = interpolate(frame, [60, 90, 119], [0, -0.9, -0.9], { extrapolateLeft: 'clamp', easing: Easing.inOut(Easing.cubic) });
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
      <ThreeCanvas linear width={width} height={height} gl={{ alpha: true }}
        camera={{ fov: 22, position: [Math.sin(camA) * 3.2, 1.45, Math.cos(camA) * 3.2] }}
        onCreated={({ camera }) => camera.lookAt(0, 1.3, 0)}>
        <ambientLight intensity={0.9} />
        <directionalLight position={[-2, 3, -3]} intensity={2.2} />
        <directionalLight position={[2, 1, 2]} intensity={1.2} color="#2639ED" />
        {gltf && <primitive object={gltf.scene} />}
      </ThreeCanvas>
      <div style={{ position: 'absolute', bottom: 120, width: '100%', textAlign: 'center', fontFamily: 'monospace', fontSize: 26, letterSpacing: 4, color: '#171717' }}>
        R&amp;D · HYBRID GLB TEST · NOT FOR PUBLICATION
      </div>
    </AbsoluteFill>
  );
};
