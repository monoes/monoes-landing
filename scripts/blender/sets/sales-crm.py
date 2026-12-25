from kit import *

CORK, PHONE, PHONE_D = lin("#c99a62"), lin("#2f7f78"), lin("#225f5a")


def group(parts, loc=(0, 0, 0), rot=(0, 0, 0)):
    return [place(p, loc, rot) for p in parts]


def ring(R, r, loc, color, material="metal", rot=(0, 0, 0), steps=28, seg=6):
    return lathe([(R + r * math.cos(a), r * math.sin(a)) for a in (math.tau * k / seg for k in range(seg + 1))], loc, color, material, rot, steps)


def pinboard():
    W, z0, z1 = 1.72, .42, 1.82
    zc, H = (z0 + z1) / 2, z1 - z0
    parts = [
        box((W, .06, H), (0, 0, zc), CORK, "cloth", .01, segs=1),
        *[box((W - .06, .11, .1), (0, 0, z), WOOD_D, "gloss", .025) for z in (z0, z1)],
        *[box((.1, .13, H + .1), (s * (W / 2 + .01), 0, zc), WOOD_D, "gloss", .025) for s in (-1, 1)],
        *[box((.09, .09, z0), (s * .72, 0, z0 / 2 + .02), WOOD_D, "gloss", .02) for s in (-1, 1)],
        *[box((.13, .62, .09), (s * .72, 0, .045), WOOD_D, "gloss", .03) for s in (-1, 1)],
    ]
    cards = [(-.56, 1.5, IVORY, .06), (.02, 1.56, lin("#e8a26a"), -.05), (.58, 1.46, IVORY, .05),
             (-.5, .92, lin("#8fbdb4"), -.07), (.08, 1.0, IVORY, .04), (.57, .86, lin("#9db7d3"), -.05)]
    pins = []
    for i, (x, z, col, r) in enumerate(cards):
        parts.append(box((.44, .022, .32), (x, -.045, z), col, "matte", .008, (0, r, 0), 1))
        pins.append((x, -.1, z + .11))
        parts += [ball(.038, pins[-1], BRASS if i % 2 else ORANGE, "gloss", seg=12), cyl(.012, .06, (x, -.07, z + .11), STEEL, "metal", (math.pi / 2, 0, 0), steps=6)]
    for a, b in ((0, 1), (1, 2), (1, 4), (3, 4), (4, 5)):
        p, q = Vector(pins[a]), Vector(pins[b])
        parts.append(tube([p.lerp(q, t) + Vector((0, .012, -.07 * math.sin(math.pi * t))) for t in (0, .25, .5, .75, 1)], .011, ORANGE, "cloth", 6))
    return parts


def funnel():
    cone = lambda z: .12 + (z - .82) * .72   # outer radius of the cone at height z
    parts = [
        lathe([(.085, .5), (.12, .5), (.12, .82), (cone(1.6), 1.6), (cone(1.6) + .05, 1.63), (cone(1.6) + .05, 1.7), (cone(1.6), 1.72), (cone(1.6) - .05, 1.69), (.085, .84), (.085, .5)],
              (0, 0, 0), WOOD_L, "gloss", steps=40),
        *[ring(cone(z) + .004, .022, (0, 0, z), BRASS, steps=36, seg=6) for z in (.86, 1.1, 1.36)],
        ring(.122, .02, (0, 0, .53), BRASS, steps=20, seg=6),
        ring(.37, .035, (0, 0, 1.1), WOOD_D, "gloss", steps=32),
        lathe([(0, 0), (.2, 0), (.3, .1), (.33, .2), (.29, .2), (.25, .12), (0, .09)], (0, 0, 0), WOOD_D, "gloss", steps=28),
    ]
    for a in (-35, 90, 215):
        c, s = math.cos(math.radians(a)), math.sin(math.radians(a))
        parts.append(tube([(.37 * c, .37 * s, 1.12), (.6 * c, .6 * s, .03)], [.036, .045], WOOD_D, "gloss", 10))
    leads = [(-.36, -.12, TEAL), (-.1, -.3, IVORY), (.2, -.26, ORANGE), (.4, .0, BLUE), (.05, .02, TEAL), (-.2, .2, ORANGE), (.2, .28, IVORY)]
    parts += [ball(.15, (x, y, 1.66 + .06 * math.sin(i * 2)), c, "gloss", seg=14) for i, (x, y, c) in enumerate(leads)]
    parts += [ball(.11, (x, y, .2), BRASS, "metal", seg=14) for x, y in ((-.1, -.06), (.1, .0), (0, .12))]
    return parts


