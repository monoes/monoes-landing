from kit import *

SKY = lin("#cfe3e6")
RUBBER = lin("#2b2622")
CREAM = lin("#f0dfb8")
FRONT = (math.pi / 2, 0, 0)


def ring(R, r, loc, color, material="metal", rot=(0, 0, 0), steps=28, seg=8):
    return lathe([(R + r * math.cos(math.tau * i / seg), r * math.sin(math.tau * i / seg)) for i in range(seg + 1)], loc, color, material, rot, steps)


def car(color, loc=(0, 0, 0), turn=0.0, s=1.0, tilt=0.0, fine=False):
    """Toy car .4 long, nose toward +x before turning."""
    seg = 2 if fine else 1
    body = [(-.195, .05), (.195, .05), (.2, .09), (.18, .125), (.085, .145), (-.175, .145), (-.2, .12)]
    glass = [(-.15, .135), (.1, .135), (.04, .218), (-.115, .218)]
    parts = [prism(body, .2, (0, 0, 0), color, "gloss", .018), prism(glass, .165, (0, 0, 0), SKY, "gloss", .012),
             box((.17, .17, .028), (-.037, 0, .224), color, "gloss", .012, segs=seg),
             box((.02, .172, .08), (-.035, 0, .175), color, "gloss", .004, segs=1),
             box((.03, .2, .03), (.198, 0, .066), BRASS, "metal", .01, segs=1), box((.03, .2, .03), (-.198, 0, .066), BRASS, "metal", .01, segs=1)]
    for y in (-.065, .065):
        parts.append(ball(.022, (.19, y, .105), lin("#ffe9b0"), "glow", seg=8))
    n = 18 if fine else 9
    for x in (-.115, .115):
        for y in (-1, 1):
            parts += [cyl(.052, .05, (x, y * .098, .052), RUBBER, "matte", FRONT, .012, n)]
            if fine:
                parts.append(cyl(.026, .012, (x, y * .125, .052), BRASS, "metal", FRONT, .003, 8))
    for p in parts:
        p.data.transform(Matrix.Translation(loc) @ Matrix.Rotation(turn, 4, "Z") @ Matrix.Rotation(tilt, 4, "Y") @ Matrix.Scale(s, 4))
    return parts


