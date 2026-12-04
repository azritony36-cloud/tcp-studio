"""TCP R&D — Protagonist 3D v0.1 (non-production).

Original 3D interpretation of the PAGE 001 protagonist (src/page001/poc/Protagonist.tsx):
dark wavy/curly hair, warm skin, large brown eyes, dark angled brows, drawn-on mouth,
Electric Blue crew-neck tee with Acid Yellow neckline trim, ink outline.

100% procedural: every mesh, material and bone is created by this script. No third-party
assets, no AI generation, no credits.

Run:  blender -b --factory-startup --python build_protagonist.py -- <out_dir>
Out:  protagonist_v01.blend, protagonist_v01.glb, build_report.json
"""
import bpy, bmesh, sys, os, json, math, time, random
from mathutils import Vector, Matrix, Euler
from mathutils.bvhtree import BVHTree

T0 = time.time()
_args = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
OUT = _args[0] if _args else "."
# Character config: defaults = the PAGE 001/002 protagonist. Pass a JSON file as the 2nd arg for another character.
CFG = {"name": "protagonist_v01", "hair_style": "curly", "outfit": "tee", "glasses": False, "brow_scale": 1.0,
       "head_scale": 1.24, "seed": 7, "colors": {}}
if len(_args) > 1:
    _c = json.load(open(_args[1])); CFG.update({k: v for k, v in _c.items() if k != "colors"}); CFG["colors"].update(_c.get("colors", {}))
os.makedirs(OUT, exist_ok=True)
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.append(HERE)
SKILLS = os.path.abspath(os.path.join(HERE, "../../../../.claude/skills/scenario-blender-rigging/scripts"))
sys.path.append(SKILLS)
import bx_rig as R  # skill module (verified binding + weight report)
from tcp_palette import hexrgb, PALETTE as P0
import tcp_hand

random.seed(CFG["seed"])
P = dict(P0); C = {"shirt": P0["blue"], "trim": P0["yellow"], "pants": "#2A2A35", "shoe": P0["paper"], "sole": P0["ink"],
                    "vest": P0["ink"], "glasses": P0["ink"]}
for k in ("skin", "hair", "iris"):
    if k in CFG["colors"]: P[k] = CFG["colors"][k]
C.update({k: v for k, v in CFG["colors"].items() if k in C})
VEST = CFG["outfit"] == "shirt_vest"
bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
COL = bpy.data.collections.new("TCP_Protagonist"); scene.collection.children.link(COL)

def link(o):
    COL.objects.link(o); return o

# ---------------------------------------------------------------- materials
def mat(name, color, rough=0.6, sss=0.0, sheen=0.0, coat=0.0, emit=0.0):
    m = bpy.data.materials.new(name)
    if m.node_tree is None: m.use_nodes = True
    b = m.node_tree.nodes.get("Principled BSDF")
    b.inputs["Base Color"].default_value = (*hexrgb(color), 1)
    b.inputs["Roughness"].default_value = rough
    if sss: b.inputs["Subsurface Weight"].default_value = sss; b.inputs["Subsurface Radius"].default_value = (0.9, 0.35, 0.2)
    if sheen: b.inputs["Sheen Weight"].default_value = sheen
    if coat: b.inputs["Coat Weight"].default_value = coat
    if emit: b.inputs["Emission Color"].default_value = (*hexrgb(color), 1); b.inputs["Emission Strength"].default_value = emit
    m.diffuse_color = (*hexrgb(color), 1)
    return m

def ink_material():
    """Inverted-hull outline: shows ink only on front-facing hull faces (works in EEVEE and Cycles)."""
    m = bpy.data.materials.new("TCP_Ink_Outline")
    if m.node_tree is None: m.use_nodes = True
    nt = m.node_tree; nt.nodes.clear()
    out = nt.nodes.new("ShaderNodeOutputMaterial"); mix = nt.nodes.new("ShaderNodeMixShader")
    em = nt.nodes.new("ShaderNodeEmission"); em.inputs[0].default_value = (*hexrgb(P["ink"]), 1)
    tr = nt.nodes.new("ShaderNodeBsdfTransparent"); geo = nt.nodes.new("ShaderNodeNewGeometry")
    # transparent when back-facing OR for any non-camera ray (otherwise the hull shadows the body in Cycles)
    lp = nt.nodes.new("ShaderNodeLightPath"); inv = nt.nodes.new("ShaderNodeMath"); inv.operation = "SUBTRACT"
    inv.inputs[0].default_value = 1.0; mx = nt.nodes.new("ShaderNodeMath"); mx.operation = "MAXIMUM"
    nt.links.new(lp.outputs["Is Camera Ray"], inv.inputs[1]); nt.links.new(geo.outputs["Backfacing"], mx.inputs[0])
    nt.links.new(inv.outputs[0], mx.inputs[1]); nt.links.new(mx.outputs[0], mix.inputs[0])
    nt.links.new(em.outputs[0], mix.inputs[1]); nt.links.new(tr.outputs[0], mix.inputs[2])
    nt.links.new(mix.outputs[0], out.inputs[0])
    m.use_backface_culling = True
    m.diffuse_color = (*hexrgb(P["ink"]), 1)
    return m

M = {
    "skin": mat("TCP_Skin", P["skin"], 0.55, sss=0.12),
    "hair": mat("TCP_Hair", P["hair"], 0.55, sheen=0.12),
    "shirt": mat("TCP_Shirt", C["shirt"], 0.8, sheen=0.3),
    "vest": mat("TCP_Vest_Knit", C["vest"], 0.9, sheen=0.5),
    "glasses": mat("TCP_Glasses", C["glasses"], 0.35, coat=0.5),
    "trim": mat("TCP_Trim", C["trim"], 0.7),
    "pants": mat("TCP_Trousers", C["pants"], 0.85, sheen=0.2),
    "shoe": mat("TCP_Shoe", C["shoe"], 0.4 if VEST else 0.5, coat=0.4 if VEST else 0.0),
    "sole": mat("TCP_Sole", C["sole"], 0.6),
    "brow": mat("TCP_Brow", P["hair"], 0.7),
    "nail": mat("TCP_Nail", "#F4D6C8", 0.25, coat=0.6),
    "lip_ink": mat("TCP_Mouth_Ink", P["ink"], 0.6),
    "ink": ink_material(),
}

