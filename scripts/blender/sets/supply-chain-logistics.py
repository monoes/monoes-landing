from kit import *
from mathutils.geometry import delaunay_2d_cdt

SEA, LAND, ICE = lin("#2f6f9c"), lin("#d9a552"), lin("#f3ead6")
YELLOW, DARK = lin("#e8ab33"), lin("#33373c")


def group(parts, loc=(0, 0, 0), rot=(0, 0, 0)):
    return [place(p, loc, rot) for p in parts]


def ring(R, r, loc, color, material="metal", rot=(0, 0, 0), steps=32, seg=8):
    return lathe([(R + r * math.cos(a), r * math.sin(a)) for a in (math.tau * k / seg for k in range(seg + 1))], loc, color, material, rot, steps)


def container(L, D, H, color, waves=11, door=1):
    """Shipping container lying along x: corrugated skin, corner posts, rails and doors on one end."""
    f = H * .09
    dark = tuple(c * .62 for c in color)
    # corrugated outline in plan, extruded upwards
    n, amp, x0, x1, y = waves, f * .42, -L / 2 + f * .5, L / 2 - f * .5, D / 2 - f * .25
    step, side = (x1 - x0) / n, []
    for i in range(n):
        a = x0 + i * step
        side += [(a + step * .08, y), (a + step * .42, y), (a + step * .58, y - amp), (a + step * .92, y - amp)]
    skin = prism([(x, -v) for x, v in side] + [(x, v) for x, v in reversed(side)], H - f, (0, 0, H / 2), color, "gloss", 0, (math.pi / 2, 0, 0))
    for p in skin.data.polygons:
        p.use_smooth = False
    b = f * .22
    parts = [skin, box((L - f, D - f, f * .4), (0, 0, H - f * .35), color, "gloss", b, segs=1)]
    parts += [box((L, f, f), (0, s * (D / 2 - f / 2), z), color, "gloss", b, segs=1) for s in (-1, 1) for z in (f / 2, H - f / 2)]
    parts += [box((f, D, f), (s * (L / 2 - f / 2), 0, z), color, "gloss", b, segs=1) for s in (-1, 1) for z in (f / 2, H - f / 2)]
    parts += [box((f * 1.15, f * 1.15, H), (sx * (L / 2 - f / 2), sy * (D / 2 - f / 2), H / 2), color, "gloss", b, segs=1) for sx in (-1, 1) for sy in (-1, 1)]
    # doors with locking bars
    e = door * (L / 2 - f * .35)
    parts += [box((f * .3, D / 2 - f * 1.2, H - f * 2.2), (e, s * (D / 4 - f * .3), H / 2), dark, "gloss", b * .6, segs=1) for s in (-1, 1)]
    parts += [box((f * .3, f * .3, H - f * 2), (e + door * f * .25, s * D * k, H / 2), IVORY, "metal", 0) for s in (-1, 1) for k in (.1, .3)]
    return parts


