import React from 'react';

// TCP PAGE 001 protagonist: original stylised editorial-cartoon character, rigged in SVG.
// Every part is a separate layer driven by props, so expressions are animated, not swapped.
export const SKIN = '#F2C7A2', SKIN_SH = '#DDA47F', HAIR = '#2B2233', INK = '#171717', BLUE = '#2639ED', YELLOW = '#F4FF52', PAPER = '#F8F5ED';

export type Pose = {
  gazeX: number; gazeY: number;   // pupil offset, -1..1
  blink: number;                  // 0 open, 1 closed
  squint: number;                 // 0..1 lower-lid raise
  browL: number; browR: number;   // -1 frown/angled .. 1 raised
  browTilt: number;               // mischief tilt
  mouthW: number; mouthSmile: number; mouthOpen: number;
  headTilt: number;               // degrees
  headX: number; headY: number;   // px
  pimpleGlow: number;             // 0..1
  shoulder?: number;              // shoulder raise px
  hairLag?: number;               // secondary hair swing, degrees
  pimpleSize?: number;            // 0 gone .. 1 normal .. 1.4 swollen
  mark?: number;                  // 0 red pimple .. 1 flat brownish mark left after healing
  pimple2?: number;               // 0..1 a new small spot (right temple), for "next time"
};

export const NEUTRAL: Pose = { gazeX: 0, gazeY: 0, blink: 0, squint: 0, browL: 0, browR: 0, browTilt: 0,
  mouthW: 46, mouthSmile: 8, mouthOpen: 0, headTilt: 0, headX: 0, headY: 0, pimpleGlow: 0 };

const Eye: React.FC<{ x: number; p: Pose; side: 1 | -1 }> = ({ x, p, side }) => {
  const RX = 40, RY = 27;
  const lidTop = -RY - 6 + (2 * RY + 6) * p.blink;
  const lidBot = RY + 4 - (RY * 0.9) * p.squint;
  const id = `eyeclip${side}`;
  const eye = `M${-RX} 2 Q${-RX * 0.4} ${-RY * 1.25} ${RX} ${-4 * side} Q${RX * 0.3} ${RY * 1.05} ${-RX} 2 Z`;
  return (
    <g transform={`translate(${x} -12)`}>
      <clipPath id={id}><path d={eye} /></clipPath>
      <path d={eye} fill="#FFFDF7" />
      <g clipPath={`url(#${id})`}>
        <g transform={`translate(${p.gazeX * 15} ${p.gazeY * 9})`}>
          <circle r={18} fill="#6B4630" />
          <circle r={9} fill={INK} />
          <circle cx={-6} cy={-6} r={5} fill="#fff" />
        </g>
        <path d={`M-50 -50 L50 -50 L50 ${lidTop} Q0 ${lidTop + 10} -50 ${lidTop} Z`} fill={SKIN} />
        <path d={`M-50 50 L50 50 L50 ${lidBot} Q0 ${lidBot - 8} -50 ${lidBot} Z`} fill={SKIN} />
      </g>
      <path d={`M${-RX - 4} 0 Q${-RX * 0.4} ${-RY * 1.3 + p.blink * RY * 1.2} ${RX + 4} ${-4 * side}`} fill="none" stroke={INK} strokeWidth={7} strokeLinecap="round" />
      <path d={`M${-RX * 0.6} ${RY * 0.95} Q0 ${RY * 1.15} ${RX * 0.7} ${RY * 0.7}`} fill="none" stroke={INK} strokeWidth={2.5} opacity={0.45} />
    </g>
  );
};

const Brow: React.FC<{ x: number; lift: number; tilt: number; side: 1 | -1 }> = ({ x, lift, tilt, side }) => (
  <g transform={`translate(${x} ${-78 - lift * 20}) rotate(${side * (tilt * 13 - lift * 3)})`}>
    <path d={`M${-46 * side} 8 Q${-6 * side} -12 ${44 * side} -2`} fill="none" stroke={HAIR} strokeWidth={13} strokeLinecap="round" />
  </g>
);

const HEAD = 'M-182 -70 C-188 -262 188 -262 182 -70 C180 70 128 214 30 262 Q0 274 -30 262 C-128 214 -180 70 -182 -70 Z';

