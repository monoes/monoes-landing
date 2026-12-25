from kit import *

LIT = lin("#ffd98a")
PLASTER = lin("#efe2c6")
FRONT = (math.pi / 2, 0, 0)


def ring(R, r, loc, color, material="metal", rot=(0, 0, 0), steps=28, seg=8):
    return lathe([(R + r * math.cos(math.tau * i / seg), r * math.sin(math.tau * i / seg)) for i in range(seg + 1)], loc, color, material, rot, steps)


def window(x, y, z, w, h, frame=WOOD_D):
    """Lit window on a wall that faces -y at the given y."""
    return [box((w + .05, .04, h + .05), (x, y, z), frame, "matte", .01, segs=1), box((w, .03, h), (x, y - .015, z), LIT, "glow", .004, segs=1),
            box((.018, .012, h), (x, y - .034, z), frame, "matte", 0), box((w, .012, .018), (x, y - .034, z), frame, "matte", 0)]


def desk(x, y, z, color=WOOD, screen=True):
    out = [box((.42, .2, .03), (x, y, z + .2), color, "matte", .008, segs=1), *[box((.03, .17, .19), (x + s * .18, y, z + .095), color, "matte", .006, segs=1) for s in (-1, 1)]]
    if screen:
        out += [box((.17, .02, .11), (x - .04, y + .03, z + .3), INK, "gloss", .008, segs=1), box((.145, .008, .085), (x - .04, y + .017, z + .3), lin("#8fd0dc"), "glow", 0),
                box((.03, .02, .05), (x - .04, y + .04, z + .235), BRASS, "metal", 0)]
    return out


def chair(x, y, z, color):
    return [box((.13, .12, .03), (x, y, z + .12), color, "gloss", .01, segs=1), box((.13, .025, .15), (x, y - .06, z + .2), color, "gloss", .01, segs=1), cyl(.014, .11, (x, y, z + .055), BRASS, "metal", steps=8),
            cyl(.055, .015, (x, y, z + .008), BRASS, "metal", steps=10)]


def plant(x, y, z, s=1.0):
    return [lathe([(0, 0), (.045 * s, 0), (.06 * s, .1 * s), (0, .1 * s)], (x, y, z), ORANGE, "matte", steps=12),
            ball(.085 * s, (x, y, z + .17 * s), GREEN, "matte", seg=10), ball(.06 * s, (x + .04 * s, y, z + .25 * s), GREEN, "matte", seg=10)]


def shelf(x, y, z):
    out = [box((.34, .1, .44), (x, y, z + .22), WOOD_D, "matte", .012, segs=1)]
    for r in range(3):
        for i in range(5):
            out.append(box((.045, .03, .085 + .015 * ((i + r) % 2)), (x - .11 + i * .055, y - .05, z + .09 + r * .135), (TEAL, ORANGE, IVORY, BLUE, GOLD)[(i * 2 + r) % 5], "matte", 0))
    return out


def lamp(x, y, z):
    return [cyl(.008, .1, (x, y, z - .05), BRASS, "metal", steps=6), lathe([(0, 0), (.075, 0), (.03, .06), (0, .06)], (x, y, z - .15), BRASS, "metal", steps=12), ball(.03, (x, y, z - .155), LIT, "glow", seg=8)]


def tree(x, y, s):
    return [cyl(.045 * s, .5 * s, (x, y, .25 * s), WOOD_D, "matte", steps=10), ball(.27 * s, (x, y, .68 * s), GREEN, "matte", (1, 1, 1.1), 16), ball(.19 * s, (x + .15 * s, y - .06, .54 * s), lin("#6f8a5e"), "matte", seg=12)]


