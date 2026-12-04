"""R&D shot — MR CURIOSITY plays football (7 s, 9:16, 30 fps, 210 frames).
  0.0–1.9 s  runs to the ball (IK feet, run cycle)            cam 1: front 3/4 tracking
  1.9–2.6 s  plant + instep kick (contact f73)                 cam 2: low behind-right
  2.6–3.4 s  ball flies into the goal, net bulges              cam 2 follows the ball
  3.4–7.0 s  GOAL: surprise -> arms up, jump, fist pump, thumbs-up to camera   cam 3: front medium push-in
Run: blender -b --factory-startup --python shot_football.py -- <character.blend> <out.blend>
"""
import bpy, sys, os, math, json, time
from mathutils import Vector, Euler
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(os.path.join(HERE, ".."))
for p in ("characters/protagonist", "materials", "environments", "motion"): sys.path.append(os.path.join(ROOT, p))
import tcp_rig as TR, tcp_lookdev as LD, tcp_props as PR, tcp_motion as MO
from tcp_palette import hexrgb

a = sys.argv[sys.argv.index("--") + 1:]; SRC, OUT = a[0], a[1]; T0 = time.time()
bpy.ops.wm.open_mainfile(filepath=SRC)
sc = bpy.context.scene; rig = bpy.data.objects["TCP_Protagonist_Rig"]; upd = bpy.context.view_layer.update
FPS, N, KICK = 30, 210, 73
sc.frame_start, sc.frame_end = 1, N
M = TR.mirror

# ---------------------------------------------------------------- set
PR.pitch(80.0)
goal_objs, net_back = PR.goal(y=-7.0)
ball = PR.football()
sc.world = sc.world or bpy.data.worlds.new("W")
if sc.world.node_tree is None: sc.world.use_nodes = True
sc.world.node_tree.nodes["Background"].inputs[0].default_value = (*hexrgb("#CFE2F1"), 1)
sc.world.node_tree.nodes["Background"].inputs[1].default_value = 0.9
sun = bpy.data.objects.new("TCP_Sun", bpy.data.lights.new("TCP_Sun", "SUN")); sc.collection.objects.link(sun)
sun.data.energy = 3.2; sun.data.angle = math.radians(4); sun.data.color = hexrgb("#FFF2E0")
sun.rotation_euler = (math.radians(50), 0, math.radians(-35))
LD.area("TCP_Rim", (2.0, 3.0, 2.5), (0, 0, 1.0), 180, "#2639ED", 2.0)
LD.render_settings(sc, 540, 960, engine="CYCLES", samples=16)

# ---------------------------------------------------------------- ball trajectory (analytic, frame-exact)
B0 = Vector((-0.12, -0.12, 0.11)); V0 = Vector((0.25, -9.0, 4.6)); G = 9.81; R_BALL = 0.11
def net_y(z):                      # back net plane: y -7.8 at the ground, -7.48 at the crossbar
    return -7.8 + 0.32 * max(0.0, min(z, 2.0)) / 2.0
t_hit = next(t / 300 for t in range(1, 600) if (B0 + V0 * (t / 300)).y - R_BALL <= net_y((B0 + V0 * (t / 300) + Vector((0, 0, -0.5 * G * (t / 300) ** 2))).z))
P_HIT = B0 + V0 * t_hit + Vector((0, 0, -0.5 * G * t_hit ** 2))
def ball_at(f):
    if f <= KICK: return B0.copy(), 0.0, 0.0
    t = (f - KICK) / FPS
    if t <= t_hit:
        return B0 + V0 * t + Vector((0, 0, -0.5 * G * t * t)), t * V0.length / R_BALL, 0.0
    u = t - t_hit
    push = 0.24 * math.sin(math.pi * min(u / 0.22, 1.0)) if u < 0.22 else 0.0                    # net stretches, returns
    back = 0.0 if u < 0.22 else -0.18 * MO.ease(min((u - 0.22) / 0.4, 1), "out")             # rebounds off the net
    zf = P_HIT.z - 0.5 * G * max(0.0, u - 0.10) ** 2
    if zf < R_BALL:                                                                             # small decaying bounces
        tg = 0.10 + math.sqrt(max(0.0, 2 * (P_HIT.z - R_BALL) / G)); w = u - tg
        zf = R_BALL + 0.35 * abs(math.sin(w * 6.5)) * math.exp(-w * 4.5)
    p = Vector((P_HIT.x, P_HIT.y - push - back, zf))
    return p, t_hit * V0.length / R_BALL + u * 6.0 * math.exp(-u), push / 0.24
