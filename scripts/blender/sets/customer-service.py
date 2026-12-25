from kit import *

PAPER = lin("#e8dcc2")


def rounded(w, h, r, n=6):
    """Rounded rectangle, counter-clockwise from the bottom right corner."""
    pts = []
    for cx, cz, a0 in ((w/2 - r, -h/2 + r, -90), (w/2 - r, h/2 - r, 0), (-w/2 + r, h/2 - r, 90), (-w/2 + r, -h/2 + r, 180)):
        pts += [(cx + r * math.cos(math.radians(a0 + 90 * k / n)), cz + r * math.sin(math.radians(a0 + 90 * k / n))) for k in range(n + 1)]
    return pts


def bubble(w, h, loc, color, tail, turn=0.0):
    """A speech bubble whose tail is slotted into a walnut foot. tail: x of the tip, relative to the bubble."""
    x, y, z = loc
    root = tail * .3
    drop = z - h/2 - .07
    poly = rounded(w, h, min(w, h) * .32) + [(root - .2, -h/2), (tail, -h/2 - drop), (root + .2, -h/2)]
    fx, fy = x + tail * math.cos(turn), y + tail * math.sin(turn)
    return [prism(poly, .2, loc, color, "gloss", .05, (0, 0, turn)),
            cyl(.24, .1, (fx, fy, .05), WOOD, "gloss", b=.03), cyl(.11, .06, (fx, fy, .12), BRASS, "metal", steps=20)]


def tray(z, color, sheets):
    x, y, w, d = 1.02, 1.6, .9, .84
    parts = [box((w, d, .04), (x, y, z), color, "gloss", .015),
             box((.04, d, .17), (x - w/2, y, z + .07), color, "gloss", .015), box((.04, d, .17), (x + w/2, y, z + .07), color, "gloss", .015),
             box((w, .04, .17), (x, y + d/2, z + .07), color, "gloss", .015), box((w, .04, .08), (x, y - d/2, z + .025), color, "gloss", .015)]
    for i in range(sheets):
        parts.append(box((.74, .74, .022), (x + .02 * math.sin(i * 2.3), y - .03 + .015 * math.cos(i * 3), z + .035 + i * .026), IVORY if i % 2 else PAPER, "matte", .004, (0, 0, .04 * math.sin(i * 1.9)), 1))
    return parts


def build():
    back = [
        *bubble(1.6, 1.15, (-1.74, 2.05, 1.03), TEAL, -.36, .06),
        *bubble(.9, .62, (-1.02, 1.35, .6), ORANGE, .2, -.05),
        *bubble(1.04, .8, (2.03, 2.1, 1.0), BLUE, .24, -.08),
        *tray(.08, WOOD, 4), *tray(.38, TEAL, 2), *tray(.68, ORANGE, 3),
    ]
    for sx in (-.42, .42):
        for y in (1.27, 1.99):
            back += [cyl(.028, .74, (1.02 + sx, y, .37), BRASS, "metal", b=.008, steps=12)]

    # headset: band in the XZ plane, then the lot is turned a little so the cups show
    r, cz = .43, .82
    arc = [(r * math.cos(a), 0, cz + r * math.sin(a)) for a in (math.pi * k / 20 for k in range(21))]
    main = [
        cyl(.36, .09, (0, 0, .045), WOOD, "gloss", b=.03, steps=36), cyl(.27, .04, (0, 0, .105), BRASS, "metal", steps=32),
        lathe([(0, .12), (.09, .12), (.06, .18), (.04, .26), (.035, .7), (.05, 1.0), (.1, 1.1), (0, 1.1)], (0, 0, 0), BRASS, "metal", steps=20),
        tube([(.3 * math.cos(a), 0, .87 + .3 * math.sin(a)) for a in (math.radians(35 + 11 * k) for k in range(11))], .06, WOOD, "gloss"),
        tube(arc, .035, BRASS, "metal", 10),
        tube([(.435 * math.cos(a), 0, cz + .435 * math.sin(a)) for a in (math.radians(38 + 10.4 * k) for k in range(11))], .07, WOOD_D, "cloth", 14),
    ]
    for s in (-1, 1):
        q = (0, s * math.pi / 2, 0)
        main += [
            tube([(s * r, 0, cz + .08), (s * (r + .02), 0, cz - .1)], .045, BRASS, "metal", 10),
            lathe([(0, .13), (.07, .13), (.1, .105), (.17, .09), (.2, .06), (.21, .02), (.21, -.03), (0, -.03)], (s * r, 0, cz - .14), TEAL, "gloss", q, 28),
            lathe([(0, .16), (.05, .155), (.07, .13), (.07, .1), (0, .1)], (s * r, 0, cz - .14), BRASS, "metal", q, 20),
            lathe([(.08, -.05), (.1, -.1), (.16, -.115), (.205, -.08), (.21, -.03), (.08, -.03)], (s * r, 0, cz - .14), INK, "cloth", q, 28),
        ]
    boom = [(-.5, -.02, .6), (-.52, -.16, .5), (-.47, -.3, .43), (-.36, -.42, .41), (-.22, -.48, .42)]
    main += [tube(boom, .022, BRASS, "metal", 8), ball(.075, (-.17, -.49, .43), INK, "cloth", (1.25, 1, 1), 16)]
    # coiled cord from the right cup down to the desk
    cord = []
    for i in range(133):
        t = i / 132
        c = Vector((.46 + .1 * math.sin(t * 2.4), -.02 - .22 * t, .47 - .43 * min(1, t * 1.25)))
        c.x -= max(0, t - .8) * 1.3
        a = t * math.tau * 11
        cord.append(c + Vector((.04 * math.cos(a), .04 * math.sin(a), 0)))
    main += [tube(cord, .013, ORANGE, "gloss", 5)]
    for p in main:
        place(p, rot=(0, 0, .5))

    # ticket stubs: round bites at both ends, smaller ones where the stub tears off
    token = []
    arc_pts = lambda cx, cz, k, a0: [(cx + k * math.cos(a0 - math.pi * j / 6), cz + k * math.sin(a0 - math.pi * j / 6)) for j in range(7)]
    w, h, tear = .2, .13, .085
    down, right, up, left = -math.pi / 2, 0, math.pi / 2, math.pi
    poly = [*arc_pts(tear, -h, .032, left), (w, -h), *arc_pts(w, 0, .052, down), (w, h), *arc_pts(tear, h, .032, right), (-w, h), *arc_pts(-w, 0, .052, up), (-w, -h)]
    for i, col in enumerate((GOLD, TEAL, IVORY, ORANGE)):
        token.append(prism(poly, .042, (0, 0, .024 + i * .046), col, "matte", .006, (-math.pi / 2, 0, (.12, -.14, .07, -.05)[i])))
    top = .184
    token += [box((.012, .02, .006), (tear + .003 * j, j * .036, top), IVORY, "matte", 0, (0, 0, -.05)) for j in range(-2, 3)]
    star = [((.058 if k % 2 == 0 else .026) * math.sin(k * math.pi / 5), (.058 if k % 2 == 0 else .026) * math.cos(k * math.pi / 5)) for k in range(10)]
    token.append(prism(star, .012, (-.045, 0, top), IVORY, "matte", 0, (-math.pi / 2, 0, -.05)))
    return {"back": back, "main": main, "token": token}
