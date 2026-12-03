# PAGE 001: Asset & source register (Pilot Draft V1)

| Asset | Made with | Rights / owner | File |
|---|---|---|---|
| Narration (Sterling, ElevenLabs v4 Turbo preset `dc382508-…`) | Higgsfield, job `7fd7b5f6-4960-46a1-9382-41820090a037`, 2026-12-03 | Higgsfield output, owned by the user, commercial use allowed (terms as of Aug 2026). Non-exclusive preset voice | `audio/TCP_P001_narration_raw_take1.mp3` (raw), `audio/TCP_P001_narration_final_v1.{wav,mp3}` (edited: pauses only, voice untouched, −16 LUFS) |
| Music bed | Synthesised in code (`audio/music/page001/make_score.py`), no samples | Founder-owned, original | `public/page001/music_bed.wav` |
| Sound effects | Synthesised in code (same script) | Founder-owned, original | `public/page001/sfx.wav` |
| Sonic logo, The Living Dictionary | Synthesised in code (`audio/sonic-logo/src/synth.py`) | Founder-owned, original | `public/page001/logo_main.wav` |
| Character, hand, fingers, bathroom, mirror, follicle world, skin cross-section, labels, captions | Code-drawn SVG in Remotion | Founder-owned, original | `src/library/`, `src/page001/` |
| Fonts | DM Serif Display, Inter, IBM Plex Mono | SIL Open Font License | system |
| Remotion | Rendering framework | Remotion licence: free for individuals and companies up to 3 people; check the company licence when the team grows | `package.json` |
| AI image plate (hook_plate.png) | Higgsfield gpt_image_2_6 | Owned by user | **Not used in this draft** |

Script: narration by ChatGPT, approved by the founder. Claims checked in `claims_table.md`.
Disclosure: synthetic narration and AI assistance. Use the platform's AI disclosure when uploading.

## Reproduce
```
python3 audio/narration/page001/tools/edit_narration.py   # pauses + narration_timing.json
python3 audio/narration/page001/tools/make_captions.py    # captions.json + SRT
python3 audio/music/page001/make_score.py                 # music bed + SFX
npx remotion render src/index.ts P001-Episode out.mp4 --browser-executable=/opt/pw-browsers/chromium
ffmpeg -i out.mp4 -c:v copy -af loudnorm=I=-14:TP=-1.5:LRA=11 -c:a aac -b:a 192k TCP_P001_PilotDraft_v1.mp4
```
