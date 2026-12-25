from kit import *
from _shapes import *

RED = lin("#a92f1c")


def arch(w, h):
    """Round-topped outline, dense enough to carry a round hole."""
    r, s = w / 2, h - w / 2
    pts = [(-r + w * k / 10, 0) for k in range(10)] + [(r, s * k / 7) for k in range(7)]
    pts += [(r * math.cos(math.pi * k / 24), s + r * math.sin(math.pi * k / 24)) for k in range(25)]
    return pts + [(-r, s * (1 - k / 7)) for k in range(1, 7)]


def build():
    # red toolbox
    tx, ty = -1.55, 1.7
    back = [
        box((1.75, .8, .62), (tx, ty, .35), RED, "gloss", .06),
        box((1.8, .85, .08), (tx, ty, .66), lin("#7d2113"), "gloss", .03),
        prism([(-.4, 0), (.4, 0), (.26, .28), (-.26, .28)], 1.72, (tx, ty, .7), RED, "gloss", .05, (0, 0, math.pi / 2)),
        tube([(tx - .5, ty, .92), (tx - .5, ty, 1.18), (tx - .42, ty, 1.26), (tx + .42, ty, 1.26), (tx + .5, ty, 1.18), (tx + .5, ty, .92)], .045, STEEL, "metal"),
        cyl(.075, .56, (tx, ty, 1.26), WOOD, "gloss", SIDE, .025, 18),
        *[box((.2, .06, .26), (tx + x, ty - .42, .66), BRASS, "metal", .02) for x in (-.52, .52)],
        *[box((.12, .05, .07), (tx + x, ty - .46, .62), STEEL, "metal", .015) for x in (-.52, .52)],
        *[box((.16, .18, .06), (tx + sx * .74, ty + sy * .28, .03), INK, "matte", .015) for sx in (-1, 1) for sy in (-1, 1)],
        *[ball(.035, (tx + sx * .79, ty - .4, z), BRASS, "metal", seg=10) for sx in (-1, 1) for z in (.14, .54)],
        box((.62, .03, .2), (tx, ty - .405, .32), IVORY, "matte", .012),
    ]
    # oversized open-ended wrench leaning on a crate
    c = .78
    jaw = [(-.13, 0), (.13, 0), (.33, .2), (.37, .5), (.25, .72), (.13, .66), (.14, .36), (0, .27), (-.14, .36), (-.13, .66), (-.25, .72), (-.37, .5), (-.33, .2)]
    wrench = [
        prism([(x * c, 1.38 + z * c) for x, z in jaw], .13, (0, 0, 0), STEEL, "metal", .03),
        box((.2, .1, 1.2), (0, 0, .85), STEEL, "metal", .035), box((.09, .115, .82), (0, 0, .86), lin("#6d6f75"), "metal", .02),
        plate([(.24 * math.cos(math.tau * k / 24), .24 + .24 * math.sin(math.tau * k / 24)) for k in range(24)],
              [(.12 * math.cos(math.tau * (k - k % 4) / 24) * (1 - (k % 4) / 4) + .12 * math.cos(math.tau * (k - k % 4 + 4) / 24) * (k % 4) / 4,
                .24 + .12 * math.sin(math.tau * (k - k % 4) / 24) * (1 - (k % 4) / 4) + .12 * math.sin(math.tau * (k - k % 4 + 4) / 24) * (k % 4) / 4) for k in range(24)],
              .13, (0, 0, 0), STEEL, "metal", .025),
    ]
    back += move(wrench, (1.64, 1.62, .02), (-.16, -.2, 0))
    back += [box((.9, .5, .84), (1.95, 2.12, .42), WOOD, "matte", .03),
             *[box((.96, .56, .1), (1.95, 2.12, z), WOOD_L, "matte", .025) for z in (.12, .42, .72)]]
    # oil can
    ox, oy = .92, 1.4
    back += [
        lathe([(0, 0), (.27, 0), (.3, .04), (.3, .3), (.27, .36), (.12, .6), (.07, .66), (0, .66)], (ox, oy, 0), TEAL, "gloss", steps=28),
        cyl(.31, .05, (ox, oy, .06), BRASS, "metal", b=.015), cyl(.095, .08, (ox, oy, .66), BRASS, "metal", steps=18),
        tube([(ox, oy, .68), (ox - .06, oy, .84), (ox - .22, oy, 1.06), (ox - .4, oy, 1.2)], [.045, .036, .026, .017], BRASS, "metal", 10),
        tube([(ox + .26, oy, .3), (ox + .42, oy, .34), (ox + .46, oy, .5), (ox + .34, oy, .62), (ox + .1, oy, .58)], .032, BRASS, "metal", 10),
    ]

    # mantel clock with its glass door open, wheels showing
    case = arch(.92, 1.14)
    cz = .7
    hole = lambda r: [(r * (x / math.hypot(x, z - cz)), cz + r * (z - cz) / math.hypot(x, z - cz)) for x, z in case]
    main = [
        box((1.14, .56, .1), (0, .08, .05), WOOD_D, "gloss", .03), box((1.04, .5, .06), (0, .08, .12), BRASS, "metal", .02),
        prism(case, .1, (0, .27, .14), WOOD_D, "gloss", .02),
        plate(case, hole(.375), .34, (0, .07, .14), WOOD, "gloss", .025),
        plate(circle(.4, 40), circle(.345, 40), .05, (0, -.11, .14 + cz), BRASS, "metal", .012),
        cyl(.375, .02, (0, .215, .14 + cz), lin("#3a2517"), "matte", FRONT, .004, 36),
        box((.5, .03, .1), (0, -.11, .26), BRASS, "metal", .012),
        ball(.07, (0, .08, 1.33), BRASS, "metal", seg=16), cyl(.1, .05, (0, .08, 1.275), BRASS, "metal", steps=18),
    ]
    z0 = .14 + cz
    # hour marks on the brass bezel, hands in front of the wheels
    main += [box((.022 if k % 3 else .036, .02, .05), (.371 * math.sin(math.tau * k / 12), -.137, z0 + .371 * math.cos(math.tau * k / 12)), INK, "matte", 0, (0, math.tau * k / 12, 0)) for k in range(12)]
    main += [box((.036, .02, .2), (-.075, -.13, z0 + .062), IVORY, "gloss", .008, (0, -.88, 0)), box((.028, .02, .29), (.09, -.15, z0 + .1), IVORY, "gloss", .008, (0, .75, 0)),
             cyl(.035, .3, (0, -.02, z0), ORANGE, "gloss", FRONT, .01, 14)]
    # door on the left, swung wide
    door = [plate(circle(.4, 36, .4), circle(.335, 36, .4), .05, (0, 0, 0), BRASS, "metal", .012), ball(.34, (.4, 0, 0), (.9, .95, 1), "glass", (1, .05, 1), 24),
            ball(.035, (.79, -.03, 0), ORANGE, "gloss", seg=10)]
    main += move(door, (-.42, -.13, z0), (0, 0, -1.95)) + [cyl(.03, .16, (-.43, -.12, z0), BRASS, "metal", steps=12)]
    a, b, d = (-.13, .1, z0 - .1), (.15, .02, z0 - .13), (.07, .14, z0 + .17)
    main += [cyl(.03, .21 - y, (x, (.21 + y) / 2, z), STEEL, "metal", FRONT, .006, 10) for x, y, z in (a, b, d)]
    return {
        "back": back, "main": main,
        "spin_y_wheel_a": (gear(.21, 14, .05, a, BRASS, tooth=.035), a),
        "spin_y_wheel_b": (gear(.16, 11, .05, b, GOLD, tooth=.032), b),
        "spin_y_wheel_c": (gear(.15, 10, .04, d, lin("#b5733a"), tooth=.03), d),
        "token": gear(.19, 8, .12, (0, 0, .183), BRASS, "metal", 4, (0, math.pi / 8, 0), .014, .045),
    }
