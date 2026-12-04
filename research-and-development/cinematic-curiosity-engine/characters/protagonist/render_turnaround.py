"""Turnaround: front, three-quarter, side, rear + neutral pose (transparent PNGs, composited later).
Run: blender -b --gpu-backend vulkan <blend> --python render_turnaround.py -- <out_dir> [w h]"""
import bpy, sys, os, math, time
from mathutils import Vector
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.append(os.path.join(HERE, "../../materials")); sys.path.append(HERE)
import tcp_lookdev as L
argv = sys.argv[sys.argv.index("--") + 1:]
OUT = argv[0]; W = int(argv[1]) if len(argv) > 1 else 600; Hh = int(argv[2]) if len(argv) > 2 else 1066
os.makedirs(OUT, exist_ok=True)
sc = bpy.context.scene
L.render_settings(sc, W, Hh, samples=16, transparent=True)
L.world(sc, strength=0.7); L.three_point((0, 0, 1.0))
views = {"front": 0, "three_quarter": 35, "side": 90, "rear": 180}
rig = bpy.data.objects["TCP_Protagonist_Rig"]
times = {}
for name, deg in views.items():
    rig.rotation_euler = (0, 0, math.radians(deg))
    cam = L.camera("Cam_" + name, (0, -6, 0.92), (0, 0, 0.92), ortho=1.95); sc.camera = cam
    sc.render.filepath = os.path.join(OUT, f"turn_{name}.png")
    t = time.time(); bpy.ops.render.render(write_still=True); times[name] = round(time.time() - t, 2)
print("TURN_TIMES", times, flush=True)
