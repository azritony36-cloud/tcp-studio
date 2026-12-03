import React from 'react';
import { rand } from '../SkinSection';

// Inside a blocked hair follicle, seen as an explorable world (stylised, non-graphic).
// Science kept: the canal is lined by skin cells; the hair shaft runs up the middle; oil (sebum)
// from the sebaceous gland mixes with shed dead skin cells into a plug; C. acnes bacteria multiply
// in the oily, low-oxygen plug; the surrounding wall becomes inflamed (red, swollen).
const INK = '#171717', PAPER = '#F8F5ED', SEBUM = '#F1CF4E', CELL = '#EFE3C8', BACT = '#6A55B5';

type Mote = { x: number; y: number; z: number; r: number; k: number; ph: number };
const motes: Mote[] = (() => {
  const r = rand(77);
  return Array.from({ length: 70 }).map(() => ({ x: r() * 1080, y: r() * 1920, z: 0.3 + r() * 1.5, r: 6 + r() * 18, k: r(), ph: r() * 6.28 }));
})();
const bacteria = (() => {
  const r = rand(91);
  return Array.from({ length: 18 }).map((_, i) => ({ a: r() * 6.28, d: 200 + r() * 150, sp: 0.25 + r() * 0.4, born: i < 6 ? 0 : (i - 6) * 0.22, s: 0.9 + r() * 0.5 }));
})();
const plug = (() => {
  const r = rand(55);
  return Array.from({ length: 34 }).map(() => {
    const a = r() * 6.28, d = Math.sqrt(r()) * 170;
    return { x: Math.cos(a) * d, y: Math.sin(a) * d * 1.2, s: 0.7 + r() * 0.9, cell: r() < 0.38, rot: r() * 180 };
  });
})();

const Tag: React.FC<{ x: number; y: number; text: string; o: number }> = ({ x, y, text, o }) => (
  <g transform={`translate(${x} ${y})`} opacity={o}>
    <rect x={0} y={-26} width={text.length * 16 + 26} height={40} fill={PAPER} stroke={INK} strokeWidth={2.5} />
    <text x={13} y={4} fontFamily="IBM Plex Mono" fontSize={25} fill={INK}>{text}</text>
  </g>
);

