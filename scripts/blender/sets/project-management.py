from kit import *
from _shapes import *

PINK = lin("#d98d6b")


def build():
    # kanban board on two feet
    bx, by, t = -1.55, 1.75, (-.08, 0, 0)
    board = [box((1.86, .08, 1.42), (0, 0, 0), WOOD_L, "matte", .02)]
    board += [box((2.0, .14, .1), (0, 0, z), WOOD, "gloss", .03) for z in (-.72, .72)] + [box((.1, .14, 1.5), (x, 0, 0), WOOD, "gloss", .03) for x in (-.95, .95)]
    board += [box((.025, .03, 1.3), (x, -.045, 0), WOOD_D, "matte", .006) for x in (-.31, .31)]
    board += [box((.5, .03, .11), (x, -.05, .57), c, "gloss", .015) for x, c in ((-.62, BLUE), (0, GOLD), (.62, TEAL))]
    cards = [(-.62, .33, ORANGE, .04), (-.62, .0, IVORY, -.03), (-.62, -.33, GOLD, .02), (0, .33, IVORY, -.05), (.02, -.0, TEAL, .05), (.62, .33, PINK, .03)]
    for x, z, c, r in cards:
        board += [box((.46, .035, .27), (x, -.06, z), c, "matte", .014, (0, r, 0)), ball(.032, (x, -.09, z + .09), BRASS if c != GOLD else ORANGE, "gloss", seg=10)]
    back = move(board, (bx, by, 1.27), t)
    # the card on its way to the last column
    back += move([box((.46, .035, .27), (.44, -.1, -.33), BLUE, "matte", .014, (0, .22, 0)), ball(.032, (.46, -.13, -.24), BRASS, "gloss", seg=10)], (bx, by, 1.27), t)
    for x in (-.78, .78):
        back += [tube([(bx + x, by - .06, .6), (bx + x, by - .32, .05)], .045, WOOD, "gloss", 10), tube([(bx + x, by - .02, .6), (bx + x, by + .34, .05)], .045, WOOD, "gloss", 10),
                 ball(.06, (bx + x, by - .32, .055), BRASS, "metal", seg=12), ball(.06, (bx + x, by + .34, .055), BRASS, "metal", seg=12)]
    # milestones: rising steps with a flag at the top
    for i, (h, c) in enumerate(((.3, GOLD), (.62, TEAL), (.94, BLUE), (1.26, ORANGE))):
        x = .86 + i * .46
        back += [box((.45, .6, h), (x, 1.75, h / 2), c, "gloss", .04), box((.36, .5, .03), (x, 1.75, h + .005), IVORY, "matte", .01)]
    fx = .86 + 3 * .46
    back += [cyl(.09, .05, (fx - .08, 1.75, 1.3), BRASS, "metal", steps=16), cyl(.024, .92, (fx - .08, 1.75, 1.75), BRASS, "metal", steps=10), ball(.045, (fx - .08, 1.75, 2.23), BRASS, "metal", seg=12)]
    n = 8  # waving cloth
    flag = [(k / n * .46, .055 * math.sin(k * .85)) for k in range(n + 1)]
    back.append(prism([(x, y + .014) for x, y in flag] + [(x, y - .014) for x, y in reversed(flag)], .3, (0, 0, 0), IVORY, "cloth", .004, FRONT))
    move(back[-1:], (fx - .5, 1.75, 2.02))

    # brass stopwatch in a walnut cradle
    c, r = (0, 0, .66), .46
    main = [
        box((1.0, .42, .13), (0, 0, .125), WOOD_D, "gloss", .035), box((1.08, .5, .06), (0, 0, .03), BRASS, "metal", .02),
        *[cyl(.075, .34, (x, 0, .262), WOOD, "gloss", FRONT, .02, 20) for x in (-.36, .36)], *[cyl(.035, .37, (x, 0, .262), BRASS, "metal", FRONT, .01, 12) for x in (-.36, .36)],
        lathe([(0, -.13), (r * .8, -.13), (r * .97, -.09), (r, -.02), (r, .05), (r * .97, .1), (r * .9, .125), (r * .84, .11), (r * .83, .07), (0, .07)], c, BRASS, "metal", FRONT, 44),
        cyl(r * .835, .02, (0, -.07, c[2]), IVORY, "matte", FRONT, .004, 40),
        *[box((.028 if k % 3 == 0 else .014, .012, .085 if k % 3 == 0 else .05), ((.335) * math.sin(math.tau * k / 24), -.083, c[2] + .335 * math.cos(math.tau * k / 24)), INK, "matte", 0, (0, math.tau * k / 24, 0)) for k in range(24)],
        plate(circle(.1, 24), circle(.085, 24), .012, (0, -.084, c[2] - .16), TEAL, "matte"),
        box((.012, .012, .08), (.015, -.09, c[2] - .135), TEAL, "matte", 0, (0, .4, 0)),
        # crown, bow and pushers
        cyl(.07, .12, (0, 0, 1.15), BRASS, "metal", steps=18), cyl(.1, .1, (0, 0, 1.235), GOLD, "metal", steps=20),
        *[box((.018, .018, .08), (.1 * math.cos(a), .1 * math.sin(a), 1.235), BRASS, "metal", 0, (0, 0, a)) for a in [math.tau * k / 12 for k in range(12)]],
        plate(circle(.13, 24), circle(.095, 24), .045, (0, 0, 1.32), BRASS, "metal", .012),
    ]
    for s in (-1, 1):
        a = s * .72
        main += move([cyl(.035, .12, (0, 0, r + .03), BRASS, "metal", steps=12), cyl(.062, .07, (0, 0, r + .1), ORANGE, "gloss", steps=16)], c, (0, a, 0))
    # a slice of elapsed time on the dial
    arc = [(.27 * math.sin(k * .13), .27 * math.cos(k * .13)) for k in range(10)]
    main.append(prism([(0, 0)] + arc, .008, (0, -.082, c[2]), PINK, "matte"))
    piv = (0, -.105, c[2])
    hand = [prism([(-.022, -.1), (.022, -.1), (.012, .33), (0, .36), (-.012, .33)], .016, piv, ORANGE, "gloss", .003),
            cyl(.045, .04, piv, BRASS, "metal", FRONT, .008, 18), ball(.032, (0, -.105, c[2] - .11), ORANGE, "gloss", (1, .4, 1), 12)]
    token = [box((.36, .15, .28), (0, 0, .14), WOOD_L, "gloss", .03), box((.3, .02, .22), (0, -.076, .14), IVORY, "matte", .008), box((.3, .025, .06), (0, -.078, .22), ORANGE, "matte", .008),
             box((.3, .02, .22), (0, .076, .14), IVORY, "matte", .008), box((.3, .025, .06), (0, .078, .22), ORANGE, "matte", .008), ball(.024, (.09, -.09, .1), TEAL, "gloss", seg=10)]
    return {"back": back, "main": main, "spin_y_hand": (hand, piv), "token": token}
