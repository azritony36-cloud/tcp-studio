import React from 'react';
import { rand } from '../page001/SkinSection';

// TCP Animation Asset Library — bruise kit (built for PAGE 002 "Why Do Bruises Change Colour?").
// Reusable: forearm rig with a colour-staged bruise, room + table set, blood-vessel cross-section,
// red-blood-cell / haemoglobin close-up, and the skin close-up used for the colour transformation.
// All shapes are stylised and non-graphic. Colours outside the TCP palette are biological only.
export const SKIN = '#F2C7A2', SKIN_SH = '#DDA47F', INK = '#171717', BLUE = '#2639ED', YELLOW = '#F4FF52', PAPER = '#F8F5ED';
export const RBC = '#C8323A', RBC_DK = '#93202D', DERMIS = '#F7DDCD', MACRO = '#DCE6F7';

// Illustrative bruise stages: 0 fresh red, 1 purple, 2 green, 3 yellow. (Order and timing vary in real life.)
export const STAGES = ['#B8343A', '#5E3A8C', '#7E9C3C', '#D8BE45'];
const hex = (h: string) => h.startsWith('rgb') ? (h.match(/\d+/g) ?? ['0', '0', '0']).slice(0, 3).map(Number) : [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
export const mix = (a: string, b: string, u: number) => {
  const A = hex(a), B = hex(b), k = Math.min(1, Math.max(0, u));
  return `rgb(${A.map((v, i) => Math.round(v + (B[i] - v) * k)).join(',')})`;
};
export const bruiseColor = (stage: number) => {
  const s = Math.min(3, Math.max(0, stage)), i = Math.min(2, Math.floor(s));
  return mix(STAGES[i], STAGES[i + 1], s - i);
};

/** Organic blob path (closed), centre 0,0. */
export const blob = (rx: number, ry: number, seed: number, wob = 0.12, t = 0, n = 48) => {
  const r = rand(seed); const ph = [r() * 6, r() * 6, r() * 6];
  let d = '';
  for (let i = 0; i <= n; i++) {
    const a = (i / n) * Math.PI * 2;
    const k = 1 + wob * (Math.sin(a * 3 + ph[0] + t * 0.7) * 0.6 + Math.sin(a * 5 + ph[1] - t * 0.5) * 0.3 + Math.sin(a * 2 + ph[2]) * 0.4);
    d += `${i ? 'L' : 'M'}${(Math.cos(a) * rx * k).toFixed(1)} ${(Math.sin(a) * ry * k).toFixed(1)}`;
  }
  return d + 'Z';
};

/** Soft bruise patch (draw inside a skin clip). size 0..1.2, stage 0..3, alpha 0..1. */
export const BruisePatch: React.FC<{ rx: number; ry: number; size: number; stage: number; alpha?: number; seed?: number; t?: number }> =
  ({ rx, ry, size, stage, alpha = 1, seed = 3, t = 0 }) => {
  if (size <= 0.01 || alpha <= 0.01) return null;
  const c = bruiseColor(stage), edge = bruiseColor(Math.min(3, stage + 0.9));
  return (
    <g opacity={alpha} filter="url(#softer)">
      <path d={blob(rx * 1.25 * size, ry * 1.25 * size, seed + 1, 0.16, t)} fill={edge} opacity={0.35} />
      <path d={blob(rx * size, ry * size, seed, 0.14, t)} fill={c} opacity={0.82} />
      <path d={blob(rx * 0.55 * size, ry * 0.5 * size, seed + 2, 0.2, t)} transform={`translate(${-rx * 0.15 * size} ${ry * 0.1 * size})`} fill={mix(c, '#2a1430', 0.18)} opacity={0.35} />
    </g>
  );
};

/**
 * Forearm rig, short blue T-shirt sleeve at the elbow (0,0); the forearm runs to +x and ends in a relaxed fist.
 * Bruise sits on the outer forearm at (bx, -6).
 */
export const Arm: React.FC<{ x: number; y: number; rot: number; scale?: number; bruise?: number; stage?: number; bruiseAlpha?: number; t?: number; bx?: number }> =
  ({ x, y, rot, scale = 1, bruise = 0, stage = 0, bruiseAlpha = 1, t = 0, bx = 190 }) => {
  const FORE = 'M-10 -58 C120 -62 300 -48 420 -36 C440 -34 446 34 420 36 C300 46 120 62 -10 60 Z';
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${scale})`}>
      <path d={FORE} transform="translate(10 14)" fill={INK} opacity={0.18} />
      <clipPath id="foreClip"><path d={FORE} /></clipPath>
      <path d={FORE} fill={SKIN} />
      <g clipPath="url(#foreClip)">
        <path d="M-20 20 C140 40 300 34 440 20 L440 80 L-20 80 Z" fill={SKIN_SH} opacity={0.6} />
        <path d="M-20 20 C140 40 300 34 440 20 L440 80 L-20 80 Z" fill="url(#hatch)" />
        <path d="M20 -40 C150 -46 300 -36 400 -26" stroke="#FFE9D6" strokeWidth={10} fill="none" opacity={0.6} strokeLinecap="round" />
        <g transform={`translate(${bx} -6)`}><BruisePatch rx={62} ry={30} size={bruise} stage={stage} alpha={bruiseAlpha} t={t} /></g>
      </g>
      <path d={FORE} fill="none" stroke={INK} strokeWidth={5} />
      {/* relaxed fist */}
      <g transform="translate(450 0)">
        <path d="M-30 -40 C10 -64 74 -56 92 -20 C106 10 92 52 48 60 C10 66 -24 52 -34 30 Z" fill={SKIN} stroke={INK} strokeWidth={5} />
        <path d="M30 -48 C40 -20 40 20 30 50 M60 -44 C70 -16 70 20 62 48" fill="none" stroke={INK} strokeWidth={3} opacity={0.5} />
        <path d="M-10 -36 C20 -30 40 -14 44 4" fill="none" stroke={INK} strokeWidth={4} strokeLinecap="round" />
      </g>
      {/* short sleeve at the elbow */}
      <path d="M-140 -110 L30 -92 L36 96 L-150 110 Z" fill={BLUE} stroke={INK} strokeWidth={5} />
      <path d="M30 -92 L36 96" stroke={YELLOW} strokeWidth={12} />
      <path d="M-140 -110 L30 -92 L36 96 L-150 110 Z" fill="url(#halftone)" opacity={0.4} />
    </g>
  );
};

/** Room set: paper wall + skirting; the table is drawn separately so it can sit in front of the character. */
export const RoomWall: React.FC = () => (
  <g>
    <rect x={-600} y={-400} width={2280} height={2900} fill="#EFE5D0" />
    {Array.from({ length: 24 }).map((_, i) => <rect key={i} x={-600 + i * 100} y={-400} width={44} height={1800} fill="#E6DAC0" opacity={0.7} />)}
    <rect x={-600} y={1400} width={2280} height={22} fill={INK} opacity={0.85} />
    <rect x={-600} y={1422} width={2280} height={1100} fill="#D8C7A4" />
    <rect x={-600} y={1422} width={2280} height={1100} fill="url(#hatch)" opacity={0.6} />
    {/* framed TCP-blue print, top right */}
    <g transform="translate(880 640) rotate(2)">
      <rect x={-110} y={-140} width={220} height={280} fill={INK} />
      <rect x={-94} y={-124} width={188} height={248} fill={BLUE} />
      <circle cx={0} cy={-10} r={56} fill={YELLOW} />
      <rect x={-94} y={-124} width={188} height={248} fill="url(#halftone)" opacity={0.5} />
    </g>
  </g>
);
export const Table: React.FC<{ top?: number; shake?: number }> = ({ top = 1175, shake = 0 }) => (
  <g transform={`translate(0 ${shake})`}>
    <path d={`M-200 ${top} L980 ${top} L1010 ${top + 46} L-200 ${top + 46} Z`} fill="#C08A52" stroke={INK} strokeWidth={5} />
    {[0, 1, 2].map((k) => <path key={k} d={`M-180 ${top + 14 + k * 11} C200 ${top + 8 + k * 11} 600 ${top + 20 + k * 11} 990 ${top + 12 + k * 11}`} stroke="#8E5E30" strokeWidth={2.5} fill="none" opacity={0.6} />)}
    <rect x={-200} y={top + 46} width={1210} height={40} fill="#9A6A3A" stroke={INK} strokeWidth={5} />
    <rect x={-200} y={top + 46} width={1210} height={40} fill="url(#hatch)" />
    <rect x={930} y={top + 86} width={46} height={500} fill="#8E5E30" stroke={INK} strokeWidth={5} />
  </g>
);

/** Cross-section: skin layers with a capillary. brk 0..1 tears the wall; spill 0..1 moves cells out; eat 0..1 clean-up. */
const SPILL = (() => {
  const r = rand(21);
  return Array.from({ length: 52 }).map((_, i) => {
    const a = r() * Math.PI * 2, d = 70 + r() * 300;
    return { tx: Math.cos(a) * d * 1.25, ty: Math.sin(a) * d * 0.75 + 40, delay: r() * 0.55, rot: r() * 180, s: 0.75 + r() * 0.4, m: i % 4, eat: 0.15 + r() * 0.75 };
  });
})();
const MACROS = [{ x0: -260, y0: 760, x: 330, y: 900 }, { x0: 1340, y0: 820, x: 760, y: 960 }, { x0: 380, y0: 1900, x: 470, y: 1150 }, { x0: 900, y0: 1880, x: 640, y: 1120 }];
const vesselY = (x: number) => 950 + Math.sin(x / 190) * 36;

export const RBCell: React.FC<{ x: number; y: number; rot?: number; s?: number; col?: string; o?: number }> = ({ x, y, rot = 0, s = 1, col = RBC, o = 1 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`} opacity={o}>
    <ellipse rx={24} ry={16} fill={col} stroke={INK} strokeWidth={2.5} />
    <ellipse rx={12} ry={7} fill={mix(col, '#3a0a12', 0.35)} opacity={0.55} />
    <ellipse cx={-8} cy={-7} rx={7} ry={3} fill="#fff" opacity={0.35} />
  </g>
);

