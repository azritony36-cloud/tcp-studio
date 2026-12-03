# TCP Studio toolkit

Install or restore everything with `bash setup.sh` (skips what is already installed).

## Skills (`.claude/skills/`, load automatically when Claude Code opens this folder)
| Skill(s) | Use for TCP |
|---|---|
| `remotion-*` (14) | Build title cards, end cards, captions, motion-graphic scenes and full edits as code; render to 1080×1920 MP4 |
| `hyperframes`, `hyperframes-cli`, `hyperframes-registry`, `media-use`, `reverse-any-video`, `style-sampling`, `slideshow`, `remotion-to-hyperframes`, `figma` (HeyGen, 9) | HTML/CSS/GSAP → MP4 videos built for agents; registry blocks, beat detection, captions, cloning a reference video's structure |
| `gsap-*` (GreenSock, 8) | Official GSAP skills: core, timeline, plugins, utils, React, frameworks, performance, ScrollTrigger |
| `motion-design` | Timing, easing, Disney's 12 principles for every animated beat |
| `motion-*` (ai-kit, 7) | CSS springs, transition previews, motion performance audits (for web/Motion library) |
| `anatomy` | Isometric "how it works" machine figures — great for **Everyday Why** |
| `anatomy-reveal` | Exploded-view object + 9:16 reveal MP4 |
| `hairline-create`, `hairline-adopt` | Interactive line figures from an idea or an SVG |
| `motion-prompt-library` | 5 libraries of proven Claude video prompts (createmotion.io, scenes.design, motion-graphics.org, Codearia, awesome-opus-5.5 — last one bundled offline) for reference before writing motion prompts |
| `scenario-blender-*` (15) | Blender modelling, rigging, lighting, previs/storyboard, export — for 3D scenes (e.g. **Inside Your Body** organs) |

## Libraries and tools
| Area | Installed | Where |
|---|---|---|
| Video engine | Remotion 4 + captions, media-utils, lottie | `package.json` · `src/` (TCP end card example) |
| Motion | GSAP 3.15, Anime.js, Lottie-web | npm |
| HTML video engine | HyperFrames CLI 0.10.10 (`npx hyperframes`) · TCP title card template in `hyperframes/title-card/` | npm (dev) |
| Explainers | Manim | `.venv` |
| 3D | Three.js, UIKit, GaussianSplats3D, three.quarks, Tweakpane, R3F + Rapier + postprocessing | npm |
| 3D app | Blender 5.2.5 LTS (headless; render with **Cycles** — EEVEE needs a GPU). Alembic and MaterialX import/export are built in. | `/usr/local/bin/blender` |
| Materials | MaterialX (Python) | `.venv` |
| Simulation | NVIDIA Warp (CPU mode here), Origami Simulator (browser app) | `.venv` · `tools/OrigamiSimulator` |
| Shaders / VFX | Curtains.js, VFX-JS, react-postprocessing | npm |
| AI generation | ComfyUI (CPU, no models yet) | `tools/ComfyUI` (own `.venv`) |
| Audio | librosa, Essentia, WhisperX, WaveSurfer.js | `.venv` · npm |
| SFX library | Openverse API (`https://api.openverse.org/v1/audio/?q=...`) — check each result's licence and credit it | web API |
| Pipeline | OpenTimelineIO, FFmpeg 6.1 | `.venv` · system |
| Brand fonts | DM Serif Display, Inter, IBM Plex Mono (`@fontsource/*`) | npm |

## Commands
- HyperFrames render (from a composition folder): `HYPERFRAMES_NO_TELEMETRY=1 npx hyperframes render -o out.mp4` · new project: `npx hyperframes init <name> --non-interactive --resolution=portrait`
  - cdn.jsdelivr.net is blocked in the cloud environment: load GSAP and fonts from local files (see `hyperframes/title-card/vendor` and `fonts`).
  - `media-use` and `hyperframes share` can use HeyGen paid services: only with the producer's approval.
- Remotion preview: `npx remotion studio src/index.ts`
- Remotion render: `npx remotion render src/index.ts EndCard out/endcard.mp4 --browser-executable=/opt/pw-browsers/chromium` (drop the flag on your own computer)
- Manim: `.venv/bin/manim -qh scene.py SceneName`
- Blender: `blender --background --factory-startup --python script.py`
- Word-level captions: `.venv/bin/whisperx audio.wav --model small --language en --compute_type int8 --output_format srt`
- ComfyUI: `cd tools/ComfyUI && .venv/bin/python main.py --cpu`

## Not installed here (desktop apps — install on your own computer)
- **Glaxnimate** (vector animation), **LMMS** (music), **OBS Studio** (screen capture): GUI apps with no use in a headless cloud container.

## Known limits in the cloud container
- No GPU: ComfyUI, WhisperX, Warp and Blender run on CPU (slow for big jobs). Heavy AI generation → use Higgsfield.
- Model downloads (WhisperX, ComfyUI) come from Hugging Face, which this environment's network does not allow yet.