export const Protagonist: React.FC<{ p: Pose }> = ({ p }) => {
  const w = p.mouthW * 0.8, sm = p.mouthSmile * 0.8, op = p.mouthOpen * 0.8;
  return (
    <g transform={`translate(${p.headX} ${p.headY})`}>
      {/* neck + shoulders */}
      <path d="M-78 200 L-84 340 L84 340 L78 200 Z" fill={SKIN} stroke={INK} strokeWidth={5} />
      <path d="M-78 230 L78 260 L84 330 L-84 330 Z" fill={SKIN_SH} opacity={0.7} />
      <path d="M-78 230 L78 260 L84 330 L-84 330 Z" fill="url(#hatch)" />
      <g transform={`translate(0 ${-(p.shoulder ?? 0)})`}>
      <path d="M-340 560 C-330 400 -200 335 -84 322 L84 322 C200 335 330 400 340 560 Z" fill={BLUE} stroke={INK} strokeWidth={5} />
      <path d="M120 330 C240 360 330 420 340 560 L120 560 Z" fill={INK} opacity={0.18} />
      <path d="M-340 560 C-330 400 -200 335 -84 322 L84 322 C200 335 330 400 340 560 Z" fill="url(#halftone)" opacity={0.5} />
      </g>
      <path d="M-200 560 C-190 470 -170 420 -150 390 M210 560 C200 470 180 420 160 390" fill="none" stroke={INK} strokeWidth={3} opacity={0.4} />
      <path d="M-84 322 Q0 392 84 322" fill="none" stroke={YELLOW} strokeWidth={14} />
      <g transform={`rotate(${p.headTilt} 0 220)`}>
        <path d={HEAD} transform="translate(26 18)" fill={INK} opacity={0.22} />
        <ellipse cx={-186} cy={-6} rx={28} ry={46} fill={SKIN} stroke={INK} strokeWidth={5} />
        <ellipse cx={186} cy={-6} rx={28} ry={46} fill={SKIN} stroke={INK} strokeWidth={5} />
        <clipPath id="headclip"><path d={HEAD} /></clipPath>
        <path d={HEAD} fill={SKIN} />
        <g clipPath="url(#headclip)">
          <path d="M100 -280 C230 -100 210 150 20 290 L260 290 L260 -280 Z" fill={SKIN_SH} opacity={0.55} />
          <path d="M100 -280 C230 -100 210 150 20 290 L260 290 L260 -280 Z" fill="url(#hatch)" />
          <path d="M-120 200 Q0 250 120 200" fill="none" stroke={SKIN_SH} strokeWidth={30} opacity={0.35} />
          <path d="M100 -280 C230 -100 210 150 20 290 L260 290 L260 -280 Z" fill="url(#halftoneFine)" />
          <path d="M-190 -80 C-196 40 -150 160 -60 240" fill="none" stroke="#FFE9D6" strokeWidth={14} opacity={0.55} strokeLinecap="round" />
          <ellipse cx={-70} cy={-150} rx={70} ry={26} fill="#FFF3E6" opacity={0.25} />
        </g>
        <path d={HEAD} fill="none" stroke={INK} strokeWidth={6} />
        {/* pimple: size + healing into a flat mark (non-graphic) */}
        {(() => {
          const ps = p.pimpleSize ?? 1, mk = p.mark ?? 0;
          const col = mk > 0 ? `rgb(${Math.round(217 - 70 * mk)},${Math.round(80 + 20 * mk)},${Math.round(63 + 10 * mk)})` : '#D9503F';
          return (
            <g transform="translate(118 78)">
              <circle r={24 + p.pimpleGlow * 24} fill="#E2614F" opacity={0.2 * p.pimpleGlow} />
              {mk > 0 && <ellipse rx={15} ry={12} fill={col} opacity={0.55 * mk} />}
              {ps > 0.05 && (<g transform={`scale(${ps})`}>
                <circle r={9} fill={col} stroke={INK} strokeWidth={2.5 / Math.max(ps, 0.5)} opacity={1 - mk * 0.6} />
                <circle cx={-3} cy={-3} r={3} fill="#FFE7DA" opacity={1 - mk} />
              </g>)}
            </g>
          );
        })()}
        {(p.pimple2 ?? 0) > 0.02 && (
          <g transform={`translate(44 196) scale(${p.pimple2})`}>
            <circle r={26} fill="#E2614F" opacity={0.18} />
            <circle r={8} fill="#D9503F" stroke={INK} strokeWidth={2.5} />
            <circle cx={-3} cy={-3} r={2.6} fill="#FFE7DA" />
          </g>
        )}
        <g transform={`rotate(${p.hairLag ?? 0} 0 -120)`}>
        {/* hair: swept wavy fringe */}
        <path d="M-205 -30 C-240 -230 -110 -330 30 -320 C190 -316 262 -200 214 -40 C206 -120 180 -160 140 -178
                 C150 -130 120 -110 90 -120 C110 -160 60 -200 10 -196 C30 -150 -10 -120 -50 -132 C-30 -170 -80 -190 -110 -170
                 C-100 -130 -140 -110 -170 -120 C-175 -90 -190 -60 -205 -30 Z" fill={HAIR} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
        <path d="M-150 -250 C-100 -290 -40 -290 0 -262 M30 -290 C90 -300 150 -270 180 -220 M-60 -230 C-20 -250 30 -245 60 -220"
          fill="none" stroke="#56496A" strokeWidth={6} strokeLinecap="round" />
        <path d="M-190 -120 C-150 -200 -60 -260 40 -250 M-120 -170 C-80 -220 -20 -230 30 -220" fill="none" stroke={INK} strokeWidth={2.5} opacity={0.5} />
        </g>
        <Brow x={-82} lift={p.browL} tilt={-p.browTilt} side={-1} />
        <Brow x={82} lift={p.browR} tilt={p.browTilt} side={1} />
        <Eye x={-82} p={p} side={-1} />
        <Eye x={82} p={p} side={1} />
        <path d="M-6 0 Q-4 60 -24 86 Q-6 100 20 92" fill="none" stroke={INK} strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" />
        <g transform="translate(0 150)">
          <path d={`M${-w} 0 Q0 ${sm * 0.5 - op} ${w} ${-sm * 0.2} Q0 ${sm + op} ${-w} 0 Z`} fill={op > 4 ? '#6B2430' : 'none'} stroke={INK} strokeWidth={6} strokeLinejoin="round" strokeLinecap="round" />
          {op > 10 && <ellipse cx={0} cy={sm * 0.4 + op * 0.45} rx={w * 0.45} ry={op * 0.2} fill="#E0757A" />}
          <path d={`M${-w - 6} ${-sm * 0.1} q-6 6 -4 12 M${w + 6} ${-sm * 0.3} q6 6 4 12`} fill="none" stroke={INK} strokeWidth={3} opacity={sm > 15 ? 0.6 : 0} />
        </g>
      </g>
    </g>
  );
};