def build():
    back = group(pinboard(), (-1.52, 1.75, 0), (0, 0, .1)) + group(funnel(), (1.6, 1.66, 0))

    # rotary telephone: the dial stands upright so it can turn about y
    outline = [(-.5, 0), (.5, 0), (.49, .14), (.40, .34), (.31, .62), (.24, .7), (-.24, .7), (-.31, .62), (-.40, .34), (-.49, .14)]
    front = -.34
    main = [
        prism(outline, .62, (0, 0, .05), PHONE, "gloss", .055),
        box((1.08, .74, .08), (0, 0, .04), PHONE_D, "gloss", .035),
        cyl(.315, .05, (0, front, .41), BRASS, "metal", (math.pi / 2, 0, 0), .015, 36),
        cyl(.285, .03, (0, front - .025, .41), IVORY, "gloss", (math.pi / 2, 0, 0), .008, 32),
        # cradle
        box((.6, .2, .09), (0, .02, .79), PHONE_D, "gloss", .035),
        *[tube([(s * .24, y, .8), (s * .27, y, .9), (s * .33, y, .97)], .03, BRASS, "metal", 8) for s in (-1, 1) for y in (-.09, .13)],
        # finger stop
        tube([(.27, front - .03, .25), (.25, front - .1, .26), (.19, front - .1, .29)], .018, STEEL, "metal", 8),
    ]
    # handset
    arc = [(x, .02, 1.12 - .5 * x * x) for x in (-.42, -.3, -.15, 0, .15, .3, .42)]
    main.append(tube(arc, [.085, .075, .065, .062, .065, .075, .085], PHONE, "gloss", 12))
    for s in (-1, 1):
        main += [lathe([(0, -.14), (.12, -.14), (.155, -.11), (.155, -.06), (.12, .0), (.09, .06), (0, .08)], (s * .46, .02, 1.03), PHONE, "gloss", (0, s * -.2, 0), 24),
                 ring(.15, .014, (s * .46 + s * .015, .02, .955), BRASS, "metal", (0, s * -.2, 0), 24, 6)]
    # curly cord from the handset round to the body
    path = [Vector(p) for p in ((-.5, .06, .9), (-.62, .12, .72), (-.64, .16, .45), (-.6, .18, .22), (-.48, .2, .14))]
    turns, pts = 11, []
    for i in range(turns * 9 + 1):
        t = i / (turns * 9) * (len(path) - 1)
        k = min(int(t), len(path) - 2)
        a = i / 9 * math.tau
        pts.append(path[k].lerp(path[k + 1], t - k) + Vector((math.cos(a) * .04, math.sin(a) * .04, 0)))
    main.append(tube(pts, .016, IVORY, "gloss", 5))

    c = (0, front - .06, .41)
    dial = [cyl(.265, .035, c, BRASS, "metal", (math.pi / 2, 0, 0), .012, 32),
            cyl(.1, .06, c, PHONE, "gloss", (math.pi / 2, 0, 0), .015, 20),
            cyl(.045, .08, c, BRASS, "metal", (math.pi / 2, 0, 0), .012, 14)]
    for k in range(10):
        a = math.radians(-20 + k * 29)
        p = (c[0] + .188 * math.cos(a), c[1] - .012, c[2] + .188 * math.sin(a))
        dial.append(lathe([(.037, 0), (.036, .012), (0, .012)], p, INK, "matte", (math.pi / 2, 0, 0), 12))

    # a loose stack of blank cards, a coloured edge on the top one
    twist = (.05, -.08, .03, .1, -.05, .06, -.16)
    token = [box((.36, .22, .024), (.008 * math.sin(i * 2.1), .008 * math.cos(i * 3), .013 + i * .0255), (IVORY, lin("#e8a26a"), IVORY, lin("#8fbdb4"), IVORY, lin("#e9dfcb"), IVORY)[i], "matte", .006, (0, 0, t), 1) for i, t in enumerate(twist)]
    token += group([box((.06, .215, .006), (-.146, 0, 0), ORANGE, "matte", 0), lathe([(.045, 0), (.043, .006), (0, .006)], (.09, .015, 0), TEAL, "matte", steps=16)], (.008 * math.sin(12.6), .008 * math.cos(18), .013 + 6 * .0255 + .0135), (0, 0, twist[-1]))
    return {"back": back, "main": main, "spin_y_dial": (dial, c), "token": token}
