import React from 'react';
import { AbsoluteFill, Audio, Easing, Sequence, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { EngraveDefs, SkinSection } from '../SkinSection';
import { Hand, INK, NEUTRAL, PAPER, Pose, Protagonist, YELLOW } from '../poc/Protagonist';
import { BathroomWall, Mirror } from '../../library/Bathroom';
import { Captions, Fingertip, Headline, Label, MONO, SERIF, appear } from '../../library/Editorial';
import { SignatureWatermark, TCPEndCard } from '../../library/BrandAssets';
import { FollicleWorld } from '../../library/FollicleWorld';
import { backOut, kf } from '../../library/motion';
import timing from './narration_timing.json';
import capData from './captions.json';

// TCP PAGE 001 — "What Happens When You Pop a Pimple?" — Pilot Draft V1.
// Every beat is keyed to the measured narration (narration_timing.json), so the picture follows Sterling.
export const EPISODE_SECONDS = 50;
const PH = timing.phrases;
const S = (i: number) => PH[i].start, E = (i: number) => PH[i].end;
const wt = (p: number, w: string) => (capData.words.find((x) => x.p === p && x.w.toLowerCase().startsWith(w)) ?? { start: S(p) }).start;

// scene boundaries (seconds)
const DIVE0 = S(2) + 0.3, WIPE1 = [S(2) + 1.0, S(2) + 1.8];
const PULL = [S(5) + 2.85, S(5) + 4.0];
const FACE_IN = [S(11) - 0.65, S(11) + 0.05];
const END = S(16) - 0.15;

const camEase = Easing.bezier(0.5, 0, 0.35, 1);
const quad = (u: number, a: number[], c: number[], b: number[]) =>
  [(1 - u) ** 2 * a[0] + 2 * (1 - u) * u * c[0] + u * u * b[0], (1 - u) ** 2 * a[1] + 2 * (1 - u) * u * c[1] + u * u * b[1]];

// ---------------- the protagonist's acting, whole episode ----------------
const headTiltAt = (T: number) =>
  kf(T, [[0, -4], [1.6, -4], [2.1, 3], [2.9, 6], [4.2, 0], [33, 0], [33.6, 6], [37.4, 6], [38, 0], [38.9, -5], [39.6, -3],
    [41.4, 0], [42.4, 5], [44, 5], [44.5, 0]], backOut)
  + (T > 39.95 && T < 40.75 ? Math.sin((T - 39.95) * 24) * 6 * (1 - (T - 39.95) / 0.8) : 0)
  + Math.sin(T * 2.1) * 0.8;
const headYAt = (T: number) => kf(T, [[2.05, 0], [2.15, -14], [2.4, 0], [38.75, 0], [38.85, -12], [39.1, 0], [41.4, 0], [42.4, 10]], backOut) + Math.sin(T * 2.6) * 3;

const pose = (T: number): Pose => ({
  ...NEUTRAL,
  gazeX: kf(T, [[0, 0.6], [1.6, 0.6], [2.1, 0], [2.7, 0], [2.9, 0.8], [4.2, 0.8], [4.4, 0.2], [33, 0.8], [37.3, 0.8], [37.6, 0], [38.6, 0], [38.75, 0.9], [40.1, 0.9], [40.3, 0], [44, 0]]),
  gazeY: kf(T, [[0, 0.5], [1.6, 0.5], [2.1, 0], [2.7, 0], [2.9, 0.6], [4.2, 0.6], [4.4, 0], [33, 0.6], [37.3, 0.6], [37.6, 0], [38.6, 0], [38.75, -0.4], [40.1, -0.4], [40.3, 0]]),
  blink: Math.max(kf(T, [[1.9, 0], [1.96, 1], [2.04, 0]]), kf(T, [[37.4, 0], [37.47, 1], [37.55, 0]]), kf(T, [[41.6, 0], [41.9, 0.92], [43.7, 0.92], [44, 0]])),
  squint: kf(T, [[0, 0.45], [1.6, 0.45], [2.1, 0], [3.2, 0], [3.6, 0.45], [33, 0.2], [38.85, 0.2], [39.1, 0.5], [39.6, 0.5], [39.7, 0], [41.4, 0]]),
  browL: kf(T, [[1.6, 0], [2.1, 1], [3.2, 0.8], [3.6, -0.4], [4.6, -0.4], [33, 0.5], [37.3, 0.5], [38.6, 0], [38.9, -0.3], [39.6, -0.3], [39.7, 1], [40.2, -0.2], [41.4, 0], [42.2, 0.3]], backOut),
  browR: kf(T, [[1.6, 0], [2.1, 1], [3.2, 0.8], [3.6, -0.4], [4.6, -0.4], [33, 0.5], [37.3, 0.5], [38.6, 0], [38.9, 0.7], [39.6, 0.7], [39.7, 1], [40.2, -0.2], [41.4, 0], [42.2, 0.3]], backOut),
  browTilt: kf(T, [[3.2, 0], [3.6, 0.6], [4.6, 0.6], [33, -0.8], [37.3, -0.8], [38.6, 0], [38.9, 1], [39.6, 1], [39.7, 0]]),
  mouthW: kf(T, [[0, 60], [1.6, 60], [2.1, 30], [3.2, 30], [3.6, 46], [33, 34], [37.3, 34], [38.6, 46], [38.9, 58], [39.6, 58], [39.7, 26], [40.2, 46], [41.4, 46], [42.2, 62]]),
  mouthSmile: kf(T, [[0, 34], [1.6, 34], [2.1, -2], [3.2, -2], [3.6, 14], [33, -14], [37.3, -14], [38.6, 4], [38.9, 30], [39.6, 30], [39.7, 0], [40.2, 10], [41.4, 10], [42.2, 34], [44.5, 30]]),
  mouthOpen: kf(T, [[2.05, 0], [2.15, 18], [2.6, 10], [2.9, 0], [39.62, 0], [39.72, 22], [40.0, 0]]),
  headTilt: headTiltAt(T),
  headY: headYAt(T),
  shoulder: kf(T, [[2.05, 0], [2.15, 12], [2.6, 0], [39.6, 0], [39.7, 12], [40.1, 0], [41.4, 0], [42.4, -10]], backOut),
  hairLag: (headTiltAt(T - 0.12) - headTiltAt(T)) * 1.6 + (headYAt(T - 0.1) - headYAt(T)) * 0.25,
  pimpleGlow: kf(T, [[0, 0.35], [2.1, 0.35], [2.6, 1], [3.0, 0.6], [3.4, 1], [4.4, 1], [33, 1], [34.5, 0.8], [36.4, 0]]),
  pimpleSize: kf(T, [[0, 0.55], [2.4, 0.55], [3.4, 0.8], [33, 1.25], [34.6, 1.0], [36.2, 0.2], [36.8, 0]]),
  mark: kf(T, [[35.2, 0], [36.8, 1]]),
  pimple2: kf(T, [[38.3, 0], [38.75, 1]], backOut),
});

// ---------------- scene: the mirror (opening + afterwards) ----------------
const MirrorScene: React.FC<{ T: number }> = ({ T }) => {
  const p = pose(T);
  const opening = T < 20;
  const camS = opening
    ? kf(T, [[0, 1.16], [2.05, 1.2], [2.25, 1.3], [3.8, 1.36], [DIVE0, 1.38], [DIVE0 + 1.0, 16]], camEase)
    : kf(T, [[FACE_IN[0], 1.6], [FACE_IN[1] + 0.2, 1.32], [37.3, 1.42], [38.4, 1.42], [38.9, 1.16], [41.4, 1.16], [44.7, 1.26]], camEase);
  const fx = opening ? kf(T, [[0, 590], [2.2, 610], [DIVE0 + 0.7, 678]]) : kf(T, [[FACE_IN[0], 660], [38.4, 640], [38.9, 600]]);
  const fy = opening ? kf(T, [[0, 830], [2.2, 860], [DIVE0 + 0.7, 898]]) : kf(T, [[FACE_IN[0], 880], [38.4, 880], [38.9, 860]]);
  const bgS = 1 + (camS - 1) * 0.75;
  // hand: opening = just popped, pulling away; later = reaching for a new spot, then stopping
  let hand: React.ReactNode = null;
  if (opening) {
    const u = kf(T, [[0.25, 1], [0.4, 1.03], [1.3, 0]], Easing.bezier(0.3, 0, 0.25, 1));
    const [hx, hy] = quad(u, [1000, 1900], [1060, 1180], [846, 1020]);
    hand = <Hand x={hx} y={hy} rot={kf(T, [[0.3, -6], [1.3, -30]])} open={kf(T, [[0.2, 0], [0.6, 0.7]])} />;
  } else {
    const u = kf(T, [[38.75, 0], [38.95, -0.05], [39.5, 1.04], [39.65, 1], [40.1, 1], [40.9, 0]], Easing.bezier(0.3, 0, 0.25, 1));
    const tremble = T > 39.6 && T < 40.05 ? Math.sin(T * 80) * 5 : 0;
    const [hx, hy] = quad(u, [1020, 1950], [1090, 1350], [752, 1110]);
    if (u > 0.001) hand = <Hand x={hx + tremble} y={hy} rot={kf(T, [[38.8, -32], [39.5, -6], [40.1, -6], [40.9, -30]], backOut)} open={kf(T, [[38.9, 0.2], [39.4, 1], [39.65, 1], [39.9, 0.2]])} />;
  }
  return (
    <g>
      <g transform={`translate(540 960) scale(${bgS}) translate(${-fx} ${-fy})`}><BathroomWall /></g>
      <g transform={`translate(540 960) scale(${camS}) translate(${-fx} ${-fy})`}>
        <Mirror>
          <g transform="translate(560 820)"><Protagonist p={p} /></g>
          {hand}
        </Mirror>
      </g>
    </g>
  );
};

// ---------------- scene: cross-section (swelling, squeeze, deeper, consequences) ----------------
const Y0 = 760, BY = Y0 + 175;
const crossCam = (T: number) => ({
  s: kf(T, [[PULL[0], 1.32], [S(6) - 0.3, 1.32], [S(6) + 0.3, 1.0], [S(8) - 0.05, 1.0], [S(8) + 0.12, 1.16], [S(9) + 0.3, 1.16], [E(9), 1.36], [S(10) + 0.2, 1.36], [S(10) + 1.2, 1.0]], camEase),
  fx: kf(T, [[PULL[0], 540], [S(6) + 0.3, 540], [S(9) + 0.3, 540], [E(9), 470], [S(10) + 1.2, 540]], camEase),
  fy: kf(T, [[PULL[0], 900], [S(6) + 0.3, 820], [S(8) + 0.12, 900], [S(9) + 0.3, 930], [E(9), 1040], [S(10) + 1.2, 940]], camEase),
});
const CrossScene: React.FC<{ T: number }> = ({ T }) => {
  const c = crossCam(T);
  const toS = (x: number, y: number): [number, number] => [540 + (x - c.fx) * c.s, 960 + (y - c.fy) * c.s];
  const swell = kf(T, [[PULL[0], 0.45], [wt(5, 'swollen') - 0.1, 0.55], [wt(5, 'swollen') + 0.7, 1]], backOut);
  const sq = kf(T, [[S(6) + 0.85, 0], [S(6) + 1.15, 1], [E(9) + 0.25, 1], [E(9) + 0.7, 0.25]], backOut);
  const es = kf(T, [[S(7) + 0.1, 0], [S(7) + 1.1, 1]]);
  const br = kf(T, [[S(9) + 0.4, 0], [E(9) + 0.1, 1]]);
  const fill = kf(T, [[S(7) + 0.1, 1], [S(7) + 1.1, 0.8]]);
  const fingerD = kf(T, [[S(6) - 0.2, 900], [S(6) + 0.45, 260], [S(6) + 0.62, 300], [S(6) + 0.95, 0], [E(9) + 0.25, 0], [E(9) + 1.1, 900]], camEase);
  const shake = T > S(8) && T < S(8) + 0.25 ? Math.sin(T * 120) * 6 : 0;
  const spread = kf(T, [[S(10), 0], [S(10) + 1.6, 1]]);
  const press = 46 * sq;
  const fl = { a: 52 * Math.PI / 180 }, fr = { a: 128 * Math.PI / 180 };
  const L = [392 - Math.cos(fl.a) * fingerD, Y0 + press - 52 - Math.sin(fl.a) * fingerD];
  const R = [688 - Math.cos(fr.a) * fingerD, Y0 + press - 52 - Math.sin(fr.a) * fingerD];
  const arrows = appear(T, S(6) + 0.95, E(9) + 0.25);
  return (
    <g>
      <rect width={1080} height={1920} fill={PAPER} />
      <g transform={`translate(${540 + shake} 960) scale(${c.s}) translate(${-c.fx} ${-c.fy})`}>
        {Array.from({ length: 14 }).map((_, i) => <line key={i} x1={-300} x2={1380} y1={i * 62 - 60} y2={i * 62 - 60} stroke="#E4DFD2" strokeWidth={2} />)}
        <SkinSection y0={Y0} t={T} swell={swell} squeeze={sq} breach={br} escape={es} fill={fill} />
        {/* inflammation spreading through the dermis */}
        <ellipse cx={470} cy={BY + 120} rx={120 + 380 * spread} ry={90 + 260 * spread} fill="url(#inflame)" opacity={0.9 * spread} />
        <Fingertip x={L[0]} y={L[1]} angle={52} />
        <Fingertip x={R[0]} y={R[1]} angle={128} flip />
        <g opacity={arrows}>
          <path d={`M${250} ${Y0 - 250} L${340} ${Y0 - 150}`} stroke="#2639ED" strokeWidth={16} strokeLinecap="round" markerEnd="url(#arrowBlue)" />
          <path d={`M${830} ${Y0 - 250} L${740} ${Y0 - 150}`} stroke="#2639ED" strokeWidth={16} strokeLinecap="round" markerEnd="url(#arrowBlue)" />
        </g>
        <g opacity={appear(T, S(9) + 0.8, S(10) + 1.2)}>
          <path d={`M${430} ${BY + 40} C${400} ${BY + 110} ${370} ${BY + 160} ${360} ${BY + 210}`} stroke={INK} strokeWidth={7} fill="none" strokeDasharray="16 12" strokeDashoffset={-T * 40} markerEnd="url(#arrowInk)" />
        </g>
      </g>
      {/* labels in screen space, following their targets */}
      {(() => {
        const bump = toS(540, Y0 - 34 * swell), esc = toS(534, Y0 - 50), deep = toS(350, BY + 190), tear = toS(430, BY + 80), pr = toS(300, Y0 - 190);
        return (
          <g>
            <Label t={T} at={wt(5, 'swollen')} out={S(6) - 0.3} x={110} y={480} tx={bump[0]} ty={bump[1]} text="SWOLLEN BUMP" />
            <Label t={T} at={S(6) + 1.0} out={S(8) - 0.2} x={110} y={360} tx={pr[0]} ty={pr[1]} text="PRESSURE" />
            <Label t={T} at={wt(7, 'escape')} out={S(8) - 0.2} x={900} y={470} tx={esc[0]} ty={esc[1]} text="SOME ESCAPES" align="right" />
            <Label t={T} at={wt(9, 'push')} out={S(10) + 0.9} x={940} y={640} tx={tear[0]} ty={tear[1]} text="WALL CAN BREAK" align="right" />
            <Label t={T} at={wt(9, 'deeper')} out={S(10) + 0.9} x={90} y={1190} tx={deep[0]} ty={deep[1]} text="PUSHED DEEPER" />
          </g>
        );
      })()}
    </g>
  );
};

// risk list, keyed to the words as they are spoken
const RiskCard: React.FC<{ T: number }> = ({ T }) => {
  const rows: [string, string, number][] = [['↑', 'MORE INFLAMMATION', wt(10, 'inflammation')], ['+', 'INFECTION RISK', wt(10, 'infection')], ['+', 'SCARRING RISK', wt(10, 'scarring')]];
  const o = appear(T, rows[0][2] - 0.1, S(11) - 0.7);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', top: 330, left: 80, background: PAPER, border: `4px solid ${INK}`, boxShadow: `8px 8px 0 ${INK}`, padding: '18px 26px', opacity: Math.min(1, o) }}>
      <div style={{ fontFamily: MONO, fontSize: 24, letterSpacing: 4, opacity: 0.7, marginBottom: 6 }}>WHAT SQUEEZING CAN DO</div>
      {rows.map(([icon, text, at], i) => {
        const s = appear(T, at - 0.05, S(11) - 0.7);
        return (
          <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 18, fontFamily: MONO, fontWeight: 600, fontSize: 40, color: INK,
            opacity: Math.min(1, s * 1.5), transform: `translateX(${(1 - Math.min(1, s)) * -30}px)`, marginTop: 8 }}>
            <span style={{ background: YELLOW, border: `3px solid ${INK}`, width: 50, height: 50, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', fontSize: 36 }}>{icon}</span>
            {text}
          </div>
        );
      })}
    </div>
  );
};