# eye: object-space gradient -> sclera / brown iris / pupil (iris follows the eye bone)
def eye_material():
    m = bpy.data.materials.new("TCP_Eye")
    if m.node_tree is None: m.use_nodes = True
    nt = m.node_tree; b = nt.nodes["Principled BSDF"]
    b.inputs["Roughness"].default_value = 0.08; b.inputs["Coat Weight"].default_value = 0.6
    tc = nt.nodes.new("ShaderNodeTexCoord"); sep = nt.nodes.new("ShaderNodeSeparateXYZ")
    neg = nt.nodes.new("ShaderNodeMath"); neg.operation = "MULTIPLY"; neg.inputs[1].default_value = -1
    ramp = nt.nodes.new("ShaderNodeValToRGB"); cr = ramp.color_ramp; cr.interpolation = "CONSTANT"
    cr.elements[0].position = 0.0; cr.elements[0].color = (*hexrgb("#FFFDF7"), 1)
    cr.elements[1].position = 0.80; cr.elements[1].color = (*hexrgb(P["iris"]), 1)
    e = cr.elements.new(0.935); e.color = (*hexrgb(P["ink"]), 1)
    nt.links.new(tc.outputs["Object"], sep.inputs[0]); nt.links.new(sep.outputs["Y"], neg.inputs[0])
    nt.links.new(neg.outputs[0], ramp.inputs[0]); nt.links.new(ramp.outputs[0], b.inputs["Base Color"])
    m.diffuse_color = (1, 1, 1, 1)
    return m
M["eye"] = eye_material()

# mouth: UV.v bands -> tongue / dark interior / teeth (UVs never move with shape keys)
def mouth_material():
    m = bpy.data.materials.new("TCP_Mouth_Interior")
    if m.node_tree is None: m.use_nodes = True
    nt = m.node_tree; b = nt.nodes["Principled BSDF"]; b.inputs["Roughness"].default_value = 0.5
    uv = nt.nodes.new("ShaderNodeUVMap"); sep = nt.nodes.new("ShaderNodeSeparateXYZ")
    ramp = nt.nodes.new("ShaderNodeValToRGB"); cr = ramp.color_ramp; cr.interpolation = "CONSTANT"
    cr.elements[0].position = 0.0; cr.elements[0].color = (*hexrgb("#D8707A"), 1)
    cr.elements[1].position = 0.30; cr.elements[1].color = (*hexrgb("#5A1E28"), 1)
    e = cr.elements.new(0.80); e.color = (*hexrgb("#FFF8EE"), 1)
    nt.links.new(uv.outputs[0], sep.inputs[0]); nt.links.new(sep.outputs["Y"], ramp.inputs[0])
    nt.links.new(ramp.outputs[0], b.inputs["Base Color"])
    m.diffuse_color = (*hexrgb("#5A1E28"), 1)
    return m
M["mouth"] = mouth_material()

def outline(o, thick):
    """Ink outline as an inverted hull (Solidify, flipped normals, ink material slot)."""
    o.data.materials.append(M["ink"])
    s = o.modifiers.new("TCP_Outline", "SOLIDIFY")
    s.thickness = thick; s.offset = 1; s.use_flip_normals = True; s.use_rim = False
    s.material_offset = len(o.data.materials) - 1; s.material_offset_rim = s.material_offset
    s.use_quality_normals = True

def smooth(o):
    for p in o.data.polygons: p.use_smooth = True

def subsurf(o, view=1, render=2):
    m = o.modifiers.new("Subdiv", "SUBSURF"); m.levels = view; m.render_levels = render

def mesh_obj(name, verts, faces, material=None):
    me = bpy.data.meshes.new(name); me.from_pydata(verts, [], faces); me.update()
    o = link(bpy.data.objects.new(name, me))
    if material: me.materials.append(material)
    return o

def ellipsoid(name, center, radii, material, seg=32, rings=16):
    bm = bmesh.new(); bmesh.ops.create_uvsphere(bm, u_segments=seg, v_segments=rings, radius=1.0)
    for v in bm.verts: v.co = Vector((v.co.x * radii[0], v.co.y * radii[1], v.co.z * radii[2]))
    me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free()
    o = link(bpy.data.objects.new(name, me)); o.location = center; me.materials.append(material); smooth(o)
    return o

def tube(name, pts, radii, material, sides=12, flat=1.0, caps=True):
    """Sweep a circle along a polyline (pts world space). flat<1 squashes along the frame normal."""
    verts, faces = [], []
    n = len(pts)
    for i, p in enumerate(pts):
        p = Vector(p); t = (Vector(pts[min(i + 1, n - 1)]) - Vector(pts[max(i - 1, 0)])).normalized()
        up = Vector((0, -1, 0)) if abs(t.y) < 0.9 else Vector((0, 0, 1))
        a = t.cross(up).normalized(); b = t.cross(a).normalized()
        for k in range(sides):
            ang = 2 * math.pi * k / sides
            verts.append(p + radii[i] * (math.cos(ang) * a + flat * math.sin(ang) * b))
    for i in range(n - 1):
        for k in range(sides):
            a0 = i * sides + k; a1 = i * sides + (k + 1) % sides
            faces.append((a0, a1, a1 + sides, a0 + sides))
    if caps:
        verts.append(Vector(pts[0])); verts.append(Vector(pts[-1]))
        c0, c1 = len(verts) - 2, len(verts) - 1
        for k in range(sides):
            faces.append((c0, (k + 1) % sides, k))
            faces.append((c1, (n - 1) * sides + k, (n - 1) * sides + (k + 1) % sides))
    o = mesh_obj(name, [tuple(v) for v in verts], faces, material); smooth(o)
    return o

def ring(name, center, radius, minor, material, axis="Z", sx=1.0, sy=1.0, seg=48):
    bm = bmesh.new()
    bmesh.ops.create_circle(bm, cap_ends=False, radius=1, segments=seg)
    me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free()
    pts = [Vector((v.co.x * radius * sx, v.co.y * radius * sy, 0)) for v in me.vertices]
    bpy.data.meshes.remove(me)
    pts.append(pts[0])
    o = tube(name, [tuple(Vector(center) + p) for p in pts], [minor] * len(pts), material, sides=10, caps=False)
    return o

