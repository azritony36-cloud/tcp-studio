"""TCP R&D environment + props library (v0.1): procedural, no external assets.
Table (procedural oak), hardcover book, paper cyclorama with an Electric Blue disc (editorial echo of the
PAGE 001 hook frame)."""
import bpy, bmesh, math, os, sys
from mathutils import Vector
sys.path.append(os.path.join(os.path.dirname(os.path.abspath(__file__)), "../characters/protagonist"))
from tcp_palette import hexrgb, PALETTE as P


def _mat(name, color, rough=0.6):
    m = bpy.data.materials.new(name)
    if m.node_tree is None: m.use_nodes = True
    b = m.node_tree.nodes["Principled BSDF"]; b.inputs["Base Color"].default_value = (*hexrgb(color), 1)
    b.inputs["Roughness"].default_value = rough; m.diffuse_color = (*hexrgb(color), 1); return m


def wood_material(name="TCP_Wood_Oak", light="#C08A55", dark="#8A5A32"):
    m = _mat(name, light, 0.55); nt = m.node_tree; b = nt.nodes["Principled BSDF"]
    tc = nt.nodes.new("ShaderNodeTexCoord"); mp = nt.nodes.new("ShaderNodeMapping")
    mp.inputs["Scale"].default_value = (1.0, 7.0, 1.0)           # grain runs along X
    wave = nt.nodes.new("ShaderNodeTexWave"); wave.wave_type = "BANDS"; wave.bands_direction = "X"
    wave.inputs["Scale"].default_value = 6.0; wave.inputs["Distortion"].default_value = 7.0
    wave.inputs["Detail"].default_value = 3.0
    ramp = nt.nodes.new("ShaderNodeValToRGB")
    ramp.color_ramp.elements[0].color = (*hexrgb(dark), 1); ramp.color_ramp.elements[1].color = (*hexrgb(light), 1)
    nt.links.new(tc.outputs["Object"], mp.inputs[0]); nt.links.new(mp.outputs[0], wave.inputs[0])
    nt.links.new(wave.outputs["Fac"], ramp.inputs[0]); nt.links.new(ramp.outputs[0], b.inputs["Base Color"])
    return m


def _box(name, size, loc, mat, bevel=0.0):
    bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1.0)
    for v in bm.verts: v.co = Vector((v.co.x * size[0], v.co.y * size[1], v.co.z * size[2]))
    me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free()
    o = bpy.data.objects.new(name, me); bpy.context.scene.collection.objects.link(o); o.location = loc
    me.materials.append(mat)
    if bevel:
        bv = o.modifiers.new("Bevel", "BEVEL"); bv.width = bevel; bv.segments = 3
    for p in me.polygons: p.use_smooth = True
    return o


def table(top_center, size=(0.5, 0.9), thickness=0.04, name="TCP_Table"):
    """Wooden table; top_center = world position of the CENTRE OF THE TOP SURFACE."""
    wood = wood_material(); tc = Vector(top_center); h = tc.z
    root = bpy.data.objects.new(name, None); bpy.context.scene.collection.objects.link(root); root.location = tc
    bpy.context.view_layer.update()                  # parent-inverse needs the root's evaluated world matrix
    top = _box(name + "_Top", (size[0], size[1], thickness), tc - Vector((0, 0, thickness / 2)), wood, 0.008)
    top.parent = root; top.matrix_parent_inverse = root.matrix_world.inverted()
    for sx in (-1, 1):
        for sy in (-1, 1):
            lg = _box(name + "_Leg", (0.045, 0.045, h - thickness),
                      Vector((tc.x + sx * (size[0] / 2 - 0.05), tc.y + sy * (size[1] / 2 - 0.05), (h - thickness) / 2)), wood, 0.004)
            lg.parent = root; lg.matrix_parent_inverse = root.matrix_world.inverted()
    return root


