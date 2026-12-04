# TCP Protagonist 3D — v0.1 (R&D Experiment 001)

An original 3D interpretation of the PAGE 001 protagonist (`src/page001/poc/Protagonist.tsx`, the code-drawn character in the published episode). His working name is "the TCP protagonist"; naming him is for ChatGPT and the founder.

**Kept from the 2D design:** dark wavy/curly hair (#2B2233), warm skin (#F2C7A2), large brown eyes (#6B4630), thick dark expressive brows, a "drawn-on" mouth, Electric Blue crew-neck tee with an Acid Yellow neckline trim, and the editorial ink outline.
**3D additions:** a full body (dark trousers, Paper-White sneakers), volumetric curls, a big stylised head (head scale 1.24; about 5.8 heads tall, youthful but not childish), and soft subsurface skin.

## Source and reproduction
| File | What |
|---|---|
| `characters/protagonist/build_protagonist.py` | **The source of truth.** Builds the whole character (mesh, materials, rig, face, bind, GLB) in about 1.3 s. Fixes go here; never hand-edit the `.blend`. |
| `characters/protagonist/tcp_palette.py` | Brand + character colours (hex → linear). |
| `characters/protagonist/tcp_rig.py` | Animator API: expressions, body poses, hand shapes, IK hand/foot placement, look-at, keying. |
| `characters/protagonist/build/protagonist_v01.blend` / `.glb` | Generated deliverables (Blender source + web/engine asset). |
| `render_turnaround.py`, `render_expressions.py` | Model sheet and expression sheet renders. |

```bash
blender -b --factory-startup --python characters/protagonist/build_protagonist.py -- characters/protagonist/build
export VK_ICD_FILENAMES=/opt/lavapipe/lvp_icd.json   # cloud: EEVEE on CPU through lavapipe
blender -b --gpu-backend vulkan characters/protagonist/build/protagonist_v01.blend \
  --python characters/protagonist/render_turnaround.py -- outputs/sheets 600 1066
```

## Construction (100% procedural, no third-party assets)
- **Body:** one continuous mesh built from a joint graph with the Skin modifier (fingers included), one level of subdivision baked in, and 2 at render. Clothing comes from material zones classified per face (shirt / skin / trousers / shoe / sole), pushed out a few mm for cloth volume. Hems are sized from a **measured** body cross-section (ray-cast), not guessed.
- **Head:** a deformed UV sphere (jaw taper, chin, cranium), with separate nose, ears, eyes, lids, brows and mouth. The whole head assembly is authored at 1.0 and scaled by `HS`.
- **Eyes:** a unit sphere whose shader computes sclera / iris / pupil from object-space Y, so the iris follows the eye bone without textures.
- **Hair:** about 340 metaball curls plus 14 fringe curls, converted to a mesh, Voronoi curl displacement, hairline trimmed so the brows stay visible.
- **Ink outline:** an inverted hull (Solidify, flipped normals). The shader shows ink only on front-facing hull faces **and only to camera rays**, so the hull never shadows the body in Cycles.

## Rig (70 bones, 51 deform)
- **Body:** root › hips › spine › chest › neck › head; clavicle/upper_arm/forearm/hand; 5 fingers × 3; thigh/shin/foot/toe.
- **Legs:** IK (`foot_ik.*`, `knee_pole.*`), pole angle solved numerically (error 5e-5). Feet are placed in world space, so the walk doesn't slide.
- **Arms:** FK by default, plus a switchable IK (`hand_ik.*`, `elbow_pole.*`, constraint `IK_arm`, influence 0–1, pole error 2.3e-4). IK is what makes prop contact exact.
- **Face (hybrid: bones + shape keys):** `eye.*` (Damped Track to `look_target`), `lid_up.*` / `lid_low.*` (rotating lid shells with an ink lash line), `brow.*` (raise + tilt), and the `face` bone, whose custom properties `smile, frown, open, wide, O, grimace` drive the mouth shape keys through AVERAGE drivers (no Python auto-run needed).
- **Bind:** bone-heat auto weights through `bx_rig.bind` (scenario-blender-rigging skill) with verification: **0 unweighted vertices**, 0 empty deform groups, 20 cross-side leaks stripped, max 5 influences (7 vertices over 4; this matters only for game engines).
- **Axis conventions** (also in the `tcp_rig.py` docstring): spine/neck/head +X bends forward, +Y turns to his left, +Z tilts to his right. Arms are authored in left-side terms, and `mirror()` flips Y and Z for the right.

## Expression library (`tcp_rig.EXPRESSIONS`)
`neutral, curious, confused, surprised, mild_pain, worried, excited, relieved`: each is plain data (brows, lids, gaze, head, mouth). `expression(name, amount)` blends from neutral, and `blend_face()` crossfades two expressions, which is how the demo does its facial transitions.

## Motion library (`motion/tcp_motion.py`)
- `Timeline`: keyed values with per-segment easing (`in` for strikes, `snap` for flinches, `back` for overshoot, `out` for settles).
- `Walk`: a foot-plan walk (contact/passing hip bob, sway over the stance foot, toe-off and heel-strike pitch).
- `blink()`.
- Everything is a pure function of the frame number, so bakes are deterministic and frame-accurate.

## Known limitations (v0.1, honest list)
1. **Hands:** fingers are thin and fused at the palm (a Skin-modifier junction). Gestures read at medium shots, not in close-ups.
2. **Hair** is a single sculpted mass: no secondary motion and no strand detail.
3. **Clothing** is painted zones on the body (no cloth simulation, no wrinkles). Sleeve and hem rings are rigid on their bones.
4. **Mouth** is a 2D-style drawn shape on the face: there is no jaw and no lip-sync visemes yet (ARKit/viseme names are a planned next step).
5. **Shoulders/elbows:** auto weights only, no corrective shape keys. Deep bends (above about 110°) collapse slightly.
6. **Feet:** walk speed and stride are tuned for this shot. There is no general locomotion system yet.
7. **GLB export** carries the mesh, skin and morph targets, but not the ink outline or subdivision. The web path needs its own outline pass.
8. **Not reviewed yet** by ChatGPT (creative direction) or the founder (likeness to the 2D protagonist, appeal).
