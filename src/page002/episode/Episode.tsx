import React from 'react';
import { AbsoluteFill, Audio, Easing, Sequence, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { EngraveDefs } from '../../page001/SkinSection';
import { NEUTRAL, Pose, Protagonist } from '../../page001/poc/Protagonist';
import { Captions, Headline, Label, MONO, SERIF, appear } from '../../library/Editorial';
import { SignatureWatermark, TCPEndCard } from '../../library/BrandAssets';
import { Arm, HbCell, INK, PAPER, RoomWall, STAGES, SkinCloseUp, Table, VesselWorld, YELLOW } from '../../library/BruiseKit';
import { backOut, kf } from '../../library/motion';
import timing from './narration_timing.json';
import capData from './captions.json';

// TCP PAGE 002 — "Why Do Bruises Change Colour?" — built on the house pattern (PAGE 001 reference).
// Every beat is keyed to the measured narration (narration_timing.json).
export const EPISODE_SECONDS = 57;
const PH = timing.phrases;
const S = (i: number) => PH[i].start, E = (i: number) => PH[i].end;
const wt = (p: number, w: string) => (capData.words.find((x) => x.p === p && x.w.toLowerCase().startsWith(w)) ?? { start: S(p) }).start;

const BUMP = 0.22;
const DIVE = [S(6) + 0.35, S(6) + 1.25];                 // into the skin
const HB_IN = [S(12) - 0.75, S(12) - 0.05];             // lens into one red blood cell
const HERO_IN = [E(14) + 0.15, S(15) - 0.1];            // pigments rise to the skin surface
const BACK = [E(21) + 0.35, E(21) + 1.05];              // back to the person
const END = S(24) - 0.15;
const camEase = Easing.bezier(0.5, 0, 0.35, 1);

// ---------------- the protagonist ----------------
const tiltAt = (T: number) => kf(T, [[0, 0], [BUMP, 0], [BUMP + 0.08, -9], [1.2, -5], [2.6, -2], [2.9, 7], [4.2, 4], [7.6, 10], [9.6, 8], [10.6, 2],
  [BACK[0], 4], [S(22), 9], [E(22), 6], [S(23), 0], [S(23) + 1.6, -4], [END, -2]], backOut) + Math.sin(T * 2.2) * 0.8;
const headYAt = (T: number) => kf(T, [[BUMP, 0], [BUMP + 0.07, -22], [0.7, 0], [2.7, 0], [2.85, -10], [3.1, 0], [S(23) + 1.5, 0], [S(23) + 1.8, -8], [S(23) + 2.1, 0]], backOut) + Math.sin(T * 2.7) * 3;
const pose = (T: number): Pose => ({
  ...NEUTRAL, pimpleGlow: 0, pimpleSize: 0,
  gazeX: kf(T, [[0, 0.3], [BUMP, 0.3], [BUMP + 0.1, 0], [1.4, 0], [1.7, 0.7], [2.6, 0.7], [2.9, 0.9], [11, 0.9], [BACK[0], 0.9], [S(23), 0.2], [S(23) + 1.4, -0.1]]),
  gazeY: kf(T, [[0, 0], [1.4, 0], [1.7, 0.8], [11, 0.8], [BACK[0], 0.8], [S(23), 0.1], [S(23) + 1.4, 0]]),
  blink: Math.max(kf(T, [[BUMP, 0], [BUMP + 0.05, 1], [1.0, 1], [1.2, 0]]), kf(T, [[6.4, 0], [6.47, 1], [6.55, 0]]), kf(T, [[S(23) + 0.3, 0], [S(23) + 0.37, 1], [S(23) + 0.45, 0]])),
  squint: kf(T, [[BUMP, 0], [BUMP + 0.06, 1], [1.2, 0.6], [1.5, 0], [S(23) + 1.2, 0], [S(23) + 1.6, 0.45]]),
  browL: kf(T, [[BUMP, 0], [BUMP + 0.06, -1], [1.2, -0.6], [1.6, 0.4], [2.7, 0.4], [2.85, 1], [4.0, 0.7], [7.6, 1], [9.8, 0.8], [11, 0.4], [BACK[0], 0.6], [S(22), 1], [E(22), 0.6], [S(23), 0.2]], backOut),
  browR: kf(T, [[BUMP, 0], [BUMP + 0.06, -1], [1.2, -0.6], [1.6, 0.6], [2.7, 0.6], [2.85, 1], [4.0, 0.3], [7.6, 1], [9.8, 0.8], [11, 0.4], [BACK[0], 0.6], [S(22), 1], [E(22), 0.2], [S(23), 0.3]], backOut),
  browTilt: kf(T, [[2.7, 0], [2.85, 0.7], [4.2, 0.5], [7.6, 0], [S(22), 0.6], [E(22), 0.2], [S(23), 0]]),
  mouthW: kf(T, [[0, 46], [BUMP, 46], [BUMP + 0.06, 56], [1.2, 50], [1.6, 30], [2.7, 26], [3.0, 34], [7.6, 30], [9.8, 40], [BACK[0], 40], [S(22), 34], [S(23) + 1.2, 64]]),
  mouthSmile: kf(T, [[0, 10], [BUMP, 10], [BUMP + 0.06, -26], [1.2, -18], [1.6, -4], [2.9, 0], [7.6, 6], [9.8, 16], [BACK[0], 10], [S(22), 14], [S(23) + 1.2, 36]]),
  mouthOpen: kf(T, [[BUMP, 0], [BUMP + 0.06, 26], [0.9, 14], [1.3, 0], [2.8, 0], [2.9, 14], [3.3, 6], [7.6, 6], [7.8, 18], [8.6, 10], [9.6, 0]]),
  headTilt: tiltAt(T), headY: headYAt(T),
  shoulder: kf(T, [[BUMP, 0], [BUMP + 0.06, 16], [0.8, 0], [S(23) + 1.5, 0], [S(23) + 1.8, -8], [S(23) + 2.2, 0]], backOut),
  hairLag: (tiltAt(T - 0.12) - tiltAt(T)) * 1.6 + (headYAt(T - 0.1) - headYAt(T)) * 0.25,
});

// arm pose and bruise state in the room scenes
const armRot = (T: number) => kf(T, [[0, -34], [BUMP - 0.02, 2], [BUMP + 0.06, -3], [0.6, 0], [3.2, 0], [4.2, -14], [6.4, -18], [11, -18],
  [BACK[0], -16], [S(22), -18], [S(23) + 1.6, -26], [END, -26]], backOut);
const armY = (T: number) => kf(T, [[0, 1015], [BUMP, 1100], [3.2, 1100], [4.2, 1060], [11, 1060], [BACK[0], 1060], [S(23) + 1.6, 1030]]);
const ROOM_ARM = { x: 640, s: 0.8 };
const bruiseState = (T: number) => {
  if (T < 4) {               // hook montage: four colours flash, one per beat
    const k = T < S(1) ? -1 : Math.min(3, Math.floor((T - S(1)) / 0.22));
    return { size: kf(T, [[BUMP, 0], [BUMP + 0.3, 0.55], [S(1), 0.8]]), stage: k < 0 ? 0 : k, alpha: k >= 0 && T < S(1) + 0.95 ? 1 : 0.9 };
  }
  if (T < BACK[0]) {
    const show = kf(T, [[S(5), 0], [S(5) + 0.6, 1], [E(5), 1], [E(5) + 0.6, 0]]);
    return { size: kf(T, [[4, 0.8], [S(5), 0.85], [E(5), 1.0]]), stage: 0.6 + show * (1.2 * Math.sin(T * 4.2) + 1.2), alpha: 1 };
  }
  return { size: kf(T, [[BACK[0], 0.55], [END, 0.4]]), stage: 3, alpha: kf(T, [[BACK[0], 0.45], [S(23), 0.35], [END, 0.12]]) };
};
const bruiseWorld = (T: number): [number, number] => {
  const r = (armRot(T) * Math.PI) / 180, bx = 190 * ROOM_ARM.s, by = -6 * ROOM_ARM.s;
  return [ROOM_ARM.x + bx * Math.cos(r) - by * Math.sin(r), armY(T) + bx * Math.sin(r) + by * Math.cos(r)];
};
const roomCam = (T: number) => {
  const [bx, by] = bruiseWorld(T);
  const opening = T < 20;
  const s = opening ? kf(T, [[0, 1.0], [BUMP, 1.0], [BUMP + 0.08, 1.06], [0.9, 1.04], [4.0, 1.08], [9.6, 1.4], [DIVE[0], 1.75], [DIVE[1], 9]], camEase)
    : kf(T, [[BACK[0], 1.7], [BACK[1] + 0.3, 1.25], [S(23), 1.3], [END, 1.12]], camEase);
  const fx = opening ? kf(T, [[0, 540], [4.0, 580], [9.6, bx - 60], [DIVE[0], bx]], camEase) : kf(T, [[BACK[0], bx], [BACK[1] + 0.4, 600], [END, 560]], camEase);
  const fy = opening ? kf(T, [[0, 960], [4.0, 990], [9.6, by - 40], [DIVE[0], by]], camEase) : kf(T, [[BACK[0], by], [BACK[1] + 0.4, 980], [END, 960]], camEase);
  return { s, fx, fy };
};

const RoomScene: React.FC<{ T: number }> = ({ T }) => {
  const c = roomCam(T);
  const shake = T > BUMP && T < BUMP + 0.3 ? Math.sin(T * 130) * 14 * (1 - (T - BUMP) / 0.3) : 0;
  const b = bruiseState(T);
  const [bx, by] = bruiseWorld(T);
  const star = kf(T, [[BUMP, 0], [BUMP + 0.08, 1], [BUMP + 0.45, 0]]);
  const rainbow = kf(T, [[S(22) - 0.1, 0], [S(22) + 0.9, 1], [S(23) + 1.4, 1], [S(23) + 2.4, 0]]);
  return (
    <g transform={`translate(${540 + shake} 960) scale(${c.s}) translate(${-c.fx} ${-c.fy})`}>
      <g transform={`translate(${c.fx} ${c.fy}) scale(0.92) translate(${-c.fx} ${-c.fy})`}><RoomWall /></g>
      <g transform="translate(400 820) scale(0.82)"><Protagonist p={pose(T)} /></g>
      <Table shake={shake * 0.4} />
      <Arm x={ROOM_ARM.x} y={armY(T)} rot={armRot(T)} scale={ROOM_ARM.s} bruise={b.size} stage={b.stage} bruiseAlpha={b.alpha} t={T} />
      {/* impact starburst (cartoon, non-graphic) */}
      {star > 0 && (
        <g transform={`translate(${ROOM_ARM.x + 220} 1170) scale(${0.6 + star * 0.8})`} opacity={star}>
          <path d={Array.from({ length: 16 }).map((_, i) => { const a = (i / 16) * Math.PI * 2, r = i % 2 ? 60 : 150; return `${i ? 'L' : 'M'}${Math.cos(a) * r} ${Math.sin(a) * r * 0.7}`; }).join('') + 'Z'} fill={YELLOW} stroke={INK} strokeWidth={6} />
        </g>
      )}
      {/* "colour show": sparkles around the bruise */}
      {T > S(5) && T < E(5) + 0.8 && Array.from({ length: 6 }).map((_, i) => {
        const u = (T * 1.4 + i / 6) % 1, a = (i / 6) * Math.PI * 2 + T;
        return <text key={i} x={bx + Math.cos(a) * 110} y={by + Math.sin(a) * 70 - u * 30} fontSize={34 * (1 - u)} fill={STAGES[i % 4]} stroke={INK} strokeWidth={1.5} textAnchor="middle" opacity={1 - u}>✦</text>;
      })}
      {/* "that strange little rainbow" */}
      {rainbow > 0 && STAGES.slice(1).map((col, i) => (
        <path key={i} d={`M${bx - 120 + i * 18} ${by - 30} A${120 - i * 18} ${90 - i * 14} 0 0 1 ${bx + 120 - i * 18} ${by - 30}`} fill="none" stroke={col} strokeWidth={16} strokeLinecap="round"
          strokeDasharray={600} strokeDashoffset={600 * (1 - Math.min(1, rainbow * 1.2 - i * 0.1))} opacity={Math.min(1, rainbow * 1.5)} />
      ))}
    </g>
  );
};

// hook montage: four colour chips pop around the arm on "Four colours."
const FourChips: React.FC<{ T: number }> = ({ T }) => {
  const o = appear(T, S(1) - 0.05, S(3) - 0.2);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', top: 1180, left: 0, right: 0, display: 'flex', justifyContent: 'center', gap: 26, opacity: Math.min(1, o) }}>
      {STAGES.map((c, i) => {
        const s = kf(T, [[S(1) + i * 0.22, 0], [S(1) + i * 0.22 + 0.25, 1]], backOut);
        return <div key={i} style={{ width: 92, height: 92, borderRadius: '50%', background: c, border: `5px solid ${INK}`, boxShadow: `5px 5px 0 ${INK}`, transform: `scale(${s})` }} />;
      })}
    </div>
  );
};
const QuestionMark: React.FC<{ T: number }> = ({ T }) => {
  const s = kf(T, [[S(2), 0], [S(2) + 0.3, 1], [S(3) + 0.4, 1], [S(3) + 0.8, 0]], backOut);
  if (s <= 0.01) return null;
  return <div style={{ position: 'absolute', top: 640, left: 660, fontFamily: SERIF, fontSize: 150, color: INK, transform: `scale(${s}) rotate(${8 + Math.sin(T * 6) * 4}deg)`,
    WebkitTextStroke: `3px ${INK}`, textShadow: `6px 6px 0 ${YELLOW}` }}>?!</div>;
};