def book(pos, rot_z=0.0, name="TCP_Book"):
    """Closed hardcover book: Ink cover, Paper pages, Acid Yellow ribbon. pos = centre of the book's base."""
    cover = _mat("TCP_Book_Cover", P["ink"], 0.5); pages = _mat("TCP_Book_Pages", P["paper"], 0.8)
    ribbon = _mat("TCP_Book_Ribbon", P["yellow"], 0.6)
    p = Vector(pos); W, D, T = 0.17, 0.24, 0.035
    root = bpy.data.objects.new(name, None); bpy.context.scene.collection.objects.link(root)
    root.location = p; root.rotation_euler = (0, 0, rot_z)
    parts = [_box(name + "_Pages", (W - 0.008, D - 0.01, T - 0.006), Vector((0.004, 0, T / 2)), pages, 0.002),
             _box(name + "_CoverTop", (W, D, 0.004), Vector((0, 0, T - 0.002)), cover, 0.0015),
             _box(name + "_CoverBot", (W, D, 0.004), Vector((0, 0, 0.002)), cover, 0.0015),
             _box(name + "_Spine", (0.006, D, T), Vector((-W / 2, 0, T / 2)), cover, 0.002),
             _box(name + "_Ribbon", (0.012, 0.004, 0.05), Vector((0.03, -D / 2 - 0.002, T - 0.02)), ribbon)]
    for o in parts:
        o.parent = root
    return root


def cyclorama(color=P["paper"], disc=True, disc_center=(0, 3.2, 2.0), disc_r=1.35):
    """Paper floor curving into a back wall, optional Electric Blue disc on the wall."""
    m = _mat("TCP_Paper_Cyc", color, 0.95)
    verts, faces = [], []
    prof = [(y, 0.0) for y in (-12, -4, 0, 1.5)] + [(2.0 + 1.0 * math.sin(a), 1.0 - 1.0 * math.cos(a)) for a in [i * math.pi / 2 / 8 for i in range(1, 9)]] + [(3.0, 3.0), (3.0, 9.0)]
    xs = (-10, 10)
    for y, z in prof:
        for x in xs: verts.append((x, y, z))
    for i in range(len(prof) - 1):
        a = i * 2; faces.append((a, a + 1, a + 3, a + 2))
    me = bpy.data.meshes.new("TCP_Cyclorama"); me.from_pydata(verts, [], faces); me.materials.append(m)
    for p in me.polygons: p.use_smooth = True
    o = bpy.data.objects.new("TCP_Cyclorama", me); bpy.context.scene.collection.objects.link(o)
    if disc:
        bpy.ops.mesh.primitive_circle_add(vertices=96, radius=disc_r, fill_type="NGON", location=(disc_center[0], 2.995, disc_center[2]),
                                          rotation=(math.radians(90), 0, 0))
        d = bpy.context.object; d.name = "TCP_BlueDisc"; d.data.materials.append(_mat("TCP_Disc_Blue", P["blue"], 0.9))
    return o


# ---------------------------------------------------------------- sport set (football)
def football(radius=0.11, name="TCP_Football", panel=P["blue"], base=P["paper"]):
    """Football from an icosphere: the 12 five-fold vertices become the dark 'pentagon' panels (TCP colours)."""
    bm = bmesh.new(); bmesh.ops.create_icosphere(bm, subdivisions=3, radius=radius)
    five = [v for v in bm.verts if len(v.link_edges) == 5]
    me = bpy.data.meshes.new(name); m_base = _mat("TCP_Ball_Base", base, 0.35); m_pan = _mat("TCP_Ball_Panel", panel, 0.4)
    bm.to_mesh(me)
    me.materials.append(m_base); me.materials.append(m_pan)
    centers = [v.co.copy() for v in five]; bm.free()
    for p in me.polygons:
        c = Vector(p.center)
        if min((c - q).length for q in centers) < radius * 0.30: p.material_index = 1
        p.use_smooth = True
    print("BALL_PANEL_FACES", sum(1 for p in me.polygons if p.material_index == 1), "of", len(me.polygons))
    o = bpy.data.objects.new(name, me); bpy.context.scene.collection.objects.link(o)
    sd = o.modifiers.new("Subdiv", "SUBSURF"); sd.levels = 1; sd.render_levels = 2
    return o