# ---------------------------------------------------------------- proportions (metres, Z up, faces -Y)
# Stylised human: ~1.74 m incl. hair, head ~0.25 m (≈6.5 heads): youthful, not childish.
H = Vector((0, 0, 1.575))         # head centre
HS = CFG["head_scale"]            # stylised head scale (big TCP head, built at 1.0 then scaled)
ARM_A = math.radians(42)          # A-pose angle below horizontal
def arm_pts(side):
    s = side; d = Vector((s * math.cos(ARM_A), 0, -math.sin(ARM_A)))
    sh = Vector((s * 0.165, 0.0, 1.355))
    el = sh + d * 0.27 + Vector((0, 0.012, 0))      # tiny backward pre-bend so elbow flexes forward
    wr = el + d * 0.245 - Vector((0, 0.012, 0))
    palm = wr + d * 0.085
    return sh, el, wr, palm, d

J = {}  # joints
J["pelvis"] = Vector((0, 0, 0.97)); J["spine"] = Vector((0, 0, 1.09)); J["chest"] = Vector((0, 0, 1.235))
J["neck0"] = Vector((0, 0.005, 1.385)); J["neck1"] = Vector((0, 0.01, 1.445))
for side, sx in (("L", 1), ("R", -1)):
    sh, el, wr, palm, d = arm_pts(sx)
    J["clav." + side] = Vector((sx * 0.03, 0.0, 1.365)); J["sh." + side] = sh; J["el." + side] = el
    J["wr." + side] = wr; J["palm." + side] = palm; J["d." + side] = d
    J["hip." + side] = Vector((sx * 0.098, 0.0, 0.93)); J["knee." + side] = Vector((sx * 0.097, -0.012, 0.52))
    J["ankle." + side] = Vector((sx * 0.10, 0.02, 0.095)); J["ball." + side] = Vector((sx * 0.10, -0.085, 0.03))
    J["toe." + side] = Vector((sx * 0.10, -0.15, 0.03))

# fingers: natural hand model (tcp_hand.py) — the same joint points drive the hand mesh and the finger bones
FINGERS = tcp_hand.ORDER
def finger_chain(side, name):
    return tcp_hand.chains(J, side)[name], None

# ---------------------------------------------------------------- body (skin modifier -> one continuous mesh)
verts, edges, radii = [], [], []
def node(p, r):
    verts.append(tuple(p)); radii.append(r); return len(verts) - 1
iP = node(J["pelvis"], (0.135, 0.10)); iS = node(J["spine"], (0.12, 0.088)); iC = node(J["chest"], (0.145, 0.098))
iN0 = node(J["neck0"], (0.052, 0.052)); iN1 = node(J["neck1"], (0.047, 0.047))
edges += [(iP, iS), (iS, iC), (iC, iN0), (iN0, iN1)]
for side in ("L", "R"):
    iSh = node(J["sh." + side], (0.05, 0.05)); edges.append((iC, iSh))
    iM = node(J["sh." + side].lerp(J["el." + side], 0.5), (0.044, 0.044)); edges.append((iSh, iM))
    iE = node(J["el." + side], (0.039, 0.039)); edges.append((iM, iE))
    iF = node(J["el." + side].lerp(J["wr." + side], 0.45), (0.037, 0.035)); edges.append((iE, iF))
    iW = node(J["wr." + side], (0.027, 0.022)); edges.append((iF, iW))
    iWs = node(J["wr." + side] + J["d." + side] * 0.018, (0.021, 0.017)); edges.append((iW, iWs))   # stub inside the hand
    iH = node(J["hip." + side], (0.095, 0.095)); edges.append((iP, iH))
    iT = node(J["hip." + side].lerp(J["knee." + side], 0.5), (0.078, 0.078)); edges.append((iH, iT))
    iK = node(J["knee." + side], (0.056, 0.056)); edges.append((iT, iK))
    iCa = node(J["knee." + side].lerp(J["ankle." + side], 0.4), (0.054, 0.054)); edges.append((iK, iCa))
    iA = node(J["ankle." + side], (0.046, 0.046)); edges.append((iCa, iA))
    iB = node(J["ball." + side], (0.05, 0.04)); edges.append((iA, iB))
    iTo = node(J["toe." + side], (0.042, 0.032)); edges.append((iB, iTo))

me = bpy.data.meshes.new("TCP_Body"); me.from_pydata(verts, edges, []); me.update()
body = link(bpy.data.objects.new("TCP_Body", me))
sk = body.modifiers.new("Skin", "SKIN"); sk.use_smooth_shade = True; sk.branch_smoothing = 0.6
for i, r in enumerate(radii):
    sv = me.skin_vertices[0].data[i]; sv.radius = r; sv.use_root = (i == iP)
with bpy.context.temp_override(object=body, active_object=body, selected_objects=[body]):
    bpy.ops.object.modifier_apply(modifier="Skin")
# one level of real subdivision baked in for smoother joints; render subdiv stays a modifier
with bpy.context.temp_override(object=body, active_object=body, selected_objects=[body]):
    m = body.modifiers.new("pre", "SUBSURF"); m.levels = 1; bpy.ops.object.modifier_apply(modifier="pre")
smooth(body)

# material zones by face centre: shirt / skin / trousers / shoes
ZONES = ("skin", "shirt", "pants", "shoe", "sole", "vest")
for k in ZONES: body.data.materials.append(M[k])
ZI = {k: i for i, k in enumerate(ZONES)}
def along(p, a, b):
    ab = b - a; return max(0.0, min(1.0, (p - a).dot(ab) / ab.length_squared))
def zone(p):
    if p.z < 0.028: return "sole"
    if p.z < 0.155: return "shoe"
    if abs(p.x) > 0.30 and not VEST: return "skin"    # forearms, hands, thumbs
    if p.z < 0.905 and abs(p.x) < 0.25: return "pants"
    for s in ("L", "R"):
        sgn = 1 if s == "L" else -1
        def segd(a, b):
            t_ = along(p, a, b); return (p - a.lerp(b, t_)).length
        arm_d = min(segd(J["sh." + s], J["el." + s]), segd(J["el." + s], J["wr." + s]), segd(J["wr." + s], J["palm." + s] + J["d." + s] * 0.07))
        if p.x * sgn > 0.13 and p.z > 0.6 and arm_d < 0.075:
            t = along(p, J["sh." + s], J["el." + s])
            if (p - J["sh." + s]).length < 0.065 or (t < 0.6 and (p - J["sh." + s]).length < 0.29):
                return "shirt"
            if VEST and (p - J["wr." + s]).dot(J["d." + s]) < -0.012:
                return "shirt"                       # long sleeves down to the wrist
            return "skin"
    if VEST and abs(p.x) > 0.30: return "skin"
    if p.z > 1.392: return "skin"
    if VEST:
        armhole = abs(p.x) > 0.118 and p.z > 1.22
        vneck = p.y < -0.02 and p.z > 1.17 and abs(p.x) < (p.z - 1.17) * 0.42
        return "shirt" if (armhole or vneck) else "vest"
    return "shirt"
