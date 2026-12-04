"""R&D EXPERIMENT 001 — movement demonstration (12 s, 9:16, 30 fps).

Beat sheet (also a pre-vis of the PAGE 002 'Impact' + 'Reaction' clips):
  0.0–2.8 s  walks in (5 steps, IK feet, no sliding)                 -> walking
  2.8–4.6 s  notices a book on the table: head turn + eyes lock on    -> head turning, looking at an object
  4.6–6.2 s  excited: raises his right arm and points; left fist pump -> raising an arm, hand gestures
  6.2–6.9 s  reaches for the book; forearm knocks the table edge     -> physical interaction
  6.9–8.0 s  flinch, mild pain                                        -> physical reaction
  8.0–10 s   examines the forearm, worried, rubs it                   -> facial transition
  10–12 s    relieved, looks to camera
Run: blender -b --factory-startup --python demo_movement.py -- <protagonist.blend> <out.blend>
"""
import bpy, sys, os, math, json, time
from mathutils import Vector, Matrix
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(os.path.join(HERE, ".."))
for p in ("characters/protagonist", "materials", "environments", "motion"): sys.path.append(os.path.join(ROOT, p))
import tcp_rig as TR, tcp_lookdev as LD, tcp_props as PR, tcp_motion as MO

argv = sys.argv[sys.argv.index("--") + 1:]
SRC, OUT = argv[0], argv[1]
T0 = time.time()
bpy.ops.wm.open_mainfile(filepath=SRC)
sc = bpy.context.scene; rig = bpy.data.objects["TCP_Protagonist_Rig"]
FPS, N = 30, 360
sc.frame_start, sc.frame_end = 1, N
upd = bpy.context.view_layer.update
M = TR.mirror; I = TR.IDLE

# ---------------------------------------------------------------- body timeline (left-side terms, mirrored)
def P(**kw):
    """Pose dict from keyword shorthands: bone names use __ for '.', e.g. upper_arm__R=(...)."""
    out = {}
    for k, v in kw.items():
        name = k.replace("__", ".")
        if name.endswith(".R") and name != "hips_loc" and isinstance(v, tuple) and len(v) == 3 and not k.startswith("raw_"):
            v = M("R", *v)
        out[name] = v
    return out

body = MO.Timeline(dict(I))
body.key(1, {})
body.key(88, {})
look = P(head=(14, -26, 4), neck=(6, -10, 0), chest=(2, -6, 0))
body.key(100, look, "out")
body.key(128, {**look, **P(head=(16, -30, 6))}, "inout")
excited = {**P(head=(4, -22, -4), neck=(0, -8, 0), chest=(-4, -10, 0), spine=(-2, -4, 0),
               upper_arm__R=(58, 0, -6), forearm__R=(6, -10, 0), hand__R=(0, 0, -8),
               upper_arm__L=(22, 0, -42), forearm__L=(96, -50, 0), hand__L=(0, 0, 0), hips_loc=(0, 0.004, 0)),
           **TR.hand("point", "R"), **TR.hand("fist", "L")}
body.key(142, excited, "back")
body.key(160, {**excited, **P(forearm__L=(118, -50, 0))}, "inout")   # fist pump
body.key(170, excited, "inout")
reach = {**P(head=(18, -24, 0), neck=(6, -8, 0), chest=(8, -10, 0), spine=(8, -6, 0),
             upper_arm__R=(44, 0, -18), forearm__R=(18, -40, 0), hand__R=(0, 0, 10),
             upper_arm__L=(8, 0, -34), forearm__L=(20, -20, 0), hips_loc=(-0.035, -0.012, 0.05)),
         **TR.hand("relaxed", "L"), **TR.hand("open", "R")}
body.key(190, reach, "inout")
CONTACT = 204
contact = {**reach, **P(upper_arm__R=(36, 0, -30), forearm__R=(30, -45, 0), chest=(14, -12, 0), spine=(16, -8, 0),
                        hips_loc=(-0.05, -0.045, 0.06))}
body.key(CONTACT, contact, "in")                                        # accelerate into the impact
recoil = {**P(head=(-10, -14, 8), neck=(-4, -6, 0), chest=(-8, 6, 0), spine=(-4, 4, 0),
              shoulder__R=(0, 0, 14), upper_arm__R=(28, 0, -18), forearm__R=(112, -55, 0), hand__R=(0, 0, 0),
              upper_arm__L=(10, 0, -30), forearm__L=(30, -20, 0), hips_loc=(0.02, -0.01, -0.01)),
          **TR.hand("fist", "R", 0.6), **TR.hand("open", "L")}
