from kit import *
from _shapes import *


def gauge(x, y, z, r, needle):
    a = needle
    return [
        lathe([(0, -.03), (r, -.03), (r, .03), (r * .9, .055), (r * .82, .03), (0, .03)], (x, y, z), BRASS, "metal", FRONT, 22),
        cyl(r * .82, .012, (x, y - .034, z), IVORY, "matte", FRONT, .002, 22),
        *[box((r * .07, .01, r * .2), (x + r * .62 * math.sin(t), y - .044, z + r * .62 * math.cos(t)), INK, "matte", 0, (0, t, 0)) for t in (-2, -1.2, -.4, .4, 1.2, 2)],
        box((r * .1, .012, r * .62), (x + r * .25 * math.sin(a), y - .052, z + r * .25 * math.cos(a)), ORANGE, "matte", 0, (0, a, 0)),
        cyl(r * .13, .03, (x, y - .055, z), BRASS, "metal", FRONT, .005, 12),
    ]


def flange(loc, rot=(0, 0, 0)):
    return cyl(.125, .06, loc, WOOD_D, "metal", rot, .012, 18)


def build():
    # little factory: saw-tooth roof, glowing windows, chimney with cotton smoke
    roof = [(-.8, .82), (-.8, 1.22), (-.27, .98), (-.27, 1.22), (.27, .98), (.27, 1.22), (.8, .98), (.8, .82)]
    hx, hy = -1.62, 1.75
    back = [
        box((1.75, .98, .1), (hx, hy, .05), WOOD_D, "gloss", .03),
        box((1.6, .84, .9), (hx, hy, .5), TEAL, "gloss", .05),
        prism(roof, .9, (hx, hy, .06), lin("#8d3216"), "gloss", .025),
        *[box((.34, .06, .32), (hx - .5 + i * .42, hy - .43, .36), BRASS, "metal", .02) for i in range(2)],
        *[box((.26, .04, .24), (hx - .5 + i * .42, hy - .455, .36), GOLD, "glow", .015) for i in range(2)],
        *[box((.025, .02, .26), (hx - .5 + i * .42, hy - .475, .36), BRASS, "metal", 0) for i in range(2)],
        *gauge(hx + .47, hy - .46, .52, .24, .7),
        lathe([(0, .9), (.2, .9), (.15, 1.82), (.2, 1.84), (.2, 1.93), (.13, 1.94), (.12, 1.86), (0, 1.86)], (hx - .42, hy + .16, 0), IVORY, "matte", steps=24),
        *[cyl(r, .06, (hx - .42, hy + .16, z), ORANGE, "gloss", b=.015, steps=24) for r, z in ((.192, 1.22), (.18, 1.5))],
        *[ball(r, (hx - .42 + dx, hy + .16, z), IVORY, "cloth", seg=14) for r, dx, z in ((.12, 0, 1.97), (.14, .13, 2.09), (.1, .29, 2.16), (.07, .42, 2.21))],
    ]
    # boiler tank and the pipe that joins it to the factory
    tx, ty = 1.75, 1.8
    back += [
        cyl(.5, .12, (tx, ty, .06), WOOD_D, "gloss", b=.03),
        lathe([(0, .1), (.36, .1), (.42, .16), (.42, 1.26), (.405, 1.36), (.36, 1.46), (.29, 1.54), (.2, 1.595), (.1, 1.625), (0, 1.63)], (tx, ty, 0), BRASS, "metal", steps=30),
        *[cyl(.44, .07, (tx, ty, z), ORANGE, "gloss", b=.018, steps=30) for z in (.3, 1.22)],
        *[ball(.025, (tx + .44 * math.sin(a), ty - .44 * math.cos(a), z), IVORY, "metal", seg=8) for z in (.3, 1.22) for a in (-1, 0, 1)],
        *gauge(tx, ty - .42, .8, .23, -.6),
        cyl(.07, .2, (tx, ty, 1.7), STEEL, "metal", steps=16), cyl(.13, .05, (tx, ty, 1.82), ORANGE, "gloss", steps=18),
        tube([(hx + .78, 1.95, .5), (-.4, 1.95, .5), (.6, 1.95, .5), (tx - .4, 1.95, .5)], .075, STEEL, "metal"),
        flange((hx + .84, 1.95, .5), SIDE), flange((-.12, 1.95, .5), SIDE), flange((tx - .46, 1.95, .5), SIDE),
        tube([(tx + .3, ty, 1.05), (tx + .56, ty, 1.05), (tx + .66, ty, 1.12), (tx + .68, ty, 1.24), (tx + .68, ty, 1.8), (tx + .68, ty, 1.9)], .07, STEEL, "metal"),
        flange((tx + .68, ty, 1.5)), cyl(.12, .06, (tx + .68, ty, 1.93), BRASS, "metal", steps=18),
        # hand wheel on the low pipe
        cyl(.03, .2, (.55, 1.95, .64), BRASS, "metal", steps=10),
        plate(circle(.14, 20), circle(.09, 20), .04, (.55, 1.95, .75), ORANGE, "gloss", .01, FRONT),
        box((.2, .03, .03), (.55, 1.95, .75), ORANGE, "gloss", .005), box((.03, .2, .03), (.55, 1.95, .75), ORANGE, "gloss", .005),
    ]

    # control panel: sloping desk, upright board, a lever at the side
    side = [(-.48, .0), (.36, .0), (.36, 1.14), (.14, 1.14), (.14, .64), (-.48, .38)]
    q = Vector((0, -math.sin(.4), math.cos(.4)))  # the desk's normal

    def desk(x, t, up=0.0):
        p = Vector((x, -.48 + .62 * t, .43 + .26 * t)) + q * up
        return tuple(p)
    main = [
        box((1.06, .96, .08), (-.06, -.06, .04), WOOD_D, "gloss", .025),
        prism(side, .96, (-.06, 0, .05), BLUE, "gloss", .045, (0, 0, math.pi / 2)),
        box((.84, .03, .4), (-.06, .13, .93), IVORY, "matte", .012),
        cyl(.05, .1, (-.24, .08, .93), STEEL, "metal", FRONT, steps=14),
        *gauge(.2, .1, .97, .125, .6),
        *[cyl(.032, .03, (.1 + i * .1, .115, .79), c, "glow", FRONT, .008, 12) for i, c in enumerate((GOLD, ORANGE, TEAL))],
        box((.82, .5, .02), desk(-.06, .5, .0), IVORY, "matte", .008, (.4, 0, 0)),
    ]
    for i, c in enumerate((ORANGE, GOLD, TEAL)):
        main += [cyl(.088, .04, desk(-.32 + i * .24, .28, .015), BRASS, "metal", (.4, 0, 0), .01, 20),
                 ball(.066, desk(-.32 + i * .24, .28, .035), c, "gloss", (1, 1, .8), 16)]
    for i in range(4):  # sliders
        x, k = -.35 + i * .19, (.6, .74, .66, .8)[i]
        main += [box((.03, .22, .012), desk(x, .7, .012), INK, "matte", 0, (.4, 0, 0)),
                 box((.1, .05, .05), desk(x, k, .03), BRASS, "metal", .012, (.4, 0, 0))]
    main += [
        cyl(.17, .08, (.45, -.05, .48), BRASS, "metal", SIDE, .02), cyl(.09, .18, (.5, -.05, .48), STEEL, "metal", SIDE, .02, 18),
        tube([(.55, -.05, .48), (.57, -.13, .8), (.58, -.2, 1.1)], [.05, .042, .036], STEEL, "metal"),
        ball(.115, (.58, -.22, 1.17), ORANGE, "gloss", seg=20), cyl(.055, .05, (.58, -.19, 1.06), BRASS, "metal", (.25, 0, 0), steps=14),
        cyl(.075, .05, (-.38, .25, 1.21), BRASS, "metal", steps=16), ball(.065, (-.38, .25, 1.24), ORANGE, "glow", (1, 1, 1.2), 16),
    ]
    piv = (-.24, .055, .93)
    return {"back": back, "main": main, "spin_y_gear": (gear(.23, 12, .07, piv, BRASS), piv),
            "token": gear(.19, 8, .13, (0, 0, .183), WOOD_L, "matte", 4, (0, math.pi / 8, 0), .014, .045) + [cyl(.028, .2, (0, 0, .183), ORANGE, "gloss", FRONT, steps=12)]}
