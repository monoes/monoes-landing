"""Shared modelling helpers. Models face -Y (+Z in glTF), sit on z=0 and carry no textures: colour is COLOR_0, UV v is ambient occlusion."""
import bpy, bmesh, math, random, sys
from mathutils import Vector, Matrix
from mathutils.bvhtree import BVHTree

random.seed(7)
bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene


def lin(hexstr):
    h = hexstr.lstrip("#")
    c = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    return tuple(x / 12.92 if x <= 0.04045 else ((x + 0.055) / 1.055) ** 2.4 for x in c)


WOOD, WOOD_D, WOOD_L = lin("#a8713f"), lin("#6f4526"), lin("#d3a469")
BRASS, INK, IVORY = lin("#d0a04c"), lin("#2a2318"), lin("#f6efdf")
ORANGE, GOLD, BLUE = lin("#c2410c"), lin("#c8a97e"), lin("#3f6d9e")
STEEL, CERAMIC, GREEN = lin("#8b8d92"), lin("#e9dfcb"), lin("#5b7350")
TEAL = lin("#2f7f78")

MATS = {}


def mat(name):
    if name not in MATS:
        MATS[name] = bpy.data.materials.new(name)
        MATS[name].use_nodes = True
    return MATS[name]


for n, r, m in (("matte", .8, 0), ("metal", .3, 1), ("gloss", .15, 0), ("glow", .4, 0), ("cloth", .9, 0), ("glass", .05, 0), ("screen", .4, 0)):
    nt = mat(n).node_tree
    b = nt.nodes.get("Principled BSDF")
    b.inputs["Roughness"].default_value = r
    b.inputs["Metallic"].default_value = m
    vc = nt.nodes.new("ShaderNodeVertexColor")
    vc.layer_name = "Col"
    nt.links.new(vc.outputs["Color"], b.inputs["Base Color"])


# ---------- mesh helpers ----------
def finish(bm, name, color, material, bevel=0.0, segs=2, smooth=True):
    if bevel:
        edges = [e for e in bm.edges if len(e.link_faces) == 2 and e.calc_face_angle(0) > 0.6]
        bmesh.ops.bevel(bm, geom=edges, offset=bevel, segments=segs, profile=0.6, affect="EDGES", clamp_overlap=True)
    me = bpy.data.meshes.new(name)
    bm.normal_update()
    bm.to_mesh(me)
    bm.free()
    ob = bpy.data.objects.new(name, me)
    scene.collection.objects.link(ob)
    me.materials.append(mat(material))
    ca = me.color_attributes.new("Col", "FLOAT_COLOR", "POINT")
    for d in ca.data:
        d.color = (*color, 1)
    me.uv_layers.new(name="data")
    for p in me.polygons:
        p.use_smooth = smooth
    return ob


def place(ob, loc=(0, 0, 0), rot=(0, 0, 0)):
    from mathutils import Euler
    ob.data.transform(Matrix.Translation(loc) @ Euler(rot).to_matrix().to_4x4())
    return ob


def box(size, loc, color, material="matte", bevel=0.02, rot=(0, 0, 0), segs=2):
    bm = bmesh.new()
    bmesh.ops.create_cube(bm, size=1)
    bmesh.ops.scale(bm, vec=size, verts=bm.verts)
    return place(finish(bm, "p", color, material, min(bevel, min(size) * .45), segs), loc, rot)


def lathe(profile, loc, color, material="matte", rot=(0, 0, 0), steps=32):
    """profile: [(radius, z)] bottom to top."""
    bm = bmesh.new()
    vs = [bm.verts.new((max(r, 1e-4), 0, z)) for r, z in profile]
    es = [bm.edges.new((a, b)) for a, b in zip(vs, vs[1:])]
    bmesh.ops.spin(bm, geom=vs + es, cent=(0, 0, 0), axis=(0, 0, 1), angle=math.tau, steps=steps, use_duplicate=False)
    bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=2e-4)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    return place(finish(bm, "p", color, material), loc, rot)


def cyl(r, h, loc, color, material="matte", rot=(0, 0, 0), b=0.015, steps=28):
    b = min(b, r * .4, h * .4)
    return lathe([(0, -h/2), (r-b, -h/2), (r-b*.3, -h/2+b*.3), (r, -h/2+b), (r, h/2-b), (r-b*.3, h/2-b*.3), (r-b, h/2), (0, h/2)],
                 loc, color, material, rot, steps)


