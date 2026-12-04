"""TCP R&D — natural human hand (v0.2): box-modelled palm + fingers + thumb, one subdivided cage.

Replaces the v0.1 Skin-modifier 'tube' fingers that read as robotic. Anatomy cues:
  * a real palm (wider at the knuckles, narrower at the wrist, thicker in the middle)
  * per-finger lengths and widths (middle longest, pinky shortest and thinnest), tapering to the tip
  * an arched knuckle line, slight fan spread, relaxed rest curl increasing toward the pinky
  * the thumb grows from the base of the palm (not from the knuckle line), angled toward the palm side
  * knuckle bumps on the back of the hand, flat-ish finger pads, nails on every digit

Local hand frame: x along the hand (wrist -> fingertips), y across (+ toward the pinky), z dorsal (back of hand).
"""
import bmesh, math
from mathutils import Vector

# per finger: knuckle-line position y, spread (deg, around z), segment lengths, half-width, rest curl per joint (deg)
FINGER_SPEC = {
    "index":  dict(y=-0.0235, spread=-5, segs=(0.040, 0.024, 0.020), r=0.0087, curl=(8, 12, 8)),
    "middle": dict(y=-0.0075, spread=-1, segs=(0.044, 0.028, 0.021), r=0.0090, curl=(9, 14, 9)),
    "ring":   dict(y=0.0080, spread=5, segs=(0.041, 0.026, 0.020), r=0.0085, curl=(11, 16, 10)),
    "pinky":  dict(y=0.0225, spread=11, segs=(0.031, 0.019, 0.017), r=0.0074, curl=(15, 20, 12)),
}
THUMB = dict(base=(0.016, -0.031, -0.003), dir=(0.50, -0.62, -0.52), segs=(0.034, 0.029, 0.024), r=(0.0122, 0.0106, 0.0096))
COLS_Y = [-0.0315, -0.0155, 0.0003, 0.0155, 0.0300]      # palm column boundaries (one column per finger)
KNUCKLE_X = [0.079, 0.085, 0.086, 0.081, 0.070]         # arched knuckle line at those boundaries
ROWS = [  # (x, y-scale, palm-side z, dorsal z)
    (-0.014, 0.70, -0.0090, 0.0085),                    # wrist end (narrow)
    (0.040, 1.00, -0.0125, 0.0105),                     # mid palm (thickest: muscle pads)
    (None, 1.00, -0.0100, 0.0098),                      # knuckle row
]
ORDER = ("thumb", "index", "middle", "ring", "pinky")


def frame(J, side):
    """World-space hand frame from the rig joints: origin, x (fingers), y (across), z (dorsal)."""
    sx = 1 if side == "L" else -1
    d = J["d." + side].normalized(); a = Vector((0, 1, 0))
    n = d.cross(a).normalized() * sx
    return J["wr." + side], d, a, n


def to_world(F, p):
    o, d, a, n = F
    return o + d * p[0] + a * p[1] + n * p[2]


def _finger_local(name):
    s = FINGER_SPEC[name]
    i = ("index", "middle", "ring", "pinky").index(name)
    x0 = (KNUCKLE_X[i] + KNUCKLE_X[i + 1]) / 2
    p = Vector((x0, s["y"], 0.0)); pts = [p.copy()]
    sp = math.radians(s["spread"]); pitch = 0.0
    for L, c in zip(s["segs"], s["curl"]):
        pitch -= math.radians(c)
        t = Vector((math.cos(sp) * math.cos(pitch), math.sin(sp) * math.cos(pitch), math.sin(pitch)))
        p = p + t * L; pts.append(p.copy())
    return pts


def _thumb_local():
    p = Vector(THUMB["base"]); t = Vector(THUMB["dir"]).normalized(); pts = [p.copy()]
    for L in THUMB["segs"]:
        p = p + t * L; pts.append(p.copy())
        t = (t + Vector((0.30, 0.20, 0.02))).normalized()   # thumb arcs toward the index finger
    return pts


def chains(J, side):
    """{digit: [4 world points]} — joint positions used for both the mesh and the bones."""
    F = frame(J, side)
    out = {"thumb": [to_world(F, p) for p in _thumb_local()]}
    for fn in ("index", "middle", "ring", "pinky"):
        out[fn] = [to_world(F, p) for p in _finger_local(fn)]
    return out


def dorsal(J, side):
    return frame(J, side)[3]