for poly in body.data.polygons:
    poly.material_index = ZI[zone(poly.center)]
# cloth volume: push shirt/trouser verts outward a touch
vz = {}
for poly in body.data.polygons:
    for vi in poly.vertices: vz.setdefault(vi, set()).add(poly.material_index)
for v in body.data.vertices:
    zs = vz.get(v.index, set())
    if zs == {ZI["shirt"]}: v.co += v.normal * 0.007
    elif zs == {ZI["pants"]}: v.co += v.normal * 0.004
    elif zs == {ZI["vest"]}: v.co += v.normal * 0.010
    elif zs <= {ZI["shoe"], ZI["sole"]}: v.co += v.normal * 0.006

# ---------------------------------------------------------------- head
bm = bmesh.new(); bmesh.ops.create_uvsphere(bm, u_segments=48, v_segments=32, radius=1.0)
for v in bm.verts:
    x, y, z = v.co
    lower = max(0.0, -z)
    x *= 1 - 0.36 * lower ** 1.5                       # jaw taper
    y *= 1 - 0.12 * lower ** 1.5
    if y < 0: y -= 0.16 * lower ** 2 * (-y)            # chin forward
    if y > 0: y *= 1 + 0.10 * max(0.0, z)              # cranium back
    if y < 0 and z > 0.15: y *= 1 - 0.06 * z           # flatter forehead
    v.co = Vector((x * 0.098, y * 0.108, z * 0.128))
headme = bpy.data.meshes.new("TCP_Head"); bm.to_mesh(headme); bm.free()
head = link(bpy.data.objects.new("TCP_Head", headme)); head.location = H
headme.materials.append(M["skin"]); smooth(head)
bpy.context.view_layer.update()
bvh = BVHTree.FromObject(head, bpy.context.evaluated_depsgraph_get())  # head-local space
def face_y(x, z):
    """y of the front face surface at head-local (x, z)."""
    hit = bvh.ray_cast(Vector((x, -1.0, z)), Vector((0, 1, 0)))
    return hit[0].y if hit[0] else -0.09

EYE_R = 0.0232
eyes, lids = {}, {}
for side, sx in (("L", 1), ("R", -1)):
    ex, ez = sx * 0.041, 0.006
    ey = face_y(ex, ez) + EYE_R * 0.55
    c = H + Vector((ex, ey, ez))
    e = ellipsoid("TCP_Eye." + side, c, (EYE_R,) * 3, M["eye"], seg=32, rings=16)
    # sphere authored at unit scale so the shader's object coords are normalised
    for v in e.data.vertices: v.co /= EYE_R
    e.scale = (EYE_R,) * 3
    eyes[side] = e
    for part, (zmin, zmax, rot) in {"up": (0.0, 1.0, -58), "low": (-1.0, 0.0, 62)}.items():
        bm = bmesh.new(); bmesh.ops.create_uvsphere(bm, u_segments=32, v_segments=16, radius=EYE_R * 1.13)
        rm = [v for v in bm.verts if (v.co.z < -1e-6 if part == "up" else v.co.z > 1e-6)]
        bmesh.ops.delete(bm, geom=rm, context="VERTS")
        bmesh.ops.rotate(bm, verts=bm.verts, cent=(0, 0, 0), matrix=Matrix.Rotation(math.radians(rot), 3, "X"))
        lme = bpy.data.meshes.new(f"TCP_Lid_{part}.{side}"); bm.to_mesh(lme); bm.free()
        lo = link(bpy.data.objects.new(f"TCP_Lid_{part}.{side}", lme)); lo.location = c
        lme.materials.append(M["skin"]); lme.materials.append(M["lip_ink"]); smooth(lo)
        # ink lash line on the lid's free edge (the rim ring)
        rim_z = 0.0
        for poly in lme.polygons:
            vs = [lme.vertices[i].co for i in poly.vertices]
            unrot = [Matrix.Rotation(math.radians(-rot), 3, "X") @ v for v in vs]
            if min(abs(u.z) for u in unrot) < EYE_R * 0.2 and part == "up":
                poly.material_index = 1
        s = lo.modifiers.new("Solid", "SOLIDIFY"); s.thickness = 0.0018; s.offset = 1
        lids[(part, side)] = lo
    # brow: thick tapered arc, hugging the forehead
    bpts, brad = [], []
    for k in range(9):
        t = k / 8.0
        x = sx * (0.016 + 0.044 * t); z = 0.040 + 0.010 * math.sin(math.pi * min(1, t * 1.15)) - 0.004 * t
        y = face_y(x, z) - 0.004
        bpts.append(tuple(H + Vector((x, y, z)))); brad.append((0.0082 * (1 - 0.40 * t) + 0.0022) * CFG["brow_scale"])
    brow = tube("TCP_Brow." + side, bpts, brad, M["brow"], sides=10, flat=0.55)
    lids[("brow", side)] = brow
    # ear
    ear = ellipsoid("TCP_Ear." + side, H + Vector((sx * 0.094, 0.006, -0.004)), (0.013, 0.021, 0.03), M["skin"], 24, 12)
    ear.rotation_euler = (0, 0, sx * math.radians(-18)); lids[("ear", side)] = ear

nz = -0.028
nose = ellipsoid("TCP_Nose", H + Vector((0, face_y(0, nz) - 0.004, nz)), (0.0115, 0.013, 0.019), M["skin"], 24, 12)
nose.rotation_euler = (math.radians(-20), 0, 0)

# mouth: drawn-on lens shape that conforms to the face; expressions are shape keys
MZ = -0.068; MW = 0.031; RIM = 0.0016
NU, NV = 25, 7
def mouth_shape(w=1.0, h=0.0009, curve=0.0, p=0.8, lift=0.0, asym=0.0):
    pts = []
    for j in range(NV + 2):                     # rows: 0 = lower rim, 1..NV = interior, NV+1 = upper rim
        for i in range(NU):
            u = -1 + 2 * i / (NU - 1)
            if 1 <= j <= NV:
                v = -1 + 2 * (j - 1) / (NV - 1); rim = 0.0
            else:
                v = -1.0 if j == 0 else 1.0; rim = RIM
            env = (1 - u * u) ** p
            x = u * (MW * w + rim)
            zc = curve * u * u + asym * u + lift
            z = zc + v * (h * env) + (math.copysign(rim, v) if rim else 0.0)
            pts.append((x, z))
    return pts
