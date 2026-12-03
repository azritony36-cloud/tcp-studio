import React from 'react';
import { BLUE, INK } from '../page001/poc/Protagonist';

// Bathroom wall (parallax layer) and the gold-rimmed mirror the protagonist looks into.
export const BathroomWall: React.FC = () => (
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

/** Mirror centred at (540, 900); children are drawn inside the glass (clipped). */
export const Mirror: React.FC<{ children?: React.ReactNode; glow?: string }> = ({ children, glow = BLUE }) => (
  <g>
    <ellipse cx={570} cy={930} rx={430} ry={620} fill={INK} opacity={0.18} filter="url(#softer)" />
    <ellipse cx={540} cy={900} rx={430} ry={620} fill="#F3EFE4" stroke={INK} strokeWidth={14} />
    <ellipse cx={540} cy={900} rx={404} ry={594} fill="none" stroke="#C9A24A" strokeWidth={10} />
    <ellipse cx={540} cy={900} rx={404} ry={594} fill="none" stroke="#FFE7A0" strokeWidth={3} strokeDasharray="300 2500" strokeDashoffset={-200} />
    <clipPath id="mirrorGlass"><ellipse cx={540} cy={900} rx={398} ry={588} /></clipPath>
    <g clipPath="url(#mirrorGlass)">
      <rect x={100} y={300} width={880} height={1200} fill="#EDE6D5" />
      <rect x={100} y={300} width={880} height={1200} fill="url(#halftoneFine)" opacity={0.4} />
      <circle cx={560} cy={760} r={330} fill={glow} />
      <circle cx={560} cy={760} r={330} fill="url(#hatchX)" />
      <circle cx={500} cy={700} r={260} fill="#5B6BFF" opacity={0.35} filter="url(#softer)" />
      {children}
      <path d="M180 520 L300 400 M200 640 L380 460" stroke="#fff" strokeWidth={18} opacity={0.3} strokeLinecap="round" />
      <ellipse cx={540} cy={900} rx={400} ry={590} fill="url(#vignette)" />
    </g>
    <rect x={-200} y={1540} width={1480} height={500} fill="#BFCBD0" stroke={INK} strokeWidth={6} />
    <rect x={-200} y={1540} width={1480} height={60} fill={INK} opacity={0.15} />
  </g>
);
