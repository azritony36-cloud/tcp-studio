# TCP R&D — Blender capability audit. Run: blender -b --factory-startup --python blender_audit.py -- <outdir>
import bpy, sys, time, os, json, platform
out = sys.argv[sys.argv.index("--")+1]; os.makedirs(out, exist_ok=True)
R = {"blender": bpy.app.version_string, "python": platform.python_version()}
def test(name, fn):
    t=time.time()
    try: v=fn(); R[name]={"ok":True,"secs":round(time.time()-t,2),"info":v}
    except Exception as e: R[name]={"ok":False,"secs":round(time.time()-t,2),"error":repr(e)[:300]}
    print("AUDIT", name, R[name], flush=True)
def cycles_devices():
    p=bpy.context.preferences.addons["cycles"].preferences
    res={}
    for t in ("CUDA","OPTIX","HIP","ONEAPI","METAL"):
        try: p.compute_device_type=t; p.get_devices(); res[t]=[d.name for d in p.devices if d.type!="CPU"]
        except Exception as e: res[t]="n/a"
    return res
test("cycles_gpu_devices", cycles_devices)
def scene_basic():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    s=bpy.context.scene; s.render.resolution_x=270; s.render.resolution_y=480
    bpy.ops.mesh.primitive_uv_sphere_add(radius=1); bpy.ops.object.shade_smooth()
    m=bpy.data.materials.new("blue"); pass
    m.node_tree.nodes["Principled BSDF"].inputs["Base Color"].default_value=(0.02,0.04,0.85,1)
    bpy.context.object.data.materials.append(m)
    bpy.ops.object.light_add(type="AREA",location=(3,-3,4)); bpy.context.object.data.energy=800
    bpy.ops.object.camera_add(location=(0,-6,1),rotation=(1.4,0,0)); s.camera=bpy.context.object
    return "ok"
test("scene_build", scene_basic)
def render(engine, fn, samples=16):
    s=bpy.context.scene; s.render.engine=engine
    if engine=="CYCLES": s.cycles.samples=samples; s.cycles.device="CPU"
    else: s.eevee.taa_render_samples=samples
    s.render.filepath=os.path.join(out,fn); t=time.time(); bpy.ops.render.render(write_still=True)
    return {"file":fn,"render_secs":round(time.time()-t,2)}
test("render_cycles_cpu", lambda: render("CYCLES","audit_cycles.png"))
if os.environ.get("TRY_EEVEE"): test("render_eevee", lambda: render("BLENDER_EEVEE","audit_eevee.png"))
test("render_workbench", lambda: render("BLENDER_WORKBENCH","audit_workbench.png"))
def geonodes():
    o=bpy.context.object if bpy.context.object.type=="MESH" else [x for x in bpy.data.objects if x.type=="MESH"][0]
    md=o.modifiers.new("GN","NODES"); ng=bpy.data.node_groups.new("gn","GeometryNodeTree")
    ng.interface.new_socket("Geometry",in_out="INPUT",socket_type="NodeSocketGeometry")
    ng.interface.new_socket("Geometry",in_out="OUTPUT",socket_type="NodeSocketGeometry")
    i=ng.nodes.new("NodeGroupInput"); o2=ng.nodes.new("NodeGroupOutput"); sub=ng.nodes.new("GeometryNodeSubdivisionSurface")
    ng.links.new(i.outputs[0],sub.inputs[0]); ng.links.new(sub.outputs[0],o2.inputs[0]); md.node_group=ng
    dg=bpy.context.evaluated_depsgraph_get(); return len(o.evaluated_get(dg).data.vertices)
test("geometry_nodes", geonodes)
def rig_and_shapekeys():
    bpy.ops.mesh.primitive_cylinder_add(vertices=16,depth=2,location=(3,0,1)); cyl=bpy.context.object
    bpy.ops.object.mode_set(mode="EDIT"); bpy.ops.mesh.subdivide(number_cuts=8); bpy.ops.object.mode_set(mode="OBJECT")
    bpy.ops.object.armature_add(location=(3,0,0)); arm=bpy.context.object
    bpy.ops.object.mode_set(mode="EDIT"); b=arm.data.edit_bones[0]; b.head=(0,0,0); b.tail=(0,0,1)
    b2=arm.data.edit_bones.new("b2"); b2.head=(0,0,1); b2.tail=(0,0,2); b2.parent=b; bpy.ops.object.mode_set(mode="OBJECT")
    cyl.select_set(True); arm.select_set(True); bpy.context.view_layer.objects.active=arm
    bpy.ops.object.parent_set(type="ARMATURE_AUTO")
    cyl.shape_key_add(name="Basis"); k=cyl.shape_key_add(name="Bulge"); k.value=0.5
    arm.pose.bones["b2"].rotation_mode="XYZ"; arm.pose.bones["b2"].rotation_euler=(0.6,0,0)
    arm.pose.bones["b2"].keyframe_insert("rotation_euler",frame=1); k.keyframe_insert("value",frame=1)
    return {"vgroups":len(cyl.vertex_groups),"shape_keys":len(cyl.data.shape_keys.key_blocks)}
test("armature_autoweights_shapekeys_keyframes", rig_and_shapekeys)
def rigify():
    import addon_utils; addon_utils.enable("rigify", default_set=True)
    return hasattr(bpy.ops.pose,"rigify_generate") or "rigify" in bpy.context.preferences.addons
test("rigify_addon", rigify)
def physics():
    bpy.ops.mesh.primitive_cube_add(location=(0,0,5)); c=bpy.context.object; bpy.ops.rigidbody.object_add()
    bpy.ops.mesh.primitive_plane_add(size=10,location=(0,0,-2)); bpy.ops.rigidbody.object_add(); bpy.context.object.rigid_body.type="PASSIVE"
    s=bpy.context.scene; 
    for f in range(1,60): s.frame_set(f)
    return {"cube_z_after_60f":round(c.matrix_world.translation.z,2)}
test("rigidbody_physics", physics)
def particles():
    o=[x for x in bpy.data.objects if x.type=="MESH"][0]; o.modifiers.new("ps","PARTICLE_SYSTEM")
    s=bpy.context.scene; s.frame_set(20); dg=bpy.context.evaluated_depsgraph_get()
    return len(o.evaluated_get(dg).particle_systems[0].particles)
test("particle_system", particles)
def gltf_roundtrip():
    p=os.path.join(out,"audit.glb"); bpy.ops.export_scene.gltf(filepath=p,export_format="GLB",export_animations=True)
    bpy.ops.import_scene.gltf(filepath=p); return {"glb_bytes":os.path.getsize(p)}
test("gltf_export_import", gltf_roundtrip)
json.dump(R,open(os.path.join(out,"blender_audit.json"),"w"),indent=1)