// "time passes" calendar for the afterwards scene
const Calendar: React.FC<{ T: number }> = ({ T }) => {
  const at = S(11) + 1.15;
  const o = appear(T, at - 0.3, S(12) - 0.4);
  if (o <= 0) return null;
  const pages = ['TODAY', 'DAYS LATER', 'WEEKS LATER'];
  const k = Math.min(2, Math.max(0, Math.floor((T - at) / 1.0) + 1));
  return (
    <div style={{ position: 'absolute', top: 330, left: 80, width: 330, opacity: Math.min(1, o), transform: `rotate(-3deg)` }}>
      <div style={{ background: '#C9433B', height: 44, border: `4px solid ${INK}`, borderBottom: 'none' }} />
      <div style={{ background: PAPER, border: `4px solid ${INK}`, boxShadow: `8px 8px 0 ${INK}`, padding: '22px 10px', textAlign: 'center',
        fontFamily: SERIF, fontSize: 52, color: INK }}>{pages[k]}</div>
    </div>
  );
};

export const Episode: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const T = f / fps;
  // micro world state, driven by the narration
  const camY = kf(T, [[WIPE1[0], 380], [S(3) + 1.2, 150], [S(5), -40], [PULL[1], -120]]);
  const camS = kf(T, [[WIPE1[0], 1.3], [S(3) + 1.2, 1.12], [S(5), 1.0], [PULL[1], 0.95]]);
  const oil = kf(T, [[wt(4, 'oil') - 0.15, 0], [wt(4, 'oil') + 1.7, 1]]);
  const cells = kf(T, [[wt(4, 'dead') - 0.1, 0], [wt(4, 'dead') + 1.9, 1]]);
  const bact = kf(T, [[wt(5, 'bacteria') - 0.1, 0.05], [wt(5, 'bacteria') + 0.3, 0.2], [wt(5, 'swollen'), 1]]);
  const inflame = kf(T, [[wt(5, 'inflammation'), 0], [wt(5, 'inflammation') + 1.4, 0.75], [PULL[1], 1]]);
  const toM = (x: number, y: number): [number, number] => [540 + (x - 540) * camS, 960 + (y - 960 + camY) * camS];

  const wipe1 = kf(T, [[WIPE1[0], 0], [WIPE1[1], 1]], Easing.in(Easing.cubic));
  const pull = kf(T, [[PULL[0], 0], [PULL[1], 1]], Easing.inOut(Easing.cubic));
  const faceIn = kf(T, [[FACE_IN[0], 0], [FACE_IN[1], 1]], Easing.in(Easing.cubic));
  const pc = crossCam(T); const pcx = 540 + (540 - pc.fx) * pc.s, pcy = 960 + (BY - pc.fy) * pc.s;   // follicle on screen

  const showMirrorA = T < WIPE1[1] + 0.05;
  const showMicro = T >= WIPE1[0] && T < PULL[1] + 0.05;
  const showCross = T >= PULL[0] && T < FACE_IN[1] + 0.05;
  const showMirrorB = T >= FACE_IN[0] && T < END + 0.6;
  const microR = (1 - pull) * 1150 + pull * 110;
  const lab = (x: number, y: number) => toM(x, y);

  return (
    <AbsoluteFill style={{ background: PAPER }}>
      <svg width={1080} height={1920} style={{ position: 'absolute' }}>
        <EngraveDefs />
        {showMirrorA && <MirrorScene T={T} />}
        {showCross && <CrossScene T={T} />}
        {showMicro && (
          <g>
            <clipPath id="microClip">
              {T < WIPE1[1] ? <circle cx={540} cy={960} r={wipe1 * 1150} /> : <circle cx={540 + (pcx - 540) * pull} cy={960 + (pcy - 960) * pull} r={microR} />}
            </clipPath>
            <g clipPath="url(#microClip)">
              <g transform={pull > 0 ? `translate(${540 + (pcx - 540) * pull} ${960 + (pcy - 960) * pull}) scale(${microR / 1150}) translate(-540 -960)` : undefined}>
                <FollicleWorld t={T} oil={oil} cells={cells} bact={bact} inflame={inflame} camY={camY} camS={camS} />
                {pull < 0.05 && (() => {
                  const wall = lab(300, 700), gland = lab(190, 1380), plug = lab(640, 1050), bug = lab(700, 880), redWall = lab(880 + inflame * 46, 1150);
                  return (
                    <g>
                      <Label t={T} at={wt(3, 'hair') - 0.05} out={wt(4, 'oil') + 1.0} x={110} y={420} tx={wall[0]} ty={wall[1]} text="HAIR FOLLICLE" />
                      <Label t={T} at={wt(4, 'oil')} out={wt(5, 'bacteria') + 1.1} x={90} y={1190} tx={gland[0]} ty={gland[1]} text="OIL (SEBUM)" />
                      <Label t={T} at={wt(4, 'dead')} out={wt(5, 'inflammation') - 0.45} x={920} y={1190} tx={plug[0]} ty={plug[1]} text="DEAD SKIN CELLS" align="right" />
                      <Label t={T} at={wt(5, 'bacteria')} out={PULL[0]} x={900} y={420} tx={bug[0]} ty={bug[1]} text="C. ACNES BACTERIA" align="right" />
                      <Label t={T} at={wt(5, 'inflammation')} out={PULL[0]} x={920} y={1190} tx={redWall[0]} ty={redWall[1]} text="INFLAMMATION" align="right" />
                    </g>
                  );
                })()}
              </g>
            </g>
            {pull > 0 && <circle cx={540 + (pcx - 540) * pull} cy={960 + (pcy - 960) * pull} r={microR} fill="none" stroke={INK} strokeWidth={6 + 4 * pull} opacity={1 - kf(T, [[PULL[1] - 0.2, 0], [PULL[1], 1]])} />}
          </g>
        )}
        {showMirrorB && (
          <g>
            <clipPath id="faceClip"><circle cx={540} cy={900} r={faceIn * 1250} /></clipPath>
            <g clipPath={faceIn < 1 ? 'url(#faceClip)' : undefined}><MirrorScene T={T} /></g>
          </g>
        )}
        {/* paper grain + vignette over every frame */}
        <rect width={1080} height={1920} fill="#7a6a50" filter="url(#grain)" style={{ mixBlendMode: 'multiply' }} />
        <rect width={1080} height={1920} fill="url(#vignette)" opacity={0.45} />
      </svg>

      {/* typography */}
      <Headline t={T} at={0.15} out={DIVE0 + 0.35} kicker="VOL. 01 · PAGE 001" words={['What', 'happens', 'when', 'you', 'POP', 'a', 'pimple?']} hi="POP" size={74} top={330} />
      {showMicro && pull < 0.5 && T > WIPE1[1] && <FigTag text="FIG. 01 — INSIDE A HAIR FOLLICLE" />}
      {showCross && T > PULL[1] && T < S(8) - 0.1 && <FigTag text="FIG. 02 — THE SQUEEZE" />}
      <Headline t={T} at={S(8) - 0.05} out={S(9) + 0.7} words={['But', "here's", 'the', 'CATCH.']} hi="CATCH" size={96} top={330} />
      <RiskCard T={T} />
      <Calendar T={T} />
      <Headline t={T} at={S(13) - 0.05} out={END - 0.3} words={['RESIST', 'the', 'squeeze.']} hi="RESIST" size={84} top={330} />
      {T < END && <Captions t={T} caps={capData.captions as never} />}
      {T < END && <SignatureWatermark />}

      <Sequence from={Math.round(END * fps)}><TCPEndCard page="VOL. 01 / PAGE 001" turnAt={E(16) + 0.1 - END} ctaAt={E(16) + 1.45 - END} /></Sequence>

      {/* audio: narration dominant; synthesised music bed and effects underneath; sonic logo on the end card */}
      <Audio src={staticFile('page001/narration_edit.wav')} />
      <Audio src={staticFile('page001/music_bed.wav')} volume={(fr) => (fr / fps > END + 0.6 ? 0.45 : 1)} />
      <Audio src={staticFile('page001/sfx.wav')} />
      <Sequence from={Math.round((E(16) + 0.1) * fps)}><Audio src={staticFile('page001/logo_main.wav')} volume={0.9} /></Sequence>
    </AbsoluteFill>
  );
};

const FigTag: React.FC<{ text: string }> = ({ text }) => (
  <div style={{ position: 'absolute', top: 226, left: 70, fontFamily: MONO, fontSize: 26, letterSpacing: 3, color: INK, background: PAPER, padding: '4px 12px', border: `2px solid ${INK}` }}>{text}</div>
);
