import React from 'react';

// Stylised, non-graphic skin cross-section in a vintage-engraving look.
// Anatomy (simplified, for education): epidermis over dermis; a hair follicle opens at a pore;
// sebaceous (oil) glands empty into the follicle; a blocked follicle fills with sebum and dead
// skin cells, Cutibacterium acnes multiplies, and the area becomes inflamed.
// Sources to cite in the claims table (to be verified in QC): AAD "Acne: who gets and causes";
// NIH NIAMS "Acne"; DermNet "Acne vulgaris".

export const INK = '#171717', PAPER = '#F8F5ED', BLUE = '#2639ED', YELLOW = '#F4FF52';
const EPI = '#F2DCC8', DERMIS = '#EDC3B0', SEBUM = '#F1CF4E', CELL = '#E9DDC3', BACT = '#6A55B5', INFL = '#D85B5B';

// deterministic pseudo-random
export const rand = (seed: number) => () => {
  seed = (seed * 16807) % 2147483647;
  return (seed - 1) / 2147483646;
};

export const EngraveDefs: React.FC = () => (
  <defs>
    <pattern id="hatch" width="9" height="9" patternUnits="userSpaceOnUse" patternTransform="rotate(35)">
      <line x1="0" y1="0" x2="0" y2="9" stroke={INK} strokeWidth="1.4" opacity="0.28" />
    </pattern>
    <pattern id="hatchX" width="9" height="9" patternUnits="userSpaceOnUse" patternTransform="rotate(-35)">
      <line x1="0" y1="0" x2="0" y2="9" stroke={INK} strokeWidth="1.2" opacity="0.2" />
    </pattern>
    <pattern id="stipple" width="14" height="14" patternUnits="userSpaceOnUse">
      <circle cx="3" cy="4" r="1.2" fill={INK} opacity="0.35" />
      <circle cx="10" cy="11" r="1" fill={INK} opacity="0.3" />
    </pattern>
    <pattern id="cells" width="34" height="26" patternUnits="userSpaceOnUse">
      <path d="M0 13 Q8 2 17 13 Q26 24 34 13" fill="none" stroke={INK} strokeWidth="1.4" opacity="0.35" />
      <circle cx="17" cy="16" r="2.2" fill={INK} opacity="0.35" />
    </pattern>
    <radialGradient id="inflame" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stopColor={INFL} stopOpacity="0.55" />
      <stop offset="70%" stopColor={INFL} stopOpacity="0.18" />
      <stop offset="100%" stopColor={INFL} stopOpacity="0" />
    </radialGradient>
    <filter id="grain" x="0" y="0" width="100%" height="100%">
      <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="4" result="n" />
      <feColorMatrix type="saturate" values="0" />
      <feComponentTransfer><feFuncA type="table" tableValues="0 0.10" /></feComponentTransfer>
      <feComposite in2="SourceGraphic" operator="in" />
    </filter>
    <pattern id="halftone" width="10" height="10" patternUnits="userSpaceOnUse" patternTransform="rotate(20)">
      <circle cx="5" cy="5" r="2.1" fill={INK} opacity="0.32" />
    </pattern>
    <pattern id="halftoneFine" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(20)">
      <circle cx="3.5" cy="3.5" r="1.3" fill={INK} opacity="0.25" />
    </pattern>
    <radialGradient id="vignette" cx="50%" cy="45%" r="75%">
      <stop offset="60%" stopColor={INK} stopOpacity="0" />
      <stop offset="100%" stopColor={INK} stopOpacity="0.38" />
    </radialGradient>
    <filter id="soft" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="7" /></filter>
    <filter id="softer" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="16" /></filter>
    <marker id="arrowBlue" markerWidth="5" markerHeight="5" refX="2.5" refY="2.5" orient="auto">
      <path d="M0 0L5 2.5L0 5z" fill={BLUE} />
    </marker>
    <marker id="arrowInk" markerWidth="6" markerHeight="6" refX="3" refY="3" orient="auto">
      <path d="M0 0L6 3L0 6z" fill={INK} />
    </marker>
  </defs>
);

// Particle sets (in follicle-local coordinates, inside an ellipse)
type P = { x: number; y: number; r: number; rot: number; kind: 'sebum' | 'cell' | 'bact' };
export const makeParticles = (n: number, rx: number, ry: number, seed = 11): P[] => {
  const r = rand(seed);
  const out: P[] = [];
  while (out.length < n) {
    const x = (r() * 2 - 1) * rx, y = (r() * 2 - 1) * ry;
    if ((x * x) / (rx * rx) + (y * y) / (ry * ry) > 0.85) continue;
    const k = r();
    out.push({ x, y, r: 0.6 + r() * 0.6, rot: r() * 180, kind: k < 0.45 ? 'sebum' : k < 0.75 ? 'cell' : 'bact' });
  }
  return out;
};

