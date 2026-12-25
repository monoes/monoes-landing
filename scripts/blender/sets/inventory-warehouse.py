from kit import *

CARD, CARD_L, CARD_D, TAPE = lin("#bd8850"), lin("#d3a269"), lin("#a4713f"), lin("#ecd9b0")
YELLOW, RUBBER = lin("#f0b429"), lin("#2b2b2e")


def group(parts, loc=(0, 0, 0), rot=(0, 0, 0)):
    return [place(p, loc, rot) for p in parts]


def ring(R, r, loc, color, material="metal", rot=(0, 0, 0), steps=24, seg=6):
    return lathe([(R + r * math.cos(a), r * math.sin(a)) for a in (math.tau * k / seg for k in range(seg + 1))], loc, color, material, rot, steps)


def carton(w, d, h, loc, color=CARD, tape=TAPE, rot=0, label=None):
    """Cardboard box: a seam of tape over the top that folds down the front, and a blank label."""
    t = min(w, h) * .2
    parts = [box((w, d, h), (0, 0, h / 2), color, "matte", min(.022, h * .08)),
             box((t, d + .012, h * .32), (0, 0, h * .84 + .006), tape, "gloss", .004, segs=1),
             *[box((w * .46, .008, .012), (s * w * .245, -d / 2 - .001, h - .035), CARD_D, "matte", 0) for s in (-1, 1)]]
    if label:
        parts.append(box((w * .3, .01, h * .24), (w * .24, -d / 2 - .003, h * .26), label, "matte", 0))
    return group(parts, loc, (0, 0, rot))


def racking():
    W, D, H = 1.86, .66, 2.12
    levels = (.2, .88, 1.52)
    parts = [box((.085, .085, H), (sx * (W / 2 - .04), sy * (D / 2 - .04), H / 2), WOOD_D, "gloss", .016, segs=1) for sx in (-1, 1) for sy in (-1, 1)]
    for z in levels:
        parts += [box((W + .02, .05, .1), (0, sy * (D / 2 + .01), z - .05), ORANGE, "gloss", .014, segs=1) for sy in (-1, 1)]
        parts += [box((W - .1, D / 4 - .02, .035), (0, -D / 2 + D / 8 + k * D / 4, z + .005), WOOD_L, "matte", .008, segs=1) for k in range(4)]
    # side ladders and a cross brace at the back
    for s in (-1, 1):
        parts += [box((.045, D - .1, .05), (s * (W / 2 - .04), 0, z), WOOD_D, "gloss", .01, segs=1) for z in (.5, 1.2, 1.98)]
        parts.append(tube([(-s * (W / 2 - .06), D / 2 + .02, .15), (s * (W / 2 - .06), D / 2 + .02, 2.05)], .018, STEEL, "metal", 6))
    a, b, c = (z + .025 for z in levels)
    parts += carton(.62, .5, .5, (-.52, -.02, a), CARD, rot=.03, label=IVORY)
    parts += carton(.44, .46, .36, (.06, -.03, a), CARD_L, ORANGE, -.05)
    parts += carton(.46, .48, .52, (.58, -.02, a), CARD_D, rot=.04, label=IVORY)
    parts += carton(.4, .44, .3, (-.62, -.02, b), CARD_L, TEAL, .04)
    parts += carton(.7, .48, .42, (-.03, -.02, b), CARD, rot=-.02, label=IVORY)
    parts += carton(.38, .44, .28, (.62, -.03, b), CARD_L, rot=.06)
    parts += carton(.3, .34, .2, (.61, -.03, b + .282), CARD_D, ORANGE, -.1)
    parts += carton(.5, .46, .44, (-.55, -.02, c), CARD_D, rot=-.04, label=IVORY)
    parts += carton(.42, .44, .3, (.0, -.02, c), CARD, ORANGE, .05)
    parts += carton(.5, .46, .5, (.56, -.02, c), CARD_L, TEAL, -.03)
    return parts


def ladder():
    """Short folding step ladder, treads towards the viewer."""
    front = lambda s, z: (s * (.34 - z * .09), -.36 + z * .28, z)
    back = lambda s, z: (s * (.32 - z * .08), .42 - z * .30, z)
    parts = []
    for s in (-1, 1):
        parts += [tube([front(s, .03), front(s, 1.32)], .04, WOOD_L, "gloss", 8), tube([back(s, .03), back(s, 1.3)], .032, WOOD, "gloss", 8),
                  *[cyl(.055, .05, (f(s, .025)), RUBBER, "matte", steps=10) for f in (front, back)],
                  tube([front(s, .62), back(s, .62)], .012, BRASS, "metal", 6)]
    for z in (.3, .62, .94):
        parts.append(box((2 * front(1, z)[0] + .02, .17, .05), (0, front(1, z)[1] + .03, z), WOOD_L, "gloss", .015))
    parts += [box((.58, .34, .06), (0, .0, 1.35), ORANGE, "gloss", .022), tube([back(-1, .4), back(1, .4)], .022, WOOD, "gloss", 6)]
    return parts