body.key(CONTACT + 7, recoil, "snap")                                   # flinch
hold = {**P(head=(20, -8, 2), neck=(8, -4, 0), chest=(6, -2, 0), spine=(4, 0, 0),
            shoulder__R=(0, 0, 6), upper_arm__R=(30, 0, -26), forearm__R=(100, -80, 0), hand__R=(0, 0, 0),
            upper_arm__L=(52, 0, -44), forearm__L=(88, -12, 0), hand__L=(0, 0, 10), hips_loc=(0.0, -0.012, 0.0)),
        **TR.hand("relaxed", "R"), **TR.hand("cup", "L")}
body.key(232, hold, "out")
examine = {**hold, **P(head=(26, -12, 4), upper_arm__R=(36, 0, -22), forearm__R=(112, -90, 0))}
body.key(250, examine, "inout")
for i, fr in enumerate(range(258, 296, 8)):                             # rubbing the forearm
    body.key(fr, {**examine, **P(forearm__L=(88 + (6 if i % 2 else -6), -12, 0), upper_arm__L=(52 + (3 if i % 2 else -3), 0, -44))}, "inout")
relief = {**P(head=(-6, 6, -6), neck=(-2, 2, 0), chest=(-4, 0, 0), spine=(-1, 0, 0), shoulder__R=(0, 0, 0),
              upper_arm__R=(14, 0, -32), forearm__R=(40, -40, 0), upper_arm__L=(8, 0, -36), forearm__L=(20, -20, 0),
              hips_loc=(0, 0.0, 0.0)), **TR.hand("relaxed", "R"), **TR.hand("relaxed", "L")}
body.key(318, relief, "inout")
body.key(330, {**relief, **P(chest=(-7, 0, 0), head=(-8, 6, -7))}, "out")   # exhale: chest lifts
body.key(N, {**relief, **P(chest=(-3, 0, 0))}, "inout")

# ---------------------------------------------------------------- walk (steps of 0.35 m, 15 frames)
A = TR  # noqa
x0 = 0.10; Y0 = 1.40; st = 0.35
walk = MO.Walk((x0, Y0), (-x0, Y0), [
    ("R", 6, 15, (-x0, Y0), (-x0, Y0 - st)),
    ("L", 21, 15, (x0, Y0), (x0, Y0 - 2 * st)),
    ("R", 36, 15, (-x0, Y0 - st), (-x0, Y0 - 3 * st)),
    ("L", 51, 15, (x0, Y0 - 2 * st), (x0, 0.0)),
    ("R", 66, 15, (-x0, Y0 - 3 * st), (-x0, 0.0)),
    ("R", 188, 14, (-x0, 0.0), (-x0 - 0.06, -0.10)),                   # small step toward the table
    ("R", 300, 16, (-x0 - 0.06, -0.10), (-x0, 0.0)),                   # step back, settle
])
WALK_END = 84

# ---------------------------------------------------------------- face timeline
face = MO.Timeline(TR.expression("neutral"))
for fr, name, amt, e in [(1, "neutral", 1, "inout"), (90, "neutral", 1, "inout"), (104, "curious", 1, "out"),
                         (132, "curious", 1, "inout"), (142, "excited", 1, "back"), (172, "excited", 1, "inout"),
                         (190, "curious", 0.6, "inout"), (CONTACT, "curious", 0.4, "inout"),
                         (CONTACT + 4, "surprised", 1, "snap"), (CONTACT + 12, "mild_pain", 1, "out"),
                         (238, "mild_pain", 0.85, "inout"), (252, "worried", 1, "inout"), (294, "worried", 1, "inout"),
                         (310, "relieved", 0.8, "inout"), (330, "relieved", 1, "out"), (N, "relieved", 1, "inout")]:
    face.key(fr, TR.expression(name, amt), e)
BLINKS = [46, 118, 176, 262, 300, 341]

# ---------------------------------------------------------------- environment, placed from the IK-solved impact pose
PR.cyclorama(disc=True, disc_center=(0.15, 3.0, 2.05), disc_r=1.15)
R_CONTACT_HAND, R_CONTACT_POLE = Vector((-0.42, -0.36, 0.86)), Vector((-0.80, 0.40, 1.10))
TR.apply_pose(rig, contact); TR.place_hand(rig, "R", R_CONTACT_HAND, R_CONTACT_POLE, 1.0); upd()
pbm = rig.pose.bones["forearm.R"]
fa_h = rig.matrix_world @ pbm.head; fa_t = rig.matrix_world @ pbm.tail
hit = fa_h.lerp(fa_t, 0.90)                                           # lower forearm strikes the edge
FOREARM_R = 0.030
TABLE_TOP_Z = hit.z - FOREARM_R
TABLE = dict(size=(0.55, 0.95))
edge_x = hit.x + 0.01                                                 # near (+X) edge directly under the strike point
tcx = edge_x - TABLE["size"][0] / 2
table = PR.table((tcx, hit.y - 0.15, TABLE_TOP_Z), TABLE["size"])
BOOK_POS = Vector((edge_x - 0.30, hit.y - 0.32, TABLE_TOP_Z))
PR.book(BOOK_POS, rot_z=math.radians(-18))
BOOK_EYE = BOOK_POS + Vector((0, 0, 0.03))
TR.place_hand(rig, "R", R_CONTACT_HAND, None, 0.0)

