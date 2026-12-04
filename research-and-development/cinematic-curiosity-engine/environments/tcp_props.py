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