def key(bits, bow="round"):
    """Brass key hanging from the origin down -z, flat in XZ."""
    r = .115
    out = [ring(r, .032, (0, 0, -r), BRASS, "metal", FRONT, 26, 9)] if bow == "round" else []
    if bow == "trefoil":
        out = [ring(.062, .026, (x, 0, z), BRASS, "metal", FRONT, 18, 8) for x, z in ((0, -.062), (-.078, -.165), (.078, -.165))]
    if bow == "square":
        out = [tube([(-.1, 0, -.02), (.1, 0, -.02)], .03, BRASS, "metal", 9), tube([(-.1, 0, -.21), (.1, 0, -.21)], .03, BRASS, "metal", 9)]
        out += [tube([(s * .1, 0, -.02), (s * .1, 0, -.21)], .03, BRASS, "metal", 9) for s in (-1, 1)]
        out += [ball(.032, (s * .1, 0, z), BRASS, "metal", seg=9) for s in (-1, 1) for z in (-.02, -.21)]
    out += [cyl(.03, .34, (0, 0, -.405), BRASS, "metal", steps=12), cyl(.05, .03, (0, 0, -.265), BRASS, "metal", steps=14), cyl(.044, .022, (0, 0, -.31), BRASS, "metal", steps=14), ball(.034, (0, 0, -.575), BRASS, "metal", seg=10)]
    out += [box((l, .042, .045), (.02 + l / 2, 0, z), BRASS, "metal", .008, segs=1) for l, z in bits]
    return out


