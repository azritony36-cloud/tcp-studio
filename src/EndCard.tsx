import React from 'react';
import { AbsoluteFill, interpolate, useCurrentFrame, Easing } from 'remotion';

const BLUE = '#2639ED', YELLOW = '#F4FF52', PAPER = '#F8F5ED';

export const EndCard: React.FC<{ page: string }> = ({ page }) => {
  const f = useCurrentFrame();
  const rise = interpolate(f, [0, 18], [40, 0], { extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic) });
  const fade = interpolate(f, [0, 18], [0, 1], { extrapolateRight: 'clamp' });
  return (
    <AbsoluteFill style={{ background: BLUE, color: PAPER, alignItems: 'center', justifyContent: 'center' }}>
      <div style={{ position: 'absolute', top: 300, fontFamily: 'IBM Plex Mono, monospace', fontSize: 34, letterSpacing: 4, textAlign: 'center' }}>
        THE CURIOUS PAGE.<br />{page}
      </div>
      <div style={{ fontFamily: 'DM Serif Display, serif', fontSize: 150, color: YELLOW, opacity: fade, transform: `translateY(${rise}px)` }}>
        Stay curious.
      </div>
      <div style={{ position: 'absolute', bottom: 520, fontFamily: 'Inter, sans-serif', fontWeight: 700, fontSize: 38, letterSpacing: 6, opacity: fade }}>
        TURN THE NEXT PAGE.
      </div>
    </AbsoluteFill>
  );
};