# ---------------------------------------------------------------- hands timeline (world space IK targets)
def fk_wrists(pose):
    TR.apply_pose(rig, pose)
    for s_ in ("L", "R"): rig.pose.bones["forearm." + s_].constraints["IK_arm"].influence = 0.0
    upd(); return {s_: (rig.matrix_world @ rig.pose.bones["forearm." + s_].tail).copy() for s_ in ("L", "R")}
idle_w = fk_wrists(body.at(92))
DEF_POLE = {"L": Vector((0.45, 0.45, 1.0)), "R": Vector((-0.45, 0.45, 1.0))}
shoulder_R = rig.matrix_world @ rig.data.bones["upper_arm.R"].head_local
point_R = shoulder_R + (BOOK_EYE + Vector((0, 0, 0.15)) - shoulder_R).normalized() * 0.65   # beyond reach -> straight point
def HK(hR, hL, pR=None, pL=None, iR=1.0, iL=1.0):
    return {"hR": tuple(hR), "hL": tuple(hL), "pR": tuple(pR or DEF_POLE["R"]), "pL": tuple(pL or DEF_POLE["L"]), "iR": iR, "iL": iL}
hands = MO.Timeline(HK(idle_w["R"], idle_w["L"], iR=0.0, iL=0.0))
hands.key(1, {}); hands.key(92, {})
hands.key(104, HK(idle_w["R"], idle_w["L"]), "smooth")
hands.key(128, HK(idle_w["R"] + Vector((0, -0.03, 0.03)), idle_w["L"]), "inout")
fist_up = Vector((0.20, -0.22, 1.30))
hands.key(142, HK(point_R, fist_up, Vector((-0.7, 0.4, 1.3)), Vector((0.6, 0.2, 0.8))), "back")
hands.key(160, HK(point_R, fist_up + Vector((0.01, 0.01, 0.10)), Vector((-0.7, 0.4, 1.3)), Vector((0.6, 0.2, 0.8))), "inout")
hands.key(170, HK(point_R, fist_up, Vector((-0.7, 0.4, 1.3)), Vector((0.6, 0.2, 0.8))), "inout")
hands.key(190, HK(R_CONTACT_HAND + Vector((0.02, 0.0, 0.10)), idle_w["L"], R_CONTACT_POLE), "inout")
hands.key(CONTACT, HK(R_CONTACT_HAND, idle_w["L"], R_CONTACT_POLE), "in")
hands.key(CONTACT + 7, HK((-0.10, -0.24, 1.16), (0.20, -0.14, 1.00), (-0.6, -0.1, 0.7)), "snap")
hold_R = Vector((-0.02, -0.32, 1.10)); hold_L = Vector((-0.13, -0.33, 1.09))
hands.key(232, HK(hold_R, hold_L, (-0.6, 0.0, 0.6), (0.6, 0.0, 0.6)), "out")
ex_R = Vector((0.00, -0.40, 1.26)); ex_L = Vector((-0.11, -0.38, 1.20))
hands.key(250, HK(ex_R, ex_L, (-0.6, -0.1, 0.7), (0.6, 0.0, 0.6)), "inout")
for i, fr in enumerate(range(258, 296, 8)):
    hands.key(fr, HK(ex_R, ex_L + Vector((0.03 if i % 2 else -0.03, 0, 0.005)), (-0.6, -0.1, 0.7), (0.6, 0.0, 0.6)), "inout")
hands.key(318, HK(idle_w["R"], idle_w["L"]), "inout")
hands.key(N, HK(idle_w["R"], idle_w["L"]), "inout")