def build():
    # cutaway office: three floors, two rooms each, lit windows in the rear wall
    x0, x1, y0, y1 = -2.5, -.72, 1.18, 2.05
    cx, cy, w, d, fh = (x0 + x1) / 2, (y0 + y1) / 2, x1 - x0, y1 - y0, .66
    back = [box((w + .12, d + .14, .06), (cx, cy, .03), WOOD_D, "matte", .02)]
    floors = [.06 + i * fh for i in range(3)]
    roof = floors[2] + fh
    back += [box((w, d, .06), (cx, cy, z + .03), WOOD, "matte", .015) for z in floors]
    back += [box((.07, d, roof - .06), (x, cy, roof / 2 + .03), WOOD_L, "matte", .015) for x in (x0 + .035, x1 - .035)]
    back += [box((w, .06, roof - .06), (cx, y1 - .03, roof / 2 + .03), PLASTER, "matte", .01), box((.05, d - .1, roof - .1), (cx, cy + .03, roof / 2 + .03), WOOD_L, "matte", .01)]
    back += [box((w + .12, d + .1, .07), (cx, cy, roof + .035), ORANGE, "gloss", .025),
             box((.34, .26, .13), (cx - .45, cy, roof + .13), IVORY, "gloss", .025), cyl(.085, .02, (cx - .45, cy - .13, roof + .13), STEEL, "metal", FRONT, .005, 14),
             cyl(.1, .14, (cx + .5, cy, roof + .14), WOOD, "matte", steps=16)]
    wy = y1 - .07
    left, right = (x0 + cx) / 2 + .01, (x1 + cx) / 2 - .01
    for i, z in enumerate(floors):
        f = z + .06
        for x in (left, right):
            back += window(x + (-.17 if x == left else .17), wy, f + .37, .28, .26)
            back += lamp(x + (.14 if x == left else -.14), cy - .1, z + fh)
    f0, f1, f2 = (z + .06 for z in floors)
    back += desk(left - .02, 1.5, f2, WOOD_D) + chair(left - .05, 1.32, f2, TEAL) + plant(left + .3, 1.42, f2)
    back += shelf(right - .16, 1.88, f2) + desk(right + .1, 1.45, f2, WOOD_D) + chair(right + .05, 1.29, f2, ORANGE)
    back += shelf(left + .2, 1.88, f1) + desk(left - .12, 1.45, f1, WOOD_D) + chair(left - .14, 1.29, f1, BLUE)
    back += [cyl(.2, .03, (right, 1.48, f1 + .2), WOOD_D, "matte", steps=20), cyl(.025, .19, (right, 1.48, f1 + .095), BRASS, "metal", steps=8)] + chair(right - .26, 1.42, f1, TEAL) + chair(right + .26, 1.42, f1, TEAL)
    # lobby: reception counter, sofa, plant
    back += [box((.5, .16, .26), (left - .02, 1.42, f0 + .13), TEAL, "gloss", .02), box((.55, .2, .03), (left - .02, 1.42, f0 + .275), WOOD_L, "matte", .008)] + plant(left + .32, 1.35, f0, .95)
    back += [box((.5, .2, .1), (right - .02, 1.5, f0 + .09), ORANGE, "matte", .03), box((.5, .07, .24), (right - .02, 1.6, f0 + .15), ORANGE, "matte", .03),
             *[box((.07, .2, .17), (right - .02 + s * .23, 1.5, f0 + .11), ORANGE, "matte", .025) for s in (-1, 1)]] + plant(right + .31, 1.35, f0, .8)

    # finished town block with every window lit, and trees
    bx, by, bw, bh = 1.3, 1.72, .98, 1.32
    front = by - .36
    back += [box((bw + .14, .88, .06), (bx, by, .03), WOOD_D, "matte", .02), box((bw, .72, bh), (bx, by, .06 + bh / 2), TEAL, "gloss", .03),
             prism([(-bw / 2 - .09, 0), (bw / 2 + .09, 0), (0, .42)], .86, (bx, by, bh + .05), ORANGE, "gloss", .025),
             box((.13, .13, .34), (bx + .3, by + .1, bh + .34), WOOD_D, "matte", .015), cyl(.1, .03, (bx, by - .43, bh + .19), LIT, "glow", FRONT, .004, 18), ring(.1, .016, (bx, by - .44, bh + .19), BRASS, "metal", FRONT, 20, 6)]
    for r in range(3):
        for c in range(3):
            if (r, c) != (0, 1):
                back += window(bx + (c - 1) * .3, front, .3 + r * .4, .17, .23, IVORY)
    back += [box((.24, .05, .36), (bx, front, .24), IVORY, "matte", .012), box((.19, .04, .32), (bx, front - .015, .22), WOOD, "matte", .01), ball(.016, (bx + .06, front - .042, .22), BRASS, "metal", seg=8),
             box((.36, .2, .03), (bx, front - .08, .46), ORANGE, "gloss", .008), box((.32, .12, .05), (bx, front - .06, .055), GOLD, "matte", .01)]
    back += tree(2.15, 1.65, 1.15) + tree(.6, 1.95, .72)

    # hook stand with a ring of keys
    top, R = 1.27, .2
    hook = [(0, .2, .1), (0, .2, .6), (0, .2, 1.1), (0, .185, 1.2), (0, .14, 1.27), (0, .07, 1.3), (0, .0, 1.29), (0, -.06, 1.25), (0, -.08, 1.2), (0, -.1, 1.17), (0, -.15, 1.165), (0, -.18, 1.21)]
    main = [box((.98, .62, .08), (0, .02, .04), WOOD, "matte", .035, segs=3), box((.8, .46, .03), (0, .02, .09), WOOD_D, "matte", .012), cyl(.1, .06, (0, .2, .13), BRASS, "metal", steps=20),
            tube(hook, .034, BRASS, "metal", 12), ball(.05, (0, -.18, 1.225), BRASS, "metal", seg=14)]
    rc = Vector((0, -.12, 1.19 - R))
    main.append(ring(R, .018, rc, STEEL, "metal", FRONT, 32, 8))
    for t, lean, y, bits, bow in ((-52, .3, -.0, ((.13, -.5), (.09, -.43)), "square"), (0, 0, -.05, ((.12, -.53), (.15, -.47), (.1, -.41)), "round"), (52, -.3, .0, ((.14, -.52), (.1, -.45)), "trefoil")):
        a = math.radians(t)
        at = rc + Vector((R * math.sin(a), y, -R * math.cos(a) + .035))
        main += [place(p, at, (0, lean, 0)) for p in key(bits, bow)]

    # small house
    hw = .26
    token = [box((hw, .24, .19), (0, 0, .095), IVORY, "gloss", .015), prism([(-.13, 0), (.13, 0), (0, .115)], .236, (0, 0, .185), IVORY, "gloss"),
             *[box((.215, .3, .032), (s * .083, 0, .247), ORANGE, "gloss", .01, (0, s * .73, 0)) for s in (-1, 1)],
             box((.045, .05, .12), (.085, .06, .3), WOOD_D, "matte", .008), box((.07, .02, .115), (-.045, -.12, .06), TEAL, "gloss", .008), ball(.009, (-.025, -.133, .06), BRASS, "metal", seg=8),
             *window(.055, -.118, .105, .06, .065, WOOD_D), cyl(.024, .02, (0, -.118, .222), LIT, "glow", FRONT, .003, 12)]
    return {"back": back, "main": main, "token": token}
