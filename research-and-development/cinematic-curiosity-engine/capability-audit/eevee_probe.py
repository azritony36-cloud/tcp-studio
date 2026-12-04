import bpy, sys, time, os
out=sys.argv[sys.argv.index("--")+1]; eng=sys.argv[sys.argv.index("--")+2]
s=bpy.context.scene; s.render.resolution_x=270; s.render.resolution_y=480
s.render.engine=eng; s.render.filepath=os.path.join(out,f"probe_{eng}.png")
t=time.time(); bpy.ops.render.render(write_still=True); print("PROBE",eng,"OK",round(time.time()-t,2),"s",flush=True)
