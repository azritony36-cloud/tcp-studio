"""Build PAGE 001 narration edit: add breathing pauses at scene breaks (voice untouched),
and write phrase timings for Remotion. Inputs: public/page001/narration.wav (Sterling take 1, -16 LUFS)."""
import json, subprocess, re, numpy as np, soundfile as sf
SRC = 'public/page001/narration.wav'
out = subprocess.run(['ffmpeg', '-i', SRC, '-af', 'silencedetect=noise=-40dB:d=0.18', '-f', 'null', '-'], capture_output=True, text=True).stderr
starts = [float(x) for x in re.findall(r'silence_start: ([\d.]+)', out)]
ends = [float(x) for x in re.findall(r'silence_end: ([\d.]+)', out)]
PHRASES = ["You just popped a pimple.", "But did you really get rid of it?", "Let's go beneath your skin.",
  "It starts with a tiny hair follicle,", "clogged with oil and dead skin cells.",
  "Bacteria and inflammation can turn that blockage into a swollen bump.", "Then comes the squeeze.",
  "Some of its contents escape.", "But here's the catch.", "That pressure can push some of the material even deeper into your skin.",
  "Making inflammation worse and increasing the risk of infection or scarring.",
  "That tiny bump you wanted gone could leave a mark long after it heals.", "So next time,", "resist the squeeze.",
  "Sometimes,", "doing less is better.", "Stay curious."]
# speech spans: [prev silence_end, next silence_start]
a, sr = sf.read(SRC)
nz = np.where(np.abs(a if a.ndim == 1 else a.mean(1)) > 10 ** (-40 / 20))[0]
first = nz[0] / sr
spans = [(first if i == 0 else ends[i - 1], starts[i]) for i in range(len(PHRASES))]
assert len(starts) >= len(PHRASES), (len(starts), len(PHRASES))
EXTRA = {2: 0.9, 5: 0.8, 6: 0.35, 7: 0.3, 8: 0.5, 10: 0.4, 11: 0.75, 13: 0.3, 15: 0.6}   # extra pause AFTER phrase index
LEAD = 0.25
cuts = [0.0] + [(starts[i] + ends[i]) / 2 for i in range(len(PHRASES) - 1)] + [len(a) / sr]
pieces, timeline, shift = [np.zeros((int(LEAD * sr),) + a.shape[1:])], [], LEAD
for i, ph in enumerate(PHRASES):
    s0, s1 = int(cuts[i] * sr), int(cuts[i + 1] * sr)
    pieces.append(a[s0:s1])
    timeline.append({'text': ph, 'start': round(float(spans[i][0]) + shift, 3), 'end': round(spans[i][1] + shift, 3)})
    if i in EXTRA:
        pieces.append(np.zeros((int(EXTRA[i] * sr),) + a.shape[1:])); shift += EXTRA[i]
y = np.concatenate(pieces)
sf.write('public/page001/narration_edit.wav', y, sr)
json.dump({'duration': round(len(y) / sr, 3), 'phrases': timeline}, open('src/page001/episode/narration_timing.json', 'w'), indent=1)
print(len(y) / sr); [print(p) for p in timeline]
