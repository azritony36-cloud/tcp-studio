"""TCP Protagonist rig API (v0.1) — expressions, body poses, hands, look-at.

Axis conventions (verified by render tests, see documentation/character_protagonist_v01.md):
  spine/neck/head: +X bends forward / nods down, +Y turns to the character's LEFT, +Z tilts to his RIGHT
  arms (A-pose rest): +X swings forward, +Z raises (abducts) the LEFT arm; R side is mirrored by the helpers
  fingers: curl toward the palm = -Z on the left (mirrored on the right)
  lids: +X closes the upper lid; -X raises the lower lid
Angles in degrees everywhere in this API.
"""
import math
from mathutils import Vector, Matrix, Euler

FINGERS = ("thumb", "index", "middle", "ring", "pinky")
MOUTH = ("smile", "frown", "open", "wide", "O", "grimace")

# ---------------------------------------------------------------- facial expressions (data, reusable)
# brow: raise (-1..1), tilt (+ = inner ends up = worried); lid_up: 0 open .. 1 closed (neg = wider);
# lid_low: 0 .. 1 squint; gaze: (x, y) -1..1 relative to the head; head: (nod, turn, tilt) deg; mouth: shape keys
NEUTRAL = dict(brow_L=0, brow_R=0, tilt_L=0, tilt_R=0, lid_up=0.08, lid_low=0.0, gaze=(0, 0),
               head=(0, 0, 0), smile=0.12, frown=0, open=0, wide=0, O=0, grimace=0)
EXPRESSIONS = {
    "neutral":   {},
    "curious":   dict(brow_L=0.85, brow_R=0.1, tilt_L=4, tilt_R=-6, lid_up=0.0, lid_low=0.15, gaze=(0.35, 0.25),
                      head=(-3, 6, -8), smile=0.45, wide=0.0),
    "confused":  dict(brow_L=0.9, brow_R=-0.6, tilt_L=8, tilt_R=-12, lid_up=0.12, lid_low=0.25, gaze=(-0.3, 0.35),
                      head=(2, -6, 10), frown=0.35, smile=0, O=0.25, grimace=0.15),
    "surprised": dict(brow_L=1.0, brow_R=1.0, tilt_L=6, tilt_R=6, lid_up=-0.35, lid_low=0.0, gaze=(0, 0),
                      head=(-6, 0, 0), smile=0, O=0.85, open=0.55),
    "mild_pain": dict(brow_L=0.2, brow_R=0.45, tilt_L=22, tilt_R=24, lid_up=0.55, lid_low=0.7, gaze=(0, -0.2),
                      head=(6, -4, -7), smile=0, grimace=0.95, wide=0.1),
    "worried":   dict(brow_L=0.4, brow_R=0.45, tilt_L=20, tilt_R=20, lid_up=0.12, lid_low=0.1, gaze=(-0.2, -0.45),
                      head=(8, 0, 4), smile=0, frown=0.75),
    "excited":   dict(brow_L=0.95, brow_R=0.95, tilt_L=-4, tilt_R=-4, lid_up=-0.15, lid_low=0.35, gaze=(0, 0.1),
                      head=(-5, 0, 3), smile=1.0, open=0.55, wide=0.25),
    "determined": dict(brow_L=-0.35, brow_R=-0.35, tilt_L=-12, tilt_R=-12, lid_up=0.18, lid_low=0.35, gaze=(0, -0.1),
                       head=(4, 0, 0), smile=0.1, wide=0.15, grimace=0.15),
    "proud":     dict(brow_L=0.45, brow_R=0.45, tilt_L=2, tilt_R=2, lid_up=0.15, lid_low=0.4, gaze=(0, 0.05),
                      head=(-6, 0, 5), smile=1.0, wide=0.2, open=0.1),
    "relieved":  dict(brow_L=0.3, brow_R=0.3, tilt_L=10, tilt_R=10, lid_up=0.45, lid_low=0.25, gaze=(0, 0.05),
                      head=(-4, 0, -6), smile=0.75, open=0.05),
}


