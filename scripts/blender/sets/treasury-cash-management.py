from kit import *

SAFE, SAFE_L, INSIDE = lin("#5f7484"), lin("#8397a5"), lin("#2c3a44")
BULLION, SAND, PALE = lin("#e3a93a"), lin("#dd7a2e"), lin("#cfe0e4")


def group(parts, loc=(0, 0, 0), rot=(0, 0, 0)):
    return [place(p, loc, rot) for p in parts]


def ring(R, r, loc, color, material="metal", rot=(0, 0, 0), steps=24, seg=6):
    return lathe([(R + r * math.cos(a), r * math.sin(a)) for a in (math.tau * k / seg for k in range(seg + 1))], loc, color, material, rot, steps)


def coin(r, loc, rot=(0, 0, 0), h=.055, steps=14):
    b = .012
    return lathe([(0, -h/2), (r-b, -h/2), (r, -h/2+b), (r, h/2-b), (r-b, h/2), (0, h/2)], loc, BRASS, "metal", rot, steps)


def chip(r, loc, rot, h=.034):
    """A light coin for the loose piles in the jars."""
    return lathe([(0, -h/2), (r, -h * .35), (r, h * .35), (0, h/2)], loc, BRASS, "metal", rot, 9)


def stack(n, x, y, z, r=.13):
    return [coin(r, (x + .01 * math.sin(i * 2.4), y + .01 * math.cos(i * 1.7), z + .03 + i * .058)) for i in range(n)]


def bar(loc, size=(.38, .2, .13), rot=(0, 0, 0)):
    """A gold bar: tapered block with a sunken top."""
    w, d, h = size
    bm = bmesh.new()
    bmesh.ops.create_cube(bm, size=1)
    for v in bm.verts:
        k = 1 if v.co.z < 0 else 0
        v.co = (v.co.x * (w if k else w - .09), v.co.y * (d if k else d - .08), v.co.z * h + h / 2)
    top = max(bm.faces, key=lambda f: f.calc_center_median().z)
    bmesh.ops.inset_region(bm, faces=[top], thickness=.022)
    inner = bmesh.ops.inset_region(bm, faces=[top], thickness=.008, depth=-.014)
    return place(finish(bm, "p", BULLION, "metal", .012), loc, rot)


def cabinet(w, d, h, t, loc, color):
    """Closed box with a cavity in its front (-y) face."""
    bm = bmesh.new()
    bmesh.ops.create_cube(bm, size=1)
    bmesh.ops.scale(bm, vec=(w, d, h), verts=bm.verts)
    f = min(bm.faces, key=lambda f: f.calc_center_median().y)
    bmesh.ops.inset_region(bm, faces=[f], thickness=t)
    f = bmesh.ops.extrude_discrete_faces(bm, faces=[f])["faces"][0]
    bmesh.ops.translate(bm, vec=(0, d - t, 0), verts=f.verts)
    ob = finish(bm, "p", color, "gloss", .03)
    tint(ob, lambda c, k: INSIDE if abs(c.x) < w/2 - t + .001 and abs(c.z) < h/2 - t + .001 and c.y > -d/2 + .02 else k)
    return place(ob, loc)


def jar(x, y, fill):
    """Cut-away glass jar: the wall leaves the front open so the coins stay bright."""
    R, H = .3, .86
    def wall(profile, a0, arc, steps):
        bm = bmesh.new()
        vs = [bm.verts.new((r * math.cos(a0), r * math.sin(a0), z)) for r, z in profile]
        es = [bm.edges.new((a, b)) for a, b in zip(vs, vs[1:] + vs[:1])]
        bmesh.ops.spin(bm, geom=vs + es, cent=(0, 0, 0), axis=(0, 0, 1), angle=arc, steps=steps, use_duplicate=False)
        bmesh.ops.holes_fill(bm, edges=[e for e in bm.edges if e.is_boundary])
        bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
        return place(finish(bm, "p", PALE, "glass"), (x, y, 0))
    parts = [
        lathe([(0, .012), (R - .04, .0), (R, .03), (R, .07), (R - .03, .09), (0, .09)], (x, y, 0), PALE, "gloss", steps=24),
        wall([(R, .07), (R, .66), (R - .02, .66), (R - .02, .07)], math.radians(-22), math.radians(224), 16),
        lathe([(R, .66), (R - .015, .73), (R - .07, .79), (R - .07, H), (R - .09, H), (R - .09, .78), (R - .035, .72), (R - .02, .66)], (x, y, 0), PALE, "glass", steps=24),
        ring(R - .075, .026, (x, y, H), PALE, "gloss"),
        ring(R - .004, .012, (x, y, .66), PALE, "gloss", steps=20, seg=4),
    ]
    top = .09 + fill * .56
    parts.append(cyl(R - .08, top - .10, (x, y, .05 + top / 2), BRASS, "metal", steps=14))
    rows = max(1, round((top - .1) / .115))
    for row in range(rows):
        for k in range(7):
            a = math.radians(192 + k * 26 + (row % 2) * 13 + random.uniform(-6, 6))
            d = .195 + random.uniform(-.012, .012)
            parts.append(chip(.085, (x + d * math.cos(a), y + d * math.sin(a), .165 + row * .112 + random.uniform(-.015, .015)),
                              (random.uniform(.35, 1.5), random.uniform(-.5, .5), a + math.pi / 2)))
    for k in range(4):
        a = k * 1.7 + fill * 5
        parts.append(chip(.085, (x + .1 * math.cos(a), y + .1 * math.sin(a), top + .04 + .02 * (k % 2)), (.3 * math.sin(k * 2), .35 * math.cos(k * 3), 0)))
    return parts


