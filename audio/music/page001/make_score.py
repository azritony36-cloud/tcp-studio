"""PAGE 001 music bed + sound effects, 100% synthesised in code (no samples, no licences needed:
the founder owns them outright). Cue times follow src/page001/episode/narration_timing.json.
Run from the repo root: python3 audio/music/page001/make_score.py"""
import json, numpy as np, soundfile as sf, scipy.signal as ss
SR = 48000; rng = np.random.default_rng(11)
TOTAL = 50.0
tm = json.load(open('src/page001/episode/narration_timing.json'))
P = [p['start'] for p in tm['phrases']]
def t(d): return np.arange(int(d * SR)) / SR
def lp(x, f, o=4): return ss.sosfilt(ss.butter(o, f, 'low', fs=SR, output='sos'), x)
def hp(x, f, o=4): return ss.sosfilt(ss.butter(o, f, 'high', fs=SR, output='sos'), x)
def bp(x, a, b, o=4): return ss.sosfilt(ss.butter(o, [a, b], 'band', fs=SR, output='sos'), x)
def place(buf, x, at, g=1.0):
    i = int(at * SR); n = min(len(x), len(buf) - i)
    if n > 0: buf[i:i + n] += x[:n] * g
hz = lambda m: 440 * 2 ** ((m - 69) / 12)

def pluck(f, d=0.9):          # soft marimba/kalimba-like note
    tt = t(d); y = np.sin(2*np.pi*f*tt)*np.exp(-tt/0.28) + 0.35*np.sin(2*np.pi*f*4*tt)*np.exp(-tt/0.05) + 0.15*np.sin(2*np.pi*f*2*tt)*np.exp(-tt/0.15)
    return y * np.minimum(1, tt / 0.003)
def padchord(notes, d):       # warm detuned pad
    tt = t(d); y = sum(np.sin(2*np.pi*hz(m)*(1+dt)*tt) for m in notes for dt in (-0.003, 0, 0.004))
    env = np.minimum(1, tt/0.6) * np.minimum(1, (d-tt)/0.6)
    return lp(y, 1800, 2) * env / (3*len(notes))

# ---------------- music ----------------
mus = np.zeros(int(TOTAL*SR))
BPM = 96; beat = 60/BPM; bar = 4*beat
bright = [[62,66,69],[59,62,66],[55,59,62],[57,61,64]]        # D Bm G A
dark   = [[59,62,66],[55,59,62],[52,55,59],[54,58,61]]        # Bm G Em F#
warm   = [[55,59,62],[62,66,69],[57,61,64],[62,66,69]]        # G D A D
CATCH = P[8]                     # "But here's the catch."
def section(chords, a, b, arp=True, gain=1.0):
    k = 0; x = a
    while x < b - 0.05:
        ch = chords[k % 4]; d = min(bar, b - x)
        place(mus, padchord(ch, d + 0.3), x, 0.55*gain)
        place(mus, pluck(hz(ch[0]-24), 1.6)*0.5, x, gain)                       # bass
        if arp:
            for j, m in enumerate([ch[0]+12, ch[2]+12, ch[1]+12, ch[2]+12, ch[0]+24, ch[2]+12]):
                at = x + j*beat*0.66
                if at < b - 0.1 and rng.random() > 0.2: place(mus, pluck(hz(m)), at, 0.32*gain)
        x += bar; k += 1
section(bright, 0.0, CATCH - 0.15)
section(dark, CATCH + 0.9, P[11] - 0.2, arp=True, gain=0.8)
section(warm, P[11] - 0.2, TOTAL - 1.0, gain=0.9)
fade = np.ones_like(mus); n = int(2.5*SR); fade[-n:] = np.linspace(1, 0, n); mus *= fade
mus = lp(mus, 6000, 2)