export const Macrophage: React.FC<{ x: number; y: number; t: number; seed: number; s?: number; children?: React.ReactNode }> = ({ x, y, t, seed, s = 1, children }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d={blob(92, 78, seed, 0.2, t * 2.2)} fill={MACRO} stroke={INK} strokeWidth={4} />
    <path d={blob(92, 78, seed, 0.2, t * 2.2)} fill="url(#stipple)" opacity={0.5} />
    <path d="M-30 -18 C-10 -40 30 -30 26 -6 C22 14 -2 6 -14 14 C-30 22 -44 2 -30 -18 Z" fill="#8FA3D6" stroke={INK} strokeWidth={3} />
    {children}
  </g>
);

export const VesselWorld: React.FC<{ t: number; brk: number; spill: number; eat: number; surfaceTint: number }> = ({ t, brk, spill, eat, surfaceTint }) => {
  const r = rand(5);
  const fibres = Array.from({ length: 22 }).map(() => [r() * 1080, 600 + r() * 900, r() * 6]);
  const BX = 540, BYv = vesselY(540);
  const flow = Array.from({ length: 16 }).map((_, i) => {
    const x = ((i * 90 + t * (150 - brk * 70)) % 1440) - 180;
    return { x, y: vesselY(x) + Math.sin(i * 2.3 + t * 3) * 10, rot: Math.sin(i + t) * 20 };
  });
  const pool = Math.min(1, spill * 1.2) * (1 - eat * 0.85);
  return (
    <g>
      <rect x={-400} y={-400} width={1880} height={2800} fill={DERMIS} />
      {fibres.map(([fx, fy, ph], i) => (
        <path key={i} d={`M${fx - 120} ${fy} C${fx - 40} ${fy - 30 + Math.sin(t + ph) * 6} ${fx + 40} ${fy + 30} ${fx + 120} ${fy}`} stroke="#E9BFA8" strokeWidth={5} fill="none" opacity={0.8} />
      ))}
      {/* fat cells, bottom */}
      {Array.from({ length: 12 }).map((_, i) => <circle key={i} cx={-40 + i * 100} cy={1560 + (i % 2) * 50} r={62} fill="#F6E6A8" stroke={INK} strokeWidth={3} opacity={0.9} />)}
      {/* epidermis */}
      <path d="M-400 380 C0 360 700 400 1480 370 L1480 560 C900 590 300 540 -400 570 Z" fill="#EFC2A0" stroke={INK} strokeWidth={4} />
      <path d="M-400 380 C0 360 700 400 1480 370 L1480 560 C900 590 300 540 -400 570 Z" fill="url(#stipple)" opacity={0.6} />
      <rect x={-400} y={-400} width={1880} height={785} fill={PAPER} />
      <path d="M-400 385 C0 365 700 405 1480 375" stroke={INK} strokeWidth={5} fill="none" />
      {/* the bruise showing through the surface */}
      <g transform="translate(540 470)" filter="url(#softer)" opacity={surfaceTint}><path d={blob(260, 60, 9, 0.12, t)} fill={bruiseColor(0.6)} opacity={0.75} /></g>
      {/* spilled blood pool (soft) */}
      <g transform={`translate(${BX} ${BYv + 30})`} opacity={pool * 0.55} filter="url(#softer)"><path d={blob(320, 200, 4, 0.15, t)} fill="#B8343A" /></g>
      {/* capillary */}
      <path d={Array.from({ length: 50 }).map((_, i) => { const x = -200 + i * 32; return `${i ? 'L' : 'M'}${x} ${vesselY(x)}`; }).join('')} stroke={INK} strokeWidth={104} fill="none" />
      <path d={Array.from({ length: 50 }).map((_, i) => { const x = -200 + i * 32; return `${i ? 'L' : 'M'}${x} ${vesselY(x)}`; }).join('')} stroke="#D2646A" strokeWidth={94} fill="none" />
      <path d={Array.from({ length: 50 }).map((_, i) => { const x = -200 + i * 32; return `${i ? 'L' : 'M'}${x} ${vesselY(x)}`; }).join('')} stroke="#F5C2BC" strokeWidth={64} fill="none" />
      {flow.map((c, i) => <RBCell key={i} x={c.x} y={c.y} rot={c.rot} s={0.9} />)}
      {/* tear in the vessel wall */}
      {brk > 0.01 && (
        <g transform={`translate(${BX} ${BYv})`}>
          <path d={`M${-50 * brk} -60 L${-22 * brk} -26 L${-6 * brk} -48 L${12 * brk} -22 L${46 * brk} -60 Z`} fill={DERMIS} stroke={INK} strokeWidth={3} />
          <path d={`M${-56 * brk} 60 L${-20 * brk} 24 L${4 * brk} 46 L${26 * brk} 22 L${52 * brk} 60 Z`} fill={DERMIS} stroke={INK} strokeWidth={3} />
          <circle r={140 * brk} fill="none" stroke={YELLOW} strokeWidth={8 * (1 - brk)} opacity={1 - brk} />
        </g>
      )}
      {/* spilled red blood cells */}
      {SPILL.map((c, i) => {
        const u = Math.min(1, Math.max(0, (spill - c.delay) / 0.45));
        if (u <= 0) return null;
        const e = 1 - (1 - u) ** 3;
        const m = MACROS[c.m];
        const ea = Math.min(1, Math.max(0, (eat - c.eat * 0.8) / 0.25));
        const mx = m.x0 + (m.x - m.x0) * Math.min(1, eat * 1.6), my = m.y0 + (m.y - m.y0) * Math.min(1, eat * 1.6);
        const px = BX + c.tx * e + Math.sin(t * 1.5 + i) * 6, py = BYv + (c.ty + (c.ty < 0 ? 0 : 0)) * e + Math.cos(t * 1.3 + i) * 6;
        const x = px + (mx - px) * ea, y = py + (my - py) * ea;
        return <RBCell key={i} x={x} y={y} rot={c.rot + t * 20} s={c.s * (1 - ea * 0.55)} o={1 - ea * 0.8} col={ea > 0 ? mix(RBC, '#8C6A3A', ea) : RBC} />;
      })}
      {/* clean-up cells arrive */}
      {eat > 0 && MACROS.map((m, i) => {
        const k = Math.min(1, eat * 1.6);
        return <Macrophage key={i} x={m.x0 + (m.x - m.x0) * k} y={m.y0 + (m.y - m.y0) * k} t={t + i} seed={30 + i} s={0.95} />;
      })}
    </g>
  );
};