export const Particle: React.FC<{ p: P; scale?: number }> = ({ p, scale = 1 }) => {
  const s = p.r * scale;
  if (p.kind === 'sebum')
    return (<g transform={`translate(${p.x} ${p.y}) scale(${s})`}>
      <circle r={14} fill={SEBUM} stroke={INK} strokeWidth={1.6} /><circle r={14} fill="url(#stipple)" />
      <circle cx={-4} cy={-5} r={3.5} fill={PAPER} opacity={0.7} /></g>);
  if (p.kind === 'cell')
    return (<g transform={`translate(${p.x} ${p.y}) rotate(${p.rot}) scale(${s})`}>
      <path d="M-18 -6 L10 -9 L19 2 L-6 9 Z" fill={CELL} stroke={INK} strokeWidth={1.6} /><path d="M-18 -6 L10 -9 L19 2 L-6 9 Z" fill="url(#hatch)" /></g>);
  return (<g transform={`translate(${p.x} ${p.y}) rotate(${p.rot}) scale(${s})`}>
    <rect x={-16} y={-6} width={32} height={12} rx={6} fill={BACT} stroke={INK} strokeWidth={1.6} />
    <line x1={-8} y1={-1} x2={8} y2={-1} stroke={PAPER} strokeWidth={1.5} opacity={0.5} /></g>);
};

/**
 * squeeze: 0 = untouched blocked, inflamed follicle; 1 = fingers pressing, wall breaks, contents pushed deeper.
 * Draws in a 1080-wide coordinate space, top of the skin surface at y0.
 */
