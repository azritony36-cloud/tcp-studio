import React from 'react';
import {
  AbsoluteFill, Audio, Easing, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig,
} from 'remotion';
import { EndCard } from '../EndCard';
import { CAPTION_GROUPS, NARRATION_OFFSET, SCENES, Word } from './timing';

// Brand palette (brand/brand-bible.md)
const BLUE = '#2639ED', YELLOW = '#F4FF52', PAPER = '#F8F5ED', INK = '#171717';
const SERIF = 'DM Serif Display, serif', SANS = 'Inter, sans-serif', MONO = 'IBM Plex Mono, monospace';
const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;
const easeOut = Easing.out(Easing.cubic);

const useSec = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  return f / fps;
};
const fadeIn = (t: number, at: number, d = 0.35) => interpolate(t, [at, at + d], [0, 1], { ...clamp, easing: easeOut });

// ---------- shared backgrounds ----------
const PaperPage: React.FC<{ children?: React.ReactNode }> = ({ children }) => (
  <AbsoluteFill style={{ background: PAPER }}>
    {/* ruled dictionary page */}
    <svg width={1080} height={1920} style={{ position: 'absolute' }}>
      {Array.from({ length: 30 }).map((_, i) => (
        <line key={i} x1={0} x2={1080} y1={160 + i * 62} y2={160 + i * 62} stroke="#E4DFD2" strokeWidth={2} />
      ))}
      <line x1={110} x2={110} y1={0} y2={1920} stroke="#EBC9C0" strokeWidth={3} />
    </svg>
    {children}
  </AbsoluteFill>
);

const FigLabel: React.FC<{ text: string; t: number; at?: number; dark?: boolean }> = ({ text, t, at = 0, dark }) => (
  <div style={{ position: 'absolute', top: 330, left: 150, fontFamily: MONO, fontSize: 30, letterSpacing: 3,
    color: dark ? PAPER : INK, opacity: fadeIn(t, at) * 0.8 }}>{text}</div>
);

// ---------- simple line icons for "ordinary things" ----------
const Icon: React.FC<{ kind: number; color: string }> = ({ kind, color }) => {
  const s = { fill: 'none', stroke: color, strokeWidth: 7, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const };
  return (
    <svg viewBox="0 0 120 120" width={190} height={190}>
      {kind === 0 && (<g {...s}><circle cx={38} cy={60} r={20} /><path d="M58 60h46M88 60v16M100 60v12" /></g>)}
      {kind === 1 && (<g {...s}><path d="M28 40h54v34a22 22 0 0 1-22 22h-10a22 22 0 0 1-22-22z" /><path d="M82 50h8a12 12 0 0 1 0 24h-8" /><path d="M44 18q6 8 0 14M60 18q6 8 0 14" /></g>)}
      {kind === 2 && (<g {...s}><path d="M24 96C24 50 54 22 98 22c0 46-28 74-74 74z" /><path d="M24 96L70 50" /></g>)}
      {kind === 3 && (<g {...s}><path d="M40 72a28 28 0 1 1 40 0c-5 5-7 10-7 16H47c0-6-2-11-7-16z" /><path d="M48 100h24M52 110h16" /></g>)}
      {kind === 4 && (<g {...s}><circle cx={60} cy={60} r={36} /><circle cx={60} cy={60} r={24} /><path d="M60 46v28" /></g>)}
      {kind === 5 && (<g {...s}><path d="M30 92l8-24 52-52 16 16-52 52z" /><path d="M30 92l24-8M78 28l16 16" /></g>)}
    </svg>
  );
};

const IconGrid: React.FC<{ color: string; t: number }> = ({ color, t }) => (
  <div style={{ position: 'absolute', left: 150, top: 560, width: 780, display: 'grid',
    gridTemplateColumns: 'repeat(3, 1fr)', rowGap: 70, justifyItems: 'center' }}>
    {[0, 1, 2, 3, 4, 5].map((k) => (
      <div key={k} style={{ opacity: fadeIn(t, 0.15 + k * 0.12), transform: `translateY(${(1 - fadeIn(t, 0.15 + k * 0.12)) * 30}px)` }}>
        <Icon kind={k} color={color} />
      </div>
    ))}
  </div>
);

