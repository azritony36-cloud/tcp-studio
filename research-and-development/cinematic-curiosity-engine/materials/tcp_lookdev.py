"""TCP R&D look-dev + render settings (tcp-lookdev-lighting module, v0.1).

Stylised editorial lighting: warm key, soft fill, Electric Blue rim. Colour management
'Standard' so brand hex values read true on flat graphics; EEVEE through the Vulkan
backend (works on CPU via lavapipe in the cloud container), Cycles as fallback.
"""
import bpy, math, os, sys
from mathutils import Vector
sys.path.append(os.path.join(os.path.dirname(os.path.abspath(__file__)), "../characters/protagonist"))
from tcp_palette import hexrgb, PALETTE as P


def render_settings(scene, w=540, h=960, engine="BLENDER_EEVEE", samples=32, transparent=False, fps=30):
    r = scene.render
    r.resolution_x, r.resolution_y, r.resolution_percentage = w, h, 100
    r.fps = fps; r.engine = engine; r.film_transparent = transparent
    if engine == "BLENDER_EEVEE":
        scene.eevee.taa_render_samples = samples
        try: scene.eevee.use_shadows = True
        except Exception: pass
    else:
        scene.cycles.samples = samples; scene.cycles.device = "CPU"; scene.cycles.use_denoising = True
    scene.view_settings.view_transform = "Standard"; scene.view_settings.look = "None"
    r.image_settings.file_format = "PNG"; r.image_settings.color_mode = "RGBA" if transparent else "RGB"


def world(scene, color=P["paper"], strength=0.65):
    w = scene.world or bpy.data.worlds.new("TCP_World"); scene.world = w
    if w.node_tree is None: w.use_nodes = True
    bg = w.node_tree.nodes.get("Background")
    bg.inputs[0].default_value = (*hexrgb(color), 1); bg.inputs[1].default_value = strength


def area(name, loc, target, energy, color="#FFFFFF", size=1.5):
    d = bpy.data.lights.new(name, "AREA"); d.energy = energy; d.size = size; d.color = hexrgb(color)
    o = bpy.data.objects.new(name, d); bpy.context.scene.collection.objects.link(o); o.location = loc
    aim(o, target); return o


def aim(o, target):
    d = Vector(target) - o.location
    o.rotation_euler = d.to_track_quat("-Z", "Y").to_euler()


def three_point(target=(0, 0, 1.2), scale=1.0, rim=P["blue"], power=1.0):
    t = Vector(target); scale_e = scale ** 2 * power
    return [area("TCP_Key", t + Vector((-2.2, -2.6, 1.6)) * scale, t, 260 * scale_e, "#FFF1E2", 2.0 * scale),
            area("TCP_Fill", t + Vector((2.6, -2.0, 0.4)) * scale, t, 90 * scale_e, "#E8EEFF", 3.0 * scale),
            area("TCP_Rim", t + Vector((1.4, 2.4, 1.2)) * scale, t, 220 * scale_e, rim, 1.2 * scale)]


def camera(name, loc, target, lens=50, ortho=None):
    c = bpy.data.cameras.new(name); c.lens = lens; c.clip_start = 0.01; c.clip_end = 200
    if ortho: c.type = "ORTHO"; c.ortho_scale = ortho
    o = bpy.data.objects.new(name, c); bpy.context.scene.collection.objects.link(o); o.location = loc
    aim(o, target); return o


def paper_floor(size=30, color=P["paper"], z=0.0):
    me = bpy.data.meshes.new("TCP_Floor"); h = size / 2
    me.from_pydata([(-h, -h, z), (h, -h, z), (h, h, z), (-h, h, z)], [], [(0, 1, 2, 3)])
    o = bpy.data.objects.new("TCP_Floor", me); bpy.context.scene.collection.objects.link(o)
    m = bpy.data.materials.new("TCP_Paper_Floor")
    if m.node_tree is None: m.use_nodes = True
    b = m.node_tree.nodes["Principled BSDF"]; b.inputs["Base Color"].default_value = (*hexrgb(color), 1)
    b.inputs["Roughness"].default_value = 0.9; me.materials.append(m); return o