def mouth_verts(pts):
    return [tuple(H + Vector((x, face_y(x, MZ + z) - 0.0012, MZ + z))) for x, z in pts]
basis = mouth_shape()
mfaces, mmat = [], []
for j in range(NV + 1):
    for i in range(NU - 1):
        a = j * NU + i; mfaces.append((a, a + 1, a + NU + 1, a + NU)); mmat.append(1 if j in (0, NV) else 0)
mouth = mesh_obj("TCP_Mouth", mouth_verts(basis), mfaces)
mouth.data.materials.append(M["mouth"]); mouth.data.materials.append(M["lip_ink"])
for poly, mi in zip(mouth.data.polygons, mmat): poly.material_index = mi
uvl = mouth.data.uv_layers.new(name="UVMap")
for poly in mouth.data.polygons:
    for li, vi in zip(poly.loop_indices, poly.vertices):
        j, i = divmod(vi, NU); uvl.data[li].uv = (i / (NU - 1), min(1, max(0, (j - 1) / (NV - 1))))
smooth(mouth)
MOUTH_KEYS = {
    "smile":   dict(curve=0.0105, w=1.08, lift=-0.002, h=0.0016),
    "frown":   dict(curve=-0.008, w=0.92, lift=0.002),
    "open":    dict(h=0.0115, w=0.9, p=0.7, lift=-0.003),
    "wide":    dict(w=1.38, h=0.0016),
    "O":       dict(w=0.52, h=0.0095, p=0.5, lift=-0.002),
    "grimace": dict(w=1.3, h=0.0048, curve=-0.004, p=0.35, asym=0.0025),
}
mouth.shape_key_add(name="Basis")
bas = mouth_verts(basis)
for kname, kw in MOUTH_KEYS.items():
    kb = mouth.shape_key_add(name=kname); kb.value = 0.0
    for v, co in zip(kb.data, mouth_verts(mouth_shape(**kw))): v.co = co

# hair: metaball curls over the cranium, converted to mesh
mb = bpy.data.metaballs.new("TCP_HairMB"); mb.resolution = 0.006; mb.render_resolution = 0.004; mb.threshold = 0.6
mbo = link(bpy.data.objects.new("TCP_Hair", mb)); mbo.location = H
N = 420; golden = math.pi * (3 - math.sqrt(5)); placed = 0
NEAT = CFG["hair_style"] == "neat"
for i in range(N if not NEAT else 0):
    zz = 1 - 2 * (i + 0.5) / N; r = math.sqrt(1 - zz * zz); th = golden * i
    ux, uy, uz = math.cos(th) * r, math.sin(th) * r, zz
    front = uy < -0.2
    keep = (uz > 0.62) if front else (uz > -0.05 if abs(ux) > 0.6 else uz > -0.42 if uy > 0.3 else uz > 0.05)
    if not keep or random.random() < 0.2: continue
    lift = 1.0 + (0.06 if uz > 0.6 else 0.02)
    p = Vector((ux * 0.098 * lift, uy * 0.108 * lift, uz * 0.128 * lift))
    if front: p += Vector((0.012 * (1 if ux < 0 else -0.3), -0.008, -0.004))   # swept fringe
    el = mb.elements.new(); el.co = p; el.radius = random.uniform(0.027, 0.037); placed += 1
if NEAT:   # tidy short cut: smooth cap, side parting on his left, fringe swept to his right
    N2 = 900
    for i in range(N2):
        zz = 1 - 2 * (i + 0.5) / N2; r = math.sqrt(1 - zz * zz); th = golden * i
        ux, uy, uz = math.cos(th) * r, math.sin(th) * r, zz
        front = uy < -0.2
        keep = (uz > 0.66) if front else (uz > 0.10 if abs(ux) > 0.62 else uz > -0.50 + 0.25 * max(0.0, abs(ux) - 0.2) if uy > 0.3 else uz > 0.18)
        if not keep: continue
        if uz > 0.45 and abs(ux - 0.36) < 0.05 and uy < 0.45: continue           # side parting groove
        top = max(0.0, uz - 0.3)
        lift = (0.985 if abs(ux) > 0.62 else 1.0) + 0.05 * top * (1.0 if ux < 0.36 else 0.4)
        q = Vector((ux * 0.098 * lift, uy * 0.108 * lift, uz * 0.128 * lift))
        if front: q += Vector((-0.010 * top, -0.006, 0.002))                    # sweep toward his right
        el = mb.elements.new(); el.co = q; el.radius = 0.024
    for k in range(9):    # clean swept fringe line
        a = 0.055 - 0.015 * k
        el = mb.elements.new(); el.co = Vector((a, -0.083 + 0.02 * abs(a), 0.108 + 0.006 * (1 - k / 8) - 0.20 * a * a)); el.radius = 0.024
for k in range(14 if not NEAT else 0):   # a few forward curls over the forehead (the 2D design's wavy fringe)
    a = -0.07 + 0.012 * k
    el = mb.elements.new(); el.co = Vector((a, -0.080 + 0.03 * abs(a), 0.100 - 0.25 * a * a + 0.006 * math.sin(k * 2.1)))
    el.radius = 0.020 + 0.004 * (k % 3)
bpy.context.view_layer.update()
for o in scene.objects: o.select_set(False)
mbo.select_set(True); bpy.context.view_layer.objects.active = mbo
with bpy.context.temp_override(selected_objects=[mbo], active_object=mbo, object=mbo, selected_editable_objects=[mbo]):
    bpy.ops.object.convert(target="MESH")