def pitch(size=60.0, name="TCP_Pitch"):
    """Mown grass with stripes (procedural)."""
    me = bpy.data.meshes.new(name); h = size / 2
    me.from_pydata([(-h, -h, 0), (h, -h, 0), (h, h, 0), (-h, h, 0)], [], [(0, 1, 2, 3)])
    o = bpy.data.objects.new(name, me); bpy.context.scene.collection.objects.link(o)
    m = _mat("TCP_Grass", "#4F9A3A", 0.85); nt = m.node_tree; b = nt.nodes["Principled BSDF"]
    tc = nt.nodes.new("ShaderNodeTexCoord"); wave = nt.nodes.new("ShaderNodeTexWave"); wave.wave_type = "BANDS"
    wave.bands_direction = "Y"; wave.wave_profile = "SAW"; wave.inputs["Scale"].default_value = 0.035 * size
    noise = nt.nodes.new("ShaderNodeTexNoise"); noise.inputs["Scale"].default_value = 60.0
    stripes = nt.nodes.new("ShaderNodeMath"); stripes.operation = "GREATER_THAN"; stripes.inputs[1].default_value = 0.5
    mix = nt.nodes.new("ShaderNodeMix"); mix.data_type = "RGBA"
    mix.inputs["A"].default_value = (*hexrgb("#4C9638"), 1); mix.inputs["B"].default_value = (*hexrgb("#5DAA45"), 1)
    mix2 = nt.nodes.new("ShaderNodeMix"); mix2.data_type = "RGBA"; mix2.inputs["Factor"].default_value = 0.18
    mix2.inputs["B"].default_value = (*hexrgb("#3E7F2E"), 1)
    nt.links.new(tc.outputs["Generated"], wave.inputs["Vector"]); nt.links.new(wave.outputs["Fac"], stripes.inputs[0])
    nt.links.new(stripes.outputs[0], mix.inputs["Factor"]); nt.links.new(mix.outputs["Result"], mix2.inputs["A"])
    nt.links.new(tc.outputs["Generated"], noise.inputs["Vector"]); nt.links.new(noise.outputs["Fac"], mix2.inputs["Factor"])
    nt.links.new(mix2.outputs["Result"], b.inputs["Base Color"])
    me.materials.append(m); return o


def goal(y=-7.0, width=3.0, height=2.0, depth=0.8, name="TCP_Goal"):
    """Mini goal: white posts + wireframe net (roof, back, sides). Returns (root, net_back_y)."""
    white = _mat("TCP_Goal_White", P["paper"], 0.4); netm = _mat("TCP_Net", "#F2F2F2", 0.7)
    objs = []
    def post(a, b, r=0.05):
        a, b = Vector(a), Vector(b); d = b - a
        bpy.ops.mesh.primitive_cylinder_add(vertices=16, radius=r, depth=d.length, location=(a + b) / 2)
        o = bpy.context.object; o.rotation_mode = "QUATERNION"; o.rotation_quaternion = Vector((0, 0, 1)).rotation_difference(d)
        o.data.materials.append(white); objs.append(o)
        for p_ in o.data.polygons: p_.use_smooth = True
    w = width / 2
    post((-w, y, 0), (-w, y, height)); post((w, y, 0), (w, y, height)); post((-w, y, height), (w, y, height))
    post((-w, y - depth, 0), (w, y - depth, 0), 0.03); post((-w, y, 0), (-w, y - depth, 0), 0.03); post((w, y, 0), (w, y - depth, 0), 0.03)
    def net(corners, nu, nv, nm):
        a, b, c, d = [Vector(q) for q in corners]; vs, fs = [], []
        for j in range(nv + 1):
            for i in range(nu + 1):
                u, v = i / nu, j / nv; vs.append(tuple((a.lerp(b, u)).lerp(d.lerp(c, u), v)))
        for j in range(nv):
            for i in range(nu):
                k = j * (nu + 1) + i; fs.append((k, k + 1, k + nu + 2, k + nu + 1))
        me = bpy.data.meshes.new(nm); me.from_pydata(vs, [], fs); me.materials.append(netm)
        o = bpy.data.objects.new(nm, me); bpy.context.scene.collection.objects.link(o)
        wf = o.modifiers.new("Wire", "WIREFRAME"); wf.thickness = 0.008; objs.append(o); return o
    back = net(((-w, y - depth, 0), (w, y - depth, 0), (w, y - depth * 0.6, height), (-w, y - depth * 0.6, height)), 30, 20, name + "_NetBack")
    net(((-w, y, height), (w, y, height), (w, y - depth * 0.6, height), (-w, y - depth * 0.6, height)), 30, 4, name + "_NetRoof")
    for sx in (-1, 1):
        net(((sx * w, y, 0), (sx * w, y - depth, 0), (sx * w, y - depth * 0.6, height), (sx * w, y, height)), 8, 20, name + "_NetSide")
    return objs, back