def build():
    cx, left, zc = -1.09, -1.65, .93
    back = [
        cabinet(1.12, .74, 1.6, .11, (cx, 2.0, zc), SAFE),
        *[cyl(.075, .14, (cx + sx * .43, 2.0 + sy * .24, .07), BRASS, "metal", steps=16) for sx in (-1, 1) for sy in (-1, 1)],
        box((.92, .5, .05), (cx, 2.05, .98), SAFE_L, "gloss", .012),
        *stack(8, cx - .28, 1.95, .24), *stack(5, cx + .02, 1.88, .24), *stack(3, cx + .31, 1.9, .24),
        bar((cx - .2, 1.94, 1.005)), bar((cx + .2, 1.94, 1.005)), bar((cx, 1.94, 1.135)),
        *[cyl(.05, .22, (left - .01, 1.62, z), BRASS, "metal", steps=14) for z in (.5, 1.36)],
    ]
    # the door, modelled closed with its hinge at the origin, then swung wide open
    w, h = 1.0, 1.48
    m = w / 2 + .03
    door = [
        box((w, .1, h), (m, -.05, 0), SAFE, "gloss", .035),
        box((w - .2, .05, h - .2), (m, .02, 0), SAFE_L, "gloss", .02),
        ring(.235, .03, (m, .15, 0), BRASS, "metal", (math.pi / 2, 0, 0)),
        cyl(.075, .16, (m, .12, 0), BRASS, "metal", (math.pi / 2, 0, 0), steps=18),
        *[tube([(m, .15, 0), (m + .31 * math.cos(a), .15, .31 * math.sin(a))], .02, BRASS, "metal", 8) for a in (math.radians(90 + 72 * k) for k in range(5))],
        *[ball(.036, (m + .32 * math.cos(a), .15, .32 * math.sin(a)), WOOD, "gloss", seg=10) for a in (math.radians(90 + 72 * k) for k in range(5))],
        *[cyl(.04, .16, (w + .04, -.03, z), BRASS, "metal", (0, math.pi / 2, 0), steps=14) for z in (-.5, -.17, .17, .5)],
        *[ball(.026, (m + sx * .33, .045, sz * .56), BRASS, "metal", seg=8) for sx in (-1, 1) for sz in (-1, 1)],
    ]
    back += group(door, (left, 1.6, zc), (0, 0, math.radians(-143)))
    back += jar(.86, 1.5, .25) + jar(1.53, 1.62, .6) + jar(2.2, 1.5, 1)

    # hourglass: the sand sits a hair outside the glass, so it reads even where glass is drawn solid
    half = [(0, .19), (.12, .27), (.25, .325), (.4, .34), (.55, .315), (.68, .25), (.8, .165), (.9, .09), (1, .04)]
    z0, neck = .17, .66
    lo = lambda u: z0 + u * (neck - z0)
    hi = lambda u: 2 * neck - lo(u)
    glass = lathe([(r, lo(u)) for u, r in half] + [(r, hi(u)) for u, r in half[-2::-1]], (0, 0, 0), PALE, "glass", steps=26)
    e = .004
    main = [
        lathe([(0, 0), (.5, 0), (.53, .03), (.53, .07), (.48, .1), (.44, .11), (.42, .15), (.36, .17), (0, .17)], (0, 0, 0), BRASS, "metal", steps=32),
        lathe([(0, 1.15), (.36, 1.15), (.42, 1.17), (.44, 1.21), (.48, 1.22), (.53, 1.25), (.53, 1.29), (.5, 1.32), (0, 1.32)], (0, 0, 0), BRASS, "metal", steps=32),
        lathe([(0, z0 + .002)] + [(r + e, lo(u)) for u, r in half[:4]] + [(.2, lo(.52)), (.07, lo(.66)), (0, lo(.69))], (0, 0, 0), SAND, "matte", steps=26),
        lathe([(.044, hi(1))] + [(r + e, hi(u)) for u, r in half[-2:3:-1]] + [(.2, hi(.56)), (.07, hi(.7)), (0, hi(.74))], (0, 0, 0), SAND, "matte", steps=26),
        tube([(0, 0, lo(.64)), (0, 0, neck + .06)], .014, SAND, "matte", 6),
        ring(.05, .022, (0, 0, neck), BRASS, "metal", steps=18, seg=6),
    ]
    for a in (-14, 90, 194):
        x, y = .405 * math.cos(math.radians(a)), .405 * math.sin(math.radians(a))
        main.append(lathe([(.05, .09), (.058, .13), (.055, .18), (.036, .21), (.03, .25), (.034, .42), (.05, .56), (.058, .66), (.05, .76), (.034, .9), (.03, 1.07), (.036, 1.11), (.055, 1.14), (.058, 1.19), (.05, 1.23)],
                          (x, y, 0), WOOD_D, "gloss", steps=14))
    return {"back": back, "main": main, "spin_z_glass": ([glass], (0, 0, neck)), "token": [bar((0, 0, 0))]}
