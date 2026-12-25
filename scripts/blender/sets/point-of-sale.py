from kit import *

RED, LEAF, KRAFT = lin("#a8321f"), lin("#7d9a4a"), lin("#c79a63")


def crate(x, y, z, w, d, h, fruits, r, color=WOOD_L, seed=1):
    """An open slatted crate, heaped with fruit."""
    parts = [box((w, d, .03), (x, y, z + .02), WOOD_D, "matte", .005, segs=1)]
    for k in range(2):
        zz = z + h * (.27 + .5 * k)
        for s in (-1, 1):
            parts += [box((w, .03, h * .4), (x, y + s * d/2, zz), color, "matte", .01, segs=1), box((.03, d, h * .4), (x + s * w/2, y, zz), color, "matte", .01, segs=1)]
    for sx in (-1, 1):
        for sy in (-1, 1):
            parts.append(box((.05, .05, h), (x + sx * (w/2 - .02), y + sy * (d/2 - .02), z + h/2), WOOD, "matte", .01, segs=1))
    rng = random.Random(seed)
    nx, ny = int((w - .04) / (2 * r)), int((d - .04) / (2 * r))
    for layer in range(2):
        for i in range(nx - layer):
            for j in range(ny - layer):
                if not layer and j == ny - 1:
                    continue  # the back row is hidden by the heap
                px = x + (i - (nx - layer - 1) / 2) * 2 * r
                py = y + (j - (ny - layer - 1) / 2) * 2 * r
                pz = z + h - r * .35 + layer * r * 1.35 + rng.uniform(-.01, .01)
                parts.append(ball(r * .99, (px, py, pz), fruits[(i + j * 2 + layer) % len(fruits)], "gloss", (1, 1, .92), 10))
                if layer or j == 0:
                    parts.append(tube([(px, py, pz + r * .8), (px + .012, py, pz + r * 1.15)], .008, WOOD_D, "matte", 3))
    return parts


def stall():
    x, y = -1.55, 1.7
    parts = [box((1.7, .7, .06), (x, y, .72), WOOD, "gloss", .02), box((1.6, .05, .1), (x, y - .3, .09), WOOD_D, "matte", .01)]
    parts += [box((.215, .04, .62), (x - .69 + i * .23, y - .29, .4), WOOD_L if i % 2 else WOOD, "matte", .012, segs=1) for i in range(7)]
    for sx in (-.78, .78):
        parts += [cyl(.04, 1.82, (x + sx, y - .27, .91), WOOD_D, "gloss", b=.01, steps=14), cyl(.04, 2.06, (x + sx, y + .3, 1.03), WOOD_D, "gloss", b=.01, steps=14)]
    # awning: alternating sloped strips, each ending in a scallop
    n, w, slope = 9, .21, .42
    for i in range(n):
        col = ORANGE if i % 2 == 0 else IVORY
        px = x + (i - (n - 1) / 2) * w
        parts.append(box((w, 1.0, .05), (px, y - .08, 1.93), col, "matte", .012, (slope, 0, 0), 1))
        fy, fz = y - .08 - .5 * math.cos(slope), 1.93 - .5 * math.sin(slope)
        scallop = [(-w/2, .03), *[(w/2 * -math.cos(a), -.12 - w/2 * math.sin(a)) for a in (math.pi * k / 8 for k in range(9))], (w/2, .03)]
        parts.append(prism(scallop, .045, (px, fy, fz), col, "matte", .01))
    parts += crate(x - .42, y - .05, .75, .72, .54, .2, [lin("#e08a2a"), lin("#d9741c")], .088, seed=2)
    parts += crate(x + .42, y - .05, .75, .72, .54, .2, [LEAF, RED, LEAF], .088, seed=3)
    return parts


