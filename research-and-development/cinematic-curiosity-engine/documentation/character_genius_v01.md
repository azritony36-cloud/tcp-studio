# TCP Genius 3D — v0.1 (R&D, founder request 4 Dec 2026: "avatar lelaki genius yang berwatakan kemas")

A second, original TCP character: a neat, clever young man. Not based on any existing studio's character.

| Trait | Choice | Why |
|---|---|---|
| Hair | Short, smooth, side parting on his left, fringe swept to his right | "Kemas" (tidy) |
| Glasses | Round Ink rims | Scholar/genius silhouette, readable at small size |
| Outfit | Paper-White collared long-sleeve shirt with cuffs, Ink sweater vest with Acid Yellow V-trim, grey trousers, brown oxfords | Smart and tidy; TCP palette |
| Face | Slimmer brows (0.85×), calm dark-brown eyes, warm skin `#E3B48C` | Composed, thoughtful |

**Build:** the same engine as the protagonist. A character is now one JSON config: `characters/genius/genius_v01.json`.
```bash
blender -b --factory-startup --python characters/protagonist/build_protagonist.py -- characters/genius/build characters/genius/genius_v01.json
```
- **Reuses:** the same 70-bone rig, IK, the 8 expressions (`tcp_rig.EXPRESSIONS`) and the motion library.
- **Verified:** he plays the whole Experiment 001 demo shot with no animation changes (`outputs/sheets/genius_v01_in_demo_shot.png`).
- **Outputs:** `characters/genius/build/genius_v01.blend`, `genius_v01.glb`, and `outputs/sheets/genius_v01_model_sheet.png`.
- **Cost:** built in 1.3 s. $0, 0 credits.

**Known limits (v0.1):**
- The back of the hair ends in a slightly bowl-like edge.
- The collar flaps are simple flat triangles.
- The glasses have no lenses.
- No name yet (for ChatGPT/founder).
