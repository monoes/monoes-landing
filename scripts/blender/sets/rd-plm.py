from kit import *

PRINT = lin("#2f62a3")
CHALK = lin("#f4f8ff")
LIQUID = lin("#e8742a")
FRONT = (math.pi / 2, 0, 0)


def arc(cx, cz, r, a0, a1, n):
    return [(cx + r * math.cos(math.radians(a0 + (a1 - a0) * i / n)), cz + r * math.sin(math.radians(a0 + (a1 - a0) * i / n))) for i in range(n + 1)]


def stroke(pts, y, t=.02, color=CHALK):
    """Drawn polyline: flat strips in the XZ plane."""
    out = []
    for (x0, z0), (x1, z1) in zip(pts, pts[1:]):
        l = math.hypot(x1 - x0, z1 - z0)
        out.append(box((l + t * .8, .008, t), ((x0 + x1) / 2, y, (z0 + z1) / 2), color, "matte", 0, (0, -math.atan2(z1 - z0, x1 - x0), 0)))
    return out


def fin(angle, color, pts, thick, r0):
    """Rocket fin: profile (radius, z), turned about the rocket's axis."""
    return place(prism(pts, thick, (0, 0, 0), color, "gloss", .014), (0, 0, 0), (0, 0, angle))


def build():
    # drafting board, drawn flat in XZ then leaned back
    w, h = 1.72, 1.36
    board = [box((w, .07, h), (0, 0, h / 2), WOOD_L, "matte", .025), box((w - .14, .012, h - .16), (0, -.038, h / 2 + .02), PRINT, "matte", .004)]
    y = -.047
    for i in range(1, 8):
        board.append(box((.005, .004, h - .2), (-w / 2 + .07 + i * (w - .14) / 8, y + .001, h / 2 + .02), lin("#6f97c8"), "matte", 0))
    for i in range(1, 6):
        board.append(box((w - .18, .004, .005), (0, y + .001, .1 + i * (h - .16) / 6), lin("#6f97c8"), "matte", 0))
    # rocket elevation: hull, nose line, porthole, fins, flame
    ox = -.22
    hull = [(ox - .13, .34), (ox - .17, .55), (ox - .165, .78), (ox - .11, 1.0), (ox, 1.2), (ox + .11, 1.0), (ox + .165, .78), (ox + .17, .55), (ox + .13, .34), (ox - .13, .34)]
    board += stroke(hull, y, .024)
    board += stroke([(ox - .13, .95), (ox + .13, .95)], y) + stroke(arc(ox, .74, .07, 0, 360, 12), y)
    for s in (-1, 1):
        board += stroke([(ox + s * .165, .56), (ox + s * .31, .38), (ox + s * .31, .22), (ox + s * .13, .35)], y, .024)
    board += stroke([(ox - .07, .33), (ox - .04, .2), (ox, .26), (ox + .04, .2), (ox + .07, .33)], y, .018)
    # dimension line, detail circle and notes
    board += stroke([(ox - .46, .22), (ox - .46, 1.2)], y, .012) + stroke([(ox - .5, 1.2), (ox - .42, 1.2)], y, .012) + stroke([(ox - .5, .22), (ox - .42, .22)], y, .012)
    board += stroke(arc(.47, .93, .19, 0, 360, 18), y, .018) + stroke(arc(.47, .93, .08, 0, 360, 10), y, .014)
    board += stroke([(.23, .93), (.71, .93)], y, .009) + stroke([(.47, .69), (.47, 1.17)], y, .009)
    board += [box((l, .008, .02), (.27 + l / 2, y, .54 - i * .075), CHALK, "matte", 0) for i, l in enumerate((.42, .32, .38, .2))]
    # ledge, ruler, pencil, brass clips
    board += [box((w + .06, .17, .05), (0, -.1, .0), WOOD, "matte", .016), box((w + .06, .025, .08), (0, -.175, .02), WOOD_D, "matte", .008),
              *[box((.13, .05, .07), (s * .55, -.05, h - .05), BRASS, "metal", .015) for s in (-1, 1)]]
    board.append(tube([(.1, -.115, .055), (.62, -.115, .055)], .026, ORANGE, "gloss", 8))
    board.append(tube([(.62, -.115, .055), (.7, -.115, .055)], [.024, .006], WOOD_L, "matte", 8))
    cx, lean = -1.6, -.24
    back = [place(p, (cx, 1.42, .56), (lean, 0, .1)) for p in board]
    for s in (-1, 1):
        x, dy = cx + s * .62, s * .062
        back += [tube([(x, 1.22 + dy, .03), (x, 1.68 + dy, 1.12)], .042, WOOD, "matte", 10), tube([(x, 2.2 + dy, .03), (x, 1.62 + dy, 1.2)], .042, WOOD, "matte", 10),
                 cyl(.055, .06, (x, 1.44 + dy, .5), BRASS, "metal", (0, math.pi / 2, 0), steps=14)]
    back += [tube([(cx - .62, 1.31, .27), (cx + .62, 1.43, .27)], .03, WOOD_D, "matte", 8)]

    # glass flask on a brass tripod over a burner
    fx, fy, fz = 1.3, 1.65, .66
    back += [cyl(.42, .06, (fx, fy, .03), WOOD, "matte", steps=32), ring(.27, .024, (fx, fy, fz), BRASS)]
    for i in range(3):
        a = math.radians(90 + i * 120)
        back.append(tube([(fx + .36 * math.cos(a), fy + .36 * math.sin(a), .06), (fx + .27 * math.cos(a), fy + .27 * math.sin(a), fz)], .022, BRASS, "metal", 8))
    back += [lathe([(0, .06), (.13, .06), (.14, .1), (.13, .2), (.05, .25), (.045, .33), (0, .33)], (fx, fy, 0), TEAL, "gloss", steps=20),
             lathe([(0, .33), (.045, .35), (.055, .41), (.03, .5), (0, .58)], (fx, fy, 0), lin("#ffb347"), "glow", steps=12)]
    r, bz = .4, fz + .29
    sphere = lambda a0, a1, n: [(r * math.cos(math.radians(a0 + (a1 - a0) * i / n)), bz + r * math.sin(math.radians(a0 + (a1 - a0) * i / n))) for i in range(n + 1)]
    back += [lathe([(0, bz - r)] + sphere(-84, 8, 9) + [(0, bz + r * math.sin(math.radians(8)))], (fx, fy, 0), LIQUID, "gloss", steps=28),
             lathe(sphere(8, 72, 6) + [(.115, bz + .43), (.11, bz + .75), (.15, bz + .79), (.15, bz + .82), (.12, bz + .82)], (fx, fy, 0), lin("#dcebea"), "glass", steps=28),
             lathe([(0, bz + .74), (.1, bz + .74), (.125, bz + .9), (0, bz + .9)], (fx, fy, 0), WOOD_L, "matte", steps=18)]
    # test tubes in a wooden rack
    tx = 2.12
    back += [box((.66, .3, .06), (tx, 1.55, .05), WOOD, "matte", .015), box((.66, .3, .05), (tx, 1.55, .46), WOOD, "matte", .015),
             *[box((.05, .3, .48), (tx + s * .31, 1.55, .27), WOOD_D, "matte", .015) for s in (-1, 1)]]
    for i, c in enumerate((TEAL, GOLD, BLUE)):
        x = tx - .19 + i * .19
        back += [lathe([(0, .09), (.04, .1), (.06, .14), (.06, .56), (0, .56)], (x, 1.55, 0), c, "gloss", steps=14),
                 lathe([(.06, .56), (.06, .74), (.072, .76), (.055, .76)], (x, 1.55, 0), lin("#dcebea"), "glass", steps=14)]

    # toy rocket on its launch stand
    z0 = .3
    hull = [(0, z0), (.13, z0), (.15, z0 + .03), (.2, z0 + .16), (.225, z0 + .32), (.215, z0 + .5), (.18, z0 + .65)]
    main = [
        cyl(.52, .08, (0, 0, .04), WOOD, "matte", b=.025, steps=36), cyl(.36, .05, (0, 0, .1), WOOD_D, "matte", steps=32),
        lathe(hull + [(0, z0 + .65)], (0, 0, 0), IVORY, "gloss"),
        lathe([(0, z0 + .65), (.186, z0 + .65), (.19, z0 + .665), (.165, z0 + .75), (.115, z0 + .87), (.05, z0 + .98), (0, z0 + 1.01)], (0, 0, 0), ORANGE, "gloss"),
        lathe([(.17, z0 + .625), (.2, z0 + .63), (.2, z0 + .665), (.17, z0 + .67)], (0, 0, 0), BRASS, "metal"),
        ball(.032, (0, 0, z0 + 1.02), BRASS, "metal", seg=12),
        lathe([(0, .19), (.12, .19), (.13, .2), (.085, z0 + .01), (0, z0 + .01)], (0, 0, 0), BRASS, "metal", steps=24),
        lathe([(.17, z0 + .15), (.205, z0 + .15), (.216, z0 + .2), (.18, z0 + .2)], (0, 0, 0), TEAL, "gloss"),
        cyl(.09, .05, (0, -.212, z0 + .4), BRASS, "metal", FRONT, steps=24), cyl(.063, .05, (0, -.222, z0 + .4), BLUE, "gloss", FRONT, steps=20),
        box((.03, .01, .012), (-.02, -.25, z0 + .42), CHALK, "gloss", 0, (0, -.7, 0)),
    ]
    profile = [(.16, z0 + .06), (.21, z0 + .33), (.33, z0 + .14), (.36, z0 - .09), (.3, z0 - .09)]
    main += [fin(math.radians(a), TEAL if a % 180 else ORANGE, profile, .06, 0) for a in (0, 90, 180, 270)]
    # launch pad cradle: posts under the fins and a gantry with two arms
    for a in (0, 90, 180, 270):
        c, s = math.cos(math.radians(a)), math.sin(math.radians(a))
        main.append(cyl(.035, .13, (.33 * c, .33 * s, .145), BRASS, "metal", steps=12))
    gx, gy = .42, .2
    main += [box((.045, .045, 1.04), (gx + dx, gy + dy, .58), WOOD_D, "matte", .01, segs=1) for dx in (-.06, .06) for dy in (-.06, .06)]
    main += [box((.18, .18, .03), (gx, gy, z), WOOD, "matte", .008, segs=1) for z in (.36, .62, .88, 1.1)]
    main += [tube([(gx - .04, gy - .02, z), (.12, .06, z)], .02, BRASS, "metal", 8) for z in (.64, .86)]
    main.append(ball(.045, (gx, gy, 1.15), lin("#ff8a4a"), "glow", seg=12))

    token = [
        lathe([(0, 0), (.15, 0), (.165, .015), (.165, .06), (.15, .07), (0, .07)], (0, 0, 0), BRASS, "metal", steps=28),
        lathe([(0, .07), (.155, .07), (.158, .08), (.14, .16), (.1, .25), (.045, .33), (0, .35)], (0, 0, 0), ORANGE, "gloss", steps=28),
        lathe([(.14, .115), (.156, .115), (.15, .15), (.13, .15)], (0, 0, 0), IVORY, "gloss", steps=28),
        ball(.026, (0, 0, .355), BRASS, "metal", seg=12),
    ]
    return {"back": back, "main": main, "token": token}


def ring(R, r, loc, color, material="metal", rot=(0, 0, 0), steps=28, seg=10):
    return lathe([(R + r * math.cos(math.tau * i / seg), r * math.sin(math.tau * i / seg)) for i in range(seg + 1)], loc, color, material, rot, steps)
