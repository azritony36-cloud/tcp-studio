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
 * TCPSubscribeCTA: Acid Yellow button, Electric Blue type, optional official "c." icon, "Turn the next page."
 * Slides up from a paper edge, one gentle press, settles to "Subscribed ✦". About 2.3 s. Use once per video.
 * Render inside a <Sequence> (frame 0 = start of the CTA).
 */
export const TCPSubscribeCTA: React.FC<{ showIcon?: boolean; caption?: string }> = ({ showIcon = true, caption = 'Turn the next page.' }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = f / fps;
  const inP = interpolate(t, [0, 0.5], [0, 1], { ...clamp, easing: Easing.bezier(0.2, 0.8, 0.2, 1) });
  const press = interpolate(t, [1.05, 1.15, 1.35], [1, 0.95, 1], { ...clamp, easing: ease });
  const done = t > 1.15;
  const capO = interpolate(t, [0.45, 0.85], [0, 1], clamp);
  const icon = 76;
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 26 }}>
      <div style={{ overflow: 'hidden', padding: '6px 10px 10px' }}>
        <div style={{ transform: `translateY(${(1 - inP) * 120}%) scale(${press})`, opacity: Math.min(1, inP * 2),
          display: 'flex', alignItems: 'center', gap: 18, background: BRAND.yellow, border: `4px solid ${BRAND.blue}`, borderRadius: 999,
          padding: showIcon ? '14px 40px 14px 18px' : '18px 46px' }}>
          {showIcon && (
            <div style={{ width: icon + 8, height: icon + 8, borderRadius: '50%', background: BRAND.paper, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Img src={staticFile(LOGO.icon.src)} style={{ width: icon * 0.78, height: (icon * 0.78) / LOGO.icon.ratio }} />
            </div>
          )}
          <span style={{ fontFamily: SANS, fontWeight: 800, fontSize: 62, color: BRAND.blue, letterSpacing: 0.5 }}>
            {done ? 'Subscribed' : 'Subscribe'}
          </span>
          {done && <span style={{ fontFamily: SANS, fontWeight: 800, fontSize: 44, color: BRAND.blue, opacity: interpolate(t, [1.15, 1.35], [0, 1], clamp) }}>✦</span>}
        </div>
      </div>
      <div style={{ fontFamily: SERIF, fontSize: 64, color: BRAND.blue, opacity: capO, transform: `translateY(${(1 - capO) * 16}px)` }}>{caption}</div>
    </div>
  );
};

/**
 * TCPEndCard (about 5 s): Electric Blue page with "Stay curious." in Acid Yellow, then a paper page turns in
 * to reveal the official primary wordmark (blue on paper, yellow ring), then TCPSubscribeCTA.
 * Props in seconds from the card start: turnAt (page reveal, line up with the sonic logo), ctaAt.
 */
export const TCPEndCard: React.FC<{ page: string; turnAt?: number; ctaAt?: number }> = ({ page, turnAt = 1.2, ctaAt = 2.4 }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = f / fps;
  const rise = interpolate(t, [0, 0.6], [40, 0], { ...clamp, easing: Easing.out(Easing.cubic) });
  const fade = interpolate(t, [0, 0.5], [0, 1], clamp);
  const turn = interpolate(t, [turnAt, turnAt + 0.7], [0, 1], { ...clamp, easing: Easing.bezier(0.6, 0, 0.25, 1) });
  const logoIn = interpolate(t, [turnAt + 0.45, turnAt + 1.0], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
  const wmW = 760;
  return (
    <AbsoluteFill style={{ background: BRAND.blue }}>
      {/* page 1: Electric Blue, signature closing */}
      <AbsoluteFill style={{ alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ position: 'absolute', top: 360, fontFamily: MONO, fontSize: 32, letterSpacing: 4, color: BRAND.paper, opacity: fade }}>{page}</div>
        <div style={{ fontFamily: SERIF, fontSize: 150, color: BRAND.yellow, opacity: fade, transform: `translateY(${rise}px)` }}>Stay curious.</div>
      </AbsoluteFill>
      {/* page 2: paper page turns in from the right edge (page reveal) */}
      {turn > 0 && (
        <AbsoluteFill style={{ clipPath: `polygon(${100 - turn * 100}% 0, 100% 0, 100% 100%, ${100 - turn * 118}% 100%)`, background: BRAND.paper }}>
          <div style={{ position: 'absolute', top: 0, bottom: 0, left: `${100 - turn * 100}%`, width: 40, background: 'linear-gradient(90deg, rgba(23,23,23,0.18), rgba(23,23,23,0))', opacity: 1 - turn }} />
          <div style={{ position: 'absolute', top: 470, width: '100%', display: 'flex', justifyContent: 'center', opacity: logoIn, transform: `translateY(${(1 - logoIn) * 30}px)` }}>
            <Img src={staticFile(LOGO.wordmark.src)} style={{ width: wmW, height: wmW / LOGO.wordmark.ratio }} />
          </div>
          <div style={{ position: 'absolute', top: 1010, width: '100%', textAlign: 'center', fontFamily: SERIF, fontSize: 72, color: BRAND.blue, opacity: logoIn }}>
            Stay curious.
          </div>
          <div style={{ position: 'absolute', top: 1170, width: '100%', display: 'flex', justifyContent: 'center' }}>
            <Sequence from={Math.round(ctaAt * fps)} layout="none"><TCPSubscribeCTA /></Sequence>
          </div>
        </AbsoluteFill>
      )}
    </AbsoluteFill>
  );
};

