from kit import *


def coins(n, x, y, r=.17, z0=0.0):
    return [cyl(r, .055, (x + .012 * math.sin(i * 2.4), y + .012 * math.cos(i * 1.7), z0 + .03 + i * .058), BRASS, "metal", b=.012, steps=22) for i in range(n)]


def build():
    # an open ledger, propped up, and stacks of coins
    back = [box((2.1, .10, 1.5), (0, .06, .75), lin("#7d2f17"), "gloss", .04)]
    for s in (-1, 1):
        back.append(box((.94, .10, 1.36), (s * .49, -.02, .75), IVORY, "matte", .03))
        back += [box((.78, .012, .014), (s * .49, -.074, .28 + i * .115), GOLD, "matte", 0) for i in range(9)]
        back += [box((.30 + .07 * ((i * 5 + s) % 3), .012, .045), (s * .49 - .2, -.076, .315 + i * .115), INK, "matte", 0) for i in range(8)]
        back += [box((.17, .012, .045), (s * .49 + .3, -.076, .315 + i * .115), ORANGE if (i * 3 + s) % 7 == 0 else INK, "matte", 0) for i in range(8)]
        back.append(box((.012, .012, 1.12), (s * .49 + .17, -.075, .75), ORANGE, "matte", 0))
    back.append(box((.09, .012, .5), (.06, -.085, 1.28), ORANGE, "cloth", .004))
    for o in back:
        place(o, (-1.55, 1.62, .02), (-.2, 0, .12))
    back += [*coins(11, 1.5, 1.8, .24), *coins(7, 2.05, 1.65, .24), *coins(4, 1.02, 1.55, .24)]
    # the adding machine
    side = [(-.5, 0), (.5, 0), (.5, .5), (.18, .74), (-.1, .74), (-.5, .28)]
    main = [
        prism([(y, z) for y, z in side], 1.0, (0, 0, .03), TEAL, "gloss", .05, (0, 0, math.pi / 2)),
        cyl(.13, .8, (0, .2, .84), IVORY, "matte", (0, math.pi / 2, 0)),
        box((.66, .02, .5), (0, .3, 1.1), IVORY, "matte", .008, (.18, 0, 0)),
        *[box((.4 - .1 * (i % 2), .012, .016), (-.06, .268 + i * .013, 1.0 + i * .075), INK, "matte", 0, (.18, 0, 0)) for i in range(4)],
    ]
    for r in range(4):
        for c in range(5):
            y, z = -.40 + r * .098, .42 + r * .11
            main.append(cyl(.062, .07, (-.32 + c * .16, y, z), ORANGE if c == 4 else IVORY, "gloss", (.85, 0, 0), .015, 16))
    crank = [cyl(.05, .16, (.58, .1, .5), STEEL, "metal", (0, math.pi / 2, 0)), tube([(.64, .1, .5), (.66, .1, .88)], .03, STEEL, "metal"),
             ball(.075, (.72, .1, .9), WOOD, "gloss", seg=16)]
    token = coins(5, 0, 0, .17)
    return {"back": back, "main": main, "spin_x_crank": (crank, (.58, .1, .5)), "token": token}