// hero swatch strip: purple ▸ green ▸ yellow, then shuffles on "Not every bruise…"
const SwatchStrip: React.FC<{ T: number }> = ({ T }) => {
  const o = appear(T, S(15) - 0.3, E(21));
  if (o <= 0) return null;
  const names = ['PURPLE', 'GREEN', 'YELLOW'];
  const sh = kf(T, [[S(18) + 0.6, 0], [S(18) + 1.2, 1], [S(18) + 1.7, 1], [S(18) + 2.3, 2]], backOut);
  const orders = [[0, 1, 2], [1, 0, 2], [0, 2, 1]];
  const k = Math.min(1, Math.floor(sh)), u = sh - k;
  const slot = (i: number) => orders[k][i] + (orders[Math.min(2, k + 1)][i] - orders[k][i]) * (sh >= 2 ? 1 : u);
  return (
    <div style={{ position: 'absolute', top: 330, left: 80, width: 860, height: 230, opacity: Math.min(1, o) }}>
      {names.map((n, i) => {
        const at = S(15 + i);
        const pop = kf(T, [[at - 0.1, 0], [at + 0.25, 1]], backOut);
        const active = T >= at - 0.1 && T < (i < 2 ? S(16 + i) - 0.1 : S(18)) ? 1 : 0;
        return (
          <div key={n} style={{ position: 'absolute', left: slot(i) * 290, top: active ? -10 : 0, width: 250, textAlign: 'center', transform: `scale(${pop * (1 + active * 0.08)})` }}>
            <div style={{ height: 120, background: STAGES[i + 1], border: `5px solid ${INK}`, boxShadow: `7px 7px 0 ${INK}` }} />
            <div style={{ marginTop: 14, display: 'inline-block', background: PAPER, border: `3px solid ${INK}`, padding: '2px 12px', fontFamily: MONO, fontWeight: 600, fontSize: 34, color: INK }}>{n}</div>
          </div>
        );
      })}
      <div style={{ position: 'absolute', top: 196, left: 0, fontFamily: MONO, fontSize: 26, letterSpacing: 2, color: INK, background: PAPER, padding: '2px 10px',
        opacity: appear(T, S(18) + 0.4, E(21)) }}>ORDER AND TIMING VARY</div>
    </div>
  );
};

