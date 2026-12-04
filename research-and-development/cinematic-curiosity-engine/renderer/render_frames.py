"""Render selected frames (or a range) of a .blend to PNGs, logging per-frame time.
Run: blender -b --gpu-backend vulkan <blend> --python render_frames.py -- <out_dir> <w> <h> <frames: 1,60,120 | 1-360> [engine] [samples]"""
import bpy, sys, os, time, json
a = sys.argv[sys.argv.index("--") + 1:]
out, w, h, spec = a[0], int(a[1]), int(a[2]), a[3]
eng = a[4] if len(a) > 4 else "BLENDER_EEVEE"; samples = int(a[5]) if len(a) > 5 else 16
os.makedirs(out, exist_ok=True)
sc = bpy.context.scene; r = sc.render
r.resolution_x, r.resolution_y, r.resolution_percentage = w, h, 100; r.engine = eng
if eng == "CYCLES": sc.cycles.samples = samples; sc.cycles.device = "CPU"; sc.cycles.use_denoising = True
else: sc.eevee.taa_render_samples = samples
frames = list(range(int(spec.split("-")[0]), int(spec.split("-")[1]) + 1)) if "-" in spec else [int(x) for x in spec.split(",")]
log = []
for f in frames:
    sc.frame_set(f); r.filepath = os.path.join(out, f"f{f:04d}.png")
    t = time.time(); bpy.ops.render.render(write_still=True); log.append((f, round(time.time() - t, 2)))
    print("FRAME", f, log[-1][1], flush=True)
json.dump({"engine": eng, "w": w, "h": h, "samples": samples, "frames": log}, open(os.path.join(out, "render_log.json"), "w"))