/** t: seconds since entering the micro world. */
export const MicroWorld: React.FC<{ t: number }> = ({ t }) => {
  const cam = 1.25 - Math.min(t, 4) * 0.05;               // slow pull-back
  const drift = t * 26;                                   // camera sinking into the follicle
  const grow = Math.min(1, 0.55 + t * 0.12);              // the plug builds up
  const inflame = 0.35 + Math.min(t, 4) * 0.12 + Math.sin(t * 3) * 0.05;
  const tagO = (at: number) => Math.max(0, Math.min(1, (t - at) / 0.25));
  return (
    <g>
      <defs>
        <linearGradient id="mwBg" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#FBE6D2" /><stop offset="0.5" stopColor="#F0B99E" /><stop offset="1" stopColor="#C7705E" />
        </linearGradient>
        <radialGradient id="mwInflame" cx="50%" cy="50%" r="50%">
          <stop offset="0" stopColor="#E0483C" stopOpacity="0.75" /><stop offset="1" stopColor="#E0483C" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="mwSebum" cx="35%" cy="30%" r="70%">
          <stop offset="0" stopColor="#FFF6B8" /><stop offset="0.6" stopColor={SEBUM} /><stop offset="1" stopColor="#C99A1E" />
        </radialGradient>
        <linearGradient id="mwRay" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#FFFBEA" stopOpacity="0.75" /><stop offset="1" stopColor="#FFFBEA" stopOpacity="0" />
        </linearGradient>
      </defs>
      <rect width={1080} height={1920} fill="url(#mwBg)" />
      {/* light from the pore opening above */}
      <g transform={`rotate(${Math.sin(t * 0.6) * 3} 540 -100)`}>
        {[-260, -120, 10, 150, 280].map((x, i) => (
          <path key={i} d={`M${540 + x * 0.15} -100 L${540 + x - 70} 1500 L${540 + x + 70} 1500 Z`} fill="url(#mwRay)" opacity={0.35 + 0.15 * Math.sin(t * 1.5 + i)} />
        ))}
      </g>
      <g transform={`translate(540 960) scale(${cam}) translate(-540 ${-960 - drift * 0.4})`}>
        {/* far follicle walls, lined with cells */}
        {[-1, 1].map((s) => (
          <g key={s}>
            <path d={s < 0 ? 'M-200 -200 C260 200 300 900 250 2300 L-200 2300 Z' : 'M1280 -200 C820 200 780 900 830 2300 L1280 2300 Z'}
              fill="#E9A48C" stroke={INK} strokeWidth={6} />
            <path d={s < 0 ? 'M-200 -200 C260 200 300 900 250 2300 L-200 2300 Z' : 'M1280 -200 C820 200 780 900 830 2300 L1280 2300 Z'}
              fill="url(#cells)" />
            <path d={s < 0 ? 'M-200 -200 C260 200 300 900 250 2300 L-200 2300 Z' : 'M1280 -200 C820 200 780 900 830 2300 L1280 2300 Z'}
              fill="url(#halftone)" opacity={0.5} />
            <ellipse cx={s < 0 ? 170 : 910} cy={1050} rx={210} ry={520} fill="url(#mwInflame)" opacity={inflame} />
          </g>
        ))}
        {/* oil gland mouth feeding sebum in from the lower left */}
        <g transform="translate(150 1420)">
          {[0, 1, 2].map((k) => <circle key={k} cx={k * 60 - 40} cy={(k % 2) * 50} r={78} fill="url(#mwSebum)" stroke={INK} strokeWidth={5} />)}
          <circle cx={20} cy={20} r={150} fill="url(#halftone)" opacity={0.6} />
        </g>
        {/* hair shaft through the middle */}
        <path d={`M540 2300 C530 1600 560 900 548 -300`} fill="none" stroke={INK} strokeWidth={46} strokeLinecap="round" />
        <path d={`M540 2300 C530 1600 560 900 548 -300`} fill="none" stroke="#4A3D56" strokeWidth={30} />
        <path d={`M532 2300 C522 1600 552 900 540 -300`} fill="none" stroke="#7D6E8C" strokeWidth={6} opacity={0.7} />
        {/* the plug: focal point */}
        <g transform={`translate(540 1010) scale(${grow})`}>
          <ellipse cx={0} cy={0} rx={300} ry={330} fill="url(#mwInflame)" opacity={0.5 + inflame * 0.4} />
          {plug.map((q, i) => (
            <g key={i} transform={`translate(${q.x + Math.sin(t * 1.4 + i) * 4} ${q.y + Math.cos(t * 1.2 + i) * 4}) rotate(${q.rot + t * 6 * (i % 2 ? 1 : -1)}) scale(${q.s})`}>
              {q.cell ? (
                <g><path d="M-44 -14 L26 -22 L48 4 L-14 22 Z" fill={CELL} stroke={INK} strokeWidth={3.5} /><path d="M-44 -14 L26 -22 L48 4 L-14 22 Z" fill="url(#hatch)" /></g>
              ) : (
                <g><circle r={38} fill="url(#mwSebum)" stroke={INK} strokeWidth={3.5} /><circle r={38} fill="url(#halftoneFine)" /><circle cx={-12} cy={-14} r={9} fill="#fff" opacity={0.8} /></g>
              )}
            </g>
          ))}
        </g>
        {/* C. acnes: rod-shaped bacteria multiplying around the plug */}
        {bacteria.map((b, i) => {
          const life = Math.max(0, Math.min(1, (t - b.born) / 0.3));
          if (life <= 0) return null;
          const a = b.a + t * b.sp;
          const x = 540 + Math.cos(a) * b.d, y = 1010 + Math.sin(a) * b.d * 1.15;
          return (
            <g key={i} transform={`translate(${x} ${y}) rotate(${(a * 180) / Math.PI + 90 + Math.sin(t * 9 + i) * 14}) scale(${b.s * life})`}>
              <rect x={-38} y={-14} width={76} height={28} rx={14} fill={BACT} stroke={INK} strokeWidth={4} />
              <rect x={-38} y={-14} width={76} height={28} rx={14} fill="url(#halftoneFine)" />
              <line x1={-18} y1={-4} x2={18} y2={-4} stroke="#fff" strokeWidth={3} opacity={0.5} />
            </g>
          );
        })}
        <Tag x={720} y={760} text="C. ACNES" o={tagO(1.6)} />
        <Tag x={150} y={1290} text="OIL (SEBUM)" o={tagO(0.9)} />
        <Tag x={690} y={1300} text="DEAD SKIN CELLS" o={tagO(1.25)} />
      </g>
      {/* foreground motes: out-of-focus particles drifting past the lens (parallax) */}
      {motes.map((m, i) => {
        const y = ((m.y - t * 120 * m.z) % 2100 + 2100) % 2100 - 90;
        const x = m.x + Math.sin(t * 0.8 + m.ph) * 30 * m.z;
        const near = m.z > 1.2;
        const fill = m.k < 0.5 ? SEBUM : m.k < 0.8 ? CELL : BACT;
        return <circle key={i} cx={x} cy={y} r={m.r * m.z} fill={fill} opacity={near ? 0.45 : 0.7} filter={near ? 'url(#softer)' : m.z > 0.8 ? 'url(#soft)' : undefined} />;
      })}
      <rect width={1080} height={1920} fill="url(#vignette)" />
    </g>
  );
};
