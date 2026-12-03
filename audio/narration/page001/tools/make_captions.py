"""Caption chunks (<= 28 chars, one line) + SRT from narration_timing.json.
Word times inside a phrase are spread by word length (no forced aligner available in the cloud box)."""
import json, re
tm = json.load(open('src/page001/episode/narration_timing.json'))
words = []
for pi, p in enumerate(tm['phrases']):
    ws = p['text'].split(); wt = [len(re.sub(r"[^\w']", '', w)) + 1.6 for w in ws]; tot = sum(wt); t = p['start']
    for w, k in zip(ws, wt):
        d = (p['end'] - p['start']) * k / tot; words.append({'w': w, 'start': round(t, 3), 'end': round(t + d, 3), 'p': pi}); t += d
import math
chunks = []
for pi in range(len(tm['phrases'])):
    pw = [w for w in words if w['p'] == pi]; text = ' '.join(w['w'] for w in pw)
    n = math.ceil(len(text) / 30); target = len(text) / n; cur = []
    for w in pw:
        if cur and len(chunks) < 999 and len(' '.join(x['w'] for x in cur)) >= target * 0.92 and len(pw) - pw.index(w) >= 2:
            chunks.append(cur); cur = []
        cur.append(w)
    chunks.append(cur)
caps = [{'start': c[0]['start'], 'end': c[-1]['end'], 'words': c} for c in chunks]
for a, b in zip(caps, caps[1:]): a['hold'] = round(min(b['start'], a['end'] + 0.6), 3)
caps[-1]['hold'] = caps[-1]['end'] + 0.6
json.dump({'words': words, 'captions': caps}, open('src/page001/episode/captions.json', 'w'), indent=0)
def ts(s): h = int(s // 3600); m = int(s % 3600 // 60); return f"{h:02}:{m:02}:{s % 60:06.3f}".replace('.', ',')
with open('episodes/V01-P001-pop-a-pimple/TCP_P001_PilotDraft_v1.en.srt', 'w') as f:
    for i, c in enumerate(caps, 1):
        f.write(f"{i}\n{ts(c['start'])} --> {ts(c['hold'])}\n{' '.join(w['w'] for w in c['words'])}\n\n")
print(len(caps), 'captions'); [print(c['start'], ' '.join(w['w'] for w in c['words'])) for c in caps]
