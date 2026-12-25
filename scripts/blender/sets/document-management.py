from kit import *

MANILA, RED = lin("#dcb878"), lin("#9b3a24")


def handle(x, y, z):
    return [box((.3, .02, .12), (x, y, z + .07), BRASS, "metal", .008), box((.22, .012, .075), (x, y - .01, z + .07), IVORY, "matte", .003, segs=1),
            tube([(x - .12, y, z - .07), (x - .1, y - .06, z - .08), (x + .1, y - .06, z - .08), (x + .12, y, z - .07)], .02, BRASS, "metal", 8)]


def cabinet(x):
    w, d, y, H = 1.35, .78, 1.98, 1.98  # front face at y - d/2
    front = y - d/2
    parts = [box((w, d, .1), (x, y, .05), WOOD_D, "gloss", .02), box((w + .1, d + .08, .07), (x, y, H), WOOD, "gloss", .025), box((w, .05, H - .1), (x, y + d/2 - .03, H/2), WOOD_D, "matte", .01),
             *[box((.07, d, H - .1), (x + s * (w/2 - .035), y, H/2 + .02), WOOD, "gloss", .015) for s in (-1, 1)],
             *[box((w - .1, d - .04, .04), (x, y, z), WOOD_D, "matte", .008) for z in (.12, .73, 1.34)]]
    for k, z in enumerate((.425, 1.035, 1.64)):
        pull = .56 if k == 2 else 0
        parts += [box((w - .15, .07, .55), (x, front - pull, z), WOOD_L, "gloss", .025), box((w - .33, .02, .38), (x, front - pull - .035, z), WOOD, "gloss", .012)] + handle(x, front - pull - .05, z)
    # the open drawer
    z, fy = 1.64, front - .56
    parts += [box((w - .2, .9, .03), (x, fy + .45, z - .22), WOOD_L, "matte", .006), *[box((.03, .9, .36), (x + s * (w/2 - .11), fy + .45, z - .06), WOOD_L, "matte", .008) for s in (-1, 1)]]
    tabs = (TEAL, ORANGE, BLUE, GOLD, RED, GREEN)
    for i in range(6):
        yy = fy + .1 + i * .08
        lean = -.1
        parts += [box((w - .32, .035, .55), (x, yy, z + .08 + i * .012), MANILA if i % 2 else lin("#e8cd9a"), "matte", .01, (lean, 0, 0), 1),
                  box((.24, .04, .14), (x - .38 + (i * 2 % 4) * .25, yy + .03, z + .40 + i * .012), tabs[i], "gloss", .015, (lean, 0, 0))]
    return parts


def binder(x, y, h, color, turn=0.0):
    parts = [box((.3, .85, h), (0, 0, h/2), color, "gloss", .03), box((.24, .8, h - .04), (0, .035, h/2 + .012), IVORY, "matte", .01),
             box((.2, .015, h * .32), (0, -.425, h * .68), IVORY, "matte", .005), box((.13, .012, .02), (0, -.434, h * .74), INK, "matte", 0), box((.13, .012, .02), (0, -.434, h * .68), INK, "matte", 0),
             lathe([(.03, -.01), (.06, -.01), (.06, .012), (.03, .012), (.03, -.01)], (0, -.43, h * .22), BRASS, "metal", (math.pi / 2, 0, 0), 18), cyl(.034, .01, (0, -.426, h * .22), INK, "matte", (math.pi / 2, 0, 0), .002, 14)]
    return [place(p, (x, y, .15 * abs(math.sin(turn))), (0, turn, 0)) for p in parts]


