from kit import *

KRAFT, KRAFT_D, SKY = lin("#c4935a"), lin("#a87642"), lin("#bcd9d6")


def parcel(w, d, h, loc, turn=0.0, tape=ORANGE, label=True, color=KRAFT, t=.18):
    """A closed carton standing on loc, taped over the top and down the front."""
    tw = w * t
    parts = [box((w, d, h), (0, 0, h/2), color, "matte", .02), box((tw, d + .006, .008), (0, 0, h), tape, "gloss", .002, segs=1),
             *[box((tw, .008, h * .32), (0, s * d/2, h * .84), tape, "gloss", .002, segs=1) for s in (-1, 1)]]
    if label:
        parts += [box((w * .32, .008, h * .3), (w * .27, -d/2, h * .32), IVORY, "matte", .002, segs=1),
                  *[box((w * f, .006, h * .03), (w * .27, -d/2 - .004, h * (.38 - .07 * i)), INK, "matte", 0) for i, f in enumerate((.22, .22, .14))]]
    return [place(p, loc, (0, 0, turn)) for p in parts]


def shop():
    """Shop window, built flat in XZ with z=0 at the bottom of the screen; the caller leans it back."""
    w, h = 1.62, 1.12
    parts = [box((w + .14, .06, h + .14), (0, 0, h/2), STEEL, "metal", .03), box((w, .02, h), (0, -.03, h/2), SKY, "screen", .008),
             box((w, .02, .2), (0, -.036, .1), lin("#e6c79a"), "screen", .004)]
    n = 8
    sw = w / n
    for i in range(n):
        col, px = ORANGE if i % 2 == 0 else IVORY, (i - (n - 1) / 2) * sw
        parts.append(box((sw, .2, .22), (px, -.09, h - .09), col, "matte", .012, (-.55, 0, 0), 1))
        parts.append(prism([(-sw/2, .04), *[(-sw/2 * math.cos(a), -.03 - sw/2 * math.sin(a)) for a in (math.pi * k / 8 for k in range(9))], (sw/2, .04)], .04, (px, -.2, h - .24), col, "matte", .008))
    # window frame with a shelf of goods, and a door
    fx = -.24
    parts += [box((1.0, .03, .62), (fx, -.045, .40), IVORY, "screen", .01)]
    parts += [box((1.06, .05, .045), (fx, -.06, z), WOOD, "gloss", .01) for z in (.1, .42)] + [box((.045, .05, .64), (fx + s * .51, -.06, .4), WOOD, "gloss", .01) for s in (-1, 1)]
    q = -.085
    parts += [lathe([(0, 0), (.05, 0), (.085, .06), (.08, .12), (.035, .17), (.045, .2), (0, .2)], (fx - .33, q, .12), TEAL, "gloss", steps=18),
              box((.19, .06, .15), (fx, q, .2), BLUE, "gloss", .015), tube([(fx - .05, q, .27), (fx - .04, q, .33), (fx + .04, q, .33), (fx + .05, q, .27)], .01, BLUE, "gloss", 6),
              ball(.075, (fx + .32, q, .195), ORANGE, "gloss", (1, .7, 1), 16),
              ball(.07, (fx - .32, q, .515), GOLD, "gloss", (1, .7, 1), 16),
              cyl(.055, .13, (fx, q, .51), ORANGE, "gloss", steps=16), box((.15, .06, .11), (fx + .32, q, .5), TEAL, "gloss", .015)]
    parts += [box((.36, .05, .72), (.56, -.05, .4), TEAL, "gloss", .015), box((.24, .03, .34), (.56, -.075, .54), SKY, "screen", .01), ball(.025, (.44, -.09, .3), BRASS, "metal", seg=10)]
    return parts