def expression(name, amount=1.0):
    """Full parameter dict for an expression (blended from neutral by `amount`)."""
    return blend_face(NEUTRAL, {**NEUTRAL, **EXPRESSIONS[name]}, amount)


def blend_face(a, b, t):
    out = {}
    for k in a:
        va, vb = a[k], b.get(k, a[k])
        out[k] = tuple(x + (y - x) * t for x, y in zip(va, vb)) if isinstance(va, tuple) else va + (vb - va) * t
    return out


def apply_face(rig, f, blink=0.0, include_head=False):
    """Pose the face controls from a parameter dict. blink (0..1) is added on top of lid_up."""
    pb = rig.pose.bones
    if include_head:
        pb["head"].rotation_euler = Euler(tuple(math.radians(a) for a in f["head"]), "XYZ")
    for s, sgn in (("L", -1), ("R", 1)):
        b = pb["brow." + s]
        b.location = (0, 0.0055 * f["brow_" + s], 0)
        b.rotation_euler = (0, 0, math.radians(sgn * f["tilt_" + s]))
        up = min(1.0, f["lid_up"] + (1 - f["lid_up"]) * blink)
        pb["lid_up." + s].rotation_euler = (math.radians(62 * up), 0, 0)
        pb["lid_low." + s].rotation_euler = (math.radians(-42 * f["lid_low"]), 0, 0)
    gx, gy = f["gaze"]
    pb["look_target"].location = (0.22 * gx, 0.14 * gy, 0)
    for k in MOUTH:
        pb["face"][k] = float(f[k])


def key_face(rig, frame):
    pb = rig.pose.bones
    for s in ("L", "R"):
        pb["brow." + s].keyframe_insert("location", frame=frame); pb["brow." + s].keyframe_insert("rotation_euler", frame=frame)
        pb["lid_up." + s].keyframe_insert("rotation_euler", frame=frame); pb["lid_low." + s].keyframe_insert("rotation_euler", frame=frame)
    pb["look_target"].keyframe_insert("location", frame=frame)
    for k in MOUTH:
        pb["face"].keyframe_insert(f'["{k}"]', frame=frame)


# ---------------------------------------------------------------- body
def mirror(side, rx, ry, rz):
    """Author once in LEFT-side terms; the right side gets Y and Z negated."""
    return (rx, ry, rz) if side == "L" else (rx, -ry, -rz)


def hand(shape, side, amount=1.0):
    """Finger rotations for a hand shape: relaxed, fist, point, open, cup, thumbs_up."""
    curls = {  # per finger: (base, mid, tip) curl degrees; thumb uses its own axis mix
        "relaxed":   dict(thumb=(10, 10, 8), index=(12, 18, 10), middle=(16, 22, 12), ring=(20, 26, 14), pinky=(24, 30, 16)),
        "fist":      dict(thumb=(30, 35, 30), index=(80, 95, 60), middle=(82, 95, 60), ring=(84, 95, 60), pinky=(86, 95, 60)),
        "point":     dict(thumb=(38, 30, 25), index=(0, 2, 0), middle=(80, 95, 60), ring=(84, 95, 60), pinky=(86, 95, 60)),
        "open":      dict(thumb=(-8, 0, 0), index=(-4, 0, 0), middle=(-2, 0, 0), ring=(0, 0, 0), pinky=(0, 0, 0)),
        "cup":       dict(thumb=(18, 15, 10), index=(30, 35, 20), middle=(32, 35, 20), ring=(34, 35, 20), pinky=(36, 35, 20)),
        "thumbs_up": dict(thumb=(0, 0, 0), index=(80, 95, 60), middle=(82, 95, 60), ring=(84, 95, 60), pinky=(86, 95, 60)),
    }[shape]
    spread = {"open": dict(index=-6, middle=0, ring=5, pinky=10)}.get(shape, {})
    out = {}
    for fn in FINGERS:
        for k in range(3):
            c = curls[fn][k] * amount
            rx = 0.0; ry = 0.0
            if fn == "thumb": rx, rz = -c * 0.15, -c          # v0.2 hand: Z curls the thumb across the palm
            else: rz = -c; rx = spread.get(fn, 0) * amount if k == 0 else 0.0
            if fn == "thumb" and shape == "thumbs_up": ry = (48, 18, 0)[k] * amount   # thumb points up
            out[f"f_{fn}.{k + 1:02d}.{side}"] = mirror(side, rx, ry, rz)
    return out