export const SkinSection: React.FC<{ y0?: number; squeeze?: number; t?: number; breach?: number; escape?: number; swell?: number; inflame?: number; fill?: number }> =
  ({ y0 = 640, squeeze = 0, t = 0, breach, escape, swell = 1, inflame = 1, fill = 1 }) => {
  const br = breach ?? squeeze, es = escape ?? squeeze;
  const cx = 540;
  const sq = squeeze;
  const bump = 34 * swell * (1 - sq * 0.5);          // raised surface over the pimple
  const press = 46 * sq;                      // finger dents
  const surf = `M0 ${y0} C200 ${y0 - 6} ${330} ${y0 + press} ${400} ${y0 + press} C${450} ${y0 + press} ${470} ${y0 - bump} ${cx} ${y0 - bump}
    C${610} ${y0 - bump} ${630} ${y0 + press} ${680} ${y0 + press} C${750} ${y0 + press} ${880} ${y0 - 6} 1080 ${y0}`;
  const epiBottom = y0 + 105;
  const bottom = y0 + 640;
  const bw = 70 + 42 * swell - sq * 20;                    // half-width of the swollen follicle
  const by = y0 + 175;                         // centre of the swelling
  const parts = makeParticles(46, bw - 24, 110);
  const deeper = makeParticles(16, 70, 40, 23);
  const r = rand(5);
  return (
    <g>
      {/* dermis + epidermis */}
      <path d={`${surf} L1080 ${bottom} L0 ${bottom} Z`} fill={DERMIS} />
      <rect x={0} y={y0} width={1080} height={bottom - y0} fill="url(#hatch)" />
      <path d={`${surf} L1080 ${epiBottom} C800 ${epiBottom + 14} 300 ${epiBottom - 12} 0 ${epiBottom} Z`} fill={EPI} />
      <path d={`${surf} L1080 ${epiBottom} C800 ${epiBottom + 14} 300 ${epiBottom - 12} 0 ${epiBottom} Z`} fill="url(#cells)" />
      <path d={`M0 ${epiBottom} C300 ${epiBottom - 12} 800 ${epiBottom + 14} 1080 ${epiBottom}`} fill="none" stroke={INK} strokeWidth={2.5} />
      {/* fat lobules at the bottom */}
      {Array.from({ length: 9 }).map((_, i) => (
        <ellipse key={i} cx={60 + i * 120} cy={bottom - 30} rx={62} ry={44} fill="#F6E6B8" stroke={INK} strokeWidth={2} opacity={0.9} />
      ))}
      {/* blood vessels */}
      {[180, 860].map((x, i) => (
        <g key={i} fill="none" strokeWidth={6} strokeLinecap="round">
          <path d={`M${x - 40} ${bottom - 60} C${x - 60} ${y0 + 300} ${x + 60} ${y0 + 260} ${x + 10} ${y0 + 150}`} stroke="#B9473F" />
          <path d={`M${x + 30} ${bottom - 60} C${x + 50} ${y0 + 320} ${x - 50} ${y0 + 250} ${x + 22} ${y0 + 152}`} stroke="#3F5BB9" />
        </g>
      ))}
      {/* inflammation halo */}
      <ellipse cx={cx} cy={by + 20} rx={bw + 150 + br * 90} ry={190 + br * 90} fill="url(#inflame)" opacity={inflame} />
      {/* hair follicle: swollen canal + lower root */}
      <path d={`M${cx - 30} ${y0 - bump + 4} C${cx - bw} ${y0 + 40} ${cx - bw - 10} ${by + 120} ${cx - 34} ${by + 160}
               L${cx - 22} ${y0 + 470} Q${cx} ${y0 + 520} ${cx + 22} ${y0 + 470} L${cx + 34} ${by + 160}
               C${cx + bw + 10} ${by + 120} ${cx + bw} ${y0 + 40} ${cx + 30} ${y0 - bump + 4}`}
        fill={EPI} stroke={INK} strokeWidth={4} strokeDasharray={br > 0.3 ? '1400 60 2000' : undefined} />
      {/* sebaceous glands */}
      {[-1, 1].map((s) => (
        <g key={s} transform={`translate(${cx + s * 95} ${by + 205})`}>
          {[0, 1, 2].map((k) => (
            <circle key={k} cx={s * (20 + k * 26)} cy={-10 + (k % 2) * 34} r={34} fill={SEBUM} stroke={INK} strokeWidth={3} />
          ))}
          <circle cx={s * 46} cy={6} r={62} fill="url(#stipple)" />
          <path d={`M${-s * 20} -6 L${-s * 60} -30`} stroke={INK} strokeWidth={3} />
        </g>
      ))}
      {/* hair */}
      <path d={`M${cx} ${y0 + 500} C${cx + 6} ${y0 + 300} ${cx - 16} ${y0 + 80} ${cx + 40 + sq * 10} ${y0 - 240}`} fill="none" stroke={INK} strokeWidth={9} strokeLinecap="round" />
      {/* clog contents */}
      <g transform={`translate(${cx} ${by})`}>
        {parts.slice(0, Math.round(parts.length * fill)).map((p, i) => (
          <g key={i} transform={`translate(${Math.sin(t * 1.3 + i) * 3} ${Math.cos(t * 1.1 + i) * 3})`}><Particle p={p} /></g>
        ))}
      </g>
      {/* when squeezed: the lower wall tears and material is forced deeper into the dermis */}
      {(br > 0 || es > 0) && (
        <g>
          <ellipse cx={cx - 170} cy={by + 200} rx={170 * br} ry={120 * br} fill="url(#inflame)" />
          <path d={`M${cx - bw + 2} ${by + 60} l-14 14 l16 10 l-18 14 l14 14 l-8 16 l22 -4 l10 -30 l-4 -30 z`}
            fill={DERMIS} stroke={INK} strokeWidth={3} strokeLinejoin="round" opacity={Math.min(1, br * 3)} />
          <g transform={`translate(${cx - 60 - 130 * br} ${by + 60 + 130 * br})`} opacity={Math.min(1, br * 4)}>
            {deeper.map((p, i) => <Particle key={i} p={{ ...p, x: p.x * (0.4 + 0.6 * br), y: p.y * (0.4 + 0.6 * br) }} scale={0.75} />)}
          </g>
          <g transform={`translate(${cx - 6} ${y0 - bump + 10 - 60 * es})`} opacity={Math.min(1, es * 4)}>
            {makeParticles(5, 30, 14, 41).map((p, i) => <Particle key={i} p={p} scale={0.7} />)}
          </g>
        </g>
      )}
      {/* surface line on top */}
      <path d={surf} fill="none" stroke={INK} strokeWidth={4} />
      {/* skin flakes on the surface */}
      {Array.from({ length: 22 }).map((_, i) => {
        const x = 30 + i * 48 + r() * 10;
        if (Math.abs(x - cx) < 120) return null;
        return <path key={i} d={`M${x} ${y0 + 2} l18 -4`} stroke={INK} strokeWidth={2} opacity={0.5} />;
      })}
    </g>
  );
};