# ---------------- sound effects ----------------
sfx = np.zeros(int(TOTAL*SR))
def plip(f0=900, d=0.14):       # cartoon "pop" (non-graphic): pitch-drop sine blip
    tt = t(d); return np.sin(2*np.pi*np.cumsum(f0*np.exp(-tt/0.04)+220)/SR) * np.exp(-tt/0.04)
def whoosh(d=1.2, up=True):
    tt = t(d); n = rng.standard_normal(len(tt)); env = np.sin(np.pi*tt/d)**2
    out = np.zeros_like(tt); seg = int(0.05*SR)
    for i in range(0, len(tt), seg):            # moving band-pass sweep
        fr = i/len(tt); c = 300 + 2500*(fr if up else 1-fr)
        out[i:i+seg] = bp(n[max(0,i-2000):i+seg], c*0.6, c*1.6)[-len(out[i:i+seg]):]
    return out*env
def bubble(f=500, d=0.12):
    tt = t(d); return np.sin(2*np.pi*np.cumsum(f*(1+tt*8))/SR)*np.exp(-tt/0.03)*np.minimum(1, tt/0.005)
def thump(d=0.35):
    tt = t(d); return np.sin(2*np.pi*np.cumsum(70+60*np.exp(-tt/0.05))/SR)*np.exp(-tt/0.12)
def flip(d=0.35):
    tt = t(d); n = rng.standard_normal(len(tt)); return bp(n, 1500, 6500)*np.sin(np.pi*tt/d)**1.5*(0.6+0.4*np.abs(np.sin(np.pi*5*tt/d)))
def tick(d=0.06):
    tt = t(d); return bp(rng.standard_normal(len(tt)), 2000, 8000)*np.exp(-tt/0.006)
def stopbell(f=hz(47), d=1.6):
    tt = t(d); return sum(a*np.sin(2*np.pi*f*r*tt)*np.exp(-tt/(d*0.3*k)) for r,a,k in ((1,1,1),(2,.4,.6),(3.01,.2,.4)))

place(sfx, plip(), 0.05, 0.5)                                    # it just popped
for i, w in enumerate(range(5)): place(sfx, tick(), 2.2 + i*0.16, 0.18)   # title words land
place(sfx, whoosh(1.4), P[2] + 0.4, 0.55)                         # dive beneath the skin
for k in range(7): place(sfx, bubble(380 + 60*k), P[4] + 0.2 + k*0.28, 0.16)   # oil and cells pile up
for k in range(6): place(sfx, bubble(900 + 90*k, 0.08), P[5] + 0.3 + k*0.35, 0.1)  # bacteria multiplying
place(sfx, thump(), P[6] + 0.3, 0.6); place(sfx, thump(), P[6] + 0.9, 0.45)      # the squeeze
place(sfx, plip(700), P[7] + 0.4, 0.4)                            # some contents escape
place(sfx, stopbell(), CATCH, 0.5)                                # the catch: music stops
place(sfx, whoosh(1.6, up=False), P[9] + 0.6, 0.5)                # pushed deeper
for k in range(4): place(sfx, flip(), P[11] + 1.2 + k*0.45, 0.35) # time passes (calendar pages)
place(sfx, thump(0.25), P[13] + 0.1, 0.4)                         # resist: hand stops
sfx = lp(sfx, 12000, 2)

def lufs_norm(x, target):
    import pyloudnorm as pyln
    m = pyln.Meter(SR); l = m.integrated_loudness(x); return x * 10 ** ((target - l) / 20)
try:
    mus = lufs_norm(mus, -30); sfx = lufs_norm(sfx, -27)
except ImportError:
    mus = mus / np.max(np.abs(mus)) * 0.12; sfx = sfx / np.max(np.abs(sfx)) * 0.35
for name, x in (('music_bed', mus), ('sfx', sfx)):
    sf.write(f'public/page001/{name}.wav', np.stack([x, x], 1).astype(np.float32), SR)
print('ok', np.max(np.abs(mus)), np.max(np.abs(sfx)))