IDLE = {  # relaxed stand: arms down from the A-pose rest, soft elbows
    "upper_arm.L": (6, 0, -36), "upper_arm.R": mirror("R", 6, 0, -36),
    "forearm.L": (14, -20, 0), "forearm.R": mirror("R", 14, -20, 0),
    "hand.L": (0, 0, 6), "hand.R": mirror("R", 0, 0, 6),
    **hand("relaxed", "L"), **hand("relaxed", "R"),
}


def apply_pose(rig, pose, base=None):
    """pose: {bone: (rx, ry, rz) degrees} plus optional 'hips_loc': (x, up, fwd) metres. Bones not listed reset."""
    pb = rig.pose.bones
    full = dict(base or {}); full.update(pose)
    for b in pb:
        if b.name.startswith(("foot_ik", "knee_pole", "hand_ik", "elbow_pole", "look_target", "brow.", "lid_", "eye.", "face")):
            continue
        r = full.get(b.name)
        b.rotation_euler = Euler(tuple(math.radians(a) for a in r), "XYZ") if r else Euler((0, 0, 0))
    pb["hips"].location = full.get("hips_loc", (0, 0, 0))


def set_world_matrix(rig, bone, world_matrix):
    pb = rig.pose.bones[bone]
    pb.matrix = rig.matrix_world.inverted() @ world_matrix


def place_foot(rig, side, pos, pitch_deg=0.0, yaw_deg=0.0):
    """Put a foot IK control at a world position (ankle) with pitch (+ = toe up) and yaw."""
    rest = rig.data.bones["foot_ik." + side].matrix_local.to_3x3()
    rot = Matrix.Rotation(math.radians(yaw_deg), 3, "Z") @ Matrix.Rotation(math.radians(-pitch_deg), 3, "X")
    m = (rot @ rest).to_4x4(); m.translation = Vector(pos)
    set_world_matrix(rig, "foot_ik." + side, m)


def place_hand(rig, side, pos, pole=None, influence=1.0):
    """Arm IK: put the wrist at a world position (elbow aims at `pole`), blend FK->IK with `influence`."""
    rest = rig.data.bones["hand_ik." + side].matrix_local.to_3x3().to_4x4(); m = rest.copy(); m.translation = Vector(pos)
    set_world_matrix(rig, "hand_ik." + side, m)
    if pole is not None:
        r2 = rig.data.bones["elbow_pole." + side].matrix_local.to_3x3().to_4x4(); m2 = r2.copy(); m2.translation = Vector(pole)
        set_world_matrix(rig, "elbow_pole." + side, m2)
    rig.pose.bones["forearm." + side].constraints["IK_arm"].influence = influence


def look_at_world(rig, point, depsgraph_update):
    """Aim the eyes at a world point (sets the look_target bone)."""
    depsgraph_update()
    rest = rig.data.bones["look_target"].matrix_local.to_3x3().to_4x4()
    m = rest.copy(); m.translation = Vector(point)
    set_world_matrix(rig, "look_target", m)


def key_body(rig, frame):
    for b in rig.pose.bones:
        if b.name.startswith(("brow.", "lid_", "eye.", "face", "look_target")):
            continue
        b.keyframe_insert("rotation_euler", frame=frame)
        if b.name in ("hips",) or b.name.startswith(("foot_ik", "hand_ik", "elbow_pole")):
            b.keyframe_insert("location", frame=frame)
    for s in ("L", "R"):
        rig.pose.bones["forearm." + s].constraints["IK_arm"].keyframe_insert("influence", frame=frame)
