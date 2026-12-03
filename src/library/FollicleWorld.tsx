import React from 'react';
import { rand } from '../page001/SkinSection';

// Inside a hair follicle, driven by story state (not by time alone), so each line of narration
// changes the scene. Stylised and non-graphic. Science kept (AAD / NIAMS / DermNet):
// the canal is lined with skin cells and holds a hair; oil (sebum) comes from the sebaceous gland;
// sebum + shed dead skin cells form a plug; C. acnes bacteria multiply in the plug; the wall inflames.
const INK = '#171717', PAPER = '#F8F5ED', SEBUM = '#F1CF4E', CELL = '#EFE3C8', BACT = '#6A55B5';

export type FollicleState = {
  t: number;        // seconds, for idle motion only
  oil: number;      // 0..1 sebum blobs travelled from the gland into the plug
  cells: number;    // 0..1 dead cells shed from the walls into the plug
  bact: number;     // 0..1 bacteria population
  inflame: number;  // 0..1 redness + swelling of the wall
  camY: number;     // px the camera has sunk into the canal
  camS: number;     // zoom
};

const slots = (() => {
  const r = rand(55);
  return Array.from({ length: 36 }).map((_, i) => {
    const a = r() * 6.28, d = Math.sqrt(r()) * 165;
    return { x: Math.cos(a) * d, y: Math.sin(a) * d * 1.2, s: 0.7 + r() * 0.8, cell: i % 3 === 1, rot: r() * 180,
      wx: (r() < 0.5 ? -1 : 1) * (230 + r() * 40), wy: -500 + r() * 900 };
  });
})();
const bugs = (() => {
  const r = rand(91);
  return Array.from({ length: 22 }).map(() => ({ a: r() * 6.28, d: 120 + r() * 200, sp: 0.2 + r() * 0.35, s: 0.85 + r() * 0.45 }));
})();
const motes = (() => {
  const r = rand(77);
  return Array.from({ length: 46 }).map(() => ({ x: r() * 1080, y: r() * 1920, z: 0.3 + r() * 1.4, r: 6 + r() * 16, k: r(), ph: r() * 6.28 }));
})();
const smooth = (x: number) => { const c = Math.max(0, Math.min(1, x)); return c * c * (3 - 2 * c); };