hair = bpy.context.view_layer.objects.active
hair.name = "TCP_Hair"; hair.data.materials.clear(); hair.data.materials.append(M["hair"]); smooth(hair)
if hair.name not in COL.objects: COL.objects.link(hair)
disp = hair.modifiers.new("Curls", "DISPLACE")
tex = bpy.data.textures.new("TCP_CurlNoise", "VORONOI"); tex.noise_scale = 0.018; disp.texture = tex
disp.strength = 0.0015 if NEAT else 0.006; disp.mid_level = 0.5
if NEAT: tex.noise_scale = 0.05
# trim hair below the hairline at the face and ears
hb = bmesh.new(); hb.from_mesh(hair.data)
cut = [v for v in hb.verts if (v.co.y < -0.05 and v.co.z < 0.072 - 0.35 * max(0, abs(v.co.x) - 0.06))]
bmesh.ops.delete(hb, geom=cut, context="VERTS"); hb.to_mesh(hair.data); hb.free()

# round editorial glasses (genius / scholar silhouette)
GLASSES = []
if CFG["glasses"]:
    RR = EYE_R * 1.55; rims = {}
    for side, sx in (("L", 1), ("R", -1)):
        c = eyes[side].location.copy() + Vector((sx * 0.002, -EYE_R * 1.55, 0.002))
        pts = [tuple(c + Vector((RR * math.cos(2 * math.pi * k / 40), 0, RR * 0.92 * math.sin(2 * math.pi * k / 40)))) for k in range(41)]
        g = tube("TCP_Glasses_Rim." + side, pts, [0.0021] * 41, M["glasses"], sides=8, caps=False); GLASSES.append(g); rims[side] = c
        ear_y = face_y(sx * 0.092, 0.01) + 0.07
        tmpl = [c + Vector((sx * RR, 0, 0)), c + Vector((sx * (RR + 0.012), 0.01, 0.002)), H + Vector((sx * 0.099, 0.0, 0.010)), H + Vector((sx * 0.101, 0.045, -0.004))]
        GLASSES.append(tube("TCP_Glasses_Temple." + side, [tuple(v) for v in tmpl], [0.0017] * 4, M["glasses"], sides=6))
    bl, br = rims["L"] - Vector((RR, 0, -0.004)), rims["R"] + Vector((RR, 0, 0.004))
    mid = (bl + br) / 2 + Vector((0, -0.004, 0.006))
    GLASSES.append(tube("TCP_Glasses_Bridge", [tuple(bl), tuple(mid), tuple(br)], [0.0019] * 3, M["glasses"], sides=6))

# scale the whole head assembly about the head centre (parts were authored at 1.0)
HEAD_PARTS = [head, nose, mouth, hair] + list(eyes.values()) + list(lids.values()) + GLASSES
for o in HEAD_PARTS:
    o.location = H + (o.location - H) * HS; o.scale = tuple(c * HS for c in o.scale)
bpy.context.view_layer.update()

# clothing details: yellow neckline trim, sleeve and shirt hems (rigid rings, bone-parented)
collar = ring("TCP_Collar_Trim", J["neck0"] + Vector((0, -0.004, -0.004)), 0.060, 0.0075, M["shirt" if VEST else "trim"], sx=1.0, sy=0.95)
hems = {}
bpy.context.view_layer.update()
BODY_BVH = BVHTree.FromObject(body, bpy.context.evaluated_depsgraph_get())
def on_front(x, z, off=0.004):
    hit = BODY_BVH.ray_cast(Vector((x, -1.0, z)), Vector((0, 1, 0)))
    return Vector((x, (hit[0].y if hit[0] else -0.09) - off, z))
EXTRA = []   # (object, bone, outline)
if VEST:
    for sx in (1, -1):   # pointed shirt-collar flaps resting on the chest
        a_, b_, c_ = on_front(sx * 0.016, 1.392, 0.003), on_front(sx * 0.062, 1.378, 0.002), on_front(sx * 0.036, 1.318, 0.002)
        fl = mesh_obj("TCP_Collar_Flap." + ("L" if sx > 0 else "R"), [tuple(a_), tuple(b_), tuple(c_)], [(0, 1, 2)], M["shirt"])
        sol = fl.modifiers.new("Solid", "SOLIDIFY"); sol.thickness = 0.004; sol.offset = 0
        EXTRA.append((fl, "chest", 0.0018))
        vpts = [on_front(sx * (0.0 + 0.42 * (z_ - 1.17)), z_, -0.003) for z_ in [1.17 + 0.0215 * k for k in range(10)]]
        vt = tube("TCP_Vest_VTrim." + ("L" if sx > 0 else "R"), [tuple(v) for v in vpts], [0.0032] * len(vpts), M["trim"], sides=8)
        EXTRA.append((vt, "chest", 0.0))
def section(z, xsel=None):
    """Measured cross-section of the body surface at height z (rays cast inward from 72 directions)."""
    xs, ys = [], []
    for k in range(72):
        a_ = 2 * math.pi * k / 72; d_ = Vector((math.cos(a_), math.sin(a_), 0))
        hit = BODY_BVH.ray_cast(Vector((0, 0, z)) + d_ * 0.6, -d_)
        if hit[0] is not None: xs.append(hit[0].x); ys.append(hit[0].y)
    return ((max(xs) + min(xs)) / 2, (max(ys) + min(ys)) / 2, (max(xs) - min(xs)) / 2, (max(ys) - min(ys)) / 2)
cx, cy, hx, hy = section(0.915)
hems["waist"] = ring("TCP_Shirt_Hem", Vector((0, cy, 0.915)), hx + 0.006, 0.010, M["vest" if VEST else "shirt"], sx=1.0, sy=(hy + 0.006) / (hx + 0.006))
SECTION = {"waist_half_x": round(hx, 3), "waist_half_y": round(hy, 3)}
for side in ("L", "R"):
    a, b = (J["el." + side], J["wr." + side]) if VEST else (J["sh." + side], J["el." + side])
    c = a.lerp(b, 0.92 if VEST else 0.60)
    dv = (b - a).normalized()
    rr = [((v.co - c) - dv * (v.co - c).dot(dv)).length for v in body.data.vertices if abs((v.co - c).dot(dv)) < 0.012 and ((v.co - c) - dv * (v.co - c).dot(dv)).length < 0.09]
    o = ring("TCP_Sleeve_Hem." + side, (0, 0, 0), max(rr) + (0.001 if VEST else 0.003), 0.0050 if VEST else 0.0075, M["shirt"])
    dvec = (b - a).normalized(); o.rotation_mode = "QUATERNION"
    o.rotation_quaternion = Vector((0, 0, 1)).rotation_difference(dvec); o.location = c
    hems[side] = o