// ---------- scenes (t = seconds since scene start) ----------
const Hook: React.FC = () => {
  const t = useSec();
  // magnifying lens travels across the grid of ordinary things
  const x = interpolate(t, [0.6, 2.4, 3.9], [300, 780, 540], { ...clamp, easing: Easing.inOut(Easing.sin) });
  const y = interpolate(t, [0.6, 2.4, 3.9], [700, 760, 1030], { ...clamp, easing: Easing.inOut(Easing.sin) });
  const r = 170 * fadeIn(t, 0.4, 0.5);
  return (
    <PaperPage>
      <FigLabel text="FIG. 01 — ORDINARY THINGS" t={t} />
      <IconGrid color={INK} t={t} />
      {/* magnified layer, clipped to the lens */}
      <AbsoluteFill style={{ clipPath: `circle(${r}px at ${x}px ${y}px)`, background: YELLOW }}>
        <div style={{ position: 'absolute', inset: 0, transform: `scale(1.35)`, transformOrigin: `${x}px ${y}px` }}>
          <IconGrid color={BLUE} t={10} />
        </div>
      </AbsoluteFill>
      <svg width={1080} height={1920} style={{ position: 'absolute' }}>
        <circle cx={x} cy={y} r={r} fill="none" stroke={INK} strokeWidth={10} />
        <line x1={x + r * 0.7} y1={y + r * 0.7} x2={x + r * 1.25} y2={y + r * 1.25} stroke={INK} strokeWidth={22} strokeLinecap="round" opacity={r > 0 ? 1 : 0} />
      </svg>
    </PaperPage>
  );
};

const Details: React.FC<{ base: number }> = ({ base }) => {
  const t = useSec() + base; // absolute seconds
  const beat = t < 7.3 ? 0 : t < 8.95 ? 1 : 2;
  const { fps } = useVideoConfig();
  const pop = (at: number) => spring({ frame: Math.max(0, (t - at) * fps), fps, config: { damping: 14 } });
  const count = Math.round(interpolate(t, [8.9, 10.6], [0, 1000], { ...clamp, easing: easeOut }));
  return (
    <PaperPage>
      {beat === 0 && (
        <>
          <FigLabel text="FIG. 02 — A TINY DETAIL" t={t} at={5.4} />
          <svg width={1080} height={1920} style={{ position: 'absolute' }}>
            {[0, 1, 2].map((i) => {
              const p = ((t - 5.45) * 0.8 + i / 3) % 1;
              return <circle key={i} cx={540} cy={860} r={20 + p * 260} fill="none" stroke={BLUE} strokeWidth={4} opacity={(1 - p) * fadeIn(t, 5.45)} />;
            })}
            <circle cx={540} cy={860} r={16 * pop(5.45)} fill={INK} />
          </svg>
        </>
      )}
      {beat === 1 && (
        <>
          <FigLabel text="FIG. 03 — A STRANGE QUESTION" t={t} at={7.3} />
          <div style={{ position: 'absolute', top: 430, width: '100%', textAlign: 'center', fontFamily: SERIF, fontSize: 620, color: BLUE,
            transform: `scale(${pop(7.1)}) rotate(${interpolate(pop(7.1), [0, 1], [-25, 8])}deg)` }}>?</div>
        </>
      )}
      {beat === 2 && (
        <>
          <FigLabel text="FIG. 04 — SEEN vs. UNDERSTOOD" t={t} at={8.95} />
          <div style={{ position: 'absolute', top: 600, left: 150, fontFamily: MONO, color: INK }}>
            <div style={{ fontSize: 40, letterSpacing: 3, opacity: 0.7 }}>TIMES SEEN</div>
            <div style={{ fontSize: 190, lineHeight: 1.05 }}>{count.toLocaleString('en-US')}</div>
            <div style={{ fontSize: 40, letterSpacing: 3, opacity: 0.7 * fadeIn(t, 11.05), marginTop: 60 }}>TIMES UNDERSTOOD</div>
            <div style={{ fontSize: 190, lineHeight: 1.05, opacity: fadeIn(t, 11.05), position: 'relative', display: 'inline-block' }}>
              0
              <span style={{ position: 'absolute', left: 160, top: 40, fontFamily: SERIF, fontSize: 150, color: BLUE,
                transform: `scale(${pop(11.6)})` }}>?</span>
            </div>
          </div>
        </>
      )}
    </PaperPage>
  );
};