const FigTag: React.FC<{ text: string }> = ({ text }) => (
  <div style={{ position: 'absolute', top: 226, left: 70, fontFamily: MONO, fontSize: 26, letterSpacing: 3, color: INK, background: PAPER, padding: '4px 12px', border: `2px solid ${INK}` }}>{text}</div>
);

export const Episode: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const T = f / fps;

  // vessel world state
  const brk = kf(T, [[wt(7, 'breaks') - 0.05, 0], [wt(7, 'breaks') + 0.4, 1]], backOut);
  const spill = kf(T, [[wt(8, 'spilling') - 0.2, 0], [E(8) + 0.4, 1]]);
  const eat = kf(T, [[wt(11, 'cleaning') - 0.3, 0], [HB_IN[0] + 0.2, 0.9]]);
  const tint = kf(T, [[S(9) - 0.2, 0], [S(9) + 0.8, 1]]);
  const vCam = {
    s: kf(T, [[DIVE[1] - 0.6, 1.5], [S(7), 1.2], [S(8), 1.05], [S(9) - 0.2, 1.05], [S(9) + 0.9, 0.82], [S(10) - 0.1, 0.82], [S(10) + 0.12, 0.92], [S(11), 0.92], [HB_IN[0], 1.15]], camEase),
    fy: kf(T, [[DIVE[1] - 0.6, 940], [S(8), 960], [S(9) - 0.2, 980], [S(9) + 0.9, 820], [S(11), 900], [HB_IN[0], 1000]], camEase),
  };
  const catchShake = T > S(10) && T < S(10) + 0.25 ? Math.sin(T * 120) * 8 : 0;

  // haemoglobin close-up
  const hbBrk = kf(T, [[wt(13, 'breaks') - 0.1, 0], [wt(13, 'breaks') + 0.8, 1]]);
  const hbPig = kf(T, [[S(14) - 0.1, 0], [E(14), 1]]);
  const hbRise = kf(T, [[E(14) + 0.05, 0], [HERO_IN[1], 1]], Easing.in(Easing.cubic));
  const hbScale = kf(T, [[HB_IN[0], 0.25], [HB_IN[1] + 0.3, 1], [S(14), 1.08]], camEase);

  // hero: colour transformation
  const heroBase = kf(T, [[HERO_IN[0], 0.55], [S(15) - 0.05, 0.8]]);
  const waves = [S(15), S(16), S(17)].map((at) => kf(T, [[at - 0.12, 0], [at + 0.55, 1]], Easing.out(Easing.cubic)));
  const heroSize = kf(T, [[HERO_IN[0], 0.85], [S(15), 1.0], [S(20), 1.02], [E(21), 0.3]]);
  const heroAlpha = kf(T, [[S(20), 1], [E(21) + 0.1, 0]]);
  const clear = kf(T, [[S(20) - 0.1, 0], [E(21), 1]]);
  const heroCam = kf(T, [[HERO_IN[0], 1.12], [S(18), 1.0], [E(21), 1.05]], camEase);

  const dive = kf(T, [[DIVE[0], 0], [DIVE[1], 1]], Easing.in(Easing.cubic));
  const hbIn = kf(T, [[HB_IN[0], 0], [HB_IN[1], 1]], Easing.inOut(Easing.cubic));
  const heroIn = kf(T, [[HERO_IN[0], 0], [HERO_IN[1], 1]], Easing.in(Easing.cubic));
  const back = kf(T, [[BACK[0], 0], [BACK[1], 1]], Easing.in(Easing.cubic));

  const showRoomA = T < DIVE[1] + 0.05;
  const showVessel = T >= DIVE[0] && T < HB_IN[1] + 0.05;
  const showHb = T >= HB_IN[0] && T < HERO_IN[1] + 0.05;
  const showHero = T >= HERO_IN[0] && T < BACK[1] + 0.05;
  const showRoomB = T >= BACK[0] && T < END + 0.6;

  return (
    <AbsoluteFill style={{ background: PAPER }}>
      <svg width={1080} height={1920} style={{ position: 'absolute' }}>
        <EngraveDefs />
        {showRoomA && <RoomScene T={T} />}
        {showVessel && (
          <g>
            <clipPath id="diveClip"><circle cx={540} cy={960} r={T < DIVE[1] ? dive * 1150 : 2000} /></clipPath>
            <g clipPath="url(#diveClip)">
              <g transform={`translate(${540 + catchShake} 960) scale(${vCam.s}) translate(-540 ${-vCam.fy})`}>
                <VesselWorld t={T} brk={brk} spill={spill} eat={eat} surfaceTint={tint} />
              </g>
              {(() => {
                const sp = (x: number, y: number): [number, number] => [540 + (x - 540) * vCam.s, 960 + (y - vCam.fy) * vCam.s];
                const ves = sp(250, 950 + Math.sin(250 / 190) * 36), pool = sp(640, 1060), crew = sp(330, 900);
                return (
                  <g>
                    <Label t={T} at={wt(7, 'tiny') - 0.05} out={S(8) + 0.4} x={90} y={1180} tx={ves[0]} ty={ves[1]} text="TINY BLOOD VESSEL" />
                    <Label t={T} at={wt(8, 'spilling')} out={S(10) - 0.2} x={940} y={1180} tx={pool[0]} ty={pool[1]} text="LEAKED BLOOD" align="right" />
                    <Label t={T} at={wt(11, 'cleaning')} out={HB_IN[0]} x={90} y={1180} tx={crew[0]} ty={crew[1]} text="CLEAN-UP CELLS" />
                  </g>
                );
              })()}
            </g>
          </g>
        )}
        {showHb && (
          <g>
            <clipPath id="hbClip"><circle cx={540} cy={900} r={hbIn * 1250} /></clipPath>
            <g clipPath="url(#hbClip)">
              <rect width={1080} height={1920} fill="#F2D2C4" />
              <rect width={1080} height={1920} fill="url(#stipple)" opacity={0.3} />
              <g transform={`translate(540 ${900}) scale(${hbScale})`}><HbCell t={T} brk={hbBrk} pig={hbPig} rise={hbRise} /></g>
              <Label t={T} at={wt(12, 'haemoglobin') + 0.1} out={wt(13, 'breaks')} x={940} y={1180} tx={540 + 0} ty={900} text="HAEMOGLOBIN" align="right" />
              <Label t={T} at={wt(14, 'pigments')} out={E(14) + 0.2} x={90} y={1180} tx={540 - 160} ty={900 - 120} text="PIGMENTS" />
            </g>
          </g>
        )}
        {showHero && (
          <g>
            <clipPath id="heroClip"><rect x={0} y={1920 - heroIn * 1920} width={1080} height={1920} /></clipPath>
            <g clipPath={T < HERO_IN[1] ? 'url(#heroClip)' : undefined}>
              <g transform={`translate(540 880) scale(${heroCam}) translate(-540 -880)`}>
                <SkinCloseUp t={T} base={heroBase} waves={waves} size={heroSize} alpha={heroAlpha} clearDots={clear} />
              </g>
            </g>
          </g>
        )}
        {showRoomB && (
          <g>
            <clipPath id="backClip"><circle cx={540} cy={960} r={back * 1250} /></clipPath>
            <g clipPath={back < 1 ? 'url(#backClip)' : undefined}><RoomScene T={T} /></g>
          </g>
        )}
        <rect width={1080} height={1920} fill="#7a6a50" filter="url(#grain)" style={{ mixBlendMode: 'multiply' }} />
        <rect width={1080} height={1920} fill="url(#vignette)" opacity={0.45} />
      </svg>

      {/* typography */}
      <Headline t={T} at={0.45} out={S(3) - 0.1} kicker="VOL. 01 · PAGE 002" words={['Why', 'do', 'bruises', 'change', 'COLOUR?']} hi="COLOUR?" size={74} top={330} />
      <FourChips T={T} />
      <QuestionMark T={T} />
      {showVessel && T > DIVE[1] && T < S(10) - 0.1 && <FigTag text="FIG. 01 — UNDER THE SKIN" />}
      <Headline t={T} at={S(10) - 0.05} out={S(11) + 0.5} words={['But', "here's", 'the', 'CATCH.']} hi="CATCH." size={96} top={330} />
      {showHb && hbIn > 0.6 && T < HERO_IN[0] && <FigTag text="FIG. 02 — INSIDE A RED BLOOD CELL" />}
      {showHero && T > HERO_IN[1] && T < S(15) - 0.3 && <FigTag text="FIG. 03 — THE COLOUR CHANGE" />}
      <SwatchStrip T={T} />
      {T < END && <Captions t={T} caps={capData.captions as never} />}
      {T < END && <SignatureWatermark />}

      <Sequence from={Math.round(END * fps)}><TCPEndCard page="VOL. 01 / PAGE 002" turnAt={E(24) + 0.1 - END} ctaAt={E(24) + 1.45 - END} /></Sequence>

      <Audio src={staticFile('page002/narration_edit.wav')} />
      <Audio src={staticFile('page002/music_bed.wav')} volume={(fr) => (fr / fps > END + 0.6 ? 0.45 : 1)} />
      <Audio src={staticFile('page002/sfx.wav')} />
      <Sequence from={Math.round((E(24) + 0.1) * fps)}><Audio src={staticFile('page002/logo_main.wav')} volume={0.9} /></Sequence>
    </AbsoluteFill>
  );
};