# ---------------------------------------------------------------- camera (dolly in 3/4, push-in, impact shake)
LD.render_settings(sc, 540, 960, samples=16)
LD.world(sc, strength=0.30)
LD.three_point((0, 0, 1.0), scale=1.3, power=0.55)
cam = LD.camera("TCP_Cam", (2.0, -3.4, 1.25), (0, 0, 1.0), lens=35); sc.camera = cam
cam.data.dof.use_dof = False
cam_keys = MO.Timeline({"pos": (2.0, -3.4, 1.25), "tgt": (0.0, 0.7, 0.95), "lens": 35.0})
cam_keys.key(1, {"pos": (1.7, -3.6, 1.30), "tgt": (-0.1, 0.8, 0.95), "lens": 30.0})
cam_keys.key(84, {"pos": (1.5, -3.2, 1.30), "tgt": (-0.25, 0.0, 1.0), "lens": 32.0}, "inout")
cam_keys.key(185, {"pos": (1.25, -2.75, 1.32), "tgt": (-0.42, -0.2, 1.0), "lens": 34.0}, "inout")
cam_keys.key(CONTACT, {"pos": (1.10, -2.55, 1.30), "tgt": (-0.45, -0.22, 0.98), "lens": 35.0}, "inout")
cam_keys.key(290, {"pos": (0.75, -1.70, 1.42), "tgt": (-0.10, -0.08, 1.32), "lens": 42.0}, "inout")   # cinematic push-in
cam_keys.key(N, {"pos": (0.95, -2.05, 1.40), "tgt": (-0.05, 0.0, 1.30), "lens": 40.0}, "inout")

# ---------------------------------------------------------------- bake every frame
rig.animation_data_clear()
for f in range(1, N + 1):
    pose = body.at(f)
    if f <= WALK_END + 30:
        sway, bob, ty, dLR = walk.hips(f)
        w = 1.0 if f <= WALK_END else max(0.0, 1 - (f - WALK_END) / 30)
        hl = pose.get("hips_loc", (0, 0, 0))
        pose["hips_loc"] = (hl[0] + sway * w, hl[1] + bob * w, hl[2] - ty)          # travel: forward = -Y world
        MO.add_rot(pose, "upper_arm.L", (48 * dLR * w, 0, 0)); MO.add_rot(pose, "upper_arm.R", (-48 * dLR * w, 0, 0))
        MO.add_rot(pose, "forearm.L", (max(0, 30 * dLR) * w, 0, 0)); MO.add_rot(pose, "forearm.R", (max(0, -30 * dLR) * w, 0, 0))
        MO.add_rot(pose, "hips", (0, -10 * dLR * w, 0)); MO.add_rot(pose, "chest", (0, 14 * dLR * w, 0))
        MO.add_rot(pose, "spine", (3 * w, 0, 0)); MO.add_rot(pose, "head", (-3 * w, -6 * dLR * w, 0))
    else:
        br = 0.006 * math.sin(2 * math.pi * f / 105)                                # breathing
        MO.add_rot(pose, "chest", (-br * 120, 0, 0))
    TR.apply_pose(rig, pose)
    for side in ("L", "R"):
        (fx, fy), fz, pitch = walk.foot(side, f)
        TR.place_foot(rig, side, (fx, fy + 0.02, MO.Walk.ANKLE_Z + fz), pitch)
    hk = hands.at(f)
    TR.place_hand(rig, "R", hk["hR"], hk["pR"], hk["iR"]); TR.place_hand(rig, "L", hk["hL"], hk["pL"], hk["iL"])
    fc = face.at(f)
    TR.apply_face(rig, fc, blink=MO.blink(f, BLINKS))
    TR.key_body(rig, f); TR.key_face(rig, f)
    # eyes: lock onto the book while noticing/reaching, the forearm while examining, the lens at the end
    if 96 <= f <= 200 or 232 <= f <= 300 or f >= 314:
        if f >= 314: tgt = cam.location.copy()
        elif f >= 232:
            upd(); pb = rig.pose.bones["forearm.R"]; tgt = rig.matrix_world @ pb.head.lerp(pb.tail, 0.6)
        else: tgt = BOOK_EYE
        TR.look_at_world(rig, tgt, upd)
        rig.pose.bones["look_target"].keyframe_insert("location", frame=f)
    c = cam_keys.at(f)
    shake = 0.0
    if CONTACT <= f <= CONTACT + 8: shake = 0.012 * math.exp(-(f - CONTACT) / 3) * math.sin((f - CONTACT) * 2.6)
    cam.location = Vector(c["pos"]) + Vector((shake, 0, shake * 0.6)); LD.aim(cam, c["tgt"]); cam.data.lens = c["lens"]
    cam.keyframe_insert("location", frame=f); cam.keyframe_insert("rotation_euler", frame=f); cam.data.keyframe_insert("lens", frame=f)

# smooth eye target transitions (keys switch sources between ranges)
sc.frame_set(1)
meta = {"frames": N, "fps": FPS, "contact_frame": CONTACT, "strike_point": tuple(round(c, 3) for c in hit),
        "table_top_z": round(TABLE_TOP_Z, 3), "book": tuple(round(c, 3) for c in BOOK_POS), "bake_secs": round(time.time() - T0, 1)}
json.dump(meta, open(os.path.splitext(OUT)[0] + "_meta.json", "w"), indent=1)
bpy.ops.wm.save_as_mainfile(filepath=OUT, compress=True)
print("DEMO", meta, flush=True)
