from kit import *

WINE, NAVY, WAX = lin("#7d2f17"), lin("#2c4a6e"), lin("#a5281a")


def book(x, h, t, color, y=1.8, lean=0.0, d=.95):
    """A leather law book on its foot, rounded spine toward the viewer, gilt bands."""
    spine = [(-t/2, .0), *[(-t/2 * math.cos(a), -.09 * math.sin(a)) for a in (math.pi * k / 10 for k in range(1, 10))], (t/2, .0), (t/2, .05), (-t/2, .05)]
    parts = [prism(spine, h, (0, -d/2, h/2), color, "gloss", .012, (-math.pi / 2, 0, 0)),
             *[box((.035, d, h), (s * (t/2 - .0175), .02, h/2), color, "gloss", .012) for s in (-1, 1)],
             box((t - .06, d - .06, h - .08), (0, .02, h/2), IVORY, "matte", .008)]
    for k in (.14, .30, .72, .86):
        band = [(-(t/2 + .008), .02), *[(-(t/2 + .008) * math.cos(a), -.105 * math.sin(a)) for a in (math.pi * j / 10 for j in range(1, 10))], (t/2 + .008, .02)]
        parts.append(prism(band, .035, (0, -d/2, h * k), BRASS, "metal", .006, (-math.pi / 2, 0, 0)))
    label = [(-t * .36, -.02), *[(-t/2 * math.cos(a), -.1 * math.sin(a)) for a in (math.radians(40 + 10 * j) for j in range(11))], (t * .36, -.02)]
    parts.append(prism(label, h * .2, (0, -d/2, h * .51), IVORY if color != GOLD else WINE, "matte", .004, (-math.pi / 2, 0, 0)))
    return [place(p, (x, y, t/2 * abs(math.sin(lean))), (0, lean, 0)) for p in parts]


def shield_poly(k=1.0):
    half = [(0, .62), (.2, .56), (.38, .50), (.55, .50), (.56, .2), (.53, -.05), (.45, -.28), (.32, -.47), (.16, -.62), (0, -.72)]
    return [(x * k, z * k) for x, z in half] + [(-x * k, z * k) for x, z in half[-2:0:-1]]