# natural hands (separate skinned meshes; wrist seam sits inside the forearm stub / cuff)
HANDS, NAILS = {}, []
for side in ("L", "R"):
    h, nl = tcp_hand.build(J, side, M["skin"], M["nail"], mesh_obj, ellipsoid)
    HANDS[side] = h; NAILS += nl
    outline(h, 0.0017); subsurf(h, 2, 2)
    with bpy.context.temp_override(object=h, active_object=h):
        bpy.ops.object.modifier_move_to_index(modifier="Subdiv", index=0)

# outlines (inverted hull) on the main silhouettes
for o, t in ((body, 0.0042), (head, 0.0034), (hair, 0.0034), (nose, 0.0016), (collar, 0.002),
             (hems["waist"], 0.003), (hems["L"], 0.0015 if VEST else 0.0025), (hems["R"], 0.0015 if VEST else 0.0025),
             (lids[("ear", "L")], 0.002), (lids[("ear", "R")], 0.002),
             (lids[("brow", "L")], 0.0012), (lids[("brow", "R")], 0.0012)) + tuple((o, t) for o, _, t in EXTRA if t):
    outline(o, t)
for o in (body, head):
    subsurf(o, 1, 2)
    with bpy.context.temp_override(object=o, active_object=o):   # subdivision before the outline
        bpy.ops.object.modifier_move_to_index(modifier="Subdiv", index=0)

# ---------------------------------------------------------------- armature
arm_data = bpy.data.armatures.new("TCP_Protagonist_Rig")
rig = link(bpy.data.objects.new("TCP_Protagonist_Rig", arm_data))
bpy.context.view_layer.objects.active = rig
for o in scene.objects: o.select_set(False)
rig.select_set(True)
bpy.ops.object.mode_set(mode="EDIT")
eb = arm_data.edit_bones
FWD = Vector((0, -1, 0))
def B(name, h, t, parent=None, deform=True, connect=False, rollz=FWD):
    b = eb.new(name); b.head = Vector(h); b.tail = Vector(t); b.use_deform = deform
    if parent: b.parent = eb[parent]; b.use_connect = connect
    b.align_roll(rollz)
    return b