/** One red blood cell, magnified: haemoglobin units break apart (brk) and turn into pigment colours (pig). */
const HB = (() => {
  const r = rand(77);
  return Array.from({ length: 11 }).map((_, i) => {
    const a = (i / 11) * Math.PI * 2 + r() * 0.4, d = i === 0 ? 0 : 90 + r() * 150;
    return { x: Math.cos(a) * d, y: Math.sin(a) * d * 0.8, rot: r() * 90, pig: 1 + (i % 3), vx: Math.cos(a) * (220 + r() * 200), vy: Math.sin(a) * (160 + r() * 200) - 120 };
  });
})();
export const HbCell: React.FC<{ t: number; brk: number; pig: number; rise: number }> = ({ t, brk, pig, rise }) => (
  <g>
    <g opacity={1 - brk * 0.75}>
      <ellipse rx={360} ry={300} fill={RBC} stroke={INK} strokeWidth={8} />
      <ellipse rx={360} ry={300} fill="url(#halftone)" opacity={0.25} />
      <ellipse rx={180} ry={140} fill={RBC_DK} opacity={0.45} filter="url(#soft)" />
      <ellipse cx={-120} cy={-170} rx={130} ry={36} fill="#fff" opacity={0.22} />
    </g>
    {HB.map((h, i) => {
      const sep = brk * 26;
      const col = mix('#E0525A', STAGES[h.pig], Math.min(1, Math.max(0, pig * 1.4 - i * 0.04)));
      const x = h.x + h.vx * brk * 0.35 + Math.sin(t * 2 + i) * 6, y = h.y + h.vy * brk * 0.35 + Math.cos(t * 1.7 + i) * 6 - rise * (900 + i * 40);
      return (
        <g key={i} transform={`translate(${x} ${y}) rotate(${h.rot + t * 25 * brk})`}>
          {[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([sx, sy], k) => (
            <circle key={k} cx={sx * (18 + sep)} cy={sy * (18 + sep)} r={22} fill={k % 2 ? mix(col, '#000000', 0.18) : col} stroke={INK} strokeWidth={3} />
          ))}
        </g>
      );
    })}
  </g>
);

