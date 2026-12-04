# Phase 01: Technical Capability Audit (R&D cycle 01)

**Date:** 4 Dec 2026 · **Run by:** Claude (technical task lead) · **Branch:** `rnd/cinematic-curiosity-engine`
**Rule:** an item counts as available only after it was **executed and its output checked** in this cloud container. Having a skill or document for it is not enough.

## Machine
| Item | Measured |
|---|---|
| CPU | 4 vCPU, Intel Xeon @ 2.10 GHz |
| RAM | 16 GB |
| GPU | **None** (no CUDA/OptiX/HIP/oneAPI devices; `nvidia-smi` absent) |
| Disk | ~60 GB free of the session allowance |
| Software GPU | Mesa **lavapipe** (Vulkan on CPU) at `/opt/lavapipe` |
| Container life | Ephemeral: Blender and `node_modules` had to be restored (`setup.sh` recipe: Blender 34 s with checksum verified, npm 12 s) |

## Blender 5.2.5 LTS (`blender_audit.py`, `eevee_probe.py`, results in `results/`)
| Capability | Status | Evidence |
|---|---|---|
| Install + runtime | ✅ Available | 5.2.5 LTS, Python 3.13, headless `-b` |
| Python API (bpy, bmesh, mathutils, BVH) | ✅ Available | Whole character built from code in 1.3 s |
| Cycles (CPU) | ✅ Available | Audit sphere 1.0 s; production character frame 540×960, 16 spp + denoise ≈ **8–10 s** |
| **EEVEE** | ✅ Available **with a workaround** | Without flags it crashes (`libEGL.so.1` missing). With `--gpu-backend vulkan` and `VK_ICD_FILENAMES=/opt/lavapipe/lvp_icd.json` it renders on the CPU: about 19 s/frame at 540×960, 16 samples. **TOOLKIT.md's "EEVEE needs a GPU" is out of date.** |
| Workbench | ✅ Available (same Vulkan workaround) | 0.12 s |
| GPU rendering | ❌ Unavailable | No GPU in cloud sessions |
| Procedural modelling (bmesh, Skin modifier, metaballs) | ✅ Available | Protagonist body, head, hair |
| Geometry Nodes | ✅ Available | Node tree built and evaluated by script (1,986 verts) |
| Character rigging (armature, auto weights) | ✅ Available | 70 bones; bone-heat bind verified with 0 unweighted vertices |
| Rigify add-on | ✅ Loads | Not used yet: the custom rig was a better fit for a stylised hybrid face |
| IK (legs + arms), pole solve | ✅ Available | Pole error 5e-5 (legs), 2.3e-4 (arms), both under the 1e-3 gate |
| Shape keys + drivers | ✅ Available | 6 mouth shapes driven from rig properties (AVERAGE drivers, no Python auto-run) |
| Skeletal animation / keyframes | ✅ Available | 360-frame baked performance |
| Materials / shaders | ✅ Available | Procedural eye, mouth, oak; inverted-hull ink outline (EEVEE + Cycles) |
| Rigid-body physics | ✅ Available | Cube settled at z = −1.0 on a plane at −2 after 60 frames (correct) |
| Particle system | ✅ Available | 1,000 particles emitted |
| Camera animation | ✅ Available | Dolly, push-in and impact shake baked |
| Lighting / colour management | ✅ Available | 3-point, AgX/Standard |
| Compositing | ⚪ Not tested | Left for Phase 06 |
| glTF/GLB export + import | ✅ Available | Protagonist GLB: 70-joint skin and 6 named morph targets |

## Web 3D
| Capability | Status | Evidence |
|---|---|---|
| Three.js 0.187 | ✅ Available | Production `node_modules` |
| React Three Fiber 9.8.2 | ✅ Available | Used through `@remotion/three` |
| **@remotion/three 4.0.548** | ✅ Available in an **isolated R&D package** (`renderer/remotion-three/package.json`) | Not added to the production `package.json` (rule 5) |
| WebGL in headless Chromium | ✅ Available | `--gl=angle` (lavapipe-backed) |
| Frame-accurate render | ✅ Available | `RND-Capillary-R3F`: 120 frames 540×960 in 28.8 s (~4.2 fps) |
| Procedural geometry + particles | ✅ Available | Tube vessel + 70 drifting cells |
| GLB integration + skeletal / morph control | ✅ Available | `RND-Hybrid-GLB` (see `benchmarks/`) |

## Existing production infrastructure
| Item | Status |
|---|---|
| Remotion 4.0.548 + house components (`src/library`) | ✅ Present; **left untouched** |
| FFmpeg 6.1 | ✅ |
| Python 3.13 (system) | ✅; the production `.venv` (Manim, WhisperX…) was not restored because it isn't needed for this cycle |
| GitHub Actions | ✅ Used for YouTube publishing only; not used for R&D renders |
| Licensed assets | Brand fonts (OFL), official logos, Sterling narration and the Living Dictionary sonic logo exist; **none were used in the R&D outputs** |

## Verdict
**Genuine 3D animation renders reliably in the current environment on CPU only.** Both Blender (Cycles, and EEVEE through lavapipe) and the web path (Three.js/R3F through `@remotion/three`) produce frame-accurate output. No blocker prevents Phases 02–05.

**The limit is throughput, not capability.** At about 9 s/frame (540×960), a 60–90 s episode in full 3D at 1080×1920 would take roughly 20–40 h of CPU per episode (see `benchmarks/`). Options to fix this are in the handover report.
