"""PAGE 002 narration edit: breathing pauses at scene breaks only (voice untouched) + phrase timings.
Input: public/page002/narration.wav (Sterling take 1, -16 LUFS). Speech spans from silencedetect (-40 dB, 0.18 s),
phrase 13/14 split checked at -35 dB."""
import json, numpy as np, soundfile as sf
SRC = 'public/page002/narration.wav'
P = [("One bump.",0.0,0.835),("Four colours.",1.245,2.133),("What's going on?",2.46,3.231),
 ("You accidentally walk into a table,",3.885,5.84),("and suddenly,",6.076,6.794),("your skin starts putting on a colour show.",7.061,9.134),
 ("Let's look underneath.",9.754,10.711),("The impact breaks tiny blood vessels,",11.4,13.583),("spilling blood into the surrounding tissue.",13.818,15.974),
 ("That's how a bruise begins.",16.523,17.987),("But here's the catch.",18.598,19.516),("Your body is already cleaning up the mess.",20.042,22.192),
 ("As haemoglobin,",22.814,23.761),("the protein inside red blood cells, breaks down,",24.023,26.754),("different pigments appear.",27.118,28.345),
 ("Purple.",28.981,29.419),("Green.",29.868,30.326),("Yellow.",30.672,31.131),
 ("Not every bruise follows the same colour sequence,",31.774,34.313),("but eventually,",34.642,35.374),("as your body clears away the trapped blood,",35.58,37.735),
 ("the mark fades.",38.031,39.033),("So that strange little rainbow?",39.681,41.347),("It's a visible reminder of your body's invisible repair work.",41.905,45.367),
 ("Stay curious.",45.981,46.97)]
EXTRA = {2:0.3, 5:0.6, 6:0.8, 9:0.4, 10:0.4, 11:0.3, 14:0.4, 15:0.35, 16:0.35, 17:0.6, 21:0.6, 23:0.5}
LEAD = 0.2
a, sr = sf.read(SRC)
starts = [p[1] for p in P]; ends = [p[2] for p in P]
cuts = [0.0] + [(ends[i] + starts[i+1]) / 2 for i in range(len(P)-1)] + [len(a)/sr]
pieces, tl, shift = [np.zeros(int(LEAD*sr))], [], LEAD
for i, (txt, s, e) in enumerate(P):
    pieces.append(a[int(cuts[i]*sr):int(cuts[i+1]*sr)])
    tl.append({'text': txt, 'start': round(s+shift, 3), 'end': round(e+shift, 3)})
    if i in EXTRA:
        pieces.append(np.zeros(int(EXTRA[i]*sr))); shift += EXTRA[i]
y = np.concatenate(pieces)
sf.write('public/page002/narration_edit.wav', y, sr)
json.dump({'duration': round(len(y)/sr, 3), 'phrases': tl}, open('src/page002/episode/narration_timing.json', 'w'), indent=1)
print(round(len(y)/sr, 2)); [print(i, p['start'], p['end'], p['text']) for i, p in enumerate(tl)]
