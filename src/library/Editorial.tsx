import React from 'react';
import { Easing, interpolate } from 'remotion';

export const INK = '#171717', PAPER = '#F8F5ED', BLUE = '#2639ED', YELLOW = '#F4FF52';
export const SERIF = 'DM Serif Display, serif', SANS = 'Inter, sans-serif', MONO = 'IBM Plex Mono, monospace';
const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;
const backOut = Easing.bezier(0.34, 1.56, 0.64, 1);
export const appear = (t: number, at: number, out = 1e9, d = 0.3) =>
  Math.min(interpolate(t, [at, at + d], [0, 1], { ...clamp, easing: backOut }), interpolate(t, [out, out + 0.25], [1, 0], clamp));

/** Scientific label with a leader line to its target (SVG, screen space). Mono caps on paper, ink border. */
export const Label: React.FC<{ t: number; at: number; out?: number; x: number; y: number; tx: number; ty: number; text: string; align?: 'left' | 'right'; dark?: boolean }> =
  ({ t, at, out, x, y, tx, ty, text, align = 'left', dark }) => {
  const s = appear(t, at, out);
  if (s <= 0.001) return null;
  const w = text.length * 19.2 + 32, h = 52;
  const bx = align === 'left' ? x : x - w;
  const ax = align === 'left' ? bx + 16 : bx + w - 16;
  const draw = Math.min(1, Math.max(0, s));
  return (
    <g opacity={Math.min(1, s * 1.4)}>
      <line x1={ax} y1={y + h / 2} x2={ax + (tx - ax) * draw} y2={y + h / 2 + (ty - y - h / 2) * draw} stroke={dark ? PAPER : INK} strokeWidth={3} />
      <circle cx={tx} cy={ty} r={9 * draw} fill={YELLOW} stroke={INK} strokeWidth={3} />
      <g transform={`translate(${bx + w / 2} ${y + h / 2}) scale(${0.85 + 0.15 * s}) translate(${-w / 2} ${-h / 2})`}>
        <rect x={4} y={5} width={w} height={h} fill={INK} opacity={0.35} />
        <rect width={w} height={h} fill={PAPER} stroke={INK} strokeWidth={3} />
        <text x={16} y={35} fontFamily="IBM Plex Mono" fontWeight={600} fontSize={32} fill={INK}>{text}</text>
      </g>
    </g>
  );
};