/** Full-screen skin close-up for the colour transformation. stages: [purpleAt, greenAt, yellowAt] wave progress 0..1 each. */
export const SkinCloseUp: React.FC<{ t: number; base: number; waves: number[]; size: number; alpha: number; clearDots: number }> = ({ t, base, waves, size, alpha, clearDots }) => {
  const r = rand(12);
  const pores = Array.from({ length: 120 }).map(() => [r() * 1300 - 110, r() * 2100 - 90, 2 + r() * 3]);
  const dots = Array.from({ length: 40 }).map((_, i) => { const a = r() * 6.28, d = 120 + r() * 200; return { a, d, s: 4 + r() * 6, i }; });
  return (
    <g>
      <rect x={-200} y={-200} width={1480} height={2320} fill={SKIN} />
      <rect x={-200} y={-200} width={1480} height={2320} fill="url(#stipple)" opacity={0.35} />
      {Array.from({ length: 16 }).map((_, i) => <path key={i} d={`M-100 ${i * 130} C300 ${i * 130 + 40} 700 ${i * 130 - 40} 1200 ${i * 130 + 20}`} stroke={SKIN_SH} strokeWidth={3} fill="none" opacity={0.45} />)}
      {pores.map(([x, y, s], i) => <circle key={i} cx={x} cy={y} r={s} fill={SKIN_SH} opacity={0.6} />)}
      <g transform="translate(540 880)">
        <BruisePatch rx={300} ry={230} size={size} stage={base} alpha={alpha} seed={8} t={t} />
        {waves.map((w, k) => w > 0.001 && (
          <g key={k}>
            <clipPath id={`wave${k}`}><circle r={w * 700} /></clipPath>
            <g clipPath={`url(#wave${k})`}><BruisePatch rx={300} ry={230} size={size} stage={k + 1} alpha={alpha} seed={8} t={t} /></g>
            {w < 1 && <circle r={w * 700} fill="none" stroke={STAGES[k + 1]} strokeWidth={10} opacity={(1 - w) * 0.6 * alpha} />}
          </g>
        ))}
        {/* clearing away: pigment specks drift out and vanish */}
        {clearDots > 0 && dots.map((d) => {
          const u = Math.min(1, Math.max(0, clearDots * 1.3 - d.i / 60));
          return <circle key={d.i} cx={Math.cos(d.a) * (d.d + u * 260)} cy={Math.sin(d.a) * (d.d * 0.8 + u * 200)} r={d.s * (1 - u)} fill={STAGES[3]} stroke={INK} strokeWidth={1.5} opacity={(1 - u) * 0.9} />;
        })}
      </g>
    </g>
  );
};
