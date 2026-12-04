import React from 'react';
import '@fontsource/dm-serif-display';
import '@fontsource/inter/700.css';
import '@fontsource/inter/600.css';
import '@fontsource/inter/400.css';
import '@fontsource/ibm-plex-mono';
import { Composition } from 'remotion';
import { EndCard } from './EndCard';
import { DryRun } from './dryrun/DryRun';
import { HookPOC } from './page001/poc/HookPOC';
import { Episode, EPISODE_SECONDS } from './page001/episode/Episode';
import { TCPEndCard, TCPSubscribeCTA } from './library/BrandAssets';
import { Episode as Episode002, EPISODE_SECONDS as EP2_SECONDS } from './page002/episode/Episode';
import { AbsoluteFill } from 'remotion';
import { SF1Hook, SF2Hidden, SF3Squeeze } from './page001/StyleFrames';
import { TOTAL_SECONDS } from './dryrun/timing';

// TCP master spec: 9:16, 1080x1920, 30 fps
export const Root: React.FC = () => (
  <>
  <Composition id="LIB-TCPEndCard" component={TCPEndCard} durationInFrames={160} fps={30} width={1080} height={1920} defaultProps={{ page: 'VOL. 01 / PAGE 001', turnAt: 1.2, ctaAt: 2.4 }} />
  <Composition id="LIB-TCPSubscribeCTA" component={() => <AbsoluteFill style={{ background: '#2639ED', alignItems: 'center', justifyContent: 'center' }}><TCPSubscribeCTA /></AbsoluteFill>} durationInFrames={75} fps={30} width={1080} height={1920} />
  <Composition id="P002-Episode" component={Episode002} durationInFrames={EP2_SECONDS * 30} fps={30} width={1080} height={1920} />
  <Composition id="P001-Episode" component={Episode} durationInFrames={EPISODE_SECONDS * 30} fps={30} width={1080} height={1920} />
  <Composition id="P001-POC-Hook" component={HookPOC} durationInFrames={300} fps={30} width={1080} height={1920} />
  <Composition id="P001-SF1-Hook" component={SF1Hook} durationInFrames={30} fps={30} width={1080} height={1920} />
  <Composition id="P001-SF2-HiddenWorld" component={SF2Hidden} durationInFrames={90} fps={30} width={1080} height={1920} />
  <Composition id="P001-SF3-Squeeze" component={SF3Squeeze} durationInFrames={30} fps={30} width={1080} height={1920} />
  <Composition id="DryRun" component={DryRun} durationInFrames={Math.round(TOTAL_SECONDS * 30)} fps={30} width={1080} height={1920} />
  <Composition id="EndCard" component={EndCard} durationInFrames={75} fps={30} width={1080} height={1920}
    defaultProps={{ page: 'VOL. 01 / PAGE 001' }} />
  </>
);