def build():
    lx, ly = -1.6, 1.98
    back = [box((1.82, 1.02, .08), (lx, 1.46, .05), STEEL, "metal", .03), box((1.56, .5, .012), (lx, 1.62, .092), INK, "matte", .004),
            box((.5, .26, .01), (lx, 1.15, .092), lin("#b9b6ae"), "gloss", .004)]
    back += [box((.128, .1, .03), (lx - .68 + c * .151, 1.44 + r * .12, .105), IVORY if (r, c) != (0, 9) else ORANGE, "gloss", .008, segs=1) for r in range(4) for c in range(10)]
    back += [place(p, (lx, ly, .16), (-.16, 0, 0)) for p in shop()]
    back += [cyl(.045, 1.3, (lx, ly - .01, .1), INK, "metal", (0, math.pi / 2, 0), steps=14)]
    back += parcel(1.15, .85, .72, (1.47, 1.82, 0), .06) + parcel(.85, .66, .5, (1.36, 1.87, .72), -.12, TEAL, color=lin("#cfa26c")) + parcel(.5, .42, .34, (1.43, 1.84, 1.22), .25, BLUE)
    back += parcel(.42, .4, .36, (2.33, 1.32, 0), -.2, GOLD, color=KRAFT_D)

    # packing table
    main = [box((1.24, .78, .07), (0, 0, .58), WOOD, "gloss", .025), box((1.08, .6, .04), (0, 0, .17), WOOD_L, "matte", .012),
            *[box((.08, .08, .56), (sx * .54, sy * .31, .28), WOOD_D, "gloss", .018) for sx in (-1, 1) for sy in (-1, 1)],
            *[box((1.04, .04, .09), (0, sy * .33, .5), WOOD_D, "gloss", .01) for sy in (-1, 1)]]
    # flat cartons and a kraft paper roll on the lower shelf
    main += [box((.5, .46, .035), (-.24, 0, .21 + i * .038), KRAFT if i % 2 else KRAFT_D, "matte", .008, (0, 0, .05 * math.sin(i * 2)), 1) for i in range(4)]
    main += [cyl(.09, .4, (.26, -.05, .28), lin("#d9b98a"), "matte", (0, math.pi / 2, 0), .01, 20), cyl(.035, .42, (.26, -.05, .28), WOOD_D, "matte", (0, math.pi / 2, 0), .005, 12)]
    # open carton, something nice inside
    cx, cy, w, d, h, z0 = -.28, .03, .5, .42, .3, .615
    main += [box((w, d, .02), (cx, cy, z0 + .01), KRAFT_D, "matte", 0), *[box((w, .022, h), (cx, cy + s * d/2, z0 + h/2), KRAFT, "matte", .006) for s in (-1, 1)],
             *[box((.022, d, h), (cx + s * w/2, cy, z0 + h/2), KRAFT, "matte", .006) for s in (-1, 1)],
             box((w, .02, .17), (cx, cy - d/2 - .055, z0 + h - .06), lin("#d6a970"), "matte", .006, (-.7, 0, 0)), box((w, .02, .19), (cx, cy + d/2 + .04, z0 + h + .08), lin("#d6a970"), "matte", .006, (-.45, 0, 0)),
             *[box((.17, d, .02), (cx + s * (w/2 + .065), cy, z0 + h + .045), lin("#d6a970"), "matte", .006, (0, -s * .6, 0)) for s in (-1, 1)]]
    main += [box((.12, .12, .1), (cx - .16 + i * .08, cy + .08 * math.sin(i * 2.2), z0 + h - .06), IVORY, "cloth", .012, (.5 + i, .4 * i, .8), 1) for i in range(5)]
    main += [lathe([(0, 0), (.09, 0), (.13, .08), (.125, .17), (.05, .25), (.07, .29), (.055, .29), (.03, .25), (0, .25)], (cx, cy + .02, z0 + .16), TEAL, "gloss", steps=22)]
    # tape dispenser and its roll
    rx, ry, rz, R = .34, .06, .90, .215
    cheek = [(-.31, 0), (.2, 0), (.2, .1), (.07, .32), (-.02, .32), (-.13, .13), (-.31, .13)]
    main += [prism(cheek, .035, (rx + s * .125, ry, .615), BLUE, "gloss", .012, (0, 0, math.pi / 2)) for s in (-1, 1)]
    main += [box((.26, .5, .05), (rx, ry - .055, .64), BLUE, "gloss", .012), box((.25, .04, .12), (rx, ry - .3, .70), BLUE, "gloss", .012), box((.25, .015, .05), (rx, ry - .325, .765), STEEL, "metal", .003, segs=1),
             cyl(.03, .33, (rx, ry, rz), STEEL, "metal", (0, math.pi / 2, 0), .008, 14)]
    main += [tube([(rx, ry - R + .01, rz - .02), (rx, ry - .3, .775), (rx, ry - .345, .73)], .012, lin("#e07a3a"), "gloss", 6)]
    q = (0, math.pi / 2, 0)
    roll = [lathe([(.11, -.085), (R, -.085), (R, .085), (.11, .085), (.11, -.085)], (rx, ry, rz), ORANGE, "gloss", q, 36),
            lathe([(.045, -.09), (.115, -.09), (.115, .09), (.045, .09), (.045, -.09)], (rx, ry, rz), KRAFT, "matte", q, 28)]
    for k in range(3):  # marks that let the turning show
        a = k * math.tau / 3
        roll.append(box((.172, .03, .006), (rx, ry + R * math.cos(a), rz + R * math.sin(a)), GOLD, "gloss", .002, (a - math.pi / 2, 0, 0), 1))
        roll.append(box((.188, .02, .05), (rx, ry + .08 * math.cos(a), rz + .08 * math.sin(a)), WOOD_D, "matte", .004, (a - math.pi / 2, 0, 0), 1))
    token = parcel(.36, .3, .26, (0, 0, 0), t=.2)
    return {"back": back, "main": main, "spin_x_roll": (roll, (rx, ry, rz)), "token": token}