# net bulge shape key around the impact point
net_back.shape_key_add(name="Basis"); bk = net_back.shape_key_add(name="Bulge"); bk.value = 0
for v, kv in zip(net_back.data.vertices, bk.data):
    d = (Vector(v.co) - P_HIT); w = math.exp(-(d.x ** 2 + d.z ** 2) / (2 * 0.45 ** 2))
    kv.co = Vector(v.co) + Vector((0, -0.26 * w, 0))

# ---------------------------------------------------------------- feet: run steps, plant, kick, jump
X = 0.10; st = 0.45
run = MO.Walk((X, 2.40), (-X, 2.40), [
    ("R", 6, 10, (-X, 2.40), (-X, 1.95)), ("L", 16, 10, (X, 2.40), (X, 1.50)),
    ("R", 26, 10, (-X, 1.95), (-X, 1.05)), ("L", 36, 10, (X, 1.50), (X, 0.60)),
    ("R", 46, 10, (-X, 1.05), (-X, 0.25)), ("L", 53, 9, (X, 0.60), (0.14, -0.05)),
    ("L", 100, 10, (0.14, -0.05), (0.12, -0.36)),
], lift=0.13)
kickR = MO.Timeline({"p": (-X, 0.25, 0.0), "pitch": 0.0})
kickR.key(56, {}); kickR.key(60, {"p": (-X, 0.27, 0.02), "pitch": -8})
kickR.key(67, {"p": (-0.11, 0.58, 0.30), "pitch": -15}, "out")          # back-swing
kickR.key(KICK, {"p": (-0.12, -0.01, 0.06), "pitch": -45}, "in")         # whip through: instep meets the ball
kickR.key(81, {"p": (-0.09, -0.55, 0.44), "pitch": -30}, "out")         # follow-through
kickR.key(93, {"p": (-0.10, -0.40, 0.0), "pitch": 0}, "inout")          # land
kickR.key(N, {"p": (-0.10, -0.40, 0.0), "pitch": 0})
def jump(f):                       # crouch -> take-off -> airborne -> land
    if 130 <= f <= 142: return 0.11 * math.sin(math.pi * (f - 130) / 12)
    return 0.0
hips_y = MO.Timeline({"y": 0.0}); hips_y.key(56, {"y": 0.40}); hips_y.key(KICK, {"y": 0.04}, "inout")
hips_y.key(92, {"y": -0.18}, "out"); hips_y.key(112, {"y": -0.26}, "inout"); hips_y.key(N, {"y": -0.26})
hips_z = MO.Timeline({"z": 0.0})
for f_, z_ in ((56, -0.02), (73, -0.05), (92, -0.01), (124, 0.0), (129, -0.09), (136, 0.12), (142, -0.07), (152, 0.0), (N, 0.0)):
    hips_z.key(f_, {"z": z_}, "inout")

# ---------------------------------------------------------------- body (FK) timeline
I = TR.IDLE
RUN = {**I, "spine": (9, 0, 0), "chest": (4, 0, 0), "head": (-9, 0, 0), "forearm.L": (78, -20, 0), "forearm.R": M("R", 78, -20, 0),
       "upper_arm.L": (0, 0, -40), "upper_arm.R": M("R", 0, 0, -40), **TR.hand("fist", "L", 0.6), **TR.hand("fist", "R", 0.6)}
body = MO.Timeline(RUN)
body.key(1, {}); body.key(54, {})
body.key(62, {"spine": (-4, 0, 0), "chest": (0, 12, 0), "head": (16, -4, 0), "upper_arm.L": (25, 0, 14), "forearm.L": (30, -20, 0),
              "upper_arm.R": M("R", -28, 0, -22), "forearm.R": M("R", 40, -20, 0), **TR.hand("open", "L"), **TR.hand("relaxed", "R")}, "out")
body.key(KICK, {"spine": (-10, 0, 0), "chest": (4, -16, 0), "head": (20, -4, 0), "upper_arm.L": (38, 0, 26), "forearm.L": (24, -20, 0),
                "upper_arm.R": M("R", -38, 0, -8), "forearm.R": M("R", 30, -20, 0), **TR.hand("open", "L"), **TR.hand("relaxed", "R")}, "in")
