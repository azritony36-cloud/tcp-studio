# TCP R&D — Cinematic Curiosity Engine

**Internal development, non-production.** Branch `rnd/cinematic-curiosity-engine` only. Don't merge into `main` without founder approval. Nothing here may be published on official TCP channels.

**Founder:** owner and final approval · **ChatGPT:** creative and research direction · **Claude:** technical development and execution (task lead for this code).

Start with: [`documentation/HANDOVER_RnD_Cycle01.md`](documentation/HANDOVER_RnD_Cycle01.md).

## Layout
| Folder | Contents |
|---|---|
| `capability-audit/` | Phase 01 audit: scripts, raw results, `CAPABILITY_AUDIT.md` |
| `characters/protagonist/` | Protagonist 3D v0.1: build script (source of truth), rig API, sheet renderers, `build/` (.blend + .glb) |
| `environments/` | Procedural props + sets (`tcp_props.py`) |
| `materials/` | Look-dev, lighting, render settings (`tcp_lookdev.py`) |
| `motion/` | Motion library (`tcp_motion.py`), movement demo shot (`demo_movement.py`, `build/` baked .blend) |
| `cameras/` | (camera rigs live in shot scripts for now: see `tcp_motion.Timeline`) |
| `anatomy/`, `effects/` | Planned (Experiment 002) |
| `renderer/` | Blender frame renderer + isolated `@remotion/three` sandbox (`remotion-three/`, own package.json) |
| `benchmarks/` | Measured timings and cost model |
| `evaluation/` | Scorecard (preliminary self-assessment, for ChatGPT and founder review) |
| `outputs/` | Preview MP4s and sheets |
| `documentation/` | Character spec, asset/licence register, handover |

Master skill: `.claude/skills/tcp-cinematic-3d-engine/SKILL.md`.

## Reproduce everything (cloud container)
```bash
bash setup.sh                                                       # Blender 5.2.5 + npm deps
cd research-and-development/cinematic-curiosity-engine
export VK_ICD_FILENAMES=/opt/lavapipe/lvp_icd.json; unset VK_DRIVER_FILES
# audit
(cd capability-audit && TRY_EEVEE=1 blender -b --factory-startup --gpu-backend vulkan --python blender_audit.py -- ./results)
# character (about 1 s) + sheets
blender -b --factory-startup --python characters/protagonist/build_protagonist.py -- characters/protagonist/build
blender -b --gpu-backend vulkan characters/protagonist/build/protagonist_v01.blend --python characters/protagonist/render_turnaround.py -- outputs/sheets/turn 600 1066
blender -b --gpu-backend vulkan characters/protagonist/build/protagonist_v01.blend --python characters/protagonist/render_expressions.py -- outputs/sheets/expr 480
# movement demo: bake (about 2 s), render (about 50 min on 4 vCPU), encode
(cd motion && blender -b --factory-startup --python demo_movement.py -- ../characters/protagonist/build/protagonist_v01.blend build/demo_movement_v01.blend)
blender -b motion/build/demo_movement_v01.blend --python renderer/render_frames.py -- motion/scratch/full 540 960 1-360 CYCLES 16
ffmpeg -framerate 30 -i motion/scratch/full/f%04d.png -c:v libx264 -pix_fmt yuv420p -crf 18 outputs/rnd_exp001_movement_demo_v01_540x960.mp4
# web 3D
cd renderer/remotion-three && npm install && cp ../../characters/protagonist/build/protagonist_v01.glb public/ \
  && npx remotion render src/index.ts RND-Hybrid-GLB ../../outputs/rnd_hybrid_glb_v01.mp4 --browser-executable=/opt/pw-browsers/chromium --gl=angle
```
