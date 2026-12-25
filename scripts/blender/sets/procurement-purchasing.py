from kit import *

KRAFT, KRAFT_L, KRAFT_D, STRING = lin("#c08a52"), lin("#d6aa74"), lin("#a06f3e"), lin("#f0e2c4")


def group(parts, loc=(0, 0, 0), rot=(0, 0, 0)):
    return [place(p, loc, rot) for p in parts]


def ring(R, r, loc, color, material="metal", rot=(0, 0, 0), steps=28, seg=6):
    return lathe([(R + r * math.cos(a), r * math.sin(a)) for a in (math.tau * k / seg for k in range(seg + 1))], loc, color, material, rot, steps)


def parcel(w, d, h, loc, color=KRAFT, cord=STRING, seal=None, bow=True, rot=0):
    """Wrapped parcel tied both ways with cord. A wax seal on the front, or a bow on top."""
    t = max(.012, min(w, h) * .035)
    parts = [box((w, d, h), (0, 0, h / 2), color, "matte", min(.03, h * .1)),
             box((t * 1.7, d + t, h + t * .6), (0, 0, h / 2), cord, "cloth", t * .4, segs=1),
             box((w + t, t * 1.7, h + t * .6), (0, 0, h / 2), cord, "cloth", t * .4, segs=1)]
    if bow:
        L = min(w, d) * .3
        for s in (-1, 1):
            parts.append(tube([(0, 0, h + t), (s * L * .6, -L * .35, h + L * .45), (s * L * 1.1, -L * .1, h + L * .4), (s * L * .7, L * .2, h + L * .15), (0, 0, h + t)], t * .75, cord, "cloth", 6))
        parts.append(ball(t * 1.7, (0, 0, h + t), cord, "cloth", seg=8))
    if seal:
        r = min(w, h) * .17
        parts += [cyl(r, .03, (0, -d / 2 - .015, h * .52), seal, "gloss", (math.pi / 2, 0, 0), .012, 16),
                  ring(r * .62, .008, (0, -d / 2 - .03, h * .52), seal, "gloss", (math.pi / 2, 0, 0), 14, 4)]
    return group(parts, loc, (0, 0, rot))


def envelope(w, h, color, flap, seal):
    """Tall envelope standing upright, flap side towards the viewer."""
    return [box((w, .045, h), (0, 0, h / 2), color, "matte", .012, segs=1),
            prism([(-w / 2 + .012, h - .012), (w / 2 - .012, h - .012), (.03, h - w * .52), (-.03, h - w * .52)], .014, (0, -.027, 0), flap, "matte"),
            cyl(.055, .025, (0, -.042, h - w * .47), seal, "gloss", (math.pi / 2, 0, 0), .01, 14)]


def shelf():
    W, D, H = 1.8, .62, 1.86
    parts = [
        *[box((.08, D, H), (s * (W / 2 - .04), 0, H / 2), WOOD, "gloss", .02) for s in (-1, 1)],
        *[box((W - .1, D - .04, .07), (0, 0, z), WOOD, "gloss", .015) for z in (.12, .94)],
        box((W + .1, D + .06, .08), (0, 0, H), WOOD_D, "gloss", .025),
        box((W + .06, D + .04, .09), (0, 0, .045), WOOD_D, "gloss", .025),
        box((W - .1, .03, H - .1), (0, D / 2 - .03, H / 2), WOOD_D, "matte", .005, segs=1),
    ]
    lo, hi, top = .155, .975, 1.9
    parts += parcel(.62, .44, .5, (-.48, -.04, lo), KRAFT, STRING, ORANGE, False, .04)
    parts += parcel(.46, .4, .3, (.1, -.05, lo), KRAFT_L, ORANGE, None, False, -.05)
    parts += parcel(.34, .32, .24, (.1, -.05, lo + .305), TEAL, STRING, None, True, .15)
    parts += parcel(.42, .42, .62, (.58, -.04, lo), KRAFT_D, STRING, TEAL, False, -.03)
    parts += parcel(.4, .4, .58, (-.6, -.04, hi), KRAFT_L, TEAL, ORANGE, False, -.04)
    parts += parcel(.66, .42, .34, (.0, -.04, hi), KRAFT, STRING, None, False, .03)
    parts += parcel(.36, .3, .24, (-.06, -.04, hi + .345), IVORY, ORANGE, None, True, -.1)
    parts += parcel(.36, .38, .46, (.62, -.04, hi), ORANGE, STRING, None, True, .06)
    return parts


