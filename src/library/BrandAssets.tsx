import React from 'react';
import { AbsoluteFill, Easing, Img, Sequence, interpolate, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';

// TCP brand components built ONLY from the founder's official logo files (brand/logos/official/,
// web copies in public/brand/). Rules from Brand Guidelines V1.0 pp. 4-6:
// - Logo 03 "tcp." signature = watermark: yellow underline on dark; blue or ink (one-colour) on light.
// - Never over busy imagery without a contrast plate; no glow, shadow, gradient, outline, rotation, stretching.
// - Minimum widths: wordmark 160 px, icon 32 px, signature 80 px. Keep inside the video safe area.
export const BRAND = { blue: '#2639ED', yellow: '#F4FF52', paper: '#F8F5ED', ink: '#171717' };
const SERIF = 'DM Serif Display, serif', SANS = 'Inter, sans-serif', MONO = 'IBM Plex Mono, monospace';
const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;
const ease = Easing.bezier(0.45, 0, 0.2, 1);

const LOGO = {
  signatureDark: { src: 'brand/tcp_signature_dark.png', ratio: 1097 / 596 },   // paper lettering + yellow underline
  signatureBlue: { src: 'brand/tcp_signature_blue.png', ratio: 1097 / 596 },   // one-colour blue (light backgrounds)
  signatureInk: { src: 'brand/tcp_signature_ink.png', ratio: 1097 / 596 },     // one-colour ink (light backgrounds)
  wordmark: { src: 'brand/tcp_wordmark_primary.png', ratio: 1332 / 875 },      // Logo System 01, official file
  wordmarkYellow: { src: 'brand/tcp_wordmark_yellow.png', ratio: 1332 / 875 }, // official V1, one-colour Acid Yellow (on blue)
  icon: { src: 'brand/tcp_icon_c.png', ratio: 1027 / 956 },                    // Logo System 02 "c." with sparkle
};

/**
 * Video watermark: official tcp. signature on an Ink contrast plate (paper lettering + Acid Yellow underline),
 * so it reads on every scene. Default 150 px wide (min 80). Top-right, below the Shorts top bar and above
 * the right-hand action column.
 */
export const SignatureWatermark: React.FC<{ width?: number; top?: number; right?: number; opacity?: number }> =
  ({ width = 150, top = 200, right = 64, opacity = 1 }) => {
  const w = Math.max(80, width), h = w / LOGO.signatureDark.ratio;
  return (
    <div style={{ position: 'absolute', top, right, padding: '12px 16px', background: BRAND.ink, borderRadius: 12, opacity, lineHeight: 0 }}>
      <Img src={staticFile(LOGO.signatureDark.src)} style={{ width: w, height: h }} />
    </div>
  );
};

/**
 * TCPSubscribeCTA (founder reference "CTA + outro", 3 Dec 2026): Acid Yellow pill, Electric Blue "Subscribe"
 * with a simple play mark (or the official "c." icon), caption "Turn the next page." below.
 * Slides up once (0.5 s), one gentle press at about 1.1 s, no text swap, no bell, no bounce. About 2.3 s.
 * tone "dark" = on Electric Blue/Ink (paper caption); "light" = on paper (blue caption).
 * Render inside a <Sequence> (frame 0 = start of the CTA). Use once per video.
 */
export const TCPSubscribeCTA: React.FC<{ icon?: 'play' | 'c' | 'none'; caption?: string; tone?: 'dark' | 'light' }> =
  ({ icon = 'play', caption = 'Turn the next page.', tone = 'dark' }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = f / fps;
  const inP = interpolate(t, [0, 0.5], [0, 1], { ...clamp, easing: Easing.bezier(0.2, 0.8, 0.2, 1) });
  const press = interpolate(t, [1.05, 1.15, 1.35], [1, 0.96, 1], { ...clamp, easing: ease });
  const capO = interpolate(t, [0.35, 0.75], [0, 1], clamp);
  const capColor = tone === 'dark' ? BRAND.paper : BRAND.blue;
  const mark = 64;
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 30 }}>
      <div style={{ overflow: 'hidden', padding: '8px 12px 12px' }}>
        <div style={{ transform: `translateY(${(1 - inP) * 120}%) scale(${press})`, opacity: Math.min(1, inP * 2),
          display: 'flex', alignItems: 'center', gap: 22, background: BRAND.yellow, borderRadius: 999,
          border: tone === 'light' ? `4px solid ${BRAND.blue}` : 'none',
          padding: icon === 'none' ? '24px 64px' : '22px 60px 22px 30px' }}>
          {icon === 'play' && (
            <svg width={mark} height={mark * 0.74} viewBox="0 0 64 47">
              <rect x="0" y="0" width="64" height="47" rx="13" fill={BRAND.blue} />
              <path d="M26 13 L44 23.5 L26 34 Z" fill={BRAND.yellow} />
            </svg>
          )}
          {icon === 'c' && (
            <div style={{ width: mark + 8, height: mark + 8, borderRadius: '50%', background: BRAND.paper, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Img src={staticFile(LOGO.icon.src)} style={{ width: mark * 0.78, height: (mark * 0.78) / LOGO.icon.ratio }} />
            </div>
          )}
          <span style={{ fontFamily: SANS, fontWeight: 800, fontSize: 64, color: BRAND.blue, letterSpacing: 0.5, lineHeight: 1 }}>Subscribe</span>
        </div>
      </div>
      <div style={{ fontFamily: SERIF, fontSize: 62, color: capColor, opacity: capO, transform: `translateY(${(1 - capO) * 16}px)` }}>{caption}</div>
    </div>
  );
};

