from kit import *

NAVY = lin("#2c3b4d")
RED = lin("#d2502a")
LED = [lin("#6fe08a"), lin("#ffc14d"), lin("#5cc8ff")]
FRONT = (math.pi / 2, 0, 0)


def jigsaw(w, h, depth, loc, color, right=0, top=0, left=0, bottom=0, bevel=.02, gap=.006):
    """Jigsaw piece in XZ centred on loc. Per side: 1 tab, -1 socket, 0 flat."""
    k = min(w, h)
    neck, head, off = .085 * k, .135 * k, .125 * k
    pts = []
    corners = [(-w / 2, -h / 2), (w / 2, -h / 2), (w / 2, h / 2), (-w / 2, h / 2)]
    for i, kind in enumerate((bottom, right, top, left)):
        a, b = Vector(corners[i]), Vector(corners[(i + 1) % 4])
        t = (b - a).normalized()
        out = Vector((t.y, -t.x))
        a, b = a - out * gap, b - out * gap
        pts.append(a + t * gap)
        if kind:
            m, hd, nk = (a + b) / 2, head - gap * kind * -1 * (kind < 0), neck
            r = head - gap if kind > 0 else head + gap
            n0 = neck - gap if kind > 0 else neck + gap
            start = math.asin(n0 / r)
            pts.append(m - t * n0)
            c = m + out * kind * (off + gap)
            for s in range(13):
                ang = start + (math.tau - 2 * start) * s / 12
                pts.append(c - out * kind * r * math.cos(ang) - t * r * math.sin(ang))
            pts.append(m + t * n0)
    return prism([(p.x, p.y) for p in pts], depth, loc, color, "gloss", bevel)


def cable(a, b, color, sag=.25, out=.16, r=.022):
    """Patch cable that leaves the panel, hangs forward and plugs in again."""
    a, b = Vector(a), Vector(b)
    pts = []
    for i in range(13):
        u = i / 12
        bulge = math.sin(math.pi * u) ** .6 if 0 < u < 1 else 0
        pts.append(a.lerp(b, u) + Vector((0, -out * bulge, -sag * math.sin(math.pi * u))))
    return [tube(pts, r, color, "gloss", 7)] + [box((.06, .05, .055), (p.x, p.y, p.z), color, "gloss", .012, segs=1) for p in (a, b)]