export const FollicleWorld: React.FC<FollicleState> = ({ t, oil, cells, bact, inflame, camY, camS }) => {
  const swellX = inflame * 46;
  const sebSlots = slots.filter((q) => !q.cell), cellSlots = slots.filter((q) => q.cell);
  const PC = { x: 540, y: 1010 };
  const GL = { x: 170, y: 1430 };
  const wall = (s: number) => s < 0
    ? `M-200 -400 C${250 - swellX} 100 ${300 - swellX} 900 ${250 - swellX} 2400 L-200 2400 Z`
    : `M1280 -400 C${830 + swellX} 100 ${780 + swellX} 900 ${830 + swellX} 2400 L1280 2400 Z`;
  const nBugs = Math.round(bact * bugs.length);
  return (
    <g>
      <defs>
        <linearGradient id="fwBg" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#FBE9D8" /><stop offset="0.55" stopColor={inflame > 0.5 ? '#F2A898' : '#F0BDA3'} />
          <stop offset="1" stopColor="#C46A5B" />
        </linearGradient>
        <radialGradient id="fwInflame" cx="50%" cy="50%" r="50%">
          <stop offset="0" stopColor="#E0483C" stopOpacity="0.8" /><stop offset="1" stopColor="#E0483C" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="fwSebum" cx="35%" cy="30%" r="70%">
          <stop offset="0" stopColor="#FFF6B8" /><stop offset="0.6" stopColor={SEBUM} /><stop offset="1" stopColor="#C99A1E" />
        </radialGradient>
        <linearGradient id="fwRay" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#FFFBEA" stopOpacity="0.8" /><stop offset="1" stopColor="#FFFBEA" stopOpacity="0" />
        </linearGradient>
      </defs>
      <rect width={1080} height={1920} fill="url(#fwBg)" />
      {/* light falling in through the pore; it dims as the plug closes the opening */}
      <g transform={`rotate(${Math.sin(t * 0.6) * 3} 540 -100)`} opacity={1 - 0.6 * smooth((oil + cells) / 2)}>
        {[-260, -120, 10, 150, 280].map((x, i) => (
          <path key={i} d={`M${540 + x * 0.15} -100 L${540 + x - 70} 1500 L${540 + x + 70} 1500 Z`} fill="url(#fwRay)" opacity={0.35 + 0.15 * Math.sin(t * 1.5 + i)} />
        ))}
      </g>
      <g transform={`translate(540 960) scale(${camS}) translate(-540 ${-960 + camY})`}>
        {[-1, 1].map((s) => (
          <g key={s}>
            <path d={wall(s)} fill={inflame > 0 ? `rgb(${233},${Math.round(164 - 50 * inflame)},${Math.round(140 - 50 * inflame)})` : '#E9A48C'} stroke={INK} strokeWidth={6} />
            <path d={wall(s)} fill="url(#cells)" />
            <path d={wall(s)} fill="url(#halftone)" opacity={0.45} />
            <ellipse cx={s < 0 ? 170 - swellX : 910 + swellX} cy={1050} rx={230} ry={560} fill="url(#fwInflame)"
              opacity={inflame * (0.85 + Math.sin(t * 3) * 0.15)} />
          </g>
        ))}
        {/* sebaceous (oil) gland opening into the canal, lower left */}
        <g transform={`translate(${GL.x - 30} ${GL.y})`}>
          {[0, 1, 2].map((k) => <circle key={k} cx={k * 60 - 40} cy={(k % 2) * 50} r={78} fill="url(#fwSebum)" stroke={INK} strokeWidth={5} />)}
          <circle cx={20} cy={20} r={150} fill="url(#halftone)" opacity={0.5} />
        </g>
        {/* hair shaft */}
        <path d="M540 2400 C530 1600 560 900 548 -400" fill="none" stroke={INK} strokeWidth={46} strokeLinecap="round" />
        <path d="M540 2400 C530 1600 560 900 548 -400" fill="none" stroke="#4A3D56" strokeWidth={30} />
        <path d="M532 2400 C522 1600 552 900 540 -400" fill="none" stroke="#7D6E8C" strokeWidth={6} opacity={0.7} />
        {/* plug glow grows with inflammation */}
        <ellipse cx={PC.x} cy={PC.y} rx={320} ry={340} fill="url(#fwInflame)" opacity={inflame * 0.6} />
        {/* sebum travels from the gland to its place in the plug */}
        {sebSlots.map((q, i) => {
          const k = smooth((oil * (sebSlots.length + 2) - i) / 2);
          if (k <= 0) return null;
          const x = GL.x + (PC.x + q.x - GL.x) * k, y = GL.y + (PC.y + q.y - GL.y) * k - Math.sin(k * Math.PI) * 120;
          return (
            <g key={`s${i}`} transform={`translate(${x + Math.sin(t * 1.4 + i) * 4} ${y + Math.cos(t * 1.2 + i) * 4}) scale(${q.s * (0.6 + 0.4 * k)})`}>
              <circle r={38} fill="url(#fwSebum)" stroke={INK} strokeWidth={3.5} /><circle r={38} fill="url(#halftoneFine)" />
              <circle cx={-12} cy={-14} r={9} fill="#fff" opacity={0.8} />
            </g>
          );
        })}
        {/* dead skin cells flake off the walls and drift into the plug */}
        {cellSlots.map((q, i) => {
          const k = smooth((cells * (cellSlots.length + 2) - i) / 2);
          const x0 = 540 + q.wx, y0 = PC.y + q.wy;
          const x = x0 + (PC.x + q.x - x0) * k, y = y0 + (PC.y + q.y - y0) * k;
          return (
            <g key={`c${i}`} transform={`translate(${x} ${y}) rotate(${q.rot + t * 8 * (i % 2 ? 1 : -1) + k * 90}) scale(${q.s})`} opacity={0.55 + 0.45 * k}>
              <path d="M-44 -14 L26 -22 L48 4 L-14 22 Z" fill={CELL} stroke={INK} strokeWidth={3.5} />
              <path d="M-44 -14 L26 -22 L48 4 L-14 22 Z" fill="url(#hatch)" />
            </g>
          );
        })}
        {/* C. acnes: rod-shaped bacteria; each new one buds from an existing one, then drifts out */}
        {bugs.slice(0, nBugs + 1).map((b, i) => {
          const life = Math.max(0, Math.min(1, bact * bugs.length - i));
          if (life <= 0) return null;
          const a = b.a + t * b.sp, d = b.d * (0.45 + 0.55 * life);
          const x = PC.x + Math.cos(a) * d, y = PC.y + Math.sin(a) * d * 1.1;
          return (
            <g key={`b${i}`} transform={`translate(${x} ${y}) rotate(${(a * 180) / Math.PI + 90 + Math.sin(t * 9 + i) * 14}) scale(${b.s * (0.5 + 0.5 * life)})`}>
              <rect x={-38} y={-14} width={76} height={28} rx={14} fill={BACT} stroke={INK} strokeWidth={4} />
              <rect x={-38} y={-14} width={76} height={28} rx={14} fill="url(#halftoneFine)" />
              <line x1={-18} y1={-4} x2={18} y2={-4} stroke="#fff" strokeWidth={3} opacity={0.5} />
            </g>
          );
        })}
      </g>
      {/* out-of-focus foreground particles drifting past the lens */}
      {motes.map((m, i) => {
        const y = ((m.y - t * 110 * m.z + camY * m.z * 0.6) % 2100 + 2100) % 2100 - 90;
        const x = m.x + Math.sin(t * 0.8 + m.ph) * 30 * m.z;
        const near = m.z > 1.2;
        const fill = m.k < 0.6 ? SEBUM : m.k < 0.85 ? CELL : PAPER;
        return <circle key={i} cx={x} cy={y} r={m.r * m.z} fill={fill} opacity={near ? 0.4 : 0.6} filter={near ? 'url(#softer)' : m.z > 0.8 ? 'url(#soft)' : undefined} />;
      })}
      <rect width={1080} height={1920} fill="url(#vignette)" />
    </g>
  );
};
