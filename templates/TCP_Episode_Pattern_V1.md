# TCP Episode Pattern V1 (house pattern, founder-approved 2026-12-03; final edit approved 2026-12-03)

Reference episode: `episodes/V01-P001-pop-a-pimple/TCP_P001_Final_v1.mp4` (**founder-approved final**; source `src/page001/episode/Episode.tsx`). Use this pattern for every new episode unless the founder says otherwise.
Rule: **Entertainment first. Education through storytelling. Accuracy always.** About 70% character-led animated story, 30% simplified science.

## Story shape (45–60 s, 9:16)
| Beat | Approx. time | What happens on screen | P001 example |
|---|---|---|---|
| 1. Hook | 0–4 s | Character in a relatable everyday moment. Headline card with kicker `VOL. xx · PAGE xxx` and one key word on yellow, from 0.15 s. Narration starts at about 0.3 s with a question | Mirror, just popped, "did you really get rid of it?" |
| 2. Dive | 4–6 s | Camera pushes into the focal point, then a circle wipe into the hidden world | Dive into the pimple |
| 3. Hidden world | 6–16 s | Story-driven micro scene. **Each narration line changes the state** (build up, then spread). Labels appear when their word is spoken | Follicle: clean → oil + dead cells → plug → bacteria → inflammation |
| 4. Pull back | ~15–17 s | Shrinking lens back to a wider diagram (cross-section) | Lens into the skin cross-section, swelling bump |
| 5. Action | 17–22 s | The thing people do, shown in the diagram | Fingers squeeze, some contents escape |
| 6. Twist | ~22 s | "But here's the catch": music drops, big headline, camera snap and shake | |
| 7. Consequence | 24–33 s | What really happens, plus a risk/fact card whose rows appear with their words | Pushed deeper, wall can break, risk list |
| 8. Back to the character | 33–44 s | Time-lapse (calendar card) and outcome, then the "next time" choice acted out with anticipation, hesitation and decision | Mark remains; new spot; hand stops; relief |
| 9. Sign-off / outro | last ~5 s | Cut to `TCPEndCard` about 0.15 s before "Stay curious." is spoken (`turnAt` = end of that line + 0.1 s, `ctaAt` = end + 1.45 s). Sonic logo at `turnAt`. Episode length stays the same: the outro is not added on top | "Stay curious." centre → settles down; yellow wordmark + tagline + Subscribe CTA |

## Look (Modern Vintage Editorial Cartoon)
- **Palette:** paper #F8F5ED, ink #171717, blue #2639ED, yellow #F4FF52.
- **Fonts:** DM Serif Display for headlines, Inter 800 for captions, IBM Plex Mono for labels and FIG tags.
- **Texture:** halftone and hatching (`EngraveDefs`), paper grain plus vignette over every frame, cast shadows and rim light.
- **Labels:** mono caps on a paper box with an ink border, and a leader line to a yellow dot on the target. Keep them inside y 360–1260, never in the bottom UI zone.
- **Layout and safe zones:**
  - FIG tag at the top left (y 226); `tcp.` watermark at the top right (y 200).
  - Headline cards and risk/calendar cards at top 330. Captions one line at y 1330, left 60 / right 160.
  - Nothing important below y 1560 or right of x 920.
- **Medical content stays non-graphic:** no blood, no realistic pus or wounds.

## Branding (locked, founder-approved on PAGE 001 final)
Use `src/library/BrandAssets.tsx` only. Never recreate a logo with text; only the official files in `public/brand/` (from `brand/logos/official/`).
- **Watermark:** `<SignatureWatermark />`: official tcp. signature (V2, yellow underline) on an Ink plate, 150 px wide, top 200, right 64. Shown on every scene until the outro. Keep top-band headlines at y ≥ 330 so they clear it.
- **Outro `TCPEndCard`**, all on Electric Blue, top to bottom:
  - official wordmark in one-colour Acid Yellow (`tcp_wordmark_yellow.png`, 640 px)
  - "EVERY QUESTION HAS A STORY."
  - `TCPSubscribeCTA`: yellow pill, blue "Subscribe" with a play mark, then "Turn the next page."
  - a thin yellow divider
  - "Stay curious." in yellow

  The stack sits at y 270–1430.
- **CTA:** once per video, about 2.3 s, slide-up plus one soft press. No bell, no red YouTube animation, no bouncing, no text swap.
- Music bed fades out under the outro; sonic logo `logo_main.wav` at `turnAt`.

## Motion
- Keyframes in seconds with `kf()`; `backOut` for pops and expressions; bezier (0.5, 0, 0.35, 1) for the camera.
- Acting uses anticipation, then overshoot, then settle. Hair lags the head. Background tiles parallax at 0.75.
- No shot holds still: idle motion everywhere, and the micro world changes with each line.

## Audio
- **Narrator:** Sterling, per `governance/narrator.md`. One take after a quote and founder approval.
- **Edit:** add pauses at scene breaks only, never change the voice. Use `audio/narration/<page>/tools/edit_narration.py`, which writes `narration_timing.json`.
- **Score:**
  - Music and SFX are synthesised in code; adapt `audio/music/page001/make_score.py` with new cue times. Founder-owned, no licences.
  - Music sits around −30 LUFS, SFX around −27, narration −16.
  - Music stops on the twist. Final master: −14 LUFS, true peak −1.5.
- **Sonic logo:** main version on the end card, after "Stay curious."

## Pipeline (per episode)
1. ChatGPT writes the story; the founder approves it. Save it as `episodes/<id>/script.md`.
2. Claude checks every claim against dermatology or other authoritative sources and writes `claims_table.md`. Flag problems before any change.
3. Quote the narration cost, get founder approval, generate, then run `edit_narration.py` and `make_captions.py` (captions JSON + SRT).
4. Build `src/<page>/episode/Episode.tsx` from the library (`src/library/`). Reuse the rigs, environments, Label/Headline/Captions and FollicleWorld-style state-driven scenes.
5. Render a contact sheet of stills (about 18 frames, plus the outro frames), fix issues. Then render natively at 1080×1920, 30 fps: `npx remotion render <Comp> raw.mp4 --codec=h264 --crf=16 --browser-executable=/opt/pw-browsers/chromium`. Master with ffmpeg `loudnorm=I=-14:TP=-1.5:LRA=11`, AAC 192k, `+faststart`. Check with ffprobe.
6. Write the publishing kit in `publishing/episodes/<PAGE>.json` per `brand/TCP_Editorial_Publishing_Guidelines_V1.md` and run `tcp_publish.py plan`.
7. Deliver the MP4, final narration, SRT, source, `asset_and_source_register.md` and `production_cost.md`. Commit, push and send to the founder. Never publish.

## Budget
- Code-made by default (0 credits). Paid AI only with a quote and founder approval.
- P001 actual: 7.30 credits, including one-off auditions. A normal episode should cost about 2 credits for narration only.
