import React from 'react';
import { AbsoluteFill, Img, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { BLUE, EngraveDefs, INK, PAPER, Particle, SkinSection, YELLOW, makeParticles } from './SkinSection';

const SERIF = 'DM Serif Display, serif', SANS = 'Inter, sans-serif', MONO = 'IBM Plex Mono, monospace';

const Grain: React.FC = () => (
  <svg width={1080} height={1920} style={{ position: 'absolute', inset: 0, pointerEvents: 'none', mixBlendMode: 'multiply' }}>
    <EngraveDefs />
    <rect width={1080} height={1920} fill="#7a6a50" filter="url(#grain)" />
  </svg>
);

const Watermark: React.FC<{ dark?: boolean }> = ({ dark }) => (
  <div style={{ position: 'absolute', top: 262, right: 130, textAlign: 'center' }}>
    <div style={{ fontFamily: SERIF, fontSize: 54, color: dark ? PAPER : INK, lineHeight: 1 }}>tcp.</div>
    <div style={{ height: 5, width: 96, marginTop: 4, background: dark ? YELLOW : BLUE, borderRadius: 3 }} />
  </div>
);

const Caption: React.FC<{ text: string; hi: string }> = ({ text, hi }) => (
  <div style={{ position: 'absolute', top: 1300, left: 90, right: 150, display: 'flex', justifyContent: 'center' }}>
    <div style={{ background: 'rgba(23,23,23,0.86)', borderRadius: 18, padding: '18px 28px', maxWidth: 840, textAlign: 'center',
      fontFamily: SANS, fontWeight: 600, fontSize: 52, lineHeight: 1.25, color: PAPER }}>
      {text.split(' ').map((w, i) => <span key={i} style={{ color: w === hi ? YELLOW : PAPER }}>{w} </span>)}
    </div>
  </div>
);

const Fig: React.FC<{ text: string }> = ({ text }) => (
  <div style={{ position: 'absolute', top: 290, left: 150, fontFamily: MONO, fontSize: 28, letterSpacing: 3, color: INK, opacity: 0.85 }}>{text}</div>
);

const Note: React.FC<{ x: number; y: number; tx: number; ty: number; label: string; align?: 'left' | 'right' }> = ({ x, y, tx, ty, label, align = 'left' }) => (
  <g>
    <line x1={x} y1={y + 8} x2={tx} y2={ty} stroke={INK} strokeWidth={2.2} />
    <circle cx={tx} cy={ty} r={6} fill={INK} />
    <rect x={align === 'left' ? x - 10 : x - label.length * 16.5 - 10} y={y - 26} width={label.length * 16.5 + 20} height={42} fill={PAPER} opacity={0.92} />
    <text x={x} y={y + 4} textAnchor={align === 'left' ? 'start' : 'end'} fontFamily="IBM Plex Mono" fontSize={27} letterSpacing={1} fill={INK}>{label}</text>
  </g>
);

// ---------- Frame 1: The Hook ----------
export const SF1Hook: React.FC = () => (
  <AbsoluteFill style={{ background: PAPER }}>
    <Img src={staticFile('page001/hook_plate.png')} style={{ position: 'absolute', width: 1080, height: 1920, objectFit: 'cover' }} />
    <Grain />
    <div style={{ position: 'absolute', top: 1500, left: 120, right: 150, fontFamily: MONO, fontSize: 26, letterSpacing: 3, color: INK, opacity: 0 }} />
    <div style={{ position: 'absolute', top: 250, left: 110, width: 700, fontFamily: MONO, fontSize: 26, letterSpacing: 3, color: INK }}>
      VOL. 01 / PAGE 001 · INSIDE YOUR BODY
    </div>
    <Watermark />
    <Caption text="What happens when you pop a pimple?" hi="pop" />
  </AbsoluteFill>
);

// ---------- Frame 2: The Hidden World ----------
export const SF2Hidden: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const inset = makeParticles(14, 105, 105, 31);
  return (
    <AbsoluteFill style={{ background: PAPER }}>
      <svg width={1080} height={1920} style={{ position: 'absolute' }}>
        <EngraveDefs />
        <SkinSection y0={720} t={f / fps} />
        {/* magnifier inset */}
        <line x1={540} y1={890} x2={735} y2={590} stroke={INK} strokeWidth={2.5} strokeDasharray="8 8" />
        <circle cx={540} cy={895} r={70} fill="none" stroke={INK} strokeWidth={3} strokeDasharray="8 8" />
        <circle cx={800} cy={480} r={150} fill={PAPER} stroke={INK} strokeWidth={6} />
        <clipPath id="insetClip"><circle cx={800} cy={480} r={146} /></clipPath>
        <g clipPath="url(#insetClip)">
          <rect x={650} y={330} width={300} height={300} fill="#F2DCC8" />
          <g transform="translate(800 480) scale(1.9)">{inset.map((p, i) => <Particle key={i} p={p} />)}</g>
        </g>
        <Note x={150} y={650} tx={520} ty={700} label="PORE" />
        <Note x={150} y={1220} tx={420} ty={1095} label="OIL GLAND" />
        <Note x={930} y={1290} tx={560} ty={1180} label="HAIR FOLLICLE" align="right" />
        {/* legend */}
        <g transform="translate(150 410)">
          {[{ k: 'sebum', l: 'OIL (SEBUM)' }, { k: 'cell', l: 'DEAD SKIN CELLS' }, { k: 'bact', l: 'C. ACNES BACTERIA' }].map((it, i) => (
            <g key={i} transform={`translate(0 ${i * 62})`}>
              <Particle p={{ x: 18, y: 0, r: 1.15, rot: 0, kind: it.k as 'sebum' }} />
              <text x={56} y={9} fontFamily="IBM Plex Mono" fontSize={27} fill={INK}>{it.l}</text>
            </g>
          ))}
        </g>
      </svg>
      <Grain />
      <Fig text="FIG. 02 — THE HIDDEN WORLD" />
      <Watermark />
      <Caption text="Deep inside, a tiny pore gets blocked." hi="blocked." />
    </AbsoluteFill>
  );
};

