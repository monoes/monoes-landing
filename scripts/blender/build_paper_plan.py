"""Builds public/models/paper-plan.glb: the robot agent, the five stations and the desk props.

Run: Blender --background --factory-startup --python scripts/blender/build_paper_plan.py -- <out.glb> [preview.png]

Conventions: models face -Y (so +Z in glTF), sit on z=0 and carry no textures. Colour lives in
COLOR_0; the UV channel is data, not a map: v = ambient occlusion.
"""
import bpy, bmesh, math, random, sys
from mathutils import Vector, Matrix
from mathutils.bvhtree import BVHTree

argv = sys.argv[sys.argv.index("--") + 1:]
OUT = argv[0]
PREVIEW = argv[1] if len(argv) > 1 else None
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


bpy.context.view_layer.update()


# ---------- robot ----------
def pebble(half, loc, color, material="gloss", power=4.0, seg=36):
    """Superellipsoid: a box as soft as a pebble. power 2 = ellipsoid, higher = boxier."""
    bm = bmesh.new()
    bmesh.ops.create_uvsphere(bm, u_segments=seg, v_segments=seg // 2, radius=1)
    for v in bm.verts:
        n = sum(abs(c) ** power for c in v.co) ** (1 / power)
        v.co = Vector((v.co.x / n * half[0], v.co.y / n * half[1], v.co.z / n * half[2]))
    return place(finish(bm, "p", color, material), loc)


def build_robot():
    SHELL, SHADE, DARK, HOSE = lin("#f4f1ea"), lin("#c9c3b6"), lin("#17120d"), lin("#4a4640")
    GLOW, CHEEK, WHITE = lin("#ffd98a"), lin("#ff7a52"), (1, 1, 1)
    H = Vector((0, 0, 1.05))  # head centre
    parts = []  # (object, bone), every part is rigid

    def add(bone, *obs):
        parts.extend((o, bone) for o in obs)

    # head: a soft box with a screen for a face
    add("head",
        pebble((.44, .355, .335), H, SHELL, power=3.4, seg=44),
        pebble((.365, .10, .262), H + Vector((0, -.283, -.005)), SHADE, "matte", 4, 56),
        pebble((.335, .10, .232), H + Vector((0, -.303, -.005)), DARK, "gloss", 4, 60),
        tube([H + Vector((x, -.402 + abs(x) * .03, -.112 + (x / .06) ** 2 * .026)) for x in (-.06, -.045, -.03, -.015, 0, .015, .03, .045, .06)],
             .0125, GLOW, "glow", 8),
        *[pebble((.036, .008, .02), H + Vector((s * .225, -.397, -.085)), CHEEK, "matte", 2, 14) for s in (-1, 1)],
        *[cyl(.135, .09, H + Vector((s * .455, 0, 0)), SHADE, "metal", (0, math.pi / 2, 0), .02) for s in (-1, 1)],
        *[cyl(.095, .05, H + Vector((s * .505, 0, 0)), WHITE, "cloth", (0, math.pi / 2, 0), .02) for s in (-1, 1)],
        cyl(.07, .05, H + Vector((0, 0, .335)), SHADE, "metal"),
        cyl(.014, .17, H + Vector((0, 0, .42)), SHADE, "metal", b=.003, steps=12),
        ball(.062, H + Vector((0, 0, .53)), WHITE, "cloth", seg=20))
    for s, n in ((1, "L"), (-1, "R")):
        e = H + Vector((s * .135, -.402, .03))
        add("eye" + n, pebble((.052, .012, .082), e, GLOW, "glow", 2.6, 20))

    # body
    add("spine",
        cyl(.13, .10, (0, 0, .70), HOSE, "matte"),
        pebble((.275, .225, .215), (0, 0, .49), SHELL, power=2.8))
    add("hips",
        pebble((.245, .205, .13), (0, 0, .30), SHADE, "matte", 2.8),
        cyl(.036, .02, (0, -.205, .305), GLOW, "glow", (math.pi / 2, 0, 0), .005, 18))

    def hose(pts, r):
        """Ribbed rubber tube."""
        P = [Vector(q) for q in pts]
        n = 15
        line = [P[0].lerp(P[1], i / (n - 1)) for i in range(n)]
        return tube(line, [r * (1 if i % 2 else .82) for i in range(n)], HOSE, "matte", 14)

    for s, n in ((1, "L"), (-1, "R")):
        add("armA" + n, ball(.092, (s * .235, 0, .585), SHELL, "gloss"), hose([(s * .24, 0, .58), (s * .45, 0, .47)], .056))
        add("armB" + n,
            ball(.062, (s * .45, 0, .47), HOSE, "matte", seg=16),
            hose([(s * .45, 0, .47), (s * .60, -.006, .37)], .056),
            tube([(s * .565, -.005, .392), (s * .60, -.006, .367), (s * .655, -.008, .33)], [.078, .092, .098], SHELL, "gloss", 20),
            ball(.092, (s * .705, -.01, .297), HOSE, "matte", (1, .85, 1), 20),
            ball(.043, (s * .665, -.085, .315), HOSE, "matte", (.9, 1.2, .9), 14))
        add("legA" + n, hose([(s * .13, 0, .28), (s * .15, 0, .16)], .085))
        add("legB" + n,
            ball(.085, (s * .152, 0, .165), HOSE, "matte", seg=16),
            pebble((.118, .165, .085), (s * .163, -.045, .088), SHELL, power=3),
            pebble((.126, .173, .026), (s * .163, -.045, .027), WHITE, "cloth", 3.4))

    # power cord where a tail would be
    tail = []
    for i in range(23):
        t = i / 22
        if t < .5:
            u = t / .5
            tail.append(Vector((0, .18 + .5 * u, .24 - .1 * math.sin(u * math.pi) + .1 * u * u)))
        else:
            a = (t - .5) / .5 * math.pi * 1.2
            r = .235 * (1 - .2 * (t - .5) / .5)
            tail.append(Vector((0, .68 + r * math.sin(a), .34 + .235 - r * math.cos(a))))
    cord = tube(tail, .024, HOSE, "matte", 10)
    out = (tail[-1] - tail[-2]).normalized()
    turn = out.to_track_quat("Z", "X").to_euler()
    add("tail4",
        cyl(.058, .11, tail[-1] + out * .05, SHELL, "gloss", turn, .02, 20),
        *[cyl(.012, .09, tail[-1] + out * .14 + Vector((s * .026, 0, 0)), SHADE, "metal", turn, .003, 10) for s in (-1, 1)])

    # bandana
    ring = []
    for i in range(33):
        a = math.tau * i / 32
        ring.append((.235 * math.sin(a), -.205 * math.cos(a) - .005, .675 - .018 * math.cos(a)))
    add("spine", tube(ring, .046, WHITE, "cloth", 10))
    bm = bmesh.new()
    N = 10
    grid = {}
    for i in range(N + 1):
        for j in range(N + 1 - i):
            a, b = i / N, j / N
            x = (-.25) * (1 - a - b) + .25 * b
            r = abs(x) / .27
            y = -.255 - .045 * math.sin(a * math.pi * .6) + .16 * r * r - .012 * math.sin(x * 34) * a
            grid[i, j] = bm.verts.new((x, y, .665 - .25 * a))
    for i in range(N):
        for j in range(N - i):
            bm.faces.new((grid[i, j], grid[i, j + 1], grid[i + 1, j]))
            if j < N - i - 1:
                bm.faces.new((grid[i, j + 1], grid[i + 1, j + 1], grid[i + 1, j]))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bmesh.ops.solidify(bm, geom=bm.faces[:], thickness=.014)
    add("spine",
        finish(bm, "cloth", WHITE, "cloth"),
        ball(.05, (0, .225, .68), WHITE, "cloth", (1, .8, .9), 14),
        tube([(0, .24, .67), (.06, .29, .62), (.10, .31, .54)], [.03, .036, .012], WHITE, "cloth", 8),
        tube([(0, .24, .67), (-.05, .30, .61), (-.07, .32, .51)], [.03, .036, .012], WHITE, "cloth", 8))

    bpy.context.view_layer.update()
    bake_ao([o for o, _ in parts] + [cord], dist=.4, rays=64, ground=False, strength=.85)

    # armature
    arm = bpy.data.armatures.new("rig")
    rig = bpy.data.objects.new("robot", arm)
    scene.collection.objects.link(rig)
    bpy.context.view_layer.objects.active = rig
    bpy.ops.object.mode_set(mode="EDIT")
    B = {}

    def bone(name, a, b, parent=None):
        eb = arm.edit_bones.new(name)
        eb.head, eb.tail = a, b
        if parent:
            eb.parent = B[parent]
        B[name] = eb

    bone("hips", (0, 0, .28), (0, 0, .42))
    bone("spine", (0, 0, .42), (0, 0, .70), "hips")
    bone("head", (0, 0, .70), (0, 0, 1.4), "spine")
    for s, n in ((1, "L"), (-1, "R")):
        bone("armA" + n, (s * .2, 0, .60), (s * .45, 0, .47), "spine")
        bone("armB" + n, (s * .45, 0, .47), (s * .70, -.01, .30), "armA" + n)
        bone("legA" + n, (s * .13, 0, .28), (s * .15, 0, .17), "hips")
        bone("legB" + n, (s * .15, 0, .17), (s * .16, 0, .05), "legA" + n)
        bone("eye" + n, (s * .135, -.402, 1.08), (s * .135, -.402, 1.17), "head")
    idx = [0, 5, 10, 14, 18, 22]
    for k in range(5):
        bone(f"tail{k}", tail[idx[k]], tail[idx[k + 1]], "hips" if k == 0 else f"tail{k-1}")
    bpy.ops.object.mode_set(mode="OBJECT")

    for ob, b in parts:
        ob.vertex_groups.new(name=b).add(list(range(len(ob.data.vertices))), 1, "REPLACE")
    # the cord bends: each point blends between the bones either side of the nearest joint
    groups = [cord.vertex_groups.new(name=f"tail{k}") for k in range(5)]
    for v in cord.data.vertices:
        i = min(range(23), key=lambda i: (v.co - tail[i]).length_squared)
        k = max(j for j in range(5) if idx[j] <= i)
        f = (i - idx[k]) / (idx[k + 1] - idx[k])
        lo, hi = (k, k + 1) if f > .5 else (k - 1, k)
        w = f - .5 if f > .5 else f + .5
        groups[max(lo, 0)].add([v.index], 1 - w, "ADD")
        groups[min(hi, 4)].add([v.index], w, "ADD")
    body = join([o for o, _ in parts] + [cord], "robot_body")
    body.parent = rig
    body.modifiers.new("a", "ARMATURE").object = rig
    print("ROBOT tris", sum(len(p.vertices) - 2 for p in body.data.polygons))
    return [rig, body]


# ---------- stations ----------
def envelope(w, h, loc, rot, color, seal=ORANGE):
    d = .03
    e = box((w, d, h), (0, 0, 0), color, bevel=.008)
    flap = prism([(-w/2+.01, h/2-.005), (w/2-.01, h/2-.005), (0, -.02)], .008, (0, -d/2-.004, 0), tuple(c * .9 for c in color))
    s = cyl(.03, .012, (0, -d/2-.012, -.01), seal, rot=(math.pi/2, 0, 0), b=.003, steps=14)
    ob = join([e, flap, s], "env")
    return place(ob, loc, rot)


def station_intake():
    W, D, Ht, T = 1.72, .62, 1.62, .06
    p = [box((W, T, Ht - .16), (0, D/2 - T/2, Ht/2 + .08), WOOD_D)]
    for x in (-W/2 + T/2, W/2 - T/2):
        p.append(box((T, D, Ht), (x, 0, Ht/2), WOOD))
    for i in range(4):
        p.append(box((W - T, D - .02, T), (0, 0, .16 + i * (Ht - .22) / 3), WOOD))
    for x in (-W/6, W/6):
        p.append(box((.045, D - .06, Ht - .2), (x, .01, Ht/2 + .06), WOOD_D))
    p.append(box((W + .16, D + .12, .07), (0, 0, Ht + .02), WOOD_L, bevel=.025))
    p.append(prism([(-.42, 0), (.42, 0), (.42, .22), (0, .38), (-.42, .22)], .07, (0, 0, Ht + .05), WOOD_L, bevel=.015))
    p.append(prism([(-.045, .1), (.045, .1), (.045, 0), (.12, 0), (0, -.12), (-.12, 0), (-.045, 0)], .03, (0, -.045, Ht + .22), ORANGE, bevel=.006))
    cw, ch = W / 3, (Ht - .22) / 3
    cols = [IVORY, CERAMIC, GOLD, IVORY, lin("#cfdbe3"), lin("#efc9a4")]
    for c in range(3):
        for r in range(3):
            n = [3, 2, 4, 1, 3, 0, 2, 4, 3][r * 3 + c]
            for k in range(n):
                p.append(envelope(.36, .25, (-W/2 + cw * (c + .5) + random.uniform(-.03, .03), -.12 + k * .085, .16 + r * ch + .165),
                                  (-.16 + random.uniform(-.05, .05), random.uniform(-.09, .09), 0), random.choice(cols)))
    return [join(p, "st1")]


def table(w, d, h, top=WOOD_L, leg=WOOD_D):
    p = [box((w, d, .07), (0, 0, h - .035), top, bevel=.022)]
    p.append(box((w - .16, d - .14, .09), (0, 0, h - .11), leg, bevel=.01))
    for sx in (-1, 1):
        for sy in (-1, 1):
            p.append(lathe([(0, 0), (.035, 0), (.04, .03), (.05, h * .5), (.055, h - .08), (0, h - .08)],
                           (sx * (w/2 - .1), sy * (d/2 - .09), 0), leg, steps=14))
    return p


def station_inspect():
    h = .62
    p = table(1.7, .82, h)
    p.append(box((.72, .5, .035), (-.18, -.05, h + .018), lin("#3b4a45"), bevel=.012))
    for i in range(3):
        p.append(box((.4, .3, .012), (.62, .16, h + .01 + i * .016), IVORY, bevel=.004, rot=(0, 0, .1 * i - .1)))
    p.append(cyl(.13, .05, (.66, -.18, h + .025), BRASS, "metal"))
    p.append(cyl(.026, .82, (.66, -.18, h + .43), BRASS, "metal", b=.006))
    p.append(ball(.05, (.66, -.18, h + .85), BRASS, "metal", seg=16))
    base = join(p, "st2")
    piv = (.66, -.18, h + .85)
    L = .84
    head = [tube([(piv[0], piv[1], piv[2]), (piv[0] - .2, piv[1], piv[2] + .06), (piv[0] - L + .38, piv[1], piv[2] - .02)], .022, BRASS, "metal", 10)]
    bm = bmesh.new()
    R, r, n, m = .36, .036, 48, 12
    vs = [[bm.verts.new(((R + r * math.cos(b)) * math.cos(a), (R + r * math.cos(b)) * math.sin(a), r * 1.3 * math.sin(b)))
           for b in (math.tau * j / m for j in range(m))] for a in (math.tau * i / n for i in range(n))]
    for i in range(n):
        for j in range(m):
            bm.faces.new((vs[i][j], vs[(i+1) % n][j], vs[(i+1) % n][(j+1) % m], vs[i][(j+1) % m]))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    c = (piv[0] - L, piv[1], piv[2] - .06)
    tilt = (.62, .0, 0)
    head.append(place(finish(bm, "ring", BRASS, "metal"), c, tilt))
    arm = join(head, "st2_mag", piv)
    lens = join([place(ball(.35, (0, 0, 0), (1, 1, 1), "glass", (1, 1, .13), 40), c, tilt)], "st2_lens", piv)
    return [base, arm, lens]


def station_desk():
    h = .60
    p = table(1.75, .86, h)
    p.append(box((.46, .74, .40), (.56, 0, .33), WOOD, bevel=.018))
    for i in range(2):
        p.append(box((.38, .03, .15), (.56, -.375, .24 + i * .18), WOOD_L, bevel=.012))
        p.append(ball(.022, (.56, -.405, .24 + i * .18), BRASS, "metal", seg=10))
    p.append(box((.66, .44, .03), (-.18, .0, h + .016), STEEL, "metal", bevel=.012))
    p.append(box((.56, .22, .008), (-.18, .07, h + .034), INK, bevel=.003))
    for r in range(4):
        for c in range(10):
            p.append(box((.044, .04, .012), (-.18 - .243 + c * .054, .148 - r * .052, h + .042), lin("#4a4238"), bevel=.003, segs=1))
    # lid: opens toward the reader, the robot sits at -Y
    p.append(box((.66, .025, .44), (-.18, .275, h + .235), STEEL, "metal", bevel=.012, rot=(-.2, 0, 0)))
    p.append(lathe([(0, 0), (.075, 0), (.085, .01), (.09, .16), (.082, .165), (.076, .15), (.07, .03), (0, .025)], (-.68, -.2, h), ORANGE, "gloss", steps=24))
    p.append(tube([(-.68 - .085, -.2, h + .13), (-.68 - .14, -.2, h + .12), (-.68 - .145, -.2, h + .07), (-.68 - .085, -.2, h + .04)], .013, ORANGE, "gloss", 8))
    p.append(lathe([(0, 0), (.08, 0), (.11, .15), (.095, .15), (.09, .13), (0, .13)], (.62, .18, h), lin("#b86b42"), steps=20))
    for i in range(11):
        a = i * 2.4
        rr = .03 + .055 * (i / 11)
        p.append(ball(.05, (.62 + rr * math.cos(a), .18 + rr * math.sin(a), h + .17 + .05 * (1 - i / 11)), GREEN, "matte", (.62, .62, 1.35), 10))
    base = join(p, "st3")
    scr = join([box((.60, .004, .37), (-.18, .256, h + .238), (1, 1, 1), "screen", bevel=0, rot=(-.2, 0, 0))], "st3_screen")
    st = [cyl(.23, .07, (0, 0, .30), ORANGE, b=.03)]
    for k in range(3):
        a = math.tau * k / 3 + .5
        st.append(tube([(.1 * math.cos(a), .1 * math.sin(a), .28), (.2 * math.cos(a), .2 * math.sin(a), .02)], .026, WOOD_D, "matte", 10))
    stool = join(st, "st3_stool")
    return [base, scr, stool]


def station_gate():
    p = []
    for s in (-1, 1):
        p.append(box((.3, .3, .1), (s * .98, .35, .05), WOOD_D, bevel=.02))
        p.append(box((.17, .17, .98), (s * .98, .35, .55), WOOD_L, bevel=.02))
        p.append(ball(.105, (s * .98, .35, 1.1), BRASS, "metal", seg=20))
    p.append(lathe([(0, 0), (.62, 0), (.64, .02), (.64, .09), (.6, .13), (.54, .14), (.53, .125), (0, .125)], (0, -.35, 0), WOOD, steps=48))
    p.append(cyl(.5, .02, (0, -.35, .13), lin("#7d2b0b"), b=.006, steps=48))
    base = join(p, "st4")
    arm = []
    for i in range(8):
        arm.append(box((.243, .075, .13), (-.86 + i * .246, .35 - .12, .82), ORANGE if i % 2 == 0 else IVORY, bevel=.008))
    arm.append(cyl(.09, .1, (-.98, .35 - .12, .82), BRASS, "metal", rot=(math.pi/2, 0, 0)))
    bar = join(arm, "st4_arm", (-.98, .23, .82))
    bake = [base, bar]
    st = [lathe([(0, .30), (.16, .30), (.17, .34), (.13, .40), (.105, .52), (.12, .68), (.2, .86), (.265, 1.04), (.27, 1.18), (.215, 1.33), (.11, 1.41), (0, 1.43)],
                (0, 0, 0), WOOD_D, "gloss", steps=40),
          lathe([(0, .26), (.2, .26), (.21, .28), (.2, .315), (.17, .335), (0, .335)], (0, 0, 0), BRASS, "metal", steps=40),
          lathe([(0, .07), (.46, .07), (.485, .09), (.485, .2), (.45, .245), (.3, .27), (0, .27)], (0, 0, 0), WOOD, "gloss", steps=48),
          lathe([(0, 0), (.44, 0), (.45, .01), (.45, .075), (0, .075)], (0, 0, 0), ORANGE, steps=48)]
    stamp = join(st, "stamp")
    return bake, stamp


def station_dispatch():
    p = []
    # a launch ramp: planks climbing to the right, steps up from the left
    n, L, H0, H1 = 9, 1.5, .34, .78
    for i in range(n):
        t = (i + .5) / n
        x = -L/2 + L * t + .15
        z = H0 + (H1 - H0) * t ** 1.7
        sl = math.atan((H1 - H0) * 1.7 * t ** .7 / L)
        p.append(box((L / n + .012, .8, .055), (x, 0, z), WOOD_L if i % 2 else WOOD, bevel=.012, rot=(0, -sl, 0)))
    for t in (.06, .5, .95):
        z = H0 + (H1 - H0) * t ** 1.7 - .03
        for y in (-.33, .33):
            p.append(box((.08, .08, z), (-L/2 + L * t + .15, y, z/2), WOOD_D, bevel=.012))
    for i in range(2):
        p.append(box((.24, .62, .115 * (i + 1)), (-.96 + i * .22, 0, .115 * (i + 1) / 2), WOOD, bevel=.014))
    p.append(cyl(.026, 1.75, (-.5, .52, .875), WOOD_D, b=.008))
    p.append(ball(.05, (-.5, .52, 1.77), BRASS, "metal", seg=14))
    base = join(p, "st5")
    bm = bmesh.new()
    nx, nz = 16, 6
    g = [[bm.verts.new((x / nx * .72, 0, -z / nz * .4)) for z in range(nz + 1)] for x in range(nx + 1)]
    for x in range(nx):
        for z in range(nz):
            bm.faces.new((g[x][z], g[x][z+1], g[x+1][z+1], g[x+1][z]))
    fl = join([place(finish(bm, "f", ORANGE, "matte"), (-.475, .52, 1.70))], "st5_flag", (-.475, .52, 1.70))
    return [base, fl]


def paper_plane():
    bm = bmesh.new()
    V = [bm.verts.new(v) for v in ((0, -.5, 0), (-.34, .36, .05), (-.05, .36, .04), (0, .36, -.15), (.05, .36, .04), (.34, .36, .05))]
    for f in ((0, 1, 2), (0, 2, 3), (0, 3, 4), (0, 4, 5)):
        bm.faces.new([V[i] for i in f])
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    return join([finish(bm, "pl", IVORY, "matte", smooth=False)], "plane")


def desk_props():
    out = []
    p = []
    bm = bmesh.new()  # hexagonal pencil along X
    bmesh.ops.create_cone(bm, segments=6, radius1=.27, radius2=.27, depth=8, cap_ends=True)
    p.append(place(finish(bm, "b", lin("#d8952b"), "gloss", .03, 2), (0, 0, .24), (0, math.pi/2, 0)))
    r90 = (0, math.pi/2, 0)
    p.append(lathe([(.262, 0), (.09, .78), (0, .78)], (4.0, 0, .24), WOOD_L, rot=r90, steps=24))
    p.append(lathe([(.092, .77), (.012, 1.1), (0, 1.11)], (4.0, 0, .24), INK, rot=r90, steps=20))
    p.append(lathe([(.29, 0), (.29, .1), (.265, .13), (.29, .16), (.265, .2), (.29, .24), (.29, .5)], (-4.5, 0, .24), BRASS, "metal", rot=r90, steps=28))
    p.append(lathe([(0, 0), (.2, 0), (.26, .08), (.26, .55), (0, .55)], (-5.0, 0, .24), lin("#cf7f6b"), rot=r90, steps=28))
    out.append(join(p, "pencil"))
    p = [lathe([(0, 0), (1.05, 0), (1.18, .06), (1.28, .3), (1.32, 2.5), (1.29, 2.56), (1.24, 2.56), (1.21, 2.48), (1.19, 1.9)], (0, 0, 0), TEAL, "gloss", steps=64),
         lathe([(0, 2.13), (1.2, 2.13)], (0, 0, 0), lin("#2b1409"), "gloss", steps=48),
         tube([(1.27, 0, 2.1), (1.65, 0, 2.18), (1.98, 0, 1.95), (2.08, 0, 1.5), (1.95, 0, 1.02), (1.65, 0, .72), (1.27, 0, .7)], .15, TEAL, "gloss", 18)]
    out.append(join(p, "mug"))
    p = [box((9, 1.0, .07), (0, 0, .035), BRASS, "metal", bevel=.015)]
    for i in range(61):
        L = .42 if i % 10 == 0 else .3 if i % 5 == 0 else .19
        p.append(box((.022, L, .006), (-4.3 + i * 8.6 / 60, .48 - L/2, .072), INK, bevel=0))
    out.append(join(p, "ruler"))
    pts = [(0, -.7), (0, .55), (.22, .8), (.44, .55), (.44, -.8), (.15, -1.1), (-.14, -.8), (-.14, .62), (.22, 1.05), (.58, .62), (.58, -.55)]
    fine = []
    for i in range(len(pts) - 1):  # Catmull-Rom
        P = [Vector((*pts[max(0, min(len(pts) - 1, i + k))], 0)) for k in (-1, 0, 1, 2)]
        for s in range(6):
            t = s / 6
            fine.append(.5 * ((2*P[1]) + (P[2]-P[0])*t + (2*P[0]-5*P[1]+4*P[2]-P[3])*t*t + (3*P[1]-P[0]-3*P[2]+P[3])*t**3) + Vector((0, 0, .045)))
    out.append(join([tube(fine, .042, BRASS, "metal", 10)], "clip"))
    return out


export = build_robot()
hidden = []
for group in (station_intake(), station_inspect(), station_desk()):
    bpy.context.view_layer.update()
    bake_ao(group)
    export += group
gate, stamp = station_gate()
for group in (gate, [stamp], station_dispatch(), [paper_plane()], *[[o] for o in desk_props()]):
    bpy.context.view_layer.update()
    bake_ao(group, dist=2.0 if group[0].name in ("mug", "pencil") else 1.2, ground=group[0].name not in ("stamp", "plane"))
    export += group

total = 0
for o in export:
    if o.type == "MESH":
        t = sum(len(p.vertices) - 2 for p in o.data.polygons)
        total += t
        print("NODE", o.name, t)
print("TOTAL tris", total)

bpy.ops.object.select_all(action="DESELECT")
for o in export:
    o.select_set(True)
bpy.ops.export_scene.gltf(filepath=OUT, export_format="GLB", use_selection=True, export_apply=False, export_animations=False,
                          export_vertex_color="ACTIVE", export_yup=True, export_skins=True, export_def_bones=False)

if PREVIEW:
    xs = {"robot": (-6.4, -1.2), "st1": (-4.6, 0), "st2": (-2.4, 0), "st3": (-.1, 0), "st4": (2.4, 0), "stamp": (4.2, -.6), "st5": (6, 0),
          "pencil": (-1, -4), "mug": (7, -4.2), "ruler": (0, -2.6), "clip": (-6, -3), "plane": (-6.4, -2.2)}
    for o in export:
        if o.parent: continue
        k = o.name.split("_")[0]
        o.location.x += xs[k][0]; o.location.y += xs[k][1]
    bpy.ops.mesh.primitive_plane_add(size=60)
    cam = bpy.data.objects.new("c", bpy.data.cameras.new("c")); scene.collection.objects.link(cam); scene.camera = cam
    cam.location = (0, -15, 8.5); cam.data.lens = 38
    cam.rotation_euler = (Vector((0, -1.3, .3)) - cam.location).to_track_quat("-Z", "Y").to_euler()
    sun = bpy.data.objects.new("s", bpy.data.lights.new("s", "SUN")); scene.collection.objects.link(sun)
    sun.data.energy = 3; sun.data.angle = .1; sun.rotation_euler = (.7, .3, .5)
    scene.world = bpy.data.worlds.new("w"); scene.world.use_nodes = True
    scene.world.node_tree.nodes["Background"].inputs[0].default_value = (.8, .85, 1, 1)
    scene.world.node_tree.nodes["Background"].inputs[1].default_value = .5
    scene.render.engine = "CYCLES"; scene.cycles.samples = 24; scene.cycles.use_denoising = True
    try:
        pr = bpy.context.preferences.addons["cycles"].preferences; pr.compute_device_type = "METAL"; pr.get_devices()
        for d in pr.devices: d.use = True
        scene.cycles.device = "GPU"
    except Exception as e: print(e)
    scene.render.resolution_x, scene.render.resolution_y = 1800, 1000
    scene.render.filepath = PREVIEW
    bpy.ops.render.render(write_still=True)
    cam.location = (-7.4, -4.6, 1.5); cam.data.lens = 60
    cam.rotation_euler = (Vector((-6.4, -1.2, .75)) - cam.location).to_track_quat("-Z", "Y").to_euler()
    scene.render.resolution_x = 1000
    scene.render.filepath = PREVIEW.replace(".png", "_robot.png")
    bpy.ops.render.render(write_still=True)
