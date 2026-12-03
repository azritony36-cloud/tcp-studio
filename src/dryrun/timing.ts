// Phrase timings for the Sterling reference take (audition_X.wav), measured with
// ffmpeg silencedetect (-38 dB, 0.18 s). Word times inside a phrase are spread by
// word length: good enough for a dry run. PAGE 001 needs real word alignment.
export const NARRATION_OFFSET = 0.3; // seconds of room tone before the first word

export type Phrase = { text: string; start: number; end: number; key?: string };

export const PHRASES: Phrase[] = [
  { text: 'Have you ever wondered how many secrets are hiding in the ordinary things around you?', start: 0.0, end: 4.34, key: 'secrets' },
  { text: 'A tiny detail.', start: 5.15, end: 6.24, key: 'tiny' },
  { text: 'A strange question.', start: 6.78, end: 7.88, key: 'question.' },
  { text: 'Something you’ve seen a thousand times,', start: 8.49, end: 10.47, key: 'thousand' },
  { text: 'but never really understood.', start: 10.74, end: 12.18, key: 'understood.' },
  { text: 'Look a little closer,', start: 12.97, end: 13.98, key: 'closer,' },
  { text: 'and suddenly,', start: 14.33, end: 15.04, key: 'suddenly,' },
  { text: 'the ordinary becomes extraordinary.', start: 15.34, end: 17.67, key: 'extraordinary.' },
  { text: 'That’s what curiosity does.', start: 18.37, end: 20.03, key: 'curiosity' },
  { text: 'This is', start: 20.68, end: 21.11 },
  { text: 'The Curious Page.', start: 21.33, end: 22.67, key: 'Curious' },
  { text: 'Every question has a story.', start: 23.22, end: 24.95, key: 'story.' },
  { text: 'Turn the next page.', start: 25.56, end: 26.58, key: 'page.' },
  { text: 'Stay curious.', start: 27.03, end: 28.0, key: 'curious.' },
];

export type Word = { w: string; start: number; end: number; key: boolean };

export const WORDS: Word[] = PHRASES.flatMap((p) => {
  const ws = p.text.split(' ');
  const weights = ws.map((w) => w.replace(/[^\w’']/g, '').length + 1.5);
  const total = weights.reduce((a, b) => a + b, 0);
  let t = p.start;
  return ws.map((w, i) => {
    const d = ((p.end - p.start) * weights[i]) / total;
    const out = { w, start: t + NARRATION_OFFSET, end: t + d + NARRATION_OFFSET, key: w === p.key };
    t += d;
    return out;
  });
});

// Caption groups: a phrase, split into lines of at most ~28 characters (max 2 lines).
export const CAPTION_GROUPS = PHRASES.map((p) => ({
  start: p.start + NARRATION_OFFSET,
  end: p.end + NARRATION_OFFSET,
  words: WORDS.filter((w) => w.start >= p.start + NARRATION_OFFSET - 1e-6 && w.start < p.end + NARRATION_OFFSET),
}));

// Scene boundaries (seconds, absolute)
const o = NARRATION_OFFSET;
export const SCENES = {
  hook: [0, 4.9 + o],
  details: [4.9 + o, 12.6 + o],
  closer: [12.6 + o, 18.1 + o],
  curiosity: [18.1 + o, 20.4 + o],
  dictionary: [20.4 + o, 23.0 + o],
  story: [23.0 + o, 25.3 + o],
  turn: [25.3 + o, 28.6],
  end: [28.6, 31.0],
} as const;
export const TOTAL_SECONDS = 31.0;
