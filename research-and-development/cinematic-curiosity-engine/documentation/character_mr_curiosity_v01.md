# MR CURIOSITY — TCP Hero Talent, 3D v0.1

**Founder decisions, 4 Dec 2026:**
- Brief: "avatar lelaki genius yang berwatakan kemas" (a genius male avatar with a neat character).
- Name: **MR CURIOSITY**, the hero talent for TCP content.
- Status: "dah ditahap memuaskan" (satisfactory). Hair and outfit may be refined further to suit each content type.

An original TCP character, not based on any existing studio's character. He lives in R&D (branch `rnd/cinematic-curiosity-engine`). Using him in published episodes follows the normal founder approval for any R&D adoption.

| Trait | v0.1 choice | Why |
|---|---|---|
| Hair | Short, smooth, side parting on his left, fringe swept to his right | Kemas (tidy) |
| Glasses | Round Ink rims | Scholar silhouette, readable at small size |
| Outfit | Paper-White collared long-sleeve shirt with cuffs, Ink sweater vest with Acid Yellow V-trim, grey trousers, brown oxfords | Smart, tidy; TCP palette |
| Face | Slimmer brows (0.85×), calm dark-brown eyes, warm skin `#E3B48C` | Composed, thoughtful |

## Build
- **Config:** `characters/mr-curiosity/mr_curiosity_v01.json`. A new look is a config edit.
- **Builder:** the shared `characters/protagonist/build_protagonist.py`.

```bash
blender -b --factory-startup --python characters/protagonist/build_protagonist.py -- characters/mr-curiosity/build characters/mr-curiosity/mr_curiosity_v01.json
```

- **What's shared:** the same 70-bone rig, IK, the 8 expressions (`tcp_rig.EXPRESSIONS`) and the motion library.
- **Verified:** he plays the whole Experiment 001 demo shot with no animation changes (`outputs/sheets/mr_curiosity_v01_in_demo_shot.png`).
- **Outputs:** `characters/mr-curiosity/build/mr_curiosity_v01.blend`, `mr_curiosity_v01.glb`, and `outputs/sheets/mr_curiosity_v01_model_sheet.png`.
- **Cost:** built in 1.3 s. $0, 0 credits.

## Hands v0.2 (founder feedback 4 Dec 2026: "tangan... nampak mcm robot")
The v0.1 hands were Skin-modifier tubes (uniform thin fingers, no palm, no knuckles), so they read as robotic.

They are rebuilt in `characters/protagonist/tcp_hand.py`, which the protagonist shares:
- A box-modelled palm: narrow at the wrist, thick mid-palm pads, an arched knuckle line with knuckle bumps.
- Per-finger anatomy: middle longest, pinky shortest; tapering, flatter pads, slight fan spread, relaxed rest curl increasing toward the pinky.
- The thumb grows from the base of the palm, angled to the palm side.
- Nails on every digit.
- One subdivided cage (190 verts per hand), skinned deterministically to forearm/hand/finger bones (max 3 influences).
- The thumb curl axis was re-mapped and **verified by an axis test render**: fist and point tuck the thumb in; thumbs-up raises it.

Proof: `outputs/sheets/mr_curiosity_hands_v02.png` (rest, relaxed, open, point, fist, thumbs-up) and `outputs/sheets/mr_curiosity_v01_in_demo_shot.png` (hands acting in the shot).

## Refinement backlog (founder: "boleh diperkemaskan lagi mengikut kesesuaian content")
1. **Hair:** a cleaner back and nape taper (v0.1 ends in a slightly bowl-like edge), and more defined parting.
2. **Collar:** proper folded shirt collar instead of flat flaps, and cleaner neckline in close-ups.
3. **Lenses:** glasses lenses with a subtle reflection.
4. **Outfit variants per content pillar**, as config presets:
   - Inside Your Body: lab coat over the vest.
   - Everyday Why: the v0.1 vest.
   - What If?: blazer.
   - Untold Pages: tweed or archive look.
5. **Signature pose and expression** for thumbnails and end cards (with ChatGPT creative direction).
6. **Glasses iris export:** bake an iris texture so the eyes keep their irises in the GLB (web/Remotion path).
