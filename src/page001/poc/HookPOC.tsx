import React from 'react';
import { AbsoluteFill, Audio, Easing, Sequence, interpolate, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { EngraveDefs, SkinSection } from '../SkinSection';
import { BLUE, Hand, INK, NEUTRAL, PAPER, Pose, Protagonist, YELLOW } from './Protagonist';

const SERIF = 'DM Serif Display, serif', MONO = 'IBM Plex Mono, monospace';
const ease = Easing.bezier(0.45, 0, 0.2, 1);

// keyframe helper: [[time, value], ...] eased between keys
const kf = (t: number, keys: [number, number][], e = ease) =>
  interpolate(t, keys.map((k) => k[0]), keys.map((k) => k[1]), { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: e });

// ---- acting timeline (seconds) ----
// 0.0 idle in the mirror · 0.9 notices the spot · 1.1 surprise · 1.9 mischief · 2.3 hand rises
// 3.2 hesitates, glances at us · 3.6 title · 4.4 camera dives into the pimple · 5.2 enters the hidden world
const pose = (t: number): Pose => ({
  ...NEUTRAL,
  gazeX: kf(t, [[0, -0.1], [0.85, -0.1], [1.0, 0.75], [3.15, 0.75], [3.35, 0], [3.9, 0], [4.15, 0.7]]),
  gazeY: kf(t, [[0, 0], [0.85, 0], [1.0, 0.55], [3.15, 0.55], [3.35, -0.05], [3.9, -0.05], [4.15, 0.5]]),
  blink: Math.max(kf(t, [[0.42, 0], [0.5, 1], [0.6, 0]]), kf(t, [[2.95, 0], [3.02, 1], [3.1, 0]])),
  squint: kf(t, [[1.7, 0], [2.0, 0.45], [3.15, 0.45], [3.35, 0]]),
  browL: kf(t, [[0.95, 0], [1.1, 1], [1.7, 0.9], [2.0, -0.2], [3.15, -0.2], [3.35, 0.8], [3.9, 0.8], [4.2, 0.2]]),
  browR: kf(t, [[0.95, 0], [1.1, 1], [1.7, 0.9], [2.0, 0.6], [3.15, 0.6], [3.35, 0.8], [3.9, 0.8], [4.2, 0.2]]),
  browTilt: kf(t, [[1.7, 0], [2.0, 1], [3.15, 1], [3.35, 0]]),
  mouthW: kf(t, [[0.95, 46], [1.1, 26], [1.7, 26], [2.0, 58], [3.15, 58], [3.35, 34]]),
  mouthSmile: kf(t, [[0.95, 8], [1.1, 0], [1.7, 0], [2.0, 30], [3.15, 30], [3.35, -6]]),
  mouthOpen: kf(t, [[0.95, 0], [1.1, 34], [1.6, 30], [1.9, 0], [3.3, 0], [3.45, 10]]),
  headTilt: kf(t, [[0.9, 0], [1.15, -5], [1.9, -3], [2.2, 4], [3.2, 4], [3.4, 0]]) + Math.sin(t * 2.1) * 0.8,
  headX: 0,
  headY: kf(t, [[1.0, 0], [1.1, -16], [1.35, 0]]) + Math.sin(t * 2.6) * 3,   // little jump of surprise + breathing
  pimpleGlow: kf(t, [[0.95, 0], [1.15, 1], [2.0, 0.5], [3.0, 0.8]]),
});

const Sparks: React.FC<{ t: number }> = ({ t }) => {
  const s = kf(t, [[1.05, 0], [1.25, 1], [1.9, 1], [2.1, 0]], Easing.out(Easing.back(2)));
  return (
    <g transform="translate(118 78)" opacity={s}>
      {[-70, -30, 10, 50].map((a, i) => {
        const r1 = 34 + s * 6, r2 = 58 + s * 22;
        const rad = (a * Math.PI) / 180;
        return <line key={i} x1={Math.cos(rad) * r1} y1={Math.sin(rad) * r1} x2={Math.cos(rad) * r2} y2={Math.sin(rad) * r2} stroke={YELLOW} strokeWidth={10} strokeLinecap="round" />;
      })}
    </g>
  );
};

const Bathroom: React.FC = () => (
  <g>
    <rect width={1080} height={1920} fill="#DCE6EA" />
    {Array.from({ length: 12 }).map((_, r) => Array.from({ length: 7 }).map((__, c) => (
      <rect key={`${r}-${c}`} x={c * 160 - 20} y={r * 160} width={156} height={156} fill="#E8EFF1" stroke="#B9C8CE" strokeWidth={3} />
    )))}
  </g>
);

export const HookPOC: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = f / fps;
  const p = pose(t);

  // camera: establishing push-in, snap zoom on the surprise, then dive into the pimple
  const camS = kf(t, [[0, 1.0], [0.9, 1.06], [1.0, 1.02], [1.25, 1.18], [2.3, 1.18], [3.2, 1.3], [4.3, 1.34], [5.3, 16]],
    Easing.bezier(0.5, 0, 0.35, 1));
  const focusX = kf(t, [[0, 545], [1.25, 575], [4.3, 620], [5.0, 678]]);
  const focusY = kf(t, [[0, 900], [1.25, 860], [4.3, 880], [5.0, 900]]);
  const shake = t > 3.2 && t < 3.6 ? Math.sin(t * 90) * 3 : 0;

  // hand: anticipation dip, rise with overshoot, hesitation tremble
  const handY = kf(t, [[2.2, 1700], [2.35, 1760], [2.9, 1000], [3.05, 1030], [4.3, 1020]], Easing.bezier(0.3, 0, 0.2, 1.25));
  const handX = kf(t, [[2.2, 900], [2.9, 860], [4.3, 848]]) + (t > 3.2 && t < 3.6 ? Math.sin(t * 70) * 4 : 0);
  const handOpen = kf(t, [[2.4, 0.3], [2.8, 1], [3.9, 1], [4.3, 0.6]]);

  const micro = kf(t, [[5.0, 0], [5.45, 1]]);            // circle wipe into the hidden world
  const microCam = kf(t, [[5.0, 1.6], [8.0, 1.0]], Easing.out(Easing.cubic));
  const microY = kf(t, [[5.0, 120], [8.0, -60]], Easing.out(Easing.cubic));
  const title = kf(t, [[3.6, 0], [3.95, 1], [4.6, 1], [4.9, 0]]);

  return (
    <AbsoluteFill style={{ background: PAPER }}>
      <svg width={1080} height={1920} style={{ position: 'absolute' }}>
        <EngraveDefs />
        <g transform={`translate(${540 + shake} 960) scale(${camS}) translate(${-focusX} ${-focusY})`}>
          <Bathroom />
          {/* mirror */}
          <ellipse cx={540} cy={900} rx={430} ry={620} fill="#F3EFE4" stroke={INK} strokeWidth={14} />
          <ellipse cx={540} cy={900} rx={404} ry={594} fill="none" stroke="#C9A24A" strokeWidth={10} />
          <clipPath id="mirror"><ellipse cx={540} cy={900} rx={398} ry={588} /></clipPath>
          <g clipPath="url(#mirror)">
            <rect x={100} y={300} width={880} height={1200} fill="#F6F1E4" />
            <circle cx={560} cy={760} r={330} fill={BLUE} />
            <circle cx={560} cy={760} r={330} fill="url(#hatchX)" />
            <g transform="translate(560 820)">
              <Protagonist p={p} />
              <Sparks t={t} />
            </g>
            <Hand x={handX} y={handY} rot={-8} open={handOpen} />
            {/* mirror sheen */}
            <path d="M180 520 L300 400 M200 640 L380 460" stroke="#fff" strokeWidth={18} opacity={0.35} strokeLinecap="round" />
          </g>
          <rect x={0} y={1540} width={1080} height={380} fill="#C8D3D8" stroke={INK} strokeWidth={6} />
        </g>
        {/* hidden world, revealed through a circle wipe from the pimple */}
        {micro > 0 && (
          <g style={{ clipPath: `circle(${micro * 1200}px at 540px 960px)` }}>
            <rect width={1080} height={1920} fill={PAPER} />
            <g transform={`translate(540 ${960 + microY}) scale(${microCam}) translate(-540 -960)`}>
              <SkinSection y0={760} t={t} />
            </g>
          </g>
        )}
      </svg>
      {/* hook title, readable with the sound off */}
      <div style={{ position: 'absolute', top: 300, left: 110, right: 110, textAlign: 'center', opacity: title,
        transform: `translateY(${(1 - title) * 30}px)` }}>
        <span style={{ fontFamily: SERIF, fontSize: 86, lineHeight: 1.3, color: INK, background: YELLOW, padding: '6px 22px',
          boxDecorationBreak: 'clone', WebkitBoxDecorationBreak: 'clone' }}>What happens when you pop a pimple?</span>
      </div>
      <div style={{ position: 'absolute', top: 290, left: 150, fontFamily: MONO, fontSize: 28, letterSpacing: 3, color: INK, opacity: micro }}>
        FIG. 01 — THE HIDDEN WORLD
      </div>
      <div style={{ position: 'absolute', top: 262, right: 130, textAlign: 'center', opacity: 1 - title }}>
        <div style={{ fontFamily: SERIF, fontSize: 54, color: INK, lineHeight: 1 }}>tcp.</div>
        <div style={{ height: 5, width: 96, marginTop: 4, background: BLUE, borderRadius: 3 }} />
      </div>
      <div style={{ position: 'absolute', bottom: 470, width: '100%', textAlign: 'center', fontFamily: MONO, fontSize: 22,
        letterSpacing: 3, color: INK, opacity: 0.55 }}>MOTION TEST · NO NARRATION · NOT FOR PUBLISHING</div>
      <Sequence from={Math.round(3.6 * fps)}><Audio src={staticFile('page001/logo_short.wav')} volume={0.7} /></Sequence>
    </AbsoluteFill>
  );
};