def ball(r, loc, color, material="matte", scale=(1, 1, 1), seg=24):
    bm = bmesh.new()
    bmesh.ops.create_uvsphere(bm, u_segments=seg, v_segments=seg // 2 + 2, radius=r)
    bmesh.ops.scale(bm, vec=scale, verts=bm.verts)
    return place(finish(bm, "p", color, material), loc)


def tube(points, radii, color, material="matte", seg=12):
    """Swept tube with rounded ends, parallel-transported frame."""
    pts = [Vector(p) for p in points]
    if not hasattr(radii, "__len__"):
        radii = [radii] * len(pts)
    bm = bmesh.new()
    rings, up = [], Vector((0, 0, 1))
    for i, p in enumerate(pts):
        t = (pts[min(i + 1, len(pts) - 1)] - pts[max(i - 1, 0)]).normalized()
        if i == 0 and abs(t.dot(up)) > .9:
            up = Vector((1, 0, 0))
        side = t.cross(up).normalized()
        up = side.cross(t).normalized()
        rings.append([bm.verts.new(p + (side * math.cos(a) + up * math.sin(a)) * radii[i])
                      for a in (math.tau * k / seg for k in range(seg))])
    for a, b in zip(rings, rings[1:]):
        for k in range(seg):
            bm.faces.new((a[k], a[(k + 1) % seg], b[(k + 1) % seg], b[k]))
    for ring, p, q, r in ((rings[0], pts[0], pts[1], radii[0]), (rings[-1], pts[-1], pts[-2], radii[-1])):
        tip = bm.verts.new(p + (p - q).normalized() * r * .6)
        for k in range(seg):
            bm.faces.new((ring[k], ring[(k + 1) % seg], tip))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    return finish(bm, "p", color, material)


def prism(poly, depth, loc, color, material="matte", bevel=0.0, rot=(0, 0, 0)):
    """poly in XZ, extruded along Y."""
    bm = bmesh.new()
    f = bm.faces.new([bm.verts.new((x, -depth / 2, z)) for x, z in poly])
    r = bmesh.ops.extrude_face_region(bm, geom=[f])
    bmesh.ops.translate(bm, vec=(0, depth, 0), verts=[v for v in r["geom"] if isinstance(v, bmesh.types.BMVert)])
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    return place(finish(bm, "p", color, material, bevel), loc, rot)


def join(parts, name, origin=(0, 0, 0)):
    bpy.ops.object.select_all(action="DESELECT")
    for p in parts:
        p.select_set(True)
    bpy.context.view_layer.objects.active = parts[0]
    if len(parts) > 1:
        bpy.ops.object.join()
    ob = bpy.context.view_layer.objects.active
    ob.name = ob.data.name = name
    ob.data.transform(Matrix.Translation(-Vector(origin)))
    ob.location = origin
    return ob


def bake_ao(obs, dist=1.2, rays=48, ground=True, strength=1.0):
    """Per-vertex AO by ray casting against all given objects plus the ground."""
    dg_verts, dg_polys = [], []
    for ob in obs:
        off = len(dg_verts)
        dg_verts += [ob.matrix_world @ v.co for v in ob.data.vertices]
        if ob.data.materials and all(m and m.name == "glass" for m in ob.data.materials):
            continue
        dg_polys += [[off + i for i in p.vertices] for p in ob.data.polygons]
    if ground:
        o = len(dg_verts)
        dg_verts += [Vector(v) for v in ((-9, -9, -.001), (9, -9, -.001), (9, 9, -.001), (-9, 9, -.001))]
        dg_polys.append([o, o + 1, o + 2, o + 3])
    tree = BVHTree.FromPolygons(dg_verts, dg_polys)
    dirs = []
    for i in range(rays):  # cosine-weighted hemisphere
        u, a = (i + .5) / rays, i * 2.399963
        dirs.append(Vector((math.sqrt(u) * math.cos(a), math.sqrt(u) * math.sin(a), math.sqrt(1 - u))))
    for ob in obs:
        mw, vals = ob.matrix_world, []
        for v in ob.data.vertices:
            n = (mw.to_3x3() @ v.normal).normalized()
            q = n.to_track_quat("Z", "Y")
            p = mw @ v.co + n * .012
            occ = 0
            for d in dirs:
                hit = tree.ray_cast(p, q @ d, dist)
                if hit[0] is not None:
                    occ += 1 - (hit[3] / dist) ** .6
            vals.append(max(0.0, 1 - strength * occ / rays))
        uv = ob.data.uv_layers[0].data
        for l in ob.data.loops:
            uv[l.index].uv = (uv[l.index].uv[0], vals[l.vertex_index])


def tint(ob, fn):
    d = ob.data.color_attributes["Col"].data
    for v in ob.data.vertices:
        c = fn(v.co, Vector(d[v.index].color[:3]))
        d[v.index].color = (*c, 1)