const Closer: React.FC<{ base: number }> = ({ base }) => {
  const t = useSec() + base;
  const grow = interpolate(t, [12.9, 14.6], [0, 1300], { ...clamp, easing: Easing.inOut(Easing.cubic) });
  const extra = interpolate(t, [15.95, 16.6], [0, 1], { ...clamp, easing: easeOut });
  return (
    <PaperPage>
      <FigLabel text="FIG. 05 — LOOK CLOSER" t={t} at={12.9} />
      <AbsoluteFill style={{ clipPath: `circle(${grow}px at 540px 900px)`, background: INK }}>
        <div style={{ position: 'absolute', top: 760, width: '100%', textAlign: 'center', fontFamily: SERIF, color: PAPER, lineHeight: 1 }}>
          <div style={{ fontSize: 120, height: 130, overflow: 'hidden' }}>
            <span style={{ display: 'inline-block', color: INK, background: YELLOW, padding: '0 18px',
              transform: `translateY(${(1 - extra) * 140}px)`, opacity: extra }}>extra</span>
          </div>
          <div style={{ fontSize: 150, opacity: fadeIn(t, 14.7) }}>ordinary</div>
        </div>
      </AbsoluteFill>
    </PaperPage>
  );
};

const Sparkle: React.FC<{ size: number; rot: number; x: number; y: number; o: number }> = ({ size, rot, x, y, o }) => (
  <svg width={size} height={size} viewBox="-50 -50 100 100" style={{ position: 'absolute', left: x - size / 2, top: y - size / 2, opacity: o, transform: `rotate(${rot}deg)` }}>
    <path d="M0-50C6-12 12-6 50 0 12 6 6 12 0 50-6 12-12 6-50 0-12-6-6-12 0-50z" fill={YELLOW} />
  </svg>
);

const Curiosity: React.FC<{ base: number }> = ({ base }) => {
  const t = useSec() + base;
  const { fps } = useVideoConfig();
  const s = spring({ frame: Math.max(0, (t - 18.55) * fps), fps, config: { damping: 12 } });
  return (
    <AbsoluteFill style={{ background: BLUE }}>
      <div style={{ position: 'absolute', top: 760, width: '100%', textAlign: 'center', fontFamily: SERIF, fontSize: 170, color: YELLOW,
        transform: `scale(${0.8 + 0.2 * s})`, opacity: s }}>curiosity</div>
      <Sparkle size={110 * s} rot={t * 60} x={880} y={720} o={s} />
      <Sparkle size={60 * s} rot={-t * 80} x={190} y={1010} o={s} />
    </AbsoluteFill>
  );
};

const Dictionary: React.FC<{ base: number }> = ({ base }) => {
  const t = useSec() + base;
  const mark = fadeIn(t, 21.6, 0.5);
  return (
    <PaperPage>
      <div style={{ position: 'absolute', top: 440, left: 150, right: 120, color: INK }}>
        <div style={{ fontFamily: SERIF, fontSize: 140, opacity: fadeIn(t, 20.75) }}>cu·ri·ous</div>
        <div style={{ fontFamily: MONO, fontSize: 36, marginTop: 10, opacity: 0.8 * fadeIn(t, 20.95) }}>/ˈkjʊə.ri.əs/ · adjective</div>
        <div style={{ fontFamily: SANS, fontSize: 46, lineHeight: 1.35, marginTop: 34, opacity: fadeIn(t, 21.15) }}>
          1. wanting to know how things work — and why.
        </div>
      </div>
      <div style={{ position: 'absolute', top: 980, width: '100%', textAlign: 'center', fontFamily: SERIF, fontSize: 104, color: BLUE,
        opacity: mark, transform: `translateY(${(1 - mark) * 40}px)` }}>
        The Curious Page<span style={{ color: YELLOW, WebkitTextStroke: `3px ${BLUE}` }}>.</span>
      </div>
    </PaperPage>
  );
};

const Story: React.FC<{ base: number }> = ({ base }) => {
  const t = useSec() + base;
  return (
    <AbsoluteFill style={{ background: BLUE, fontFamily: SERIF, textAlign: 'center' }}>
      <div style={{ position: 'absolute', top: 700, width: '100%', fontSize: 128, color: PAPER, opacity: fadeIn(t, 23.5) }}>Every question</div>
      <div style={{ position: 'absolute', top: 860, width: '100%', fontSize: 128, color: YELLOW, opacity: fadeIn(t, 24.35),
        transform: `translateY(${(1 - fadeIn(t, 24.35)) * 30}px)` }}>has a story.</div>
    </AbsoluteFill>
  );
};