def crane():
    """Little tower crane: lattice mast, long jib to the left, counterweight to the right."""
    parts = [box((.86, .8, .12), (0, 0, .06), DARK, "gloss", .035), box((.56, .52, .12), (0, 0, .17), YELLOW, "gloss", .03)]
    w, top = .15, 1.72
    for sx in (-1, 1):
        for sy in (-1, 1):
            parts.append(box((.05, .05, top - .2), (sx * w, sy * w, (top + .2) / 2), YELLOW, "gloss", .01, segs=1))
    n = 5
    for i in range(n):
        z0, z1 = .24 + i * (top - .26) / n, .24 + (i + 1) * (top - .26) / n
        s = 1 if i % 2 else -1
        for y in (-w, w):
            parts += [tube([(-s * w, y, z0), (s * w, y, z1)], .017, YELLOW, "gloss", 5), tube([(-w, y, z1), (w, y, z1)], .017, YELLOW, "gloss", 5)]
        for x in (-w, w):
            parts.append(tube([(x, -s * w, z0), (x, s * w, z1)], .017, YELLOW, "gloss", 5))
    parts += [
        cyl(.24, .07, (0, 0, top + .03), DARK, "gloss", steps=22),
        box((.36, .36, .3), (.0, -.02, top + .2), YELLOW, "gloss", .04),
        box((.26, .02, .17), (-.0, -.2, top + .22), lin("#bfdbe0"), "gloss", .01, segs=1),
        box((.02, .24, .17), (-.18, -.02, top + .22), lin("#bfdbe0"), "gloss", .01, segs=1),
    ]
    # jib: two bottom rails and one top rail, laced together
    zj, x0, x1, back = top + .17, -.18, -1.22, .52
    for y in (-.09, .09):
        parts.append(box((x0 - x1 + .02, .035, .035), ((x0 + x1) / 2, y, zj), YELLOW, "gloss", .008, segs=1))
        parts.append(box((back - .16, .04, .05), ((back + .16) / 2, y, zj), YELLOW, "gloss", .008, segs=1))
    parts.append(tube([(x0, 0, zj + .17), (x1 + .1, 0, zj + .13)], .02, YELLOW, "gloss", 6))
    m = 7
    for i in range(m):
        a, b = x0 + (x1 + .1 - x0) * i / m, x0 + (x1 + .1 - x0) * (i + .5) / m
        c = x0 + (x1 + .1 - x0) * (i + 1) / m
        for y in (-.09, .09):
            parts.append(tube([(a, y, zj), (b, 0, zj + .155), (c, y, zj)], .012, YELLOW, "gloss", 4))
    parts += [box((.04, .23, .06), (x1, 0, zj), ORANGE, "gloss", .012, segs=1),
              box((.24, .3, .26), (back - .08, 0, zj - .06), DARK, "gloss", .03),
              tube([(.1, 0, top + .34), (0, 0, 2.27)], .025, YELLOW, "gloss", 6), tube([(-.1, 0, top + .34), (0, 0, 2.27)], .025, YELLOW, "gloss", 6),
              tube([(0, 0, 2.25), (-.8, 0, zj + .15)], .009, STEEL, "metal", 5), tube([(0, 0, 2.25), (back - .06, 0, zj + .06)], .009, STEEL, "metal", 5)]
    # trolley, cables, spreader and the load
    hx, lz = -.78, .82
    parts += [box((.16, .24, .06), (hx, 0, zj - .045), DARK, "gloss", .015, segs=1), box((.34, .2, .045), (hx, 0, lz + .52), DARK, "gloss", .012, segs=1)]
    parts += [tube([(hx + s * .05, 0, zj - .06), (hx + s * .05, 0, lz + .53)], .009, STEEL, "metal", 5) for s in (-1, 1)]
    parts += [tube([(hx + sx * .15, sy * .08, lz + .51), (hx + sx * .28, sy * .13, lz + .32)], .009, STEEL, "metal", 5) for sx in (-1, 1) for sy in (-1, 1)]
    parts += group(container(.68, .34, .33, ORANGE, 8), (hx, 0, lz))
    return parts


# rough coastlines as (longitude, latitude)
COASTS = {
    "namerica": [(-166, 66), (-156, 71), (-125, 70), (-110, 73), (-85, 72), (-80, 64), (-94, 60), (-90, 57), (-80, 52), (-77, 62), (-66, 59), (-56, 52), (-66, 45), (-75, 38), (-81, 30), (-81, 25), (-85, 30), (-97, 27), (-96, 19), (-87, 21), (-84, 10), (-79, 8), (-92, 14), (-105, 20), (-112, 29), (-122, 36), (-125, 48), (-136, 58), (-152, 59), (-164, 55)],
    "samerica": [(-78, 8), (-62, 11), (-50, 1), (-35, -6), (-39, -17), (-48, -27), (-57, -37), (-65, -43), (-68, -54), (-75, -49), (-72, -32), (-70, -18), (-81, -5)],
    "greenland": [(-56, 76), (-35, 82), (-20, 77), (-24, 70), (-43, 60), (-52, 66)],
    "africa": [(-6, 35), (10, 37), (20, 31), (32, 31), (38, 18), (44, 11), (51, 11), (41, -3), (40, -15), (33, -26), (26, -34), (18, -34), (12, -17), (9, 0), (5, 5), (-8, 5), (-17, 14), (-16, 24)],
    "eurasia": [(-9, 37), (-9, 43), (-1, 45), (3, 51), (8, 57), (6, 62), (16, 69), (28, 71), (42, 67), (60, 69), (75, 73), (100, 78), (130, 73), (160, 71), (179, 68), (172, 61), (160, 57), (143, 58), (136, 54), (129, 42), (127, 35), (121, 39), (121, 29), (109, 20), (106, 10), (103, 3), (99, 9), (92, 22), (82, 15), (77, 8), (72, 20), (62, 25), (52, 28), (59, 22), (52, 16), (44, 13), (35, 28), (36, 36), (27, 37), (22, 38), (14, 45), (16, 39), (8, 44), (0, 39)],
    "australia": [(114, -22), (122, -17), (131, -12), (137, -16), (142, -11), (147, -19), (153, -27), (150, -37), (141, -38), (131, -32), (116, -35)],
    "japan": [(130, 32), (136, 34), (141, 37), (145, 44), (140, 42), (136, 37)],
    "britain": [(-5, 50), (1, 52), (-3, 58), (-6, 56)],
    "madagascar": [(44, -24), (50, -16), (47, -25)],
    "indonesia": [(96, 5), (106, -6), (118, -8), (118, 4), (110, 2), (103, 0)],
    "guinea": [(131, -1), (141, -3), (150, -10), (138, -8)],
}