B("root", (0, 0, 0), (0, -0.25, 0), deform=False, rollz=Vector((0, 0, 1)))
B("hips", J["pelvis"], J["spine"], "root")
B("spine", J["spine"], J["chest"], "hips", connect=True)
B("chest", J["chest"], J["neck0"], "spine", connect=True)
B("neck", J["neck0"], J["neck1"], "chest", connect=True)
B("head", J["neck1"], H + Vector((0, 0.01, 0.19)), "neck", connect=True)
for side, sx in (("L", 1), ("R", -1)):
    B("shoulder." + side, J["clav." + side], J["sh." + side], "chest")
    B("upper_arm." + side, J["sh." + side], J["el." + side], "shoulder." + side, connect=True)
    B("forearm." + side, J["el." + side], J["wr." + side], "upper_arm." + side, connect=True)
    B("hand." + side, J["wr." + side], J["palm." + side], "forearm." + side, connect=True)
    for fn in FINGERS:
        pts, _ = finger_chain(side, fn)
        par = "hand." + side
        for k in range(3):
            nm = f"f_{fn}.{k + 1:02d}.{side}"
            B(nm, pts[k], pts[k + 1], par, connect=(k > 0),
              rollz=(tcp_hand.dorsal(J, side) if fn == "thumb" else FWD)); par = nm
    B("thigh." + side, J["hip." + side], J["knee." + side], "hips")
    B("shin." + side, J["knee." + side], J["ankle." + side], "thigh." + side, connect=True)
    B("foot." + side, J["ankle." + side], J["ball." + side], "shin." + side, connect=True, rollz=Vector((0, 0, 1)))
    B("toe." + side, J["ball." + side], J["toe." + side], "foot." + side, connect=True, rollz=Vector((0, 0, 1)))
    # controls
    B("foot_ik." + side, J["ankle." + side], J["ball." + side], "root", deform=False, rollz=Vector((0, 0, 1)))
    B("knee_pole." + side, J["knee." + side] + Vector((0, -0.45, 0)), J["knee." + side] + Vector((0, -0.55, 0)), "root", deform=False)
    B("hand_ik." + side, J["wr." + side], J["palm." + side], "root", deform=False)
    B("elbow_pole." + side, J["el." + side] + Vector((sx * 0.25, 0.40, -0.10)), J["el." + side] + Vector((sx * 0.25, 0.40, -0.05)), "root", deform=False)
    # face
    c = eyes[side].matrix_world.translation.copy()
    B("eye." + side, c, c + Vector((0, -0.04, 0)), "head", deform=False, rollz=Vector((0, 0, 1)))
    B("lid_up." + side, c, c + Vector((0, 0, 0.03)), "head", deform=False)
    B("lid_low." + side, c, c + Vector((0, 0, 0.03)), "head", deform=False)
    bo = lids[("brow", side)]; bc = bo.matrix_world @ Vector(bo.data.vertices[len(bo.data.vertices) // 2].co)
    B("brow." + side, bc, bc + Vector((0, 0, 0.03)), "head", deform=False)
B("look_target", H + Vector((0, -0.6, 0.007)), H + Vector((0, -0.6, 0.057)), "head", deform=False)
B("face", H + Vector((0, -0.25, -0.2)), H + Vector((0, -0.25, -0.17)), "head", deform=False)
bpy.ops.object.mode_set(mode="POSE")

for pb in rig.pose.bones: pb.rotation_mode = "XYZ"
for side in ("L", "R"):
    ik = rig.pose.bones["shin." + side].constraints.new("IK")
    ik.target = rig; ik.subtarget = "foot_ik." + side; ik.pole_target = rig; ik.pole_subtarget = "knee_pole." + side
    ik.chain_count = 2; ik.use_tail = True
    cr = rig.pose.bones["foot." + side].constraints.new("COPY_ROTATION"); cr.target = rig; cr.subtarget = "foot_ik." + side
    rig.pose.bones["shin." + side].lock_ik_y = True; rig.pose.bones["shin." + side].lock_ik_z = True
    aik = rig.pose.bones["forearm." + side].constraints.new("IK")   # arm IK: off by default (FK), animate influence
    aik.name = "IK_arm"; aik.target = rig; aik.subtarget = "hand_ik." + side; aik.pole_target = rig
    aik.pole_subtarget = "elbow_pole." + side; aik.chain_count = 2; aik.use_tail = True; aik.influence = 0.0
    rig.pose.bones["forearm." + side].lock_ik_y = False
    dt = rig.pose.bones["eye." + side].constraints.new("DAMPED_TRACK"); dt.target = rig; dt.subtarget = "look_target"; dt.track_axis = "TRACK_Y"
# pole angle: solve so FK rest == IK rest
POLE = {}
for side in ("L", "R"):
    try:
        ikc = rig.pose.bones["shin." + side].constraints["IK"]
        deg, err = R.solve_pole_angle(rig, ikc, ["thigh." + side, "shin." + side])
        ikc.pole_angle = math.radians(deg); POLE[side] = (round(deg, 2), err)
        aik = rig.pose.bones["forearm." + side].constraints["IK_arm"]; aik.influence = 1.0
        deg, err = R.solve_pole_angle(rig, aik, ["upper_arm." + side, "forearm." + side])
        aik.pole_angle = math.radians(deg); aik.influence = 0.0; POLE["arm." + side] = (round(deg, 2), err)
    except Exception as e:
        print("pole solve skipped", e)
# face custom properties -> mouth shape key drivers (AVERAGE drivers need no Python auto-run)
face = rig.pose.bones["face"]
for kname in MOUTH_KEYS:
    face[kname] = 0.0
    ui = face.id_properties_ui(kname); ui.update(min=-0.5, max=1.5, soft_min=0, soft_max=1)
    fc = mouth.data.shape_keys.key_blocks[kname].driver_add("value")
    drv = fc.driver; drv.type = "AVERAGE"; var = drv.variables.new(); var.type = "SINGLE_PROP"
    var.targets[0].id = rig; var.targets[0].data_path = f'pose.bones["face"]["{kname}"]'
bpy.ops.object.mode_set(mode="OBJECT")

# bone collections + colours
for cname, names, col in (("Body", ["root", "hips", "spine", "chest", "neck", "head"], "THEME09"),
                          ("Face", [b.name for b in arm_data.bones if b.name.split(".")[0] in ("eye", "lid_up", "lid_low", "brow", "look_target", "face")], "THEME03"),
                          ("IK", [b.name for b in arm_data.bones if b.name.startswith(("foot_ik", "knee_pole", "hand_ik", "elbow_pole"))], "THEME01")):
    bc = arm_data.collections.new(cname)
    for n in names: bc.assign(arm_data.bones[n]); arm_data.bones[n].color.palette = col

# ---------------------------------------------------------------- bind
def bone_parent(o, bone):
    mw = o.matrix_world.copy(); o.parent = rig; o.parent_type = "BONE"; o.parent_bone = bone
    bpy.context.view_layer.update(); o.matrix_world = mw
bpy.context.view_layer.update()
rep = R.bind(rig, body, symmetric=True)
print("BIND", {k: rep[k] for k in rep if k in ("ok", "route", "unweighted", "notes")}, flush=True)
# Armature modifier must come first, outline last
mods = body.modifiers
arm_mod = [m for m in mods if m.type == "ARMATURE"][0]
with bpy.context.temp_override(object=body, active_object=body):
    bpy.ops.object.modifier_move_to_index(modifier=arm_mod.name, index=0)
for o in (head, hair, nose, mouth, lids[("ear", "L")], lids[("ear", "R")]): bone_parent(o, "head")
bone_parent(collar, "chest"); bone_parent(hems["waist"], "hips")
for o, bn, _ in EXTRA: bone_parent(o, bn)
for side, h in HANDS.items():
    segs = {b.name: (rig.matrix_world @ b.head_local, rig.matrix_world @ b.tail_local) for b in arm_data.bones
            if b.use_deform and (b.name.endswith("." + side) and b.name.split(".")[0] in ("forearm", "hand") or
                                 (b.name.startswith("f_") and b.name.endswith("." + side)))}
    tcp_hand.weight(h, segs)
    am = h.modifiers.new("Armature", "ARMATURE"); am.object = rig
    with bpy.context.temp_override(object=h, active_object=h):
        bpy.ops.object.modifier_move_to_index(modifier="Armature", index=0)
    mw = h.matrix_world.copy(); h.parent = rig; bpy.context.view_layer.update(); h.matrix_world = mw
for n, bn in NAILS: bone_parent(n, bn)
for o in GLASSES: bone_parent(o, "head")
for side in ("L", "R"):
    bone_parent(eyes[side], "eye." + side)
    bone_parent(lids[("up", side)], "lid_up." + side); bone_parent(lids[("low", side)], "lid_low." + side)
    bone_parent(lids[("brow", side)], "brow." + side); bone_parent(hems[side], ("forearm." if VEST else "upper_arm.") + side)

wr = R.weight_report(body, rig)
rig.data.pose_position = "POSE"; rig.show_in_front = False

# ---------------------------------------------------------------- save + export
scene.frame_start, scene.frame_end = 1, 1
blend = os.path.join(OUT, CFG["name"] + ".blend")
bpy.ops.wm.save_as_mainfile(filepath=blend, compress=True)
glb = os.path.join(OUT, CFG["name"] + ".glb")
try:
    bpy.ops.export_scene.gltf(filepath=glb, export_format="GLB", export_apply=False, export_skins=True,
                              export_morph=True, export_animations=False, use_selection=False)
    glb_ok = os.path.getsize(glb)
except Exception as e:
    glb_ok = repr(e)
stats = {
    "build_secs": round(time.time() - T0, 1), "blender": bpy.app.version_string,
    "objects": len(COL.objects), "bones": len(arm_data.bones),
    "deform_bones": sum(1 for b in arm_data.bones if b.use_deform),
    "body_verts": len(body.data.vertices), "hair_faces": len(hair.data.polygons), "hand_cage_verts": len(HANDS["L"].data.vertices), "head_scale": HS, "measured_section": SECTION, "mouth_shape_keys": list(MOUTH_KEYS),
    "bind": {k: (rep[k] if not isinstance(rep[k], (list, dict)) or len(str(rep[k])) < 400 else str(rep[k])[:400]) for k in rep},
    "weight_report": {k: (wr[k] if len(str(wr[k])) < 300 else str(wr[k])[:300]) for k in wr},
    "glb_bytes": glb_ok, "ik_pole": POLE, "blend_bytes": os.path.getsize(blend),
}
json.dump(stats, open(os.path.join(OUT, "build_report.json"), "w"), indent=1, default=str)
print("BUILD", json.dumps(stats, default=str)[:1500], flush=True)
