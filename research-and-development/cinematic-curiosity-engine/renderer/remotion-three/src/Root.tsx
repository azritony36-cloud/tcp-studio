import React from 'react';
import { Composition } from 'remotion';
import { CapillaryTest } from './CapillaryTest';
import { HybridGLB } from './HybridGLB';
// R&D only. Preview spec: 9:16, 540x960, 30 fps. Final spec scales to 1080x1920.
export const Root: React.FC = () => (
  <>
  <Composition id="RND-Hybrid-GLB" component={HybridGLB} durationInFrames={120} fps={30} width={540} height={960} />
  <Composition id="RND-Capillary-R3F" component={CapillaryTest} durationInFrames={120} fps={30} width={540} height={960} />
  </>
);