def land(poly, R, color):
    """A continent as a slightly raised slab hugging the sphere, with a skirt down into the sea."""
    pts = []
    for (a, b), (c, d) in zip(poly, poly[1:] + poly[:1]):
        n = max(1, round(math.hypot(c - a, d - b) / 12))
        pts += [Vector((a + (c - a) * i / n, b + (d - b) * i / n)) for i in range(n)]
    n = len(pts)
    inside = [Vector((x, y)) for x in range(-170, 180, 12) for y in range(-60, 84, 12)]
    vs, _, fs, *_ = delaunay_2d_cdt(pts + inside, [], [list(range(n))], 1, 1e-4)
    bm = bmesh.new()
    def at(v, r):
        lo, la = math.radians(v.x), math.radians(v.y)
        return Vector((math.cos(la) * math.cos(lo), math.cos(la) * math.sin(lo), math.sin(la))) * r
    top = [bm.verts.new(at(v, R)) for v in vs]
    for f in fs:
        bm.faces.new([top[i] for i in f])
    rim = [e for e in bm.edges if e.is_boundary]
    bmesh.ops.delete(bm, geom=[v for v in bm.verts if not v.link_faces], context="VERTS")
    rim = [e for e in bm.edges if e.is_boundary]
    new = [g for g in bmesh.ops.extrude_edge_only(bm, edges=rim)["geom"] if isinstance(g, bmesh.types.BMVert)]
    for v in new:
        v.co *= .94
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    if sum(f.normal.dot(f.calc_center_median()) for f in bm.faces) < 0:
        bmesh.ops.reverse_faces(bm, faces=bm.faces)
    return finish(bm, "p", color, "gloss")


def build():
    back = []
    for L, color, x, z, r, door in ((1.72, TEAL, -1.6, 0, .05, 1), (1.72, ORANGE, -1.64, .565, .02, 1), (1.72, BLUE, -1.56, 1.13, .09, 1)):
        back += group(container(L, .74, .56, color, 11, door), (x, 1.78, z), (0, 0, r))
    back += group(container(.62, .5, .42, IVORY, 6), (-1.62, 1.15, 0), (0, 0, -.12))
    back += group(crane(), (1.98, 1.7, 0), (0, 0, .0))

    R, c = .42, (0, 0, .76)
    globe = [ball(R, (0, 0, 0), SEA, "gloss", seg=40)]
    globe += [land(p, R * 1.028, ICE if k == "greenland" else LAND) for k, p in COASTS.items()]
    globe += [land([(x, -90 + 20 + 4 * math.sin(x * .07)) for x in range(-180, 180, 20)], R * 1.02, ICE)] if False else []
    globe += [lathe([(0, s * R * 1.03), (R * .2, s * R * 1.008), (R * .36, s * R * .955), (R * .37, s * R * .90)], (0, 0, 0), ICE, "gloss", steps=20) for s in (-1, 1)]
    globe += [cyl(.045, .05, (0, 0, s * (R + .02)), BRASS, "metal", steps=14) for s in (-1, 1)]
    globe = group(globe, c, (0, 0, math.radians(-105)))
    # meridian arc behind, pivots, turned stem and foot
    M = R + .075
    arc = [(M * math.sin(a), 0, c[2] + M * math.cos(a)) for a in (math.radians(-4 + 188 * i / 22) for i in range(23))]
    main = [
        tube(arc, .03, BRASS, "metal", 10),
        *[lathe([(0, -.05), (.028, -.05), (.04, -.02), (.055, .02), (.03, .05), (0, .055)], (0, 0, c[2] + s * (M + .02)), BRASS, "metal", (0 if s > 0 else math.pi, 0, 0), 14) for s in (-1, 1)],
        lathe([(0, 0), (.36, 0), (.39, .025), (.39, .06), (.35, .085), (.33, .09), (0, .09)], (0, 0, 0), WOOD_D, "gloss", steps=36),
        lathe([(.3, .085), (.3, .105), (.2, .125), (.09, .15), (.05, .19), (.06, .215), (.045, .24), (0, .25)], (0, 0, 0), BRASS, "metal", steps=28),
    ]
    return {"back": back, "main": main, "spin_z_globe": (globe, c), "token": container(.4, .19, .19, ORANGE, 9)}