// ---------- Frame 3: The Squeeze ----------
const Finger: React.FC<{ x: number; y: number; angle: number; flip?: boolean }> = ({ x, y, angle, flip }) => (
  <g transform={`translate(${x} ${y}) rotate(${angle}) ${flip ? 'scale(-1 1)' : ''}`}>
    <rect x={-560} y={-62} width={600} height={124} rx={62} fill="#E9C4A2" stroke={INK} strokeWidth={4} />
    <rect x={-560} y={-62} width={600} height={124} rx={62} fill="url(#hatchX)" />
    <path d="M-60 -38 Q8 -44 22 0 Q8 42 -60 36 Z" fill="#F4DCCB" stroke={INK} strokeWidth={3} />
    <path d="M-200 -50 q8 50 0 100 M-230 -54 q10 54 0 108" fill="none" stroke={INK} strokeWidth={2} opacity={0.5} />
  </g>
);

export const SF3Squeeze: React.FC = () => {
  const y0 = 720;
  return (
    <AbsoluteFill style={{ background: PAPER }}>
      <svg width={1080} height={1920} style={{ position: 'absolute' }}>
        <EngraveDefs />
        <SkinSection y0={y0} squeeze={1} />
        <Finger x={390} y={y0 - 20} angle={-28} />
        <Finger x={690} y={y0 - 20} angle={28} flip />
        {/* pressure arrows */}
        <path d="M250 560 L400 650" stroke={BLUE} strokeWidth={14} strokeLinecap="round" markerEnd="url(#arrowBlue)" />
        <path d="M830 560 L680 650" stroke={BLUE} strokeWidth={14} strokeLinecap="round" markerEnd="url(#arrowBlue)" />
        {/* where the material goes */}
        <path d="M430 1000 C400 1050 380 1090 360 1130" stroke={INK} strokeWidth={5} fill="none" strokeDasharray="14 10" markerEnd="url(#arrowInk)" />
        
        <Note x={150} y={480} tx={300} ty={575} label="PRESSURE" />
        <Note x={150} y={1240} tx={330} ty={1150} label="PUSHED DEEPER" />
        <Note x={930} y={1240} tx={445} ty={985} label="WALL CAN BREAK" align="right" />
      </svg>
      <Grain />
      <Fig text="FIG. 03 — THE SQUEEZE" />
      <Watermark />
      <Caption text="Squeeze it, and some of it goes deeper." hi="deeper." />
    </AbsoluteFill>
  );
};