/**
 * TCPEndCard (about 5 s, all on Electric Blue; founder reference "Proposed direction", 3 Dec 2026).
 * Final stack, top to bottom: official primary wordmark (one-colour Acid Yellow, Guidelines p.5),
 * "EVERY QUESTION HAS A STORY.", Subscribe CTA + "Turn the next page.", thin yellow divider, "Stay curious.".
 * Build: "Stay curious." lands centre-screen as the narrator says it, then settles to the bottom of the stack
 * while the wordmark reveals at turnAt (line up with the sonic logo); tagline + divider follow; CTA at ctaAt.
 * Everything sits between y 260 and y 1430: clear of the Shorts top bar and bottom UI.
 */
export const TCPEndCard: React.FC<{ page?: string; turnAt?: number; ctaAt?: number }> = ({ turnAt = 1.2, ctaAt = 2.4 }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = f / fps;
  const out = Easing.out(Easing.cubic);
  const scIn = interpolate(t, [0.05, 0.5], [0, 1], { ...clamp, easing: out });
  const settle = interpolate(t, [turnAt - 0.1, turnAt + 0.55], [0, 1], { ...clamp, easing: Easing.bezier(0.6, 0, 0.25, 1) });
  const logoIn = interpolate(t, [turnAt, turnAt + 0.6], [0, 1], { ...clamp, easing: Easing.bezier(0.6, 0, 0.25, 1) });
  const tagN = interpolate(t, [turnAt + 0.45, turnAt + 1.05], [0, 1], clamp);
  const line = interpolate(t, [turnAt + 0.55, turnAt + 1.05], [0, 1], { ...clamp, easing: out });
  const tag = 'EVERY QUESTION HAS A STORY.';
  const wmW = 640;
  return (
    <AbsoluteFill style={{ background: BRAND.blue }}>
      {/* official wordmark, page-reveal wipe left to right */}
      <div style={{ position: 'absolute', top: 270, width: '100%', display: 'flex', justifyContent: 'center',
        clipPath: `inset(0 ${(1 - logoIn) * 100}% 0 0)`, transform: `translateY(${(1 - logoIn) * 24}px)` }}>
        <Img src={staticFile(LOGO.wordmarkYellow.src)} style={{ width: wmW, height: wmW / LOGO.wordmarkYellow.ratio }} />
      </div>
      <div style={{ position: 'absolute', top: 760, width: '100%', textAlign: 'center', fontFamily: MONO, fontWeight: 600, fontSize: 38,
        letterSpacing: 6, color: BRAND.paper }}>
        <span>{tag.slice(0, Math.round(tagN * tag.length))}</span>
        <span style={{ opacity: 0 }}>{tag.slice(Math.round(tagN * tag.length))}</span>
      </div>
      <div style={{ position: 'absolute', top: 900, width: '100%', display: 'flex', justifyContent: 'center' }}>
        <Sequence from={Math.round(ctaAt * fps)} layout="none"><TCPSubscribeCTA tone="dark" /></Sequence>
      </div>
      <div style={{ position: 'absolute', top: 1238, left: 540 - 170 * line, width: 340 * line, height: 5, background: BRAND.yellow, borderRadius: 3 }} />
      {/* signature closing: centre stage first, then settles under the divider */}
      <div style={{ position: 'absolute', width: '100%', textAlign: 'center', top: interpolate(settle, [0, 1], [840, 1290]),
        fontFamily: SERIF, fontSize: 100, lineHeight: 1.1, color: BRAND.yellow, opacity: scIn,
        transform: `translateY(${(1 - scIn) * 30}px) scale(${interpolate(settle, [0, 1], [1.45, 1])})` }}>
        Stay curious.
      </div>
    </AbsoluteFill>
  );
};