const Turn: React.FC<{ base: number }> = ({ base }) => {
  const t = useSec() + base;
  const flip = interpolate(t, [26.45, 27.15], [0, -180], { ...clamp, easing: Easing.inOut(Easing.cubic) });
  return (
    <AbsoluteFill style={{ background: BLUE, perspective: 2400 }}>
      <div style={{ position: 'absolute', top: 820, width: '100%', textAlign: 'center', fontFamily: SERIF, fontSize: 150, color: YELLOW,
        opacity: fadeIn(t, 27.15) }}>Stay curious.</div>
      {flip > -180 && (
        <div style={{ position: 'absolute', inset: 0, transformOrigin: 'left center', transform: `rotateY(${flip}deg)`,
          backfaceVisibility: 'hidden' }}>
          <PaperPage>
            <div style={{ position: 'absolute', top: 820, width: '100%', textAlign: 'center', fontFamily: SERIF, fontSize: 120, color: INK }}>
              Turn the next page.
            </div>
          </PaperPage>
        </div>
      )}
    </AbsoluteFill>
  );
};

// ---------- overlays ----------
const Captions: React.FC = () => {
  const t = useSec();
  const g = CAPTION_GROUPS.find((c) => t >= c.start - 0.05 && t < c.end + 0.25);
  if (!g) return null;
  // split long phrases into chunks of <= 48 characters so captions stay at 2 lines max
  const chunks: Word[][] = [];
  let cur: Word[] = [];
  for (const w of g.words) {
    const len = [...cur, w].map((x) => x.w).join(' ').length;
    if (len > 48 && cur.length) { chunks.push(cur); cur = []; }
    cur.push(w);
  }
  if (cur.length) chunks.push(cur);
  const chunk = chunks.find((c, i) => t < (chunks[i + 1]?.[0].start ?? Infinity)) ?? chunks[chunks.length - 1];
  return (
    <div style={{ position: 'absolute', top: 1270, left: 90, right: 150, display: 'flex', justifyContent: 'center' }}>
      <div style={{ background: 'rgba(23,23,23,0.86)', borderRadius: 18, padding: '18px 28px', maxWidth: 840, textAlign: 'center',
        fontFamily: SANS, fontWeight: 600, fontSize: 52, lineHeight: 1.25, color: PAPER }}>
        {chunk.map((w, i) => (
          <span key={i} style={{ color: t >= w.start && (i === chunk.length - 1 || t < chunk[i + 1].start) ? YELLOW : PAPER }}>{w.w}{i < chunk.length - 1 ? ' ' : ''}</span>
        ))}
      </div>
    </div>
  );
};

const DARK: [number, number][] = [[SCENES.curiosity[0], SCENES.curiosity[1]], [SCENES.story[0], SCENES.story[1]], [26.9, 31]];
const Watermark: React.FC = () => {
  const t = useSec();
  if (t >= SCENES.end[0]) return null;
  const dark = DARK.some(([a, b]) => t >= a && t < b) || (t >= 13.6 && t < SCENES.closer[1]);
  return (
    <div style={{ position: 'absolute', top: 262, right: 130, textAlign: 'center' }}>
      <div style={{ fontFamily: SERIF, fontSize: 54, color: dark ? PAPER : INK, lineHeight: 1 }}>tcp.</div>
      <div style={{ height: 5, width: 96, marginTop: 4, background: dark ? YELLOW : BLUE, borderRadius: 3 }} />
    </div>
  );
};

// ---------- composition ----------
export const DryRun: React.FC = () => {
  const { fps } = useVideoConfig();
  const F = (s: number) => Math.round(s * fps);
  const seq = (k: keyof typeof SCENES) => ({ from: F(SCENES[k][0]), durationInFrames: F(SCENES[k][1]) - F(SCENES[k][0]) });
  return (
    <AbsoluteFill style={{ background: PAPER }}>
      <Sequence {...seq('hook')}><Hook /></Sequence>
      <Sequence {...seq('details')}><Details base={SCENES.details[0]} /></Sequence>
      <Sequence {...seq('closer')}><Closer base={SCENES.closer[0]} /></Sequence>
      <Sequence {...seq('curiosity')}><Curiosity base={SCENES.curiosity[0]} /></Sequence>
      <Sequence {...seq('dictionary')}><Dictionary base={SCENES.dictionary[0]} /></Sequence>
      <Sequence {...seq('story')}><Story base={SCENES.story[0]} /></Sequence>
      <Sequence {...seq('turn')}><Turn base={SCENES.turn[0]} /></Sequence>
      <Sequence {...seq('end')}><EndCard page="DRY RUN · NOT FOR PUBLISHING" /></Sequence>
      <Captions />
      <Watermark />
      <Sequence from={F(NARRATION_OFFSET)}><Audio src={staticFile('dryrun/narration.wav')} /></Sequence>
      <Sequence from={F(SCENES.end[0]) - 3}><Audio src={staticFile('dryrun/sonic_logo.wav')} volume={0.85} /></Sequence>
    </AbsoluteFill>
  );
};
