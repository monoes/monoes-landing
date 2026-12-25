from kit import *
from _shapes import *

mat("glass").node_tree.nodes["Principled BSDF"].inputs["Alpha"].default_value = .14  # the site swaps in its own glass


def block(x, y, z, s, color, rot=0.0):
    """Toy cube with a paler inset face."""
    return move([box((s, s, s), (0, 0, 0), color, "gloss", .045),
                 cyl(s * .27, .02, (0, -s / 2, 0), IVORY if color == ORANGE else WOOD_L, "matte", FRONT, .004, 20)], (x, y, z), (0, 0, rot))


def build():
    back = []
    # inspection rail: three equal blocks and the odd one out
    for z, n in ((.3, 0), (1.12, 1)):
        back += [box((2.05, .56, .09), (-1.55, 1.7, z), WOOD_D, "gloss", .03),
                 box((2.05, .06, .1), (-1.55, 1.42, z + .05), BRASS, "metal", .02)]
    for x in (-2.5, -.6):
        for y in (1.5, 1.92):
            back += [box((.09, .09, 1.5), (x, y, .75), WOOD, "gloss", .025), ball(.065, (x, y, 1.53), BRASS, "metal", seg=12)]
    s = .4
    for i, x in enumerate((-2.2, -1.77, -1.34, -.88)):
        back += block(x, 1.7, .345 + s / 2, s, WOOD_L)
        back += block(-1.33, 1.77, 1.165 + .25, .5, ORANGE, .2) if i == 2 else block(x - (.06 if i < 2 else -.04), 1.7, 1.165 + s / 2, s, WOOD_L)

    # calliper leaning on a tower of blocks, measuring one of them
    back += block(1.86, 2.0, .3, .6, WOOD_L) + block(1.92, 2.02, .85, .5, TEAL, .15) + block(1.98, 2.03, 1.29, .38, WOOD_L, -.15)
    cal = [
        box((.17, .07, 1.95), (0, 0, .975), STEEL, "metal", .02),
        *[box((.09 if i % 2 else .13, .012, .014), (.02 if i % 2 else 0, -.038, .15 + i * .085), INK, "matte", 0) for i in range(11)],
        prism([(.085, 1.96), (-.34, 1.96), (-.64, 1.84), (-.64, 1.76), (.085, 1.76)], .1, (0, 0, 0), STEEL, "metal", .02),
        prism([(.15, 1.0), (.15, 1.28), (-.64, 1.28), (-.64, 1.2), (-.34, 1.08), (-.15, 1.08), (-.15, 1.0)], .13, (0, 0, 0), BRASS, "metal", .02),
        cyl(.055, .08, (.17, 0, 1.14), BRASS, "metal", SIDE, steps=14),
        cyl(.05, .05, (0, -.08, 1.14), ORANGE, "gloss", FRONT, steps=14),
        *block(-.36, 0, 1.52, .48, WOOD_L),
    ]
    back += move(cal, (1.5, 1.58, .02), (-.07, .12, 0))

    # the magnifying glass on its stand, looking at a toy car
    main = [cyl(.58, .08, (0, 0, .04), WOOD_D, "gloss", b=.025, steps=40), cyl(.42, .16, (0, .1, .14), IVORY, "matte", b=.025, steps=36)]
    side = [(-.34, .1), (.34, .1), (.35, .2), (.3, .25), (.18, .27), (.1, .4), (-.16, .4), (-.24, .27), (-.34, .24)]
    car = [prism(side, .3, (0, 0, .04), ORANGE, "gloss", .035),
           *[box((.12, .32, .085), (x, 0, .365), IVORY, "matte", .02) for x in (-.1, .035)]]
    for x in (-.2, .2):
        for y in (-.16, .16):
            car += [cyl(.095, .07, (x, y, .1), WOOD_D, "gloss", FRONT, .02, 20), cyl(.04, .09, (x, y, .1), BRASS, "metal", FRONT, .008, 12)]
    main += move(car, (0, .1, .215), (0, 0, .25))
    ring = [plate(circle(.47, 40), circle(.4, 40), .1, (0, 0, 0), BRASS, "metal", .022, segs=2),
            ball(.41, (0, 0, 0), (.9, .95, 1), "glass", (1, .12, 1), 28),
            cyl(.06, .12, (.52, 0, 0), BRASS, "metal", SIDE, steps=18),
            lathe([(0, 0), (.045, 0), (.05, .06), (.075, .14), (.08, .3), (.065, .42), (.03, .46), (0, .46)], (.57, 0, 0), WOOD, "gloss", SIDE, 20)]
    move(ring, rot=(0, -.85, 0))
    move(ring, (0, -.36, .64), (-.2, 0, 0))
    main += ring + [
        tube([(-.49, 0, .06), (-.52, -.04, .3), (-.52, -.2, .56), (-.47, -.35, .64)], [.045, .038, .036, .036], BRASS, "metal"),
        cyl(.085, .06, (-.485, 0, .1), BRASS, "metal", steps=18), ball(.065, (-.49, -.36, .64), ORANGE, "gloss", seg=14)]
    return {"back": back, "main": main, "token": block(0, 0, .17, .34, WOOD_L)}
