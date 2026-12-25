from kit import *
from _shapes import *


def bow(loc, s, color):
    """Ribbon bow, knot at loc."""
    x, y, z = loc
    out = [ball(.05 * s, loc, color, "gloss", seg=12)]
    for k in (-1, 1):
        loop = []
        for i in range(11):
            t, a = i / 10, 1.05 - 1.0 * i / 10
            r = .3 * s * math.sin(math.pi * t) ** .7
            loop.append((x + k * r * math.cos(a), y, z + r * math.sin(a)))
        out.append(tube(loop, .034 * s, color, "gloss", 8))
        out.append(tube([(x, y, z), (x + k * .08 * s, y - .08 * s, z - .02 * s), (x + k * .15 * s, y - .16 * s, z - .025 * s)], .028 * s, color, "gloss", 8))
    return out


def scarf(x, y, z):
    """Scarf folded over a peg: a long tail in front, a short one behind."""
    def tail(length, stripe):
        w, top = .23, .02
        out = [box((w, .07, length), (0, 0, top - length / 2), ORANGE, "cloth", .03)]
        out += [box((w + .008, .078, h), (0, 0, top - length + d), stripe, "cloth", .02) for d, h in ((.12, .07), (.24, .035), (.34, .07))]
        return out + [cyl(.02, .12, (d, 0, top - length - .035), stripe, "cloth", b=.006, steps=8) for d in (-.08, -.027, .027, .08)]
    parts = move(tail(.72, GOLD), (.09, .06, 0), (0, -.13, 0)) + move(tail(1.02, GOLD), (-.02, -.03, 0), (0, .05, 0))
    parts.append(ball(.13, (.03, .02, .0), ORANGE, "cloth", (1.15, .75, .62), 18))
    return move(parts, (x, y, z))