def stand():
    """Stepped letter rack: a back row of tall envelopes and a lower front row."""
    parts = [
        box((1.44, .74, .1), (0, 0, .05), WOOD_D, "gloss", .03),
        box((1.32, .07, .5), (0, -.32, .32), WOOD, "gloss", .025),
        box((1.32, .06, .8), (0, .02, .46), WOOD, "gloss", .025),
        box((1.32, .06, 1.1), (0, .32, .62), WOOD, "gloss", .025),
        *[box((.08, .7, .62), (s * .68, 0, .38), WOOD, "gloss", .025) for s in (-1, 1)],
        *[box((.08, .36, .96), (s * .68, .18, .56), WOOD, "gloss", .025) for s in (-1, 1)],
        box((.3, .03, .13), (0, -.37, .33), BRASS, "metal", .012),
        box((.22, .02, .07), (0, -.385, .33), IVORY, "matte", .005, segs=1),
    ]
    for x, h, c, f, s, r in ((-.42, 1.62, IVORY, CERAMIC, ORANGE, .03), (.02, 1.78, KRAFT_L, KRAFT, TEAL, -.02), (.44, 1.56, TEAL, lin("#276b65"), BRASS, .035)):
        parts += group(envelope(.42, h - .1, c, f, s), (x, .17, .1), (-.03, r, 0))
    for x, h, c, f, s, r in ((-.4, 1.02, ORANGE, lin("#a5370a"), IVORY, -.04), (.04, 1.12, IVORY, CERAMIC, BLUE, .03), (.45, 1.0, KRAFT_L, KRAFT, ORANGE, -.03)):
        parts += group(envelope(.4, h - .1, c, f, s), (x, -.15, .1), (-.03, r, 0))
    return parts


def build():
    back = group(shelf(), (-1.55, 1.75, 0), (0, 0, .06)) + group(stand(), (1.55, 1.7, 0), (0, 0, -.08))

    pivot = (0, 0, 1.13)
    main = [
        lathe([(0, 0), (.36, 0), (.39, .025), (.39, .07), (.35, .1), (.0, .1)], (0, 0, 0), WOOD_D, "gloss", steps=32),
        lathe([(0, .09), (.27, .09), (.28, .12), (.22, .15), (.1, .18), (.06, .24), (.05, .32), (.075, .37), (.075, .41), (.045, .45), (.035, .7), (.045, .92), (.07, .96), (.07, 1.0), (.045, 1.03), (0, 1.04)],
              (0, .0, 0), BRASS, "metal", steps=24),
        *[box((.035, .025, .2), (0, s * .05, 1.1), BRASS, "metal", .01) for s in (-1, 1)],
        # graduated dial behind the pointer
        lathe([(0, 0), (.13, 0), (.14, .01), (.13, .02), (0, .02)], (0, -.03, .8), IVORY, "gloss", (math.pi / 2, 0, 0), 24),
        ring(.135, .016, (0, -.045, .8), BRASS, "metal", (math.pi / 2, 0, 0), 24),
        *[box((.01, .008, .03), (.1 * math.sin(a), -.054, .8 - .1 * math.cos(a)), INK, "matte", 0, (0, a, 0)) for a in (-1.1, -.55, 0, .55, 1.1)],
    ]
    # beam at rest dips to the parcel's side, pans hang plumb
    dip, arm, drop = math.radians(7), .42, .52
    p = Vector(pivot)
    at = lambda x, z=0: (p.x + x * math.cos(dip) + z * math.sin(dip), 0, p.z + x * math.sin(dip) + z * math.cos(dip))
    beam = [
        tube([at(x, .05 * (1 - (x / arm) ** 2)) for x in (-arm, -.32, -.2, -.1, 0, .1, .2, .32, arm)], [.024, .028, .034, .042, .05, .042, .034, .028, .024], BRASS, "metal", 10),
        cyl(.05, .17, pivot, BRASS, "metal", (math.pi / 2, 0, 0), .015, 16),
        ball(.045, at(0, .14), BRASS, "metal", seg=12), tube([at(0, .04), at(0, .12)], .02, BRASS, "metal", 8),
        tube([Vector(at(0, 0)) + Vector((0, -.075, 0)), Vector(at(0, -.38)) + Vector((0, -.075, 0))], [.02, .008], ORANGE, "gloss", 6),
    ]
    for s in (-1, 1):
        e = Vector(at(s * arm))
        z = e.z - drop
        beam += [ball(.036, e, BRASS, "metal", seg=10),
                 lathe([(0, .0), (.1, .008), (.18, .035), (.215, .075), (.225, .085), (.212, .092), (.17, .055), (.09, .028), (0, .022)], (e.x, 0, z), BRASS, "metal", steps=28)]
        for k in range(3):
            a = math.radians(90 + 120 * k)
            beam.append(tube([(e.x, 0, e.z - .02), (e.x + .212 * math.cos(a), .212 * math.sin(a), z + .085)], .008, BRASS, "metal", 5))
        if s < 0:
            beam += parcel(.23, .2, .19, (e.x, 0, z + .03), KRAFT_L, ORANGE, None, True, .3)
        else:
            for x, y, r, h in ((-.06, .03, .065, .15), (.075, -.01, .05, .11), (-.01, -.09, .038, .08)):
                beam.append(lathe([(0, 0), (r, 0), (r, h * .7), (r * .4, h * .78), (r * .4, h * .85), (r * .6, h * .95), (r * .4, h * 1.1), (0, h * 1.12)], (e.x + x, y, z + .035), STEEL, "metal", steps=14))
    return {"back": back, "main": main, "spin_y_beam": (beam, pivot), "token": parcel(.34, .3, .24, (0, 0, .004), KRAFT_L, ORANGE)}
