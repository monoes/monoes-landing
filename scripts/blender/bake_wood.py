"""Bakes the walnut desk texture. Run: Blender --background --factory-startup --python scripts/blender/bake_wood.py -- <out.webp>"""
import bpy, sys
out = sys.argv[sys.argv.index("--") + 1]
bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene
bpy.ops.mesh.primitive_plane_add(size=2)
ob = bpy.context.object
m = bpy.data.materials.new("w"); m.use_nodes = True; ob.data.materials.append(m)
nt = m.node_tree; nt.nodes.clear(); N = nt.nodes.new; L = nt.links.new


def ramp(stops):
    r = N("ShaderNodeValToRGB"); e = r.color_ramp.elements
    while len(e) < len(stops): e.new(.5)
    for el, (p, c) in zip(e, stops): el.position, el.color = p, (*c, 1)
    return r


tc = N("ShaderNodeTexCoord")
warp = N("ShaderNodeTexNoise"); warp.inputs["Scale"].default_value = 1.4; warp.inputs["Detail"].default_value = 3
ms = N("ShaderNodeMapping"); ms.inputs["Scale"].default_value = (.5, 3.2, 1); L(tc.outputs["Object"], ms.inputs[0]); L(ms.outputs[0], warp.inputs["Vector"])
rings = N("ShaderNodeMath"); rings.operation = "MULTIPLY"; rings.inputs[1].default_value = 9; L(warp.outputs[0], rings.inputs[0])
fr = N("ShaderNodeMath"); fr.operation = "PINGPONG"; fr.inputs[1].default_value = .5; L(rings.outputs[0], fr.inputs[0])
fib = N("ShaderNodeTexNoise"); fib.inputs["Scale"].default_value = 9; fib.inputs["Detail"].default_value = 8; fib.inputs["Roughness"].default_value = .7
mf = N("ShaderNodeMapping"); mf.inputs["Scale"].default_value = (.35, 14, 1); L(tc.outputs["Object"], mf.inputs[0]); L(mf.outputs[0], fib.inputs["Vector"])
base = ramp([(0, (.030, .0135, .006)), (.45, (.075, .034, .015)), (1, (.125, .060, .027))])
mx = N("ShaderNodeMix"); mx.data_type = "FLOAT"; mx.inputs[0].default_value = .55
L(fr.outputs[0], mx.inputs[2]); L(fib.outputs[0], mx.inputs[3]); L(mx.outputs[0], base.inputs[0])
em = N("ShaderNodeEmission"); L(base.outputs[0], em.inputs[0])
o = N("ShaderNodeOutputMaterial"); L(em.outputs[0], o.inputs[0])
cam = bpy.data.objects.new("c", bpy.data.cameras.new("c")); sc.collection.objects.link(cam); sc.camera = cam
cam.data.type = "ORTHO"; cam.data.ortho_scale = 2; cam.location.z = 3
sc.render.engine = "CYCLES"; sc.cycles.samples = 8
sc.view_settings.view_transform = "Standard"
sc.render.resolution_x = sc.render.resolution_y = 2048
sc.render.image_settings.file_format = "WEBP"; sc.render.image_settings.quality = 78
sc.render.filepath = out
bpy.ops.render.render(write_still=True)
