import React from 'react';
import { AbsoluteFill, Audio, Easing, Sequence, interpolate, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { EngraveDefs } from '../SkinSection';
import { MicroWorld } from './MicroWorld';
import { BLUE, Hand, INK, NEUTRAL, PAPER, Pose, Protagonist, YELLOW } from './Protagonist';

const SERIF = 'DM Serif Display, serif', MONO = 'IBM Plex Mono, monospace';
const ease = Easing.bezier(0.45, 0, 0.2, 1);
const backOut = Easing.bezier(0.34, 1.56, 0.64, 1);

// keyframe helper: [[time, value], ...]
const kf = (t: number, keys: [number, number][], e = ease) =>
  interpolate(t, keys.map((k) => k[0]), keys.map((k) => k[1]), { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: e });

export const POC_SECONDS = 10;
const DIVE = 3.4, WORLD = 4.25;

// ---- acting (seconds) ----
// 0.25 hook title starts · 0.35 eyes dart to the spot · 0.5 surprise · 1.3 mischief + lean in
// 1.7 hand: anticipation dip, arc up, overshoot, settle · 2.6 hesitation + glance at viewer
// 3.1 decision · 3.4 camera dives into the pimple · 4.25 inside the follicle
const headTiltAt = (t: number) =>
  kf(t, [[0.3, 0], [0.55, -6], [1.2, -4], [1.5, 5], [2.55, 5], [2.75, -2], [3.1, -2], [3.3, 3]], backOut) + Math.sin(t * 2.1) * 0.8;
const headYAt = (t: number) => kf(t, [[0.45, 0], [0.55, -20], [0.85, 0], [1.3, 0], [1.6, 14]], backOut) + Math.sin(t * 2.6) * 3;

const pose = (t: number): Pose => ({
  ...NEUTRAL,
  gazeX: kf(t, [[0, -0.2], [0.3, -0.2], [0.42, 0.8], [2.55, 0.8], [2.7, 0], [3.05, 0], [3.2, 0.8]]),
  gazeY: kf(t, [[0, 0], [0.3, 0], [0.42, 0.6], [2.55, 0.6], [2.7, -0.1], [3.05, -0.1], [3.2, 0.6]]),
  blink: Math.max(kf(t, [[0.1, 0], [0.17, 1], [0.25, 0]]), kf(t, [[2.62, 0], [2.68, 1], [2.75, 0]])),
  squint: kf(t, [[1.15, 0], [1.4, 0.5], [2.55, 0.5], [2.7, 0], [3.05, 0], [3.25, 0.4]]),
  browL: kf(t, [[0.4, 0], [0.52, 1], [1.15, 0.8], [1.4, -0.3], [2.55, -0.3], [2.7, 0.9], [3.05, 0.9], [3.25, -0.4]], backOut),
  browR: kf(t, [[0.4, 0], [0.52, 1], [1.15, 0.8], [1.4, 0.6], [2.55, 0.6], [2.7, 0.9], [3.05, 0.9], [3.25, -0.4]], backOut),
  browTilt: kf(t, [[1.15, 0], [1.4, 1], [2.55, 1], [2.7, 0], [3.05, 0], [3.25, 0.7]]),
  mouthW: kf(t, [[0.4, 46], [0.52, 26], [1.1, 26], [1.4, 58], [2.55, 58], [2.7, 30], [3.05, 30], [3.25, 50]]),
  mouthSmile: kf(t, [[0.4, 8], [0.52, 0], [1.1, 0], [1.4, 30], [2.55, 30], [2.7, -8], [3.05, -8], [3.25, 22]]),
  mouthOpen: kf(t, [[0.4, 0], [0.52, 36], [1.0, 30], [1.25, 0], [2.65, 0], [2.75, 12], [3.0, 8], [3.15, 0]]),
  headTilt: headTiltAt(t),
  headY: headYAt(t),
  shoulder: kf(t, [[0.45, 0], [0.55, 16], [0.95, 0], [1.75, 0], [2.3, 8], [3.3, 8]], backOut),
  hairLag: (headTiltAt(t - 0.12) - headTiltAt(t)) * 1.6 + (headYAt(t - 0.1) - headYAt(t)) * 0.25,
  pimpleGlow: kf(t, [[0.4, 0], [0.55, 1], [1.4, 0.5], [2.5, 0.8], [3.3, 1]]),
});

const Sparks: React.FC<{ t: number }> = ({ t }) => {
  const s = kf(t, [[0.48, 0], [0.62, 1], [1.2, 1], [1.4, 0]], Easing.out(Easing.back(2)));
  return (
    <g transform="translate(118 78)" opacity={s}>
      {[-70, -30, 10, 50].map((a, i) => {
        const r1 = 30 + s * 6, r2 = 52 + s * 24, rad = (a * Math.PI) / 180;
        return <line key={i} x1={Math.cos(rad) * r1} y1={Math.sin(rad) * r1} x2={Math.cos(rad) * r2} y2={Math.sin(rad) * r2} stroke={YELLOW} strokeWidth={10} strokeLinecap="round" />;
      })}
    </g>
  );
};

const Bathroom: React.FC = () => (
  <g>
    <defs>
      <linearGradient id="windowLight" x1="0" y1="0" x2="1" y2="0.3">
        <stop offset="0" stopColor="#FFF6DE" stopOpacity="0.85" /><stop offset="0.55" stopColor="#FFF6DE" stopOpacity="0" />
      </linearGradient>
    </defs>
    <rect x={-400} y={-400} width={1880} height={2720} fill="#CFDCE1" />
    {Array.from({ length: 17 }).map((_, r) => Array.from({ length: 12 }).map((__, c) => (
      <g key={`${r}-${c}`}>
        <rect x={c * 160 - 420} y={r * 160 - 400} width={154} height={154} rx={6} fill="#E2EBEE" stroke="#A9BBC2" strokeWidth={3} />
        <path d={`M${c * 160 - 412} ${r * 160 - 392} l40 0`} stroke="#fff" strokeWidth={5} opacity={0.6} strokeLinecap="round" />
      </g>
    )))}
    <rect x={-400} y={-400} width={1880} height={2720} fill="url(#halftoneFine)" opacity={0.35} />
    <rect x={-400} y={-400} width={1880} height={2720} fill="url(#windowLight)" />
  </g>
);

const Title: React.FC<{ t: number }> = ({ t }) => {
  const words = [['What', 0.25], ['happens', 0.38], ['when', 0.5], ['you', 0.62], ['POP', 0.78], ['a', 0.98], ['pimple?', 1.06]] as const;
  const out = kf(t, [[3.2, 1], [3.45, 0]]);
  return (
    <div style={{ position: 'absolute', top: 290, left: 100, right: 100, textAlign: 'center', opacity: out }}>
      {words.map(([w, at], i) => {
        const s = kf(t, [[at, 0], [at + 0.16, 1]], backOut);
        const pop = w === 'POP';
        return (
          <span key={i} style={{ display: 'inline-block', margin: '0 10px', fontFamily: SERIF, fontSize: pop ? 118 : 88, lineHeight: 1.25,
            color: INK, background: pop ? YELLOW : 'transparent', padding: pop ? '0 14px' : 0,
            transform: `translateY(${(1 - s) * 40}px) scale(${pop ? 0.6 + 0.4 * s : 1}) rotate(${pop ? -4 * s : 0}deg)`, opacity: Math.min(1, s * 1.5),
            textShadow: pop ? 'none' : `0 0 18px ${PAPER}, 0 0 6px ${PAPER}` }}>{w}</span>
        );
      })}
    </div>
  );
};

export const HookPOC: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = f / fps;
  const p = pose(t);

  // camera: push-in, snap zoom on the surprise, lean-in, dive into the pimple
  const camS = kf(t, [[0, 1.02], [0.45, 1.06], [0.5, 1.03], [0.75, 1.2], [1.3, 1.22], [2.4, 1.32], [DIVE, 1.36], [DIVE + 0.85, 16]],
    Easing.bezier(0.5, 0, 0.35, 1));
  const focusX = kf(t, [[0, 545], [0.75, 575], [2.4, 620], [DIVE + 0.6, 678]]);
  const focusY = kf(t, [[0, 900], [0.75, 860], [2.4, 880], [DIVE + 0.6, 900]]);
  const shake = t > 2.6 && t < 2.95 ? Math.sin(t * 90) * 3 : 0;
  const bgS = 1 + (camS - 1) * 0.75;                     // background parallax

  // hand: anticipation dip, arc up with overshoot, settle, close
  const u = kf(t, [[1.7, 0], [1.85, -0.06], [2.35, 1.05], [2.55, 1]], Easing.bezier(0.3, 0, 0.25, 1));
  const hx = (1 - u) * (1 - u) * 1000 + 2 * (1 - u) * u * 1060 + u * u * 846;
  const hy = (1 - u) * (1 - u) * 1820 + 2 * (1 - u) * u * 1180 + u * u * 1020;
  const tremble = t > 2.6 && t < 2.95 ? Math.sin(t * 70) * 4 : 0;
  const wrist = kf(t, [[1.8, -34], [2.4, -4], [2.6, -9], [3.3, -6]], backOut);
  const handOpen = kf(t, [[1.9, 0.2], [2.3, 1], [3.1, 1], [3.35, 0.35]]);

  const wipe = kf(t, [[DIVE + 0.5, 0], [WORLD, 1]], Easing.in(Easing.cubic));
  const tw = Math.max(0, t - WORLD + 0.35);

  return (
    <AbsoluteFill style={{ background: PAPER }}>
      <svg width={1080} height={1920} style={{ position: 'absolute' }}>
        <EngraveDefs />
        {wipe < 1 && <g transform={`translate(${540 + shake} 960) scale(${bgS}) translate(${-focusX} ${-focusY})`}><Bathroom /></g>}
        {wipe < 1 && <g transform={`translate(${540 + shake} 960) scale(${camS}) translate(${-focusX} ${-focusY})`}>
          {/* mirror with cast shadow on the tiles */}
          <ellipse cx={570} cy={930} rx={430} ry={620} fill={INK} opacity={0.18} filter="url(#softer)" />
          <ellipse cx={540} cy={900} rx={430} ry={620} fill="#F3EFE4" stroke={INK} strokeWidth={14} />
          <ellipse cx={540} cy={900} rx={404} ry={594} fill="none" stroke="#C9A24A" strokeWidth={10} />
          <ellipse cx={540} cy={900} rx={404} ry={594} fill="none" stroke="#FFE7A0" strokeWidth={3} strokeDasharray="300 2500" strokeDashoffset={-200} />
          <clipPath id="mirror"><ellipse cx={540} cy={900} rx={398} ry={588} /></clipPath>
          <g clipPath="url(#mirror)">
            <rect x={100} y={300} width={880} height={1200} fill="#EDE6D5" />
            <rect x={100} y={300} width={880} height={1200} fill="url(#halftoneFine)" opacity={0.4} />
            <circle cx={560} cy={760} r={330} fill={BLUE} />
            <circle cx={560} cy={760} r={330} fill="url(#hatchX)" />
            <circle cx={500} cy={700} r={260} fill="#5B6BFF" opacity={0.35} filter="url(#softer)" />
            <g transform="translate(560 820)">
              <Protagonist p={p} />
              <Sparks t={t} />
            </g>
            <Hand x={hx + tremble} y={hy} rot={wrist} open={handOpen} />
            {/* glass sheen + soft vignette inside the mirror */}
            <path d="M180 520 L300 400 M200 640 L380 460" stroke="#fff" strokeWidth={18} opacity={0.3} strokeLinecap="round" />
            <ellipse cx={540} cy={900} rx={400} ry={590} fill="url(#vignette)" />
          </g>
          <rect x={-200} y={1540} width={1480} height={500} fill="#BFCBD0" stroke={INK} strokeWidth={6} />
          <rect x={-200} y={1540} width={1480} height={60} fill={INK} opacity={0.15} />
        </g>}
        {/* inside the follicle, revealed through a circle wipe from the pimple */}
        {wipe > 0 && (
          <g>
            <clipPath id="wipeClip"><circle cx={540} cy={960} r={wipe * 1150} /></clipPath>
            <g clipPath={wipe < 1 ? 'url(#wipeClip)' : undefined}><MicroWorld t={tw} /></g>
          </g>
        )}
        {/* paper grain over everything */}
        <rect width={1080} height={1920} fill="#7a6a50" filter="url(#grain)" style={{ mixBlendMode: 'multiply' }} />
        <rect width={1080} height={1920} fill="url(#vignette)" opacity={0.5} />
      </svg>
      <Title t={t} />
      <div style={{ position: 'absolute', top: 290, left: 150, fontFamily: MONO, fontSize: 28, letterSpacing: 3, color: INK, opacity: wipe,
        background: PAPER, padding: '4px 12px' }}>
        FIG. 01 — INSIDE A PORE
      </div>
      <div style={{ position: 'absolute', top: 262, right: 130, textAlign: 'center', opacity: kf(t, [[3.3, 0], [3.6, 1]]) }}>
        <div style={{ fontFamily: SERIF, fontSize: 54, color: wipe > 0.5 ? PAPER : INK, lineHeight: 1 }}>tcp.</div>
        <div style={{ height: 5, width: 96, marginTop: 4, background: wipe > 0.5 ? YELLOW : BLUE, borderRadius: 3 }} />
      </div>
      <div style={{ position: 'absolute', bottom: 470, width: '100%', textAlign: 'center', fontFamily: MONO, fontSize: 22,
        letterSpacing: 3, color: wipe > 0.5 ? PAPER : INK, opacity: 0.6 }}>MOTION TEST V2 · NOT FOR PUBLISHING</div>
      <Sequence from={Math.round(0.78 * fps)}><Audio src={staticFile('page001/logo_short.wav')} volume={0.6} /></Sequence>
    </AbsoluteFill>
  );
};