def build():
    back = book(-2.36, 1.35, .32, NAVY) + book(-2.0, 1.55, .36, WINE) + book(-1.63, 1.45, .34, TEAL) + book(-1.27, 1.6, .34, lin("#8a5a2b"))
    back += book(-.78, 1.3, .3, NAVY, lean=-.13)
    # shield
    sx, sy, sz = 1.65, 1.9, 1.12
    tilt = (-.08, 0, -.1)
    face = prism(shield_poly(1.08), .1, (0, 0, 0), BLUE, "gloss", .03)
    shield = [prism(shield_poly(1.26), .14, (0, .03, 0), BRASS, "metal", .045), face,
              tube([(-.27, -.09, .02), (-.08, -.09, -.2), (.3, -.09, .28)], .075, IVORY, "gloss", 12)]
    shield += [ball(.04, (x * 1.17, -.05, z * 1.17), IVORY, "metal", seg=10) for x, z in ((-.5, .46), (.5, .46), (0, .59), (0, -.66), (-.47, -.2), (.47, -.2))]
    back += [place(p, (sx, sy, sz), tilt) for p in shield]
    back += [box((1.0, .55, .12), (sx, sy + .02, .06), WOOD_D, "gloss", .035), box((.74, .4, .16), (sx, sy + .02, .19), WOOD, "gloss", .035)]

    # balance scale
    y0, top = .1, 1.14
    main = [cyl(.3, .08, (0, y0, .04), WOOD, "gloss", b=.03, steps=36), cyl(.23, .05, (0, y0, .1), BRASS, "metal", b=.018, steps=32),
            lathe([(0, .12), (.13, .12), (.07, .18), (.04, .24), (.065, .29), (.04, .34), (.034, .7), (.045, .95), (.07, 1.0), (.04, 1.05), (.035, top), (0, top)], (0, y0, 0), BRASS, "metal", steps=24),
            lathe([(0, 0), (.04, 0), (.05, .04), (.025, .08), (.04, .11), (.0, .17)], (0, y0, top + .05), BRASS, "metal", steps=18)]
    arm = [(.45 * t, y0, top + .05 * math.cos(t * math.pi) - .02) for t in (k / 8 - 1 for k in range(17))]
    beam = [tube(arm, [.024 + .022 * (1 - abs(k / 8 - 1)) for k in range(17)], BRASS, "metal", 10), cyl(.075, .13, (0, y0, top + .02), BRASS, "metal", (math.pi / 2, 0, 0), .02, 24),
            cyl(.04, .15, (0, y0, top + .02), ORANGE, "gloss", (math.pi / 2, 0, 0), .012, 18)]
    pz = .52
    for s in (-1, 1):
        px, hz = s * .45, top - .07
        beam += [ball(.04, (px, y0, hz), BRASS, "metal", seg=12),
                 lathe([(0, -.075), (.09, -.065), (.155, -.03), (.19, .02), (.2, .02), (.19, .035), (.175, .03), (.135, -.01), (.08, -.04), (0, -.048)], (px, y0, pz), BRASS, "metal", steps=28)]
        for k in range(3):
            a = k * math.tau / 3 + math.pi / 6
            beam.append(tube([(px, y0, hz), (px + .18 * math.cos(a), y0 + .18 * math.sin(a), pz + .025)], .0085, GOLD, "metal", 5))
    # gavel resting on its block
    gx, gy = .4, -.42
    block = [cyl(.2, .05, (gx, gy, .025), WOOD_D, "gloss", b=.018, steps=28), cyl(.165, .04, (gx, gy, .065), WOOD, "gloss", b=.014, steps=28)]
    head = [lathe([(0, -.17), (.085, -.17), (.1, -.155), (.1, -.115), (.08, -.1), (.075, -.05), (.082, 0), (.075, .05), (.08, .1), (.1, .115), (.1, .155), (.085, .17), (0, .17)], (0, 0, 0), WOOD, "gloss", (math.pi / 2, 0, 0), 24),
            *[lathe([(.075, -.014), (.09, -.014), (.09, .014), (.075, .014)], (0, y, 0), BRASS, "metal", (math.pi / 2, 0, 0), 24) for y in (-.075, .075)],
            lathe([(0, 0), (.026, 0), (.022, .1), (.03, .3), (.04, .42), (.036, .5), (0, .52)], (-.06, 0, 0), WOOD_L, "gloss", (0, -math.pi / 2 - .22, 0), 16)]
    main += block + [place(p, (gx, gy, .187), (0, 0, .45)) for p in head]

    # rolled contract, ribbon and wax seal
    q = (0, math.pi / 2, 0)
    r = .085
    parch, dark = lin("#ecd9b0"), lin("#b9945c")
    token = [cyl(r, .40, (0, 0, r), parch, "matte", q, .008, 28)]
    for s in (-1, 1):
        spiral = [(s * .2, (.012 + .062 * t) * math.cos(t * 15), r + (.012 + .062 * t) * math.sin(t * 15)) for t in (k / 40 for k in range(41))]
        token.append(tube(spiral, .005, dark, "matte", 4))
    token += [cyl(r + .007, .05, (-.02, 0, r + .002), ORANGE, "cloth", q, .005, 28)]
    aim = (math.radians(55), 0, 0)
    token += [place(p, (-.02, -.075, r + .055), aim) for p in (
        cyl(.062, .024, (0, 0, 0), WAX, "gloss", b=.01, steps=22), cyl(.042, .012, (0, 0, .014), lin("#c23a26"), "gloss", b=.005, steps=20))]
    token += [box((.03, .008, .11), (-.02 + s * .024, -.098, .06), ORANGE, "cloth", .003, (-.12, -s * .25, 0), 1) for s in (-1, 1)]
    return {"back": back, "main": main, "spin_y_beam": (beam, (0, y0, top + .02)), "token": token}