// Cartoon hand in a pinch pose (thumb and index finger). open: 0 = tips together, 1 = apart.
// v2: tapered fingers with nails and knuckle creases, curled back fingers, cuff, soft shading.
export const Hand: React.FC<{ x: number; y: number; rot: number; open: number }> = ({ x, y, rot, open }) => {
  const tipGap = 16 + open * 44;
  const finger = (d: string, w: number) => (<g>
    <path d={d} fill="none" stroke={INK} strokeWidth={w + 10} strokeLinecap="round" />
    <path d={d} fill="none" stroke={SKIN} strokeWidth={w} strokeLinecap="round" />
  </g>);
  const nail = (x0: number, y0: number, a: number) => (
    <g transform={`translate(${x0} ${y0}) rotate(${a})`}>
      <path d="M-11 -6 Q0 -14 11 -6 L9 6 Q0 9 -9 6 Z" fill="#F8DCCB" stroke={INK} strokeWidth={2.5} />
      <path d="M-6 -6 Q0 -9 6 -6" fill="none" stroke="#fff" strokeWidth={2} opacity={0.8} />
    </g>
  );
  const ty = -92 + tipGap;
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot})`}>
      {/* sleeve + cuff */}
      <path d="M-46 110 L-74 470 L118 470 L86 110 Z" fill={BLUE} stroke={INK} strokeWidth={5} />
      <path d="M-46 110 L-74 470 L-10 470 L-6 110 Z" fill={INK} opacity={0.12} />
      <path d="M-50 114 L92 114" stroke={YELLOW} strokeWidth={12} />
      {/* curled middle/ring/little fingers behind the palm */}
      {[0, 1, 2].map((k) => (
        <ellipse key={k} cx={64 - k * 4} cy={6 + k * 30} rx={34} ry={17} fill={SKIN} stroke={INK} strokeWidth={4.5} />
      ))}
      {/* palm */}
      <path d="M-74 40 C-78 -6 -40 -22 10 -16 C60 -10 86 20 82 70 C78 110 40 126 -8 124 C-52 122 -72 92 -74 40 Z" fill={SKIN} stroke={INK} strokeWidth={5} />
      <path d="M10 -16 C60 -10 86 20 82 70 C78 110 40 126 -8 124 C30 100 50 50 10 -16 Z" fill={SKIN_SH} opacity={0.5} />
      {/* index finger: two segments, tapered */}
      {finger('M-24 6 Q-60 -80 -100 -98', 40)}
      {finger('M-100 -98 Q-128 -104 -146 -94', 34)}
      <path d="M-62 -60 q12 -6 18 4 M-98 -112 q8 8 4 20" fill="none" stroke={INK} strokeWidth={2.5} opacity={0.55} />
      {nail(-150, -96, -100)}
      {/* thumb */}
      {finger(`M-52 76 Q-104 70 -126 ${(ty + 70) / 2 + 6}`, 42)}
      {finger(`M-126 ${(ty + 70) / 2 + 6} Q-142 ${ty + 14} -146 ${ty + 2}`, 36)}
      {nail(-146, ty + 4, -80)}
      <path d="M-30 40 q20 16 46 8" fill="none" stroke={INK} strokeWidth={2.5} opacity={0.4} />
    </g>
  );
};
