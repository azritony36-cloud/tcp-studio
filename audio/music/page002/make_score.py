"""PAGE 002 music bed + sound effects, 100% synthesised in code (no samples, no licences needed:
the founder owns them outright). Cue times follow src/page002/episode/narration_timing.json.
Run from the repo root: python3 audio/music/page002/make_score.py"""
import json, numpy as np, soundfile as sf, scipy.signal as ss
SR = 48000; rng = np.random.default_rng(11)
TOTAL = 57.0
tm = json.load(open('src/page002/episode/narration_timing.json'))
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
BPM = 100; beat = 60/BPM; bar = 4*beat
playful = [[60,64,67],[57,60,64],[53,57,60],[55,59,62]]       # C Am F G
deep    = [[57,60,64],[53,57,60],[50,53,57],[52,55,59]]       # Am F Dm Em (inside the body)
clean   = [[53,57,60],[60,64,67],[55,59,62],[60,64,67]]       # F C G C (repair)
CATCH = P[10]
E = [p['end'] for p in tm['phrases']]
def section(chords, a, b, arp=True, gain=1.0, density=0.8):
    k = 0; x = a
    while x < b - 0.05:
        ch = chords[k % 4]; d = min(bar, b - x)
        place(mus, padchord(ch, d + 0.3), x, 0.55*gain)
        place(mus, pluck(hz(ch[0]-24), 1.6)*0.5, x, gain)
        if arp:
            for j, m in enumerate([ch[0]+12, ch[2]+12, ch[1]+12, ch[2]+12, ch[0]+24, ch[2]+12]):
                at = x + j*beat*0.66
                if at < b - 0.1 and rng.random() < density: place(mus, pluck(hz(m)), at, 0.3*gain)
        x += bar; k += 1
section(playful, 0.0, P[6] + 0.6)
section(deep, P[6] + 0.6, CATCH - 0.15, gain=0.75, density=0.45)
section(clean, CATCH + 0.9, P[15] - 0.3, gain=0.8, density=0.7)
section(clean, P[15] - 0.3, P[22] - 0.4, gain=0.85, density=0.5)
section(playful, P[22] - 0.4, TOTAL - 1.0, gain=0.9)
fade = np.ones_like(mus); n = int(3.0*SR); fade[-n:] = np.linspace(1, 0, n); mus *= fade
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

def chime(f, d=1.4):            # glassy colour chime
    tt = t(d); return sum(a*np.sin(2*np.pi*f*r*tt)*np.exp(-tt/(d*0.35/r**0.5)) for r, a in ((1,1),(2.76,.35),(5.4,.15)))*np.minimum(1, tt/0.004)
def knock(d=0.25):             # wood table knock
    tt = t(d); return bp(rng.standard_normal(len(tt)), 300, 1800)*np.exp(-tt/0.03) + 0.8*np.sin(2*np.pi*180*tt)*np.exp(-tt/0.05)
def shimmer(d=1.0):
    tt = t(d); return hp(rng.standard_normal(len(tt)), 6000)*np.sin(np.pi*tt/d)**2*0.5
place(sfx, thump(), 0.22, 0.8); place(sfx, knock(), 0.22, 0.6)          # the bump
for k in range(4): place(sfx, plip(700 + 160*k), P[1] + 0.05 + k*0.2, 0.35)   # four colours flash
place(sfx, bubble(420, 0.2), P[2] + 0.15, 0.3)                             # "?!"
place(sfx, shimmer(1.4), P[5] + 1.0, 0.5)                                  # colour show
place(sfx, whoosh(1.5), P[6] + 0.45, 0.6)                                  # dive under the skin
for k in range(5): place(sfx, bubble(300 + 40*k, 0.15), P[7] - 0.9 + k*0.3, 0.08)  # blood flow
place(sfx, thump(0.4), P[7] + 0.55, 0.6); place(sfx, tick(), P[7] + 0.6, 0.4)  # vessel breaks
for k in range(9): place(sfx, bubble(260 + 25*k, 0.14), P[8] + 0.1 + k*0.22, 0.12) # spilling
place(sfx, stopbell(), CATCH, 0.5)                                         # the catch
for k in range(8): place(sfx, bubble(520 + 30*(k%3), 0.1), P[11] + 0.3 + k*0.26, 0.12)  # clean-up crew
place(sfx, whoosh(0.9), P[12] - 0.5, 0.35)                                 # zoom into a red blood cell
for k in range(6): place(sfx, tick(), P[13] + 1.6 + k*0.11, 0.25)          # haemoglobin breaks down
place(sfx, shimmer(1.2), P[14], 0.6)                                       # pigments appear
place(sfx, whoosh(1.0), P[14] + 1.0, 0.4)                                  # rise to the surface
for k, m in enumerate((64, 67, 71)): place(sfx, chime(hz(m + 12)), P[15 + k] - 0.05, 0.45); place(sfx, whoosh(0.8), P[15 + k] - 0.35, 0.2)
for k in range(3): place(sfx, flip(0.25), P[18] + 0.9 + k*0.3, 0.3)       # swatches shuffle
place(sfx, shimmer(2.2), P[20] + 0.2, 0.45)                                # clearing away
place(sfx, whoosh(1.2, up=False), P[21] + 1.0, 0.4)                        # back to the person
place(sfx, chime(hz(79)), P[23] + 2.3, 0.35); place(sfx, chime(hz(84)), P[23] + 2.5, 0.25)  # payoff
sfx = lp(sfx, 12000, 2)

def lufs_norm(x, target):
    import pyloudnorm as pyln
    m = pyln.Meter(SR); l = m.integrated_loudness(x); return x * 10 ** ((target - l) / 20)
try:
    mus = lufs_norm(mus, -30); sfx = lufs_norm(sfx, -27)
except ImportError:
    mus = mus / np.max(np.abs(mus)) * 0.12; sfx = sfx / np.max(np.abs(sfx)) * 0.35
for name, x in (('music_bed', mus), ('sfx', sfx)):
    sf.write(f'public/page002/{name}.wav', np.stack([x, x], 1).astype(np.float32), SR)
print('ok', np.max(np.abs(mus)), np.max(np.abs(sfx)))