def build():
    back = stall()
    # crates and a watermelon on the other side
    back += crate(1.55, 1.75, 0, 1.0, .76, .36, [], .5) + crate(1.5, 1.75, .38, .9, .68, .32, [lin("#e0b23c"), lin("#e0b23c"), LEAF], .105, seed=5)
    melon = ball(.27, (2.28, 1.45, .265), GREEN, "gloss", (1.12, 1, 1), 24)
    tint(melon, lambda c, k: lin("#a9bf74") if math.sin(math.atan2(c.y - 1.45, c.x - 2.28) * 8) > .3 else lin("#3f5e38"))
    back += [melon, tube([(2.28, 1.45, .52), (2.3, 1.43, .6), (2.35, 1.42, .62)], .015, WOOD_D, "matte", 6)]

    # cash register: walnut drawer base, stepped brass body, arched crown
    main = [
        box((1.16, .8, .06), (0, .06, .04), WOOD_D, "gloss", .02),
        box((1.1, .05, .28), (0, .42, .2), WOOD, "gloss", .015), *[box((.06, .76, .28), (s * .52, .06, .2), WOOD, "gloss", .015) for s in (-1, 1)],
        box((.99, .7, .02), (0, .06, .085), INK, "matte", 0),
        box((1.18, .84, .06), (0, .06, .36), WOOD, "gloss", .022),
    ]
    side = [(-.33, 0), (.4, 0), (.4, .62), (.33, .68), (.06, .68), (.0, .62), (-.02, .40), (-.06, .32), (-.28, .14), (-.33, .09)]
    main += [prism(side, 1.0, (0, 0, .39), BRASS, "metal", .025, (0, 0, math.pi / 2))]
    main += [prism([(a * 1.0, b) for a, b in side], .07, (s * .52, 0, .39), lin("#a97a30"), "metal", .02, (0, 0, math.pi / 2)) for s in (-1, 1)]
    tilt = math.atan2(.18, .22)
    for r in range(3):
        for c in range(6):
            y, z = -.265 + r * .078, .545 + r * .064
            col = ORANGE if c == 5 else (TEAL if c == 0 else IVORY)
            px = -.36 + c * .144
            main += [box((.03, .03, .1), (px, y, z), STEEL, "metal", 0, (tilt * .6, 0, 0)),
                     lathe([(0, -.018), (.05, -.018), (.055, -.01), (.055, .006), (.045, .018), (0, .018)], (px, y - .02, z + .055), col, "gloss", (tilt * .9, 0, 0), 16)]
    # price window with little flags, then the crown
    main += [box((.8, .05, .2), (0, .0, .92), INK, "gloss", .015),
             *[box((.13, .03, .13), (-.27 + i * .18, -.025, .915 + (.012 if i % 2 else 0)), IVORY if i != 3 else ORANGE, "matte", .012) for i in range(4)],
             box((.86, .05, .035), (0, -.015, 1.03), lin("#a97a30"), "metal", .012), box((.86, .05, .035), (0, -.015, .805), lin("#a97a30"), "metal", .012)]
    crown = [(.42, 0), *[(.42 * math.cos(a), .05 + .17 * math.sin(a)) for a in (math.pi * k / 14 for k in range(15))], (-.42, 0)]
    main += [prism(crown, .1, (0, .2, 1.06), BRASS, "metal", .025), prism([(a * .8, b * .72 + .015) for a, b in crown], .03, (0, .145, 1.07), TEAL, "gloss", .01),
             ball(.045, (0, .2, 1.31), BRASS, "metal", seg=14)]
    # drawer, pulled out
    dy = -.56
    main += [box((.96, .56, .03), (0, dy + .22, .13), WOOD_L, "matte", .005), box((1.06, .06, .25), (0, dy - .05, .205), WOOD, "gloss", .02),
             *[box((.035, .54, .16), (s * .465, dy + .22, .2), WOOD_L, "matte", .008) for s in (-1, 1)],
             *[box((.02, .5, .14), (px, dy + .22, .2), WOOD_L, "matte", .004, segs=1) for px in (-.16, .16)],
             ball(.05, (0, dy - .1, .2), BRASS, "metal", seg=14)]
    main += [box((.24, .36, .014), (-.31 + .01 * math.sin(i * 2), dy + .16, .16 + i * .024), lin("#7f9c78") if i % 2 else GREEN, "matte", .003, (0, 0, .03 * math.sin(i * 3)), 1) for i in range(5)]
    for px, py, n in ((-.07, .1, 5), (.07, .12, 4), (0, .25, 5), (.25, .1, 5), (.37, .14, 4)):
        edge = [q for i in range(n) for q in ((.054, i * .026), (.06, i * .026 + .006), (.06, i * .026 + .018), (.054, i * .026 + .024))]
        main.append(lathe([(0, 0), *edge, (0, n * .026)], (px, dy + py, .145), BRASS if px < .1 else STEEL, "metal", steps=14))
    crank = [cyl(.06, .1, (.6, .16, .72), STEEL, "metal", (0, math.pi / 2, 0), steps=20), tube([(.64, .16, .72), (.66, .08, .84), (.67, .02, .98)], .026, STEEL, "metal", 10),
             ball(.065, (.68, .01, 1.02), WOOD, "gloss", seg=16)]

    # paper bag with twisted handles and tissue
    w, d, h = .3, .18, .34
    token = [box((w, .014, h), (0, -d/2, h/2), KRAFT, "matte", .005), box((w, .014, h), (0, d/2, h/2), KRAFT, "matte", .005),
             *[box((.014, d, h), (s * (w/2 - .005), 0, h/2), lin("#b4854f"), "matte", .005) for s in (-1, 1)], box((w - .01, d, .012), (0, 0, .01), KRAFT, "matte", 0),
             box((w + .006, .01, .09), (0, -d/2 - .006, .11), ORANGE, "matte", .003), cyl(.032, .01, (0, -d/2 - .013, .11), IVORY, "matte", (math.pi / 2, 0, 0), .003, 18)]
    token += [box((.1, .1, .1), (px, py, h - .01), c, "cloth", .01, (.6, .5 + px * 4, .7), 1) for px, py, c in ((-.075, .01, IVORY), (.02, -.01, lin("#eab98a")), (.085, .015, IVORY))]
    for y in (-d/2 - .012, d/2 + .012):
        token.append(tube([(-.075, y, h - .05), (-.075, y, h + .03), *[(.075 * -math.cos(a), y, h + .05 + .07 * math.sin(a)) for a in (math.pi * k / 8 for k in range(9))], (.075, y, h + .03), (.075, y, h - .05)], .012, WOOD_D, "matte", 7))
    return {"back": back, "main": main, "spin_x_crank": (crank, (.6, .16, .72)), "token": token}
