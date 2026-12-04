# TCP Animation Asset Library

Founder-owned. Everything here is original, code-drawn (0 credits) unless marked AI.
Code entry point: `src/library/index.ts`.

| Asset | Type | Source file | Notes |
|---|---|---|---|
| Protagonist | character rig (SVG) | `src/page001/poc/Protagonist.tsx` | Pose-driven: gaze, blink, squint, brows, mouth, head tilt/offset, shoulder, hair lag, pimple glow |
| Hand | rig (pinch pose) | same | `open` 0–1, rotation, position |
| MicroWorld | environment | `src/page001/poc/MicroWorld.tsx` | Inside a follicle: walls, gland, hair shaft, plug, C. acnes, motes, light rays |
| SkinSection | environment / diagram | `src/page001/SkinSection.tsx` | Cross-section of skin; `squeeze` 0–1 |
| EngraveDefs | textures | same | hatch, hatchX, stipple, cells, halftone, halftoneFine, grain, vignette, soft/softer blur, arrow markers |
| Bathroom + mirror | environment | `src/page001/poc/HookPOC.tsx` | Parallax tiles, window light, gold-rim mirror |
| Circle-wipe macro→micro | transition | same | SVG clipPath circle from the focal point |
| Kinetic title | typography | same | Word-by-word, key word on yellow highlight |
| kf / ease / backOut | motion helpers | `src/library/motion.ts` | Keyframes in seconds |
| End card | template | `src/EndCard.tsx` | |
| Hook plate | image (AI) | `public/page001/hook_plate.png` | Higgsfield job 97ceda51-4b15-4385-b1ae-7b19c7a1a856 |
| Sonic logo | audio | `audio/sonic-logo/master/` | The Living Dictionary (main 1.9 s, short 1.0 s) |
| Narrator | voice spec | `governance/narrator.md` | Sterling |
| FollicleWorld | environment (story-driven) | `src/library/FollicleWorld.tsx` | Props oil / cells / bact / inflame / camY / camS, so each narration line changes the scene |
| BathroomWall, Mirror | environment | `src/library/Bathroom.tsx` | Mirror takes children (character + hand) |
| Label, Headline, Captions, Watermark, Fingertip | editorial UI / rig | `src/library/Editorial.tsx` | Labels follow their targets; captions are one line, mobile-sized |
| Hand v2 | rig | `src/page001/poc/Protagonist.tsx` | Tapered fingers, nails, knuckles, curled fingers, cuff |
| Pimple states | rig | same | `pimpleSize`, `mark` (healing to a flat mark), `pimple2` |
| SkinSection v2 | environment | `src/page001/SkinSection.tsx` | Adds `swell`, `breach`, `escape`, `fill`, `inflame` |
| Music + SFX generator | audio | `audio/music/page001/make_score.py` | Cue times read from the narration timing |
| SignatureWatermark | brand (official asset) | `src/library/BrandAssets.tsx` | Official tcp. signature (paper + Acid Yellow underline) on an Ink contrast plate; 150 px (min 80); top-right at y 200, inside the Shorts safe area |
| TCPEndCard | brand / closing | same | All on Electric Blue (founder reference 3 Dec 2026): "Stay curious." lands centre as narrated, settles to the bottom while the official wordmark (one-colour Acid Yellow, `tcp_wordmark_yellow.png`) wipes in on the sonic logo → "EVERY QUESTION HAS A STORY." types in → yellow divider → TCPSubscribeCTA. Stack sits y 270–1430 (Shorts-safe). Preview: `LIB-TCPEndCard` |
| TCPSubscribeCTA | brand / CTA | same | Acid Yellow pill, Electric Blue "Subscribe" + simple play mark (`icon`: play / c / none), caption "Turn the next page." (`tone`: dark = paper caption on blue, light = blue on paper). Slide-up, one soft press, no text swap (~2.3 s, once per video). Preview: `LIB-TCPSubscribeCTA` |
| Official logo web copies | brand | `public/brand/` | Tightly cropped from `brand/logos/official/`; `tcp_signature_blue/ink.png` are one-colour variants (lettering + underline same colour, per Guidelines p.5) |
| BruiseKit (`src/library/BruiseKit.tsx`) | body / skin | PAGE 002 | Arm rig with colour-staged bruise; RoomWall + Table; VesselWorld (capillary tear, spill, clean-up cells); RBCell; Macrophage; HbCell (haemoglobin to pigments); SkinCloseUp (colour-wave hero); bruiseColor / mix / blob |