/** Top-band editorial headline: kicker + serif line, highlighted key word. Sits in the safe zone above the action. */
export const Headline: React.FC<{ t: number; at: number; out?: number; kicker?: string; words: string[]; hi?: string; size?: number; top?: number }> =
  ({ t, at, out = 1e9, kicker, words, hi, size = 84, top = 250 }) => {
  const o = interpolate(t, [out, out + 0.3], [1, 0], clamp);
  if (t < at || o <= 0) return null;
  return (
    <div style={{ position: 'absolute', top, left: 80, right: 170, opacity: o }}>
      {kicker && <div style={{ fontFamily: MONO, fontSize: 26, letterSpacing: 4, color: INK, opacity: appear(t, at, out),
        background: PAPER, display: 'inline-block', padding: '4px 12px', marginBottom: 14 }}>{kicker}</div>}
      <div style={{ background: PAPER, padding: '10px 22px 16px', boxShadow: `8px 8px 0 ${INK}`, border: `4px solid ${INK}`, display: 'inline-block',
        transform: `rotate(${-1.2 * appear(t, at, out)}deg)` }}>
        {words.map((w, i) => {
          const s = appear(t, at + 0.06 + i * 0.07, out, 0.22);
          const k = hi && w.replace(/[^\w']/g, '').toUpperCase() === hi.toUpperCase();
          return (
            <span key={i} style={{ display: 'inline-block', marginRight: 16, fontFamily: SERIF, fontSize: size, lineHeight: 1.18, color: INK,
              background: k ? YELLOW : 'transparent', padding: k ? '0 10px' : 0, opacity: Math.min(1, s * 1.5),
              transform: `translateY(${(1 - s) * 30}px)` }}>{w}</span>
          );
        })}
      </div>
    </div>
  );
};

/** Watermark: tcp. in the top-right safe area; switches colours on dark backgrounds. */
export const Watermark: React.FC<{ dark?: boolean; opacity?: number }> = ({ dark, opacity = 1 }) => (
  <div style={{ position: 'absolute', top: 150, right: 60, textAlign: 'center', opacity }}>
    <div style={{ fontFamily: SERIF, fontSize: 48, color: dark ? PAPER : INK, lineHeight: 1 }}>tcp.</div>
    <div style={{ height: 5, width: 84, marginTop: 4, background: dark ? YELLOW : BLUE, borderRadius: 3 }} />
  </div>
);

type CapWord = { w: string; start: number; end: number };
type Cap = { start: number; end: number; hold: number; words: CapWord[] };
/** Mobile captions: one line, bold, dark pill; spoken words white, current word yellow, upcoming words dim. */
export const Captions: React.FC<{ t: number; caps: Cap[]; top?: number }> = ({ t, caps, top = 1330 }) => {
  const c = caps.find((k) => t >= k.start - 0.05 && t < k.hold);
  if (!c) return null;
  const pop = interpolate(t, [c.start - 0.05, c.start + 0.1], [0.92, 1], clamp);
  return (
    <div style={{ position: 'absolute', top, left: 60, right: 160, display: 'flex', justifyContent: 'center' }}>
      <div style={{ background: 'rgba(23,23,23,0.9)', borderRadius: 16, padding: '14px 26px 18px', textAlign: 'center', transform: `scale(${pop})`,
        fontFamily: SANS, fontWeight: 800, fontSize: 56, lineHeight: 1.2, color: PAPER, letterSpacing: -0.5 }}>
        {c.words.map((w, i) => {
          const cur = t >= w.start && (i === c.words.length - 1 ? t < c.hold : t < c.words[i + 1].start);
          return <span key={i} style={{ color: cur ? YELLOW : PAPER, opacity: t >= w.start - 0.02 ? 1 : 0.45 }}>{w.w}{i < c.words.length - 1 ? ' ' : ''}</span>;
        })}
      </div>
    </div>
  );
};

/** Side-view cartoon fingertip, tip at (0,0) pointing along +x. Tapered, with nail and knuckle creases. */
export const Fingertip: React.FC<{ x: number; y: number; angle: number; flip?: boolean; skin?: string }> = ({ x, y, angle, flip, skin = '#EEC6A4' }) => (
  <g transform={`translate(${x} ${y}) rotate(${angle}) ${flip ? 'scale(1 -1)' : ''}`}>
    <path d="M-700 -78 L-150 -70 C-60 -66 -6 -40 0 -4 C4 30 -40 60 -120 64 L-700 74 Z" fill={skin} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
    <path d="M-700 20 L-120 22 C-60 22 -20 36 -4 14 C-10 46 -50 62 -120 64 L-700 74 Z" fill="#C98F6E" opacity={0.45} />
    <path d="M-700 20 L-120 22 C-60 22 -20 36 -4 14 C-10 46 -50 62 -120 64 L-700 74 Z" fill="url(#hatch)" />
    <path d="M-150 -70 C-90 -68 -40 -56 -22 -36 C-40 -30 -90 -36 -150 -44 Z" fill="#F8DECF" stroke={INK} strokeWidth={3.5} strokeLinejoin="round" />
    <path d="M-130 -60 C-90 -58 -60 -52 -44 -44" fill="none" stroke="#fff" strokeWidth={3} opacity={0.8} />
    <path d="M-330 -72 q14 50 0 140 M-356 -73 q16 52 2 142 M-560 -76 q12 60 0 146" fill="none" stroke={INK} strokeWidth={3} opacity={0.45} />
    <path d="M-650 -40 L-200 -36" stroke="#fff" strokeWidth={8} opacity={0.25} strokeLinecap="round" />
  </g>
);