def pallet(w, d, h):
    return [*[box((w, d / 5 - .03, h * .28), (0, -d / 2 + d / 10 + k * d / 5, h * .86), WOOD_L, "matte", .008, segs=1) for k in range(5)],
            *[box((w * .13, d - .02, h * .74), (x * w * .42, 0, h * .37), WOOD, "matte", .01, segs=1) for x in (-1, 0, 1)]]


def forklift():
    """Side-on along x, forks towards -x."""
    dark = lin("#3a3d42")
    parts = [
        prism([(-.2, .13), (.54, .13), (.58, .3), (.56, .58), (.50, .64), (.27, .64), (.21, .36), (.0, .36), (-.06, .60), (-.2, .60)], .5, (0, 0, 0), YELLOW, "gloss", .04),
        box((.05, .42, .12), (.575, 0, .24), dark, "gloss", .02),
        *[box((.14, .012, .025), (.42, -.254, .5 - k * .05), dark, "matte", .004, segs=1) for k in range(3)],
        # seat, dash and wheel
        box((.24, .34, .09), (.15, 0, .45), RUBBER, "gloss", .035),
        box((.08, .34, .3), (.27, 0, .62), RUBBER, "gloss", .035, (0, .15, 0)),
        tube([(-.1, 0, .56), (-.02, 0, .74)], .02, dark, "metal", 8),
        ring(.1, .018, (-.015, 0, .745), RUBBER, "gloss", (0, .55, 0), 18),
        # roof
        box((.60, .5, .045), (.13, 0, 1.18), YELLOW, "gloss", .02),
        ball(.045, (.3, 0, 1.23), ORANGE, "glow", seg=12), cyl(.055, .025, (.3, 0, 1.208), dark, "gloss", steps=14),
    ]
    for s in (-1, 1):
        y = s * .215
        parts += [tube([(-.15, y, .58), (-.10, y, 1.17)], .023, dark, "gloss", 8), tube([(.44, y, .62), (.38, y, 1.17)], .023, dark, "gloss", 8),
                  # mast rail and fork
                  box((.06, .05, 1.08), (-.27, s * .15, .6), dark, "metal", .012, segs=1),
                  box((.035, .07, .34), (-.325, s * .11, .34), STEEL, "metal", .008, segs=1),
                  box((.36, .07, .028), (-.49, s * .11, .185), STEEL, "metal", .008, segs=1),
                  ball(.04, (-.215, s * .19, .53), IVORY, "glow", seg=10)]
        for x, r in ((-.09, .155), (.40, .135)):
            parts += [lathe([(0, -.055), (r * .55, -.055), (r * .6, -.065), (r * .9, -.065), (r, -.045), (r, .045), (r * .9, .065), (r * .6, .065), (r * .55, .055), (0, .055)],
                            (x, s * .265, r), RUBBER, "matte", (math.pi / 2, 0, 0), 22),
                      cyl(r * .55, .125, (x, s * .265, r), IVORY, "gloss", (math.pi / 2, 0, 0), .012, 16),
                      cyl(r * .2, .145, (x, s * .265, r), ORANGE, "gloss", (math.pi / 2, 0, 0), .008, 10)]
    parts += [box((.05, .34, .05), (-.27, 0, z), dark, "metal", .012, segs=1) for z in (.12, .72, 1.12)]
    parts += [box((.03, .36, .05), (-.318, 0, z), STEEL, "metal", .008, segs=1) for z in (.28, .47)]
    parts += [tube([(-.27, 0, .46), (-.27, 0, 1.1)], .016, BRASS, "metal", 6)]
    parts += group(pallet(.3, .38, .06), (-.505, 0, .2)) + carton(.28, .32, .26, (-.505, 0, .262), CARD_L, ORANGE)
    # give the lone box a second tape run so it reads from the side
    return parts


def build():
    back = group(racking(), (-1.55, 1.72, 0), (0, 0, .05))
    back += group(ladder(), (1.02, 1.5, 0), (0, 0, -.12))
    back += group(pallet(1.0, .8, .13), (1.98, 1.68, 0), (0, 0, -.08))
    for args in ((.46, .6, .44, (1.74, 1.7, .132), CARD, TAPE, -.06, IVORY), (.46, .56, .4, (2.23, 1.66, .132), CARD_L, ORANGE, -.12),
                 (.6, .54, .42, (1.98, 1.7, .575), CARD_D, TAPE, .06, IVORY), (.36, .36, .26, (1.95, 1.68, .998), CARD_L, TEAL, -.2)):
        back += carton(*args)
    main = group(forklift(), (.05, 0, 0), (0, 0, .5))
    token = carton(.34, .3, .26, (0, 0, 0), CARD_L, ORANGE)
    return {"back": back, "main": main, "token": token}