def build():
    back = cabinet(-1.6)
    back += binder(1.0, 1.85, 1.3, TEAL) + binder(1.33, 1.85, 1.3, ORANGE) + binder(1.66, 1.85, 1.3, BLUE)
    back += binder(2.16, 1.85, 1.2, lin("#c08a34"), -.17)
    # a low stack of files in front of the binders
    back += [box((.72, .5, .05), (1.35 + .03 * math.sin(i * 2), 1.15, .03 + i * .054), c, "matte", .012, (0, 0, .07 * math.sin(i * 2.1)), 1) for i, c in enumerate((MANILA, IVORY, TEAL))]

    # flatbed scanner; the bed slopes toward the viewer
    s = .2
    body = [(-.45, 0), (.42, 0), (.42, .36), (.38, .39), (-.42, .23), (-.45, .2)]
    main = [prism(body, 1.2, (0, 0, .05), CERAMIC, "gloss", .035, (0, 0, math.pi / 2)), *[cyl(.06, .06, (sx * .48, sy * .32, .03), INK, "matte", steps=14) for sx in (-1, 1) for sy in (-1, 1)]]
    def bed(u, v, up=0.0):  # point on the sloped top; u across, v from front (0) to back (.82)
        return (u, -.42 + v * math.cos(s) - up * math.sin(s), .28 + v * math.sin(s) + up * math.cos(s))
    main += [box((1.0, .6, .02), bed(0, .43, .0), INK, "gloss", .008, (s, 0, 0)), box((.94, .54, .014), bed(0, .43, .012), lin("#1f4f55"), "glass" if False else "gloss", .004, (s, 0, 0))]
    glow = lin("#a6fff0")
    main += [box((.09, .53, .03), bed(-.08, .43, .026), glow, "glow", .012, (s, 0, 0)),
             *[box((w, .53, .006), bed(-.08 + off, .43, .02), c, "glow", 0, (s, 0, 0)) for off, w, c in ((.09, .1, lin("#58b5ab")), (-.09, .1, lin("#58b5ab")))]]
    # lid, hinged at the back and leaning open
    lean = -.32
    lid = [box((1.18, .08, .8), (0, 0, .42), CERAMIC, "gloss", .035), box((1.02, .03, .64), (0, -.045, .43), IVORY, "cloth", .012), box((1.06, .02, .68), (0, -.036, .43), STEEL, "matte", .008)]
    main += [place(p, (0, .4, .43), (lean, 0, 0)) for p in lid]
    main += [cyl(.045, .2, (sx * .38, .39, .45), STEEL, "metal", (0, math.pi / 2, 0), steps=16) for sx in (-1, 1)]
    # front panel
    main += [box((.5, .02, .09), (-.24, -.455, .155), WOOD, "gloss", .008), cyl(.045, .04, (.44, -.46, .155), ORANGE, "gloss", (math.pi / 2, 0, 0), .012, 20),
             *[cyl(.028, .03, (.2 + i * .09, -.458, .155), c, "gloss", (math.pi / 2, 0, 0), .008, 16) for i, c in enumerate((TEAL, GOLD))]]

    # tied bundle of papers between two folders
    token = [box((.4, .3, .018), (0, 0, .01), TEAL, "matte", .006)]
    token += [box((.37, .27, .016), (.006 * math.sin(i * 2.6), .005 * math.cos(i * 2), .028 + i * .018), IVORY if i % 2 else lin("#e3d3b0"), "matte", .003, (0, 0, .03 * math.sin(i * 1.7)), 1) for i in range(6)]
    top = .155
    token += [box((.4, .3, .018), (0, 0, .142), MANILA, "matte", .006), box((.04, .312, .16), (0, 0, .078), ORANGE, "cloth", .006), box((.412, .036, .16), (0, 0, .078), ORANGE, "cloth", .006)]
    for sx in (-1, 1):
        loop = [(sx * .1 * math.sin(math.pi * t) * (1.15 - .3 * t), -.045 * math.sin(math.tau * t), top + .03 + .075 * math.sin(math.pi * t) * (.4 + t)) for t in (k / 10 for k in range(11))]
        token += [tube(loop, .015, ORANGE, "cloth", 7), tube([(0, -.01, top + .02), (sx * .05, -.06, top + .02), (sx * .085, -.11, top + .008)], .013, ORANGE, "cloth", 7)]
    token.append(ball(.028, (0, -.005, top + .025), ORANGE, "cloth", seg=12))
    return {"back": back, "main": main, "token": token}
