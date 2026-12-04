"""Facial expression sheet: 8 required expressions, head close-ups (transparent PNGs).
Run: blender -b --gpu-backend vulkan <blend> --python render_expressions.py -- <out_dir> [size]"""
import bpy, sys, os, math, time
from mathutils import Vector
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.append(os.path.join(HERE, "../../materials")); sys.path.append(HERE)
import tcp_lookdev as L, tcp_rig as TR
argv = sys.argv[sys.argv.index("--") + 1:]; OUT = argv[0]; S = int(argv[1]) if len(argv) > 1 else 400
os.makedirs(OUT, exist_ok=True)
sc = bpy.context.scene; rig = bpy.data.objects["TCP_Protagonist_Rig"]
L.render_settings(sc, S, S, samples=16, transparent=True); L.world(sc, strength=0.7)
head = rig.matrix_world @ rig.data.bones["head"].head_local + Vector((0, 0, 0.12))
L.three_point(head, scale=0.6)
cam = L.camera("Cam_face", head + Vector((0.35, -1.25, 0.06)), head, lens=85); sc.camera = cam
times = {}
for name in TR.EXPRESSIONS:
    TR.apply_face(rig, TR.expression(name), include_head=True)
    bpy.context.view_layer.update()
    sc.render.filepath = os.path.join(OUT, f"expr_{name}.png")
    t = time.time(); bpy.ops.render.render(write_still=True); times[name] = round(time.time() - t, 2)
print("EXPR_TIMES", times, flush=True)