body.key(82, {"spine": (-15, 0, 0), "chest": (-2, -8, 0), "head": (0, -2, 0), "upper_arm.L": (30, 0, 18), "forearm.L": (20, -20, 0),
              "upper_arm.R": M("R", -10, 0, -6), "forearm.R": M("R", 20, -20, 0), **TR.hand("open", "L"), **TR.hand("relaxed", "R")}, "out")
body.key(96, {"spine": (2, 0, 0), "chest": (0, 0, 0), "head": (-8, 0, 0), **TR.hand("relaxed", "L"), **TR.hand("relaxed", "R")}, "inout")
CELEB = {"spine": (-6, 0, 0), "chest": (-8, 0, 0), "head": (-10, 0, 0), **TR.hand("open", "L"), **TR.hand("open", "R")}
body.key(108, CELEB, "back")
body.key(150, {**CELEB, "chest": (2, -6, 0), "head": (-2, -4, 0), **TR.hand("fist", "R")}, "inout")
body.key(180, {"spine": (0, 0, 0), "chest": (-3, -4, 0), "head": (-4, -6, 5), **TR.hand("thumbs_up", "R"), **TR.hand("relaxed", "L")}, "inout")
body.key(N, {"spine": (0, 0, 0), "chest": (-3, -4, 0), "head": (-5, -6, 6), **TR.hand("thumbs_up", "R"), **TR.hand("relaxed", "L")}, "inout")

# ---------------------------------------------------------------- face timeline
face = MO.Timeline(TR.expression("neutral"))
for f_, nm, amt, e in [(1, "determined", 1, "inout"), (60, "determined", 1, "inout"), (KICK, "determined", 1, "in"),
                       (84, "curious", 0.8, "out"), (97, "surprised", 1, "snap"), (106, "excited", 1, "back"),
                       (168, "excited", 1, "inout"), (184, "proud", 1, "inout"), (N, "proud", 1, "inout")]:
    face.key(f_, TR.expression(nm, amt), e)
BLINKS = [28, 120, 176, 200]

# ---------------------------------------------------------------- cameras (3 shots, hard cuts)
cam = LD.camera("TCP_Cam", (1.5, 0, 1.0), (0, 0, 1.0), lens=32); sc.camera = cam
def camera_at(f, char_y, bpos):
    if f <= 55:   # shot 1: front 3/4, tracking the runner
        return Vector((1.45, char_y - 2.7, 1.0)), Vector((-0.05, char_y, 0.9)), 32
    if f <= 100:  # shot 2: low behind-right; pans from the kick to the goal following the ball
        tgt = Vector((-0.10, -0.9, 0.60)) if f <= KICK else Vector((-0.10, -0.9, 0.60)).lerp(bpos, MO.ease(min((f - KICK) / 14, 1), "inout"))
        return Vector((1.25, 2.45, 0.85)), tgt, 26
    k = MO.ease((f - 101) / (N - 101), "inout")   # shot 3: front medium, slow push-in
    return Vector((0.65, -2.55, 1.30)).lerp(Vector((0.45, -1.95, 1.36)), k), Vector((0.0, -0.30, 1.18)), 36

