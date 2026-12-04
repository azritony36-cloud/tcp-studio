# PAGE 002 — Why Do Bruises Change Colour? (Final v1 preview, 4 Dec 2026)

Pillar: Everyday Why · Release target: Tue 8 Dec 2026, 9 PM MYT (13:00 UTC), after founder QC and publication approval.

## Deliverables
| Item | File |
|---|---|
| Final video (also the preview) | `TCP_P002_Final_v1.mp4`: H.264 1080×1920, 30 fps, 57.1 s, −14.2 LUFS, peak −1.5 dB |
| English subtitles | `TCP_P002_Final_v1.en.srt` (36 cues) |
| Narration | `audio/TCP_P002_narration_final_v1.wav` (scene-break pauses only), `audio/TCP_P002_narration_raw_take1.mp3` |
| Source | `src/page002/episode/Episode.tsx`, new library kit `src/library/BruiseKit.tsx` |

## Narration script V2.0 (founder-approved; read word for word by Sterling, 1 take, 118 words)
One bump. Four colours. What's going on? / You accidentally walk into a table, and suddenly, your skin starts putting on a colour show. / Let's look underneath. / The impact breaks tiny blood vessels, spilling blood into the surrounding tissue. / That's how a bruise begins. / But here's the catch. / Your body is already cleaning up the mess. / As haemoglobin, the protein inside red blood cells, breaks down, different pigments appear. / Purple. Green. Yellow. / Not every bruise follows the same colour sequence, but eventually, as your body clears away the trapped blood, the mark fades. / So that strange little rainbow? / It's a visible reminder of your body's invisible repair work. / Stay curious.

## Scientific claims register
**Result:** all claims are supported, and no script correction is needed. Some source pages could not be opened directly from Claude's network, so they were checked through search results that quote them.

| # | Claim | Verdict | Evidence |
|---|---|---|---|
| C01 | Impact damages small blood vessels | Verified | MedlinePlus *Bruise*: a blow or injury breaks small blood vessels under the skin (S02); S01 |
| C02 | Blood leaks into the surrounding tissue | Verified | MedlinePlus: vessels break open and leak blood under the skin (S02); S01 |
| C03 | Haemoglobin breakdown drives the colour change | Verified | MedlinePlus *Bruise healing*: "The color change is due to the biochemical breakdown of hemoglobin" (S03) |
| C04 | Bruises can look purple, green and yellow while healing | Verified | S03: red → dark blue/purple → violet, green → dark yellow → pale yellow. S01: red/purplish, then brown, green or yellow |
| C05 | The colour progression varies | Verified | S01 describes the colours as variable; timelines differ between people and bruises |
| C06 | Ordinary bruises fade as the body clears the blood | Verified | S02/S03: most bruises last about two weeks, some take months |
| Hook | "One bump. Four colours." | Accurate for the bruise shown | The four colours on screen are red, purple, green and yellow (S03). It is not presented as true of every bruise |

**Picture choices that keep it accurate:**
- The swatch strip shuffles during "Not every bruise…" and reads "ORDER AND TIMING VARY".
- No calendar or day counts on screen, so there is no fixed timeframe and no suggestion that colour can date an injury.
- "Clean-up cells" is shown generically.
- "PIGMENTS" is shown generically.
- Everything is non-graphic: a cartoon starburst, no wounds and no realistic blood.

**Sources:**
- S01 Cleveland Clinic, Bruises (Ecchymosis): https://my.clevelandclinic.org/health/diseases/15235-bruises
- S02 MedlinePlus, Bruise: https://medlineplus.gov/ency/article/007213.htm
- S03 MedlinePlus, Bruise healing: https://medlineplus.gov/ency/presentations/100207_2.htm

## Scene timing breakdown
| Scene | Time (s) | What happens |
|---|---|---|
| 01 The accident | 0.0–3.9 | The arm hits the table at **0.22 s**: starburst, shake and a wince. Title card at 0.45 s. Four colour chips pop with "Four colours". "?!" |
| 02 The curiosity | 3.9–12.1 | The arm lifts and the bruise shimmers through the colours with sparkles. The camera pushes in to the bruise, then a circle wipe goes under the skin |
| 03 The hidden world | 12.1–20.8 | Red cells flow through a capillary. The wall tears on "breaks", cells spill and pool, and the camera pulls back to show the surface tint. Labels: TINY BLOOD VESSEL, LEAKED BLOOD |
| 04 The cleanup | 20.8–31.5 | "CATCH" card with snap-shake and a music stop. Clean-up cells absorb the spilled cells. Lens into one red blood cell: haemoglobin units break apart and turn purple, green and yellow (labels: HAEMOGLOBIN, PIGMENTS) |
| 05 Colour transformation (hero) | 31.5–44.1 | Pigments rise to the skin. The full-screen bruise changes colour in waves on each spoken colour, with chimes. The swatches shuffle and read "ORDER AND TIMING VARY". Specks clear away and the bruise fades |
| 06 The payoff | 44.1–51.6 | Iris back to the room with a faint yellow mark. A small rainbow draws over the arm and the character smiles proudly |
| 07 Official outro | 51.6–57.1 | `TCPEndCard` unchanged, with the sonic logo at 52.9 s and the CTA at 54.2 s |

## Asset manifest
**Ownership:** all visuals, music and SFX are made in code and owned by the founder. The narration voice is Sterling, a Higgsfield preset (ElevenLabs v4 Turbo, job `6446c49f-bf4b-47ac-9af7-c130267e610a`).

- **Music and SFX:** `audio/music/page002/make_score.py` writes `public/page002/music_bed.wav` and `sfx.wav`.
- **Sonic logo:** The Living Dictionary, from the TCP master.
- **New, reusable library kit** (`src/library/BruiseKit.tsx`):
  - Arm rig with a colour-staged bruise
  - RoomWall and Table set
  - VesselWorld (capillary tear, spill, clean-up cells)
  - RBCell and Macrophage
  - HbCell (haemoglobin breaking down into pigments)
  - SkinCloseUp (colour-wave hero)
  - colour helpers
- **Reused:** Protagonist, EngraveDefs, Headline, Label, Captions, SignatureWatermark, TCPEndCard.

## Production cost
| Item | Credits |
|---|---|
| Narration, Sterling, 1 take (quote 2.10, founder-approved) | 2.10 |
| Animation, music, SFX, outro, captions | 0.00 |
| **Total** | **2.10** |

Higgsfield balance: 38.20 → 36.10. No subscriptions, purchases, paid image or video generation, or retakes.

## Final QC checklist
- [x] **Narration matches script V2.0.** Read word for word; only pauses were added, and no speed change.
- [x] **Claims accurately represented.** Colours are illustrative; order and timing are shown as variable; no timeframe.
- [x] **Hook within the first second.** Impact at 0.22 s; no logo before the hook.
- [x] **Dynamic and immersive.** Camera moves throughout and there are four transitions: dive, lens, rise, iris.
- [x] **Colour transformation lands on each spoken colour.**
- [x] **Brand consistent.** Palette, editorial type, grain and vignette, protagonist.
- [x] **Official watermark** on every scene until the outro.
- [x] **Approved outro component**, unchanged.
- [x] **Audio.** Narration dominant; master −14.2 LUFS, peak −1.5 dB.
- [x] **International English spelling** in the captions, SRT and cards.
- [x] **No unapproved spend.**
- [x] **Export spec.** H.264 1080×1920, 30 fps, 57.1 s.
- [ ] **Founder QC.**