def build():
    # coat rack: hat on top, scarf on a peg
    cx, cy = -1.95, 1.8
    back = [
        cyl(.42, .09, (cx, cy, .045), WOOD_D, "gloss", b=.03), cyl(.12, .08, (cx, cy, .12), BRASS, "metal", steps=18),
        cyl(.055, 1.9, (cx, cy, 1.02), WOOD, "gloss", steps=16), cyl(.085, .06, (cx, cy, 1.55), BRASS, "metal", steps=18),
        lathe([(0, 0), (.33, 0), (.36, .025), (.33, .05), (.21, .055), (.2, .2), (.17, .25), (.08, .23), (0, .22)], (cx, cy, 1.95), TEAL, "cloth", (0, .1, 0), 28),
        cyl(.213, .06, (cx + .008, cy, 2.04), GOLD, "cloth", (0, .1, 0), .01),
    ]
    for a in (-2.5, -.65, .7, 2.4):  # pegs: up and outward
        s, c = math.sin(a), -math.cos(a)
        back += [tube([(cx, cy, 1.56), (cx + .16 * s, cy + .16 * c, 1.55), (cx + .28 * s, cy + .28 * c, 1.62), (cx + .31 * s, cy + .31 * c, 1.74)], .03, WOOD, "gloss", 8),
                 ball(.05, (cx + .31 * s, cy + .31 * c, 1.76), BRASS, "metal", seg=12)]
    back += scarf(cx + .19, cy - .27, 1.56)
    # gift box
    gx, gy = -1.0, 1.55
    back += [box((.62, .56, .46), (gx, gy, .23), BLUE, "gloss", .03), box((.68, .62, .13), (gx, gy, .49), BLUE, "gloss", .03),
             box((.12, .575, .47), (gx, gy, .235), IVORY, "gloss", .008), box((.635, .12, .47), (gx, gy, .235), IVORY, "gloss", .008),
             box((.125, .635, .14), (gx, gy, .492), IVORY, "gloss", .008), box((.695, .125, .14), (gx, gy, .492), IVORY, "gloss", .008),
             *bow((gx, gy, .59), 1.15, IVORY)]
    # tall plant
    px, py = 1.75, 1.75
    back += [lathe([(0, 0), (.26, 0), (.29, .03), (.38, .5), (.42, .51), (.42, .6), (.36, .61), (.34, .53), (0, .53)], (px, py, 0), IVORY, "gloss", steps=30),
             lathe([(.332, .2), (.345, .2), (.363, .32), (.35, .32)], (px, py, 0), ORANGE, "gloss", steps=30)]
    g1, g2 = lin("#4f7d4a"), lin("#6f9a55")
    for i, (z, a0, n, ln) in enumerate(((.62, .3, 5, .62), (.95, .9, 5, .62), (1.28, .1, 4, .56), (1.56, .8, 4, .46))):
        for k in range(n):
            a = a0 + math.tau * k / n
            back.append(leaf((px + .03 * math.cos(a), py + .03 * math.sin(a), z), a, ln, ln * .46, g1 if (i + k) % 2 else g2, 1.0, 1.7))
    back += [leaf((px, py, 1.66), 2.4, .5, .2, g2, 1.45, .5), leaf((px, py, 1.6), .3, .44, .2, g1, 1.35, .7), tube([(px, py, .5), (px + .02, py, 1.1), (px, py, 1.7)], [.045, .038, .028], lin("#6b5a34"), "matte", 8)]

    # reception desk: slatted bow front, ivory counter, lamp and bell
    def bowed(x, y0=.0):
        return y0 - .5 + .42 * (x / .6) ** 2 * .6
    n = 12
    front = [(-.56 + 1.12 * k / n, bowed(-.56 + 1.12 * k / n)) for k in range(n + 1)]
    top = [(-.62 + 1.24 * k / n, bowed(-.62 + 1.24 * k / n) - .06) for k in range(n + 1)]

    def slab(pts, z, h, c, m, b):
        return prism([(x, -y) for x, y in pts] + [(pts[-1][0], -.3), (pts[0][0], -.3)], h, (0, 0, z), c, m, b, (math.pi / 2, 0, 0))
    main = [slab(front, .06, .12, INK, "matte", .02), slab(front, .38, .62, WOOD_D, "gloss", .02), slab(top, .73, .09, IVORY, "gloss", .025),
            slab([(x, y - .035) for x, y in front], .16, .06, BRASS, "metal", .015)]
    for k in range(13):
        x = -.54 + 1.08 * k / 12
        t = math.atan(2 * .42 * .6 * x / .36)
        main.append(box((.066, .05, .46), (x, bowed(x) - .012, .43), WOOD_L if k % 2 else WOOD, "gloss", .015, (0, 0, t), 1))
    lx, ly = -.32, -.1
    main += [
        cyl(.13, .04, (lx, ly, .795), BRASS, "metal", steps=24), tube([(lx, ly, .8), (lx, ly, 1.05), (lx, ly, 1.2)], .024, BRASS, "metal", 10),
        lathe([(.05, 0), (.2, 0), (.215, .015), (.2, .06), (.14, .16), (.05, .215), (0, .22)], (lx, ly, 1.1), TEAL, "gloss", steps=26),
        ball(.1, (lx, ly, 1.1), GOLD, "glow", (1, 1, .7), 16), ball(.03, (lx, ly, 1.335), BRASS, "metal", seg=10),
        # bell
        cyl(.125, .03, (.27, -.28, .79), INK, "gloss", steps=24),
        lathe([(.0, 0), (.115, 0), (.118, .015), (.105, .06), (.07, .1), (.025, .118), (0, .12)], (.27, -.28, .807), BRASS, "metal", steps=24),
        cyl(.012, .05, (.27, -.28, .94), BRASS, "metal", steps=8), ball(.03, (.27, -.28, .965), ORANGE, "gloss", (1, 1, .7), 12),
        # a stack of folders and a mug
        *[box((.3, .22, .03), (.3 + .01 * i, .1, .79 + i * .032), (BLUE, IVORY, ORANGE)[i], "matte", .008, (0, 0, .1 * i - .1)) for i in range(3)],
    ]
    token = [
        box((.38, .15, .27), (0, 0, .15), ORANGE, "gloss", .035),
        *[box((.05, .162, .282), (x, 0, .15), WOOD_D, "matte", .01) for x in (-.11, .11)],
        *[box((.04, .02, .045), (x, -.085, .2), BRASS, "metal", .006) for x in (-.11, .11)],
        *[ball(.022, (x, -.066, z), BRASS, "metal", seg=8) for x in (-.165, .165) for z in (.04, .26)],
        box((.12, .015, .08), (0, -.077, .15), IVORY, "matte", .004),
        tube([(-.07, 0, .28), (-.065, 0, .33), (-.04, 0, .345), (.04, 0, .345), (.065, 0, .33), (.07, 0, .28)], .017, WOOD_D, "gloss", 8),
    ]
    return {"back": back, "main": main, "token": token}
