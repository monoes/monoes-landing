"""Builds the 3D set for one department: public/models/sets/<slug>.glb

Run: Blender --background --factory-startup --python scripts/blender/build_set.py -- <slug> <out.glb> [preview.png]

sets/<slug>.py defines build(), returning {node name: [parts]}:
  back   set dressing behind the robot. x -2.6..2.6, y 0.9..2.4, up to 2.3 high, leave x -0.5..0.5 low (< 0.9)
  main   the department's signature object, about 1.2 wide and 1.3 high, centred on x=0 y=0
  token  a small thing the robot carries, stacks and sorts, 0.3 to 0.4 across, centred on x=0 y=0
  spin_x_* / spin_y_* / spin_z_*   optional moving pieces of main (Blender axes), given as (parts, pivot)
"""
import importlib, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "sets"))
from kit import *

argv = sys.argv[sys.argv.index("--") + 1:]
SLUG, OUT = argv[0], argv[1]
PREVIEW = argv[2] if len(argv) > 2 else None

nodes, by = [], {}
for name, spec in importlib.import_module(SLUG).build().items():
    parts, origin = spec if isinstance(spec, tuple) else (spec, (0, 0, 0))
    by[name] = join(parts, name, origin)
    nodes.append(by[name])
bpy.context.view_layer.update()
bake_ao([by["back"]], rays=32)
bake_ao([o for n, o in by.items() if n not in ("back", "token")], rays=32)
bake_ao([by["token"]], rays=32, dist=.4)

total = 0
for o in nodes:
    t = sum(len(p.vertices) - 2 for p in o.data.polygons)
    lo = [min(v.co[i] for v in o.data.vertices) + o.location[i] for i in range(3)]
    hi = [max(v.co[i] for v in o.data.vertices) + o.location[i] for i in range(3)]
    total += t
    print("NODE", o.name, "tris", t, "min", [round(x, 2) for x in lo], "max", [round(x, 2) for x in hi])
print("TOTAL tris", total)
for need in ("back", "main", "token"):
    assert need in by, need
assert total < 26000, "too heavy"

bpy.ops.object.select_all(action="DESELECT")
for o in nodes:
    o.select_set(True)
os.makedirs(os.path.dirname(os.path.abspath(OUT)), exist_ok=True)
bpy.ops.export_scene.gltf(filepath=OUT, export_format="GLB", use_selection=True, export_apply=False, export_animations=False,
                          export_vertex_color="ACTIVE", export_yup=True)

if PREVIEW:
    for n, o in by.items():
        if n not in ("back", "token"):
            o.location.x += 1.55
            o.location.y -= .5
        elif n == "token":
            o.location.x -= .9
            o.location.y -= 1.0
    # stand-in for the robot, for scale
    ball(.42, (0, 0, 1.05), IVORY, "gloss"); ball(.27, (0, 0, .45), IVORY, "gloss")
    bpy.ops.mesh.primitive_plane_add(size=60)
    g = bpy.data.materials.new("desk"); g.use_nodes = True
    g.node_tree.nodes["Principled BSDF"].inputs["Base Color"].default_value = (.16, .07, .03, 1)
    bpy.context.object.data.materials.append(g)
    cam = bpy.data.objects.new("c", bpy.data.cameras.new("c")); scene.collection.objects.link(cam); scene.camera = cam
    cam.location = (0, -10.5, 3.2); cam.data.lens = 52
    cam.rotation_euler = (Vector((0, 0, .85)) - cam.location).to_track_quat("-Z", "Y").to_euler()
    sun = bpy.data.objects.new("s", bpy.data.lights.new("s", "SUN")); scene.collection.objects.link(sun)
    sun.data.energy = 3.5; sun.data.angle = .1; sun.rotation_euler = (.9, -.5, .4)
    scene.world = bpy.data.worlds.new("w"); scene.world.use_nodes = True
    scene.world.node_tree.nodes["Background"].inputs[0].default_value = (1, .86, .7, 1)
    scene.world.node_tree.nodes["Background"].inputs[1].default_value = .7
    scene.render.engine = "CYCLES"; scene.cycles.samples = 16; scene.cycles.use_denoising = True
    try:
        pr = bpy.context.preferences.addons["cycles"].preferences; pr.compute_device_type = "METAL"; pr.get_devices()
        for d in pr.devices: d.use = True
        scene.cycles.device = "GPU"
    except Exception as e: print(e)
    scene.view_settings.view_transform = "Standard"
    scene.render.resolution_x, scene.render.resolution_y = 1100, 640
    scene.render.filepath = PREVIEW
    bpy.ops.render.render(write_still=True)
