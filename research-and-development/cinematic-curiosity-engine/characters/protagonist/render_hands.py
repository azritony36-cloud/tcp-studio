"""Hand close-ups: rest + 5 hand shapes on the right hand (transparent PNGs).
Run: blender -b --gpu-backend vulkan <blend> --python render_hands.py -- <out_dir> [size]"""
import bpy, sys, os, math
from mathutils import Vector
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.append(os.path.join(HERE, "../../materials")); sys.path.append(HERE)
import tcp_lookdev as L, tcp_rig as TR
a = sys.argv[sys.argv.index("--") + 1:]; OUT = a[0]; S = int(a[1]) if len(a) > 1 else 320
os.makedirs(OUT, exist_ok=True)
sc = bpy.context.scene; rig = bpy.data.objects["TCP_Protagonist_Rig"]
L.render_settings(sc, S, S, samples=16, transparent=True); L.world(sc, strength=0.8)
pb = rig.pose.bones
TR.apply_pose(rig, {"upper_arm.R": TR.mirror("R", 70, 0, 20), "forearm.R": TR.mirror("R", 60, -70, 0)})
bpy.context.view_layer.update()
hand = rig.matrix_world @ pb["hand.R"].tail
L.three_point(hand, scale=0.35, power=1.2)
cam = L.camera("Cam_hand", hand + Vector((-0.10, -0.42, 0.10)), hand, lens=70); sc.camera = cam
for shape in ("rest", "relaxed", "open", "point", "fist", "thumbs_up"):
    TR.apply_pose(rig, {"upper_arm.R": TR.mirror("R", 70, 0, 20), "forearm.R": TR.mirror("R", 60, -70, 0),
                        **({} if shape == "rest" else TR.hand(shape, "R"))})
    bpy.context.view_layer.update()
    sc.render.filepath = os.path.join(OUT, f"hand_{shape}.png"); bpy.ops.render.render(write_still=True)
    print("HAND", shape, flush=True)