def build():
    cx, fy, w = -1.62, 1.14, 1.42
    back = [
        box((w + .16, .84, .1), (cx, 1.52, .11), WOOD, "matte", .03),
        box((w + .16, .84, .1), (cx, 1.52, 2.1), WOOD, "matte", .03),
        *[box((.085, .085, 1.94), (cx + s * (w / 2 + .01), y, 1.1), WOOD_L, "matte", .02) for s in (-1, 1) for y in (1.17, 1.87)],
        *[cyl(.06, .06, (cx + s * .62, y, .03), BRASS, "metal", steps=14) for s in (-1, 1) for y in (1.22, 1.82)],
    ]
    uw = w - .1
    zs = [1.86, 1.51, 1.16, .81, .42]
    hs = [.29, .29, .29, .29, .40]
    faces = [NAVY, IVORY, TEAL, IVORY, NAVY]
    for z, h, c in zip(zs, hs, faces):
        back += [box((uw, .66, h), (cx, 1.52, z), c, "gloss", .025)]
        back += [cyl(.018, .02, (cx + s * (uw / 2 - .05), fy + .045, z + e * (h / 2 - .05)), BRASS, "metal", FRONT, .004, 8) for s in (-1, 1) for e in (-1, 1)]
    f = fy + .045
    # server with drive bays, server with vents, two patch panels, storage unit
    for i in range(5):
        back += [box((.13, .03, .19), (cx - .48 + i * .155, f, zs[0]), STEEL, "metal", .012, segs=1),
                 box((.07, .02, .025), (cx - .48 + i * .155, f - .02, zs[0] - .06), INK, "matte", 0)]
    for i in range(3):
        back.append(ball(.03, (cx + .34 + i * .09, f, zs[0] + .04), LED[i], "glow", seg=10))
    back.append(box((.24, .02, .03), (cx + .43, f, zs[0] - .06), LED[2], "glow", .008, segs=1))
    for i in range(7):
        back.append(box((.045, .02, .17), (cx - .5 + i * .085, f, zs[2]), NAVY, "matte", .008, segs=1))
    for r in range(2):
        for i in range(4):
            back.append(ball(.026, (cx + .22 + i * .1, f, zs[2] + .05 - r * .1), LED[(i * 2 + r) % 3], "glow", seg=10))
    port = lambda i, row: (cx - .5 + i * .143, f - .012, zs[row])
    for row in (1, 3):
        for i in range(8):
            back.append(box((.095, .02, .1), (port(i, row)[0], f, zs[row]), INK, "matte", .008, segs=1))
    for i, j, c in ((0, 1, RED), (2, 0, GOLD), (3, 4, BLUE), (5, 3, TEAL), (6, 7, RED), (7, 6, GOLD)):
        back += cable(port(i, 1), port(j, 3), c, .10 + .02 * (i % 3), .15 + .015 * (i % 4))
    for i in range(3):
        back += [box((.36, .03, .29), (cx - .41 + i * .41, f, zs[4]), TEAL if i % 2 else STEEL, "gloss", .015, segs=1),
                 box((.2, .035, .035), (cx - .41 + i * .41, f - .025, zs[4] + .06), BRASS, "metal", .012, segs=1),
                 ball(.022, (cx - .29 + i * .41, f - .015, zs[4] - .09), LED[i], "glow", seg=10)]

    # storage cabinet with a little wireless router on it
    rx = 1.62
    back += [box((1.15, .8, .82), (rx, 1.6, .47), WOOD, "matte", .05), box((1.0, .04, .68), (rx, 1.2, .47), NAVY, "gloss", .02),
             *[cyl(.06, .06, (rx + s * .45, y, .03), BRASS, "metal", steps=14) for s in (-1, 1) for y in (1.3, 1.9)]]
    for i in range(4):
        x = rx - .36 + i * .24
        back += [box((.2, .04, .56), (x, 1.17, .47), IVORY, "gloss", .018, segs=1), box((.1, .03, .04), (x, 1.145, .62), BRASS, "metal", .01, segs=1),
                 ball(.022, (x, 1.15, .28), LED[i % 3], "glow", seg=10)]
    back += [box((.86, .5, .19), (rx, 1.6, .985), IVORY, "gloss", .06, segs=3), box((.7, .02, .07), (rx, 1.35, .985), NAVY, "gloss", .01, segs=1)]
    back += [ball(.022, (rx - .24 + i * .12, 1.335, .985), LED[i % 3], "glow", seg=10) for i in range(5)]
    for s in (-1, 1):
        back += [cyl(.05, .08, (rx + s * .32, 1.78, 1.1), BRASS, "metal", steps=14),
                 tube([(rx + s * .32, 1.78, 1.12), (rx + s * .46, 1.78, 1.78)], [.036, .028], NAVY, "gloss", 10),
                 ball(.05, (rx + s * .464, 1.78, 1.8), RED, "gloss", seg=12)]
    # trunk cable between the two
    back.append(tube([(-.88, 1.5, .3), (-.72, 1.45, .12), (-.5, 1.38, .035), (-.1, 1.28, .035), (.35, 1.36, .035), (.75, 1.5, .035), (.95, 1.55, .12), (1.08, 1.6, .26)], .035, RED, "gloss", 8))

    # four big jigsaw bricks; the last one is just sliding home
    s, d, z = .54, .3, .1
    lift = .15
    main = [
        box((1.3, .52, .1), (0, 0, .05), WOOD_D, "matte", .03),
        jigsaw(s, s, d, (-s / 2, 0, z + s / 2), TEAL, right=1, top=1),
        jigsaw(s, s, d, (s / 2, 0, z + s / 2), GOLD, left=-1, top=1),
        jigsaw(s, s, d, (-s / 2, 0, z + s * 1.5), BLUE, bottom=-1, right=0),
        jigsaw(s, s, d, (s / 2, 0, z + s * 1.5 + lift), RED, bottom=-1),
    ]
    token = [jigsaw(.27, .27, .15, (-.02, 0, .137), TEAL, right=1, top=1, left=-1, bottom=0, bevel=.014, gap=.001)]
    return {"back": back, "main": main, "token": token}