def build():
    # parking garage: ground floor plus two decks, ramp down behind the robot
    x0, x1, y0, y1 = -2.55, -.72, 1.02, 2.2
    cx, cy, w, d = (x0 + x1) / 2, (y0 + y1) / 2, x1 - x0, y1 - y0
    decks = [.05, .76, 1.47]
    back = [box((w, d, .09), (cx, cy, z), WOOD_L, "matte", .025) for z in decks]
    for z in (.4, 1.11):
        back += [box((w - .08, .05, .64), (cx, y1 - .05, z), TEAL, "matte", .01)]
        back += [box((.09, .09, .64), (x, y, z), WOOD_D, "matte", .018, segs=1) for x in (x0 + .07, cx, x1 - .07) for y in (y0 + .08, y1 - .1)]
        back += [box((.05, .5, .3), (x0 + .05, cy, z - .1), TEAL, "matte", .012, segs=1)]
    # painted fascia, parapet on the roof, bay lines
    back += [box((w + .02, .03, .1), (cx, y0 - .005, z), ORANGE, "gloss", .01) for z in decks[1:]]
    top = decks[2] + .045
    back += [box((w, .05, .12), (cx, y1 - .03, top + .055), WOOD, "matte", .012), *[box((.05, d, .12), (x, cy, top + .055), WOOD, "matte", .012) for x in (x0 + .03, x1 - .03)]]
    for z in decks:
        back += [box((.02, .75, .006), (x0 + .16 + i * (w - .32) / 4, cy - .1, z + .046), IVORY, "matte", 0) for i in range(5)]
    paint = [[ORANGE, None, BLUE, GOLD], [None, IVORY, TEAL, ORANGE], [BLUE, ORANGE, None, IVORY]]
    for z, row in zip(decks, paint):
        for i, c in enumerate(row):
            if c:
                back += car(c, (x0 + .16 + (i + .5) * (w - .32) / 4, 1.38, z + .045), -math.pi / 2, 1.42)
    # ramp from the first deck to the desk
    a, b, rz = x1 - .02, .82, decks[1] + .045
    back += [prism([(a, rz - .09), (a, rz), (b, .012), (b - .16, .0)], .56, (0, 1.72, 0), WOOD, "matte", .008)]
    slope = math.atan2(rz, b - a)
    for y in (1.46, 1.98):
        back.append(prism([(a, rz - .05), (a, rz + .06), (b - .04, .075), (b - .04, .0)], .045, (0, y, 0), ORANGE, "gloss", .008))
    back += [box((.09, .4, .47), (-.32, 1.72, .235), WOOD_D, "matte", .015), box((.09, .4, .2), (.2, 1.72, .1), WOOD_D, "matte", .015)]
    back += car(BLUE, (.28, 1.72, rz * (b - .28) / (b - a) + .005), 0, 1.35, slope)

    # traffic light, barrier and cones on the right
    tx, ty = 2.12, 1.75
    lamp = [lin("#e2452b"), lin("#ffbe3d"), lin("#4fbf6b")]
    back += [cyl(.24, .08, (tx, ty, .04), WOOD_D, "matte", steps=24), cyl(.045, .75, (tx, ty, .42), BRASS, "metal", steps=14),
             box((.4, .28, 1.02), (tx, ty, 1.25), TEAL, "gloss", .06), box((.3, .12, .06), (tx, ty, 1.78), WOOD_D, "matte", .02)]
    for i, c in enumerate(lamp):
        z = 1.56 - i * .31
        back += [cyl(.125, .04, (tx, ty - .145, z), INK, "matte", FRONT, .01, 20), ball(.1, (tx, ty - .155, z), c, "glow", (1, .45, 1), 16),
                 box((.24, .13, .025), (tx, ty - .2, z + .125), INK, "matte", .008, (.12, 0, 0), 1)]
    px = 1.02
    back += [box((.2, .22, .5), (px, 1.32, .25), WOOD, "matte", .035), cyl(.06, .3, (px, 1.32, .44), BRASS, "metal", FRONT, steps=14)]
    for i in range(6):
        back.append(box((.142, .05, .08), (px + .1 + i * .14, 1.2, .44), ORANGE if i % 2 == 0 else IVORY, "gloss", .006, segs=1))
    back += [box((.05, .06, .42), (px + .8, 1.2, .2), WOOD_D, "matte", .012, segs=1)]
    for x, y in ((1.5, 1.72), (1.72, 1.5)):
        back += [box((.24, .24, .03), (x, y, .015), ORANGE, "matte", .01, segs=1),
                 lathe([(0, .03), (.085, .03), (.062, .14), (0, .14)], (x, y, 0), ORANGE, "gloss", steps=16),
                 lathe([(0, .14), (.062, .14), (.044, .23), (0, .23)], (x, y, 0), IVORY, "gloss", steps=16),
                 lathe([(0, .23), (.044, .23), (.022, .33), (0, .34)], (x, y, 0), ORANGE, "gloss", steps=16)]

    # vintage fuel pump
    dz = .9
    main = [
        box((.74, .56, .08), (0, 0, .04), WOOD_D, "matte", .025), box((.58, .44, .07), (0, 0, .11), CREAM, "gloss", .02),
        box((.5, .36, .6), (0, 0, .42), ORANGE, "gloss", .055, segs=3),
        box((.34, .03, .38), (0, -.178, .4), CREAM, "gloss", .012), *[box((.24, .02, .022), (0, -.197, .29 + i * .055), ORANGE, "gloss", .005, segs=1) for i in range(5)],
        box((.38, .3, .06), (0, 0, .73), BRASS, "metal", .02),
        cyl(.255, .32, (0, 0, dz), ORANGE, "gloss", FRONT, .04, 36), cyl(.2, .02, (0, -.165, dz), CREAM, "gloss", FRONT, .004, 32),
        ring(.21, .024, (0, -.165, dz), BRASS, "metal", FRONT, 32),
        cyl(.1, .06, (0, 0, 1.165), BRASS, "metal", steps=20), ball(.135, (0, 0, 1.29), lin("#fff0cc"), "glow", (1, 1, .95), 20),
    ]
    for i in range(12):
        t = math.tau * i / 12
        main.append(box((.014, .01, .045 if i % 3 == 0 else .025), (.155 * math.sin(t), -.177, dz + .155 * math.cos(t)), INK, "matte", 0, (0, t, 0)))
    needle = [prism([(-.014, -.04), (.014, -.04), (.004, .13), (-.004, .13)], .014, (0, -.187, dz), lin("#b3261e"), "gloss"), cyl(.026, .03, (0, -.187, dz), BRASS, "metal", FRONT, .006, 14)]
    # hose from the foot of the pump, looping out and up to the holstered nozzle
    main += [cyl(.045, .07, (.27, 0, .3), BRASS, "metal", (0, math.pi / 2, 0), steps=14),
             tube([(.29, 0, .3), (.36, -.01, .285), (.45, -.02, .22), (.53, -.03, .2), (.6, -.04, .26), (.62, -.05, .38), (.58, -.05, .5), (.49, -.05, .56), (.41, -.05, .6), (.385, -.05, .66)], .032, RUBBER, "gloss", 10),
             box((.12, .12, .05), (.3, -.05, .74), BRASS, "metal", .015),
             tube([(.385, -.05, .64), (.385, -.05, .84)], .045, BRASS, "metal", 12),
             tube([(.385, -.05, .84), (.395, -.05, .92), (.44, -.05, .985), (.52, -.05, 1.0), (.58, -.05, .96)], [.034, .03, .026, .023, .021], STEEL, "metal", 10),
             tube([(.42, -.05, .67), (.485, -.05, .7), (.485, -.05, .8), (.42, -.05, .84)], .014, BRASS, "metal", 7)]
    return {"back": back, "main": main, "spin_y_needle": (needle, (0, -.187, dz)), "token": car(TEAL, fine=True)}