def build(J, side, skin_mat, nail_mat, mesh_obj, ellipsoid):
    """Build the hand cage (world space). Returns (hand_object, [(nail_object, bone_name)])."""
    F = frame(J, side)
    W = lambda p: tuple(to_world(F, p))
    verts, faces = [], []

    def add(p):
        verts.append(W(p)); return len(verts) - 1

    # palm lattice V[(row, col, side)]  side 0 = palm, 1 = dorsal
    V = {}
    for i, (x, ys, zb, zt) in enumerate(ROWS):
        for j, y in enumerate(COLS_Y):
            xx = KNUCKLE_X[j] if x is None else x
            knuckle_bump = 0.0016 if (i == 2 and 0 < j < 4) else 0.0
            V[(i, j, 0)] = add((xx, y * ys, zb))
            V[(i, j, 1)] = add((xx - 0.002 * (i == 2), y * ys, zt + knuckle_bump))
    for i in range(2):
        for j in range(4):
            faces.append((V[(i, j, 1)], V[(i + 1, j, 1)], V[(i + 1, j + 1, 1)], V[(i, j + 1, 1)]))
            faces.append((V[(i, j, 0)], V[(i, j + 1, 0)], V[(i + 1, j + 1, 0)], V[(i + 1, j, 0)]))
        faces.append((V[(i, 4, 0)], V[(i, 4, 1)], V[(i + 1, 4, 1)], V[(i + 1, 4, 0)]))     # pinky side
    faces.append((V[(1, 0, 0)], V[(2, 0, 0)], V[(2, 0, 1)], V[(1, 0, 1)]))                 # index side, upper
    for j in range(4):
        faces.append((V[(0, j, 0)], V[(0, j, 1)], V[(0, j + 1, 1)], V[(0, j + 1, 0)]))     # wrist cap

    def digit(base_quad, pts, radii, flat, frame_fn):
        """Extrude a digit from a palm quad through its joint points, ending in a rounded tip."""
        prev = list(base_quad)
        stations = []
        for k in range(3):
            a, b = pts[k], pts[k + 1]
            for s, bump in ((0.12 if k == 0 else 0.0, 1.10 if k > 0 else 1.0), (0.55, 0.96)):
                stations.append((a.lerp(b, s), (b - a).normalized(), radii[k] * bump * (1 - 0.06 * s)))
        t_end = (pts[3] - pts[2]).normalized()
        stations.append((pts[3] - t_end * 0.004, t_end, radii[2] * 0.86))
        for c, t, r in stations:
            l, u = frame_fn(t)
            ring = [add(c - l * r - u * r * flat), add(c + l * r - u * r * flat * 0.92),
                    add(c + l * r + u * r * flat), add(c - l * r + u * r * flat)]
            for q in range(4):
                faces.append((prev[q], prev[(q + 1) % 4], ring[(q + 1) % 4], ring[q]))
            prev = ring
        c = pts[3] + t_end * 0.001; l, u = frame_fn(t_end); r = radii[2] * 0.42
        cap = [add(c - l * r - u * r), add(c + l * r - u * r), add(c + l * r + u * r), add(c - l * r + u * r)]
        for q in range(4):
            faces.append((prev[q], prev[(q + 1) % 4], cap[(q + 1) % 4], cap[q]))
        faces.append(tuple(cap))

    def finger_frame(t):
        l = Vector((0, 0, 1)).cross(t).normalized(); return l, t.cross(l).normalized()

    for jj, fn in enumerate(("index", "middle", "ring", "pinky")):
        s = FINGER_SPEC[fn]
        base = (V[(2, jj, 0)], V[(2, jj + 1, 0)], V[(2, jj + 1, 1)], V[(2, jj, 1)])
        digit(base, _finger_local(fn), (s["r"], s["r"] * 0.92, s["r"] * 0.84), 0.86, finger_frame)

    def thumb_frame(t):
        l = Vector((1, 0, 0)); l = (l - t * l.dot(t)).normalized()
        u = t.cross(l).normalized()
        if u.z < 0: u = -u
        return l, u
    tb = (V[(0, 0, 0)], V[(1, 0, 0)], V[(1, 0, 1)], V[(0, 0, 1)])
    digit(tb, _thumb_local(), THUMB["r"], 0.90, thumb_frame)

    obj = mesh_obj(f"TCP_Hand.{side}", verts, faces, skin_mat)
    bm = bmesh.new(); bm.from_mesh(obj.data)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(obj.data); bm.free()
    for p in obj.data.polygons: p.use_smooth = True

    # nails: flattened ellipsoids on the back of each distal segment
    nails = []
    for fn in ORDER:
        pts = _thumb_local() if fn == "thumb" else _finger_local(fn)
        r = THUMB["r"][2] if fn == "thumb" else FINGER_SPEC[fn]["r"] * 0.84
        t = (pts[3] - pts[2]).normalized()
        l, u = (thumb_frame if fn == "thumb" else finger_frame)(t)
        c = pts[2].lerp(pts[3], 0.62) + u * r * 0.80
        n = ellipsoid(f"TCP_Nail_{fn}.{side}", W(c), (1, 1, 1), nail_mat, 16, 8)
        o_, d_, a_, n_ = F
        tw = (d_ * t.x + a_ * t.y + n_ * t.z).normalized(); uw = (d_ * u.x + a_ * u.y + n_ * u.z).normalized()
        lw = uw.cross(tw).normalized()
        from mathutils import Matrix
        m = Matrix((tw * r * 0.95, lw * r * 0.80, uw * 0.0014)).transposed().to_4x4(); m.translation = Vector(W(c))
        n.matrix_world = m
        nails.append((n, f"f_{fn}.03.{side}"))
    return obj, nails


def weight(obj, segments, falloff=0.0035, reach=0.012, max_inf=3):
    """Deterministic skinning: each vertex weighted to its nearest bone segments (smooth Gaussian blend).
    segments: {bone_name: (head_world, tail_world)}"""
    groups = {b: obj.vertex_groups.new(name=b) for b in segments}
    for v in obj.data.vertices:
        p = obj.matrix_world @ v.co; ds = {}
        for b, (h, t) in segments.items():
            ab = t - h; s = max(0.0, min(1.0, (p - h).dot(ab) / max(ab.length_squared, 1e-12)))
            ds[b] = (p - h.lerp(t, s)).length
        dmin = min(ds.values())
        ws = {b: math.exp(-((d - dmin) / falloff) ** 2) for b, d in ds.items() if d - dmin < reach}
        top = sorted(ws.items(), key=lambda kv: -kv[1])[:max_inf]; tot = sum(w for _, w in top)
        for b, w in top: groups[b].add([v.index], w / tot, "REPLACE")