# ---------------------------------------------------------------- bake
rig.animation_data_clear()
hands = None
for f in range(1, N + 1):
    pose = body.at(f)
    sway, bob, ty, dLR = run.hips(f)
    w_run = 1.0 if f <= 54 else 0.0
    if f <= 56: hy = ty
    else: hy = hips_y.at(f)["y"]
    hz = (bob * 1.3) * w_run + hips_z.at(f)["z"]
    pose["hips_loc"] = (sway * w_run, hz, -hy)
    if w_run:
        MO.add_rot(pose, "upper_arm.L", (80 * dLR, 0, 0)); MO.add_rot(pose, "upper_arm.R", (-80 * dLR, 0, 0))
        MO.add_rot(pose, "hips", (0, -14 * dLR, 0)); MO.add_rot(pose, "chest", (0, 18 * dLR, 0))
    TR.apply_pose(rig, pose)
    # feet
    for side in ("L", "R"):
        (fx, fy), fz, pitch = run.foot(side, f)
        if side == "R" and f >= 56:
            k = kickR.at(f); fx, fy, fz = k["p"]; pitch = k["pitch"]
        TR.place_foot(rig, side, (fx, fy + 0.02, MO.Walk.ANKLE_Z + fz + jump(f)), pitch)
    # arms: FK until the celebration, then world-space IK
    if f < 101:
        for s in ("L", "R"): TR.place_hand(rig, s, (0, 0, 1), None, 0.0)
    else:
        if hands is None:
            upd(); wr = {s: (rig.matrix_world @ rig.pose.bones["forearm." + s].tail).copy() for s in ("L", "R")}
            def HK(hR, hL, pR=(-0.8, 0.2, 1.4), pL=(0.8, 0.2, 1.4), iR=1.0, iL=1.0):
                return {"hR": tuple(hR), "hL": tuple(hL), "pR": tuple(pR), "pL": tuple(pL), "iR": iR, "iL": iL}
            hands = MO.Timeline(HK(wr["R"], wr["L"], iR=0.0, iL=0.0))
            hands.key(101, {}); hands.key(106, HK(wr["R"], wr["L"]), "smooth")
            up = 1.93
            hands.key(112, HK((-0.36, -0.30, up), (0.36, -0.30, up), (-0.9, 0.1, 1.6), (0.9, 0.1, 1.6)), "back")
            hands.key(124, HK((-0.33, -0.28, up - 0.05), (0.33, -0.28, up - 0.05), (-0.9, 0.1, 1.6), (0.9, 0.1, 1.6)), "inout")
            hands.key(136, HK((-0.38, -0.32, up + 0.10), (0.38, -0.32, up + 0.10), (-0.9, 0.1, 1.7), (0.9, 0.1, 1.7)), "out")
            hands.key(146, HK((-0.34, -0.30, up - 0.02), (0.34, -0.30, up - 0.02), (-0.9, 0.1, 1.6), (0.9, 0.1, 1.6)), "inout")
            lowL = (0.26, -0.30, 0.98)
            hands.key(154, HK((-0.24, -0.45, 1.24), lowL, (-0.7, 0.1, 0.7)), "inout")
            hands.key(160, HK((-0.27, -0.42, 1.44), lowL, (-0.7, 0.1, 0.8)), "out")       # fist pump
            hands.key(166, HK((-0.24, -0.45, 1.22), lowL, (-0.7, 0.1, 0.7)), "in")
            hands.key(171, HK((-0.27, -0.42, 1.42), lowL, (-0.7, 0.1, 0.8)), "out")
            hands.key(182, HK((-0.17, -0.50, 1.30), lowL, (-0.7, 0.2, 0.7)), "inout")    # thumbs-up toward the lens
            hands.key(N, HK((-0.17, -0.50, 1.31), lowL, (-0.7, 0.2, 0.7)), "inout")
        hk = hands.at(f)
        TR.place_hand(rig, "R", hk["hR"], hk["pR"], hk["iR"]); TR.place_hand(rig, "L", hk["hL"], hk["pL"], hk["iL"])
    # face + eyes
    TR.apply_face(rig, face.at(f), blink=MO.blink(f, BLINKS))
    TR.key_body(rig, f); TR.key_face(rig, f)
    bpos, spin, bulge = ball_at(f)
    ball.location = bpos; ball.rotation_euler = (-spin, 0.0, 0.2 * spin)
    ball.keyframe_insert("location", frame=f); ball.keyframe_insert("rotation_euler", frame=f)
    bk.value = bulge; bk.keyframe_insert("value", frame=f)
    if f <= 100:
        TR.look_at_world(rig, bpos + Vector((0, 0, 0.02)), upd)
    else:
        TR.look_at_world(rig, cam.location.copy() if f >= 118 else bpos, upd)
    rig.pose.bones["look_target"].keyframe_insert("location", frame=f)
    char_y = -hy
    pos, tgt, lens = camera_at(f, ty if f <= 56 else hy, bpos)
    cam.location = pos; LD.aim(cam, tgt); cam.data.lens = lens
    cam.keyframe_insert("location", frame=f); cam.keyframe_insert("rotation_euler", frame=f); cam.data.keyframe_insert("lens", frame=f)

# hard cuts: constant interpolation on the camera
for fc in (cam.animation_data.action.fcurves if hasattr(cam.animation_data.action, "fcurves") else []):
    for kp in fc.keyframe_points: kp.interpolation = "CONSTANT"
sc.frame_set(1)
meta = {"frames": N, "fps": FPS, "kick_frame": KICK, "net_hit_frame": round(KICK + t_hit * FPS, 1),
        "ball_hit_point": tuple(round(c, 3) for c in P_HIT), "bake_secs": round(time.time() - T0, 1)}
json.dump(meta, open(os.path.splitext(OUT)[0] + "_meta.json", "w"), indent=1)
bpy.ops.wm.save_as_mainfile(filepath=OUT, compress=True)
print("SHOT", meta, flush=True)
