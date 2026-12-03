"""TCP sonic logo drafts: 100% synthesised in code (no samples), so the founder owns them outright.
Run: .venv/bin/python audio/sonic-logo/src/synth.py  -> audio/sonic-logo/drafts/*.wav (48 kHz, stereo)."""
import numpy as np, scipy.signal as ss, soundfile as sf, os
SR = 48000
rng = np.random.default_rng(7)          # fixed seed = reproducible master
OUT = os.path.join(os.path.dirname(__file__), '..', 'drafts')

def t(d): return np.arange(int(d * SR)) / SR
def pad(x, start, total):
    y = np.zeros(int(total * SR)); i = int(start * SR); n = min(len(x), len(y) - i); y[i:i+n] += x[:n]; return y
def bp(x, lo, hi, order=4): return ss.sosfilt(ss.butter(order, [lo, hi], 'band', fs=SR, output='sos'), x)
def lp(x, f, order=4): return ss.sosfilt(ss.butter(order, f, 'low', fs=SR, output='sos'), x)
def hp(x, f, order=4): return ss.sosfilt(ss.butter(order, f, 'high', fs=SR, output='sos'), x)

def paper_flip(d=0.38, flutters=5, bright=1.0):
    """Paper page turn: filtered noise swish, rising then falling, with flutter as the page edge flaps."""
    tt = t(d); n = rng.standard_normal(len(tt))
    env = np.sin(np.pi * tt / d) ** 1.6
    flutter = 0.55 + 0.45 * np.abs(np.sin(np.pi * flutters * tt / d)) ** 0.7
    sweep = bp(n, 1200, 7000 * bright) * 0.7 + bp(n, 400, 1500) * 0.3
    snap = np.exp(-tt / 0.012) * hp(rng.standard_normal(len(tt)), 2500)   # crisp edge at the end
    return sweep * env * flutter + 0.25 * np.roll(snap, int((d - 0.05) * SR))

def bell(f0, d=1.2, partials=((1, 1, 1.0), (2.0, .45, .55), (3.0, .25, .4), (4.2, .12, .25), (5.4, .06, .18)), warm=9000, attack=0.004):
    """Additive bell/chime: (ratio, amp, decay-scale) partials with exponential decay."""
    tt = t(d); y = np.zeros_like(tt)
    for r, a, k in partials:
        y += a * np.sin(2 * np.pi * f0 * r * tt + rng.uniform(0, 6.28)) * np.exp(-tt / (d * 0.32 * k))
    y *= np.minimum(1, tt / attack)
    return lp(y, warm, 2)

def tap(d=0.12):
    """Soft fingertip tap on paper/wood: short low thump + tiny click."""
    tt = t(d)
    thump = np.sin(2 * np.pi * 180 * tt * np.exp(-tt / 0.05)) * np.exp(-tt / 0.025)
    click = hp(rng.standard_normal(len(tt)), 3000) * np.exp(-tt / 0.003) * 0.3
    return thump + click

def type_click(d=0.09):
    """Typewriter key strike: sharp transient + short metallic ring + low body."""
    tt = t(d)
    trans = bp(rng.standard_normal(len(tt)), 1500, 9000) * np.exp(-tt / 0.004)
    ring = (np.sin(2 * np.pi * 3150 * tt) + .6 * np.sin(2 * np.pi * 4870 * tt)) * np.exp(-tt / 0.018) * 0.25
    body = np.sin(2 * np.pi * 140 * tt) * np.exp(-tt / 0.02) * 0.5
    return trans + ring + body

def stereo(*layers):
    """layers: (signal, pan -1..1). Equal-power pan."""
    L = R = 0
    for x, p in layers:
        a = (p + 1) * np.pi / 4; L = L + x * np.cos(a); R = R + x * np.sin(a)
    st = np.stack([L, R], 1)
    fade = np.minimum(1, (len(st) - np.arange(len(st))) / (0.08 * SR))[:, None]
    st *= fade
    return st / np.max(np.abs(st)) * 0.89          # peak -1 dBFS before loudness pass

C6, G5, D6, A4, E5 = 1046.5, 783.99, 1174.66, 440.0, 659.25
logos = {
  # 1. The Page Turn: paper flip -> soft chime (C6) as the page lands. ~1.6 s
  '01_page_turn': lambda T=1.6: stereo(
      (pad(paper_flip(0.40), 0.00, T) * 0.8, -0.35),
      (pad(bell(C6, 1.2, warm=7000) * 0.55, 0.36, T), 0.15)),
  # 2. The Discovery: soft tap -> ascending two-note chime G5 -> D6 (perfect fifth = "aha"). ~1.5 s
  '02_discovery': lambda T=1.5: stereo(
      (pad(tap() * 0.9, 0.00, T), 0.0),
      (pad(bell(G5, 1.0, warm=8000) * 0.5, 0.16, T), -0.2),
      (pad(bell(D6, 1.1, warm=8000) * 0.55, 0.36, T), 0.2)),
  # 3. The Living Dictionary: typewriter click -> paper flip -> warm low bell (A4 + E5 fifth). ~1.9 s
  '03_living_dictionary': lambda T=1.9: stereo(
      (pad(type_click() * 0.8, 0.00, T), 0.25),
      (pad(paper_flip(0.32, flutters=4, bright=0.8) * 0.6, 0.14, T), -0.3),
      (pad(bell(A4, 1.4, warm=4500) * 0.6, 0.48, T), 0.0),
      (pad(bell(E5, 1.3, warm=4500) * 0.3, 0.50, T), 0.1)),
  # 3s. Short cut of #3 for Shorts: click -> warm bell, no page flip. ~1.0 s
  '03s_living_dictionary_short': lambda T=1.0: stereo(
      (pad(type_click() * 0.8, 0.00, T), 0.25),
      (pad(bell(A4, 0.95, warm=4500) * 0.6, 0.10, T), 0.0),
      (pad(bell(E5, 0.9, warm=4500) * 0.3, 0.11, T), 0.1)),
}
if __name__ == '__main__':
    os.makedirs(OUT, exist_ok=True)
    for name, make in logos.items():
        sf.write(os.path.join(OUT, f'{name}_raw.wav'), make(), SR, subtype='PCM_24')
        print(name)
