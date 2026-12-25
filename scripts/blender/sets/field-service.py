from kit import *
from _shapes import *

RED, BRIGHT = lin("#a92f1c"), lin("#d8611c")
MAP_W, MAP_H, PANELS = .4, 1.3, 5


def on_map(u, v, off=0.0):
    """Folded map: u runs 0..PANELS across the zigzag, v 0..1 up."""
    i = min(int(u), PANELS - 1)
    f, a = u - i, .5 * (1 if i % 2 else -1)
    w, d = MAP_W * math.cos(a), MAP_W * math.sin(abs(a))
    y = d * (f if i % 2 else 1 - f)
    n = Vector((math.sin(a), -math.cos(a), 0))
    return Vector((u * w, y, v * MAP_H)) + n * off


def patch(lower, upper, u0, u1, color, off, steps=4):
    """Coloured area on the map between two curves v(u), folded along with it."""
    us = sorted({u0, u1, *[u0 + (u1 - u0) * k / (steps * PANELS) for k in range(steps * PANELS + 1)], *[i for i in range(PANELS + 1) if u0 < i < u1]})
    bm = bmesh.new()
    for a, b in zip(us, us[1:]):
        e = 1e-6
        q = [on_map(a + e, lower(a), off), on_map(b - e, lower(b), off), on_map(b - e, upper(b), off), on_map(a + e, upper(a), off)]
        bm.faces.new([bm.verts.new(p) for p in q])
    bm.normal_update()
    return finish(bm, "p", color, "matte", smooth=False)


def folded_map(x, y):
    e = 1e-6
    pts = [on_map(i + e, 0) for i in range(PANELS)] + [on_map(PANELS - e, 0)]
    sheet = [(p.x, p.y - .012) for p in pts] + [(p.x, p.y + .012) for p in reversed(pts)]
    river = lambda u: .62 + .13 * math.sin(u * 1.5)
    road = lambda u: .3 + .16 * math.sin(u * 1.1 + 2.6) + .05 * u
    out = [prism([(a, -b) for a, b in sheet], MAP_H, (0, 0, MAP_H / 2), IVORY, "matte", .004, FRONT),
           patch(lambda u: .035, lambda u: .965, .06, PANELS - .06, lin("#e6d9b0"), .014),
           patch(lambda u: .035, lambda u: .2 + .06 * math.sin(u * 2), .06, 2.5, lin("#9db27a"), .016),
           patch(lambda u: river(u) + .1, lambda u: .965, 2.3, PANELS - .06, lin("#9db27a"), .016),
           patch(lambda u: river(u) - .05, lambda u: river(u) + .05, .06, PANELS - .06, lin("#6fa3b8"), .018),
           patch(lambda u: road(u) - .02, lambda u: road(u) + .02, .06, PANELS - .06, WOOD_L, .018)]
    # dashed route between the pins
    route = lambda u: .24 + .16 * u - .012 * u * u + .05 * math.sin(u * 2)
    out += [patch(lambda u: route(u) - .014, lambda u: route(u) + .014, .5 + k * .3, .68 + k * .3, BRIGHT, .021, 1) for k in range(13)]
    for u, c, r in ((.5, TEAL, .075), (2.45, GOLD, .075), (4.45, BRIGHT, .1)):
        p = on_map(u, route(u), .0)
        q = p + Vector((0, -.15, .17))
        out += [tube([p, q], .013, STEEL, "metal", 8), ball(r, q, c, "gloss", seg=16)]
    return move(out, (x, y, .005))


def build():
    # street lamp
    lx, ly = -2.05, 1.8
    iron = lin("#25433f")
    back = [
        lathe([(0, 0), (.3, 0), (.32, .03), (.32, .1), (.2, .16), (.15, .3), (.1, .36), (.06, .42), (.05, 1.45), (.09, 1.5), (.09, 1.55), (.05, 1.6), (0, 1.6)], (lx, ly, 0), iron, "gloss", steps=24),
        *[cyl(r, .045, (lx, ly, z), BRASS, "metal", b=.012, steps=20) for r, z in ((.115, .38), (.075, 1.2))],
        tube([(lx - .22, ly, 1.32), (lx, ly, 1.32), (lx + .22, ly, 1.32)], .026, iron, "gloss", 8), *[ball(.045, (lx + s * .24, ly, 1.32), BRASS, "metal", seg=10) for s in (-1, 1)],
        lathe([(0, 1.6), (.12, 1.6), (.15, 1.64), (.2, 1.98), (0, 1.98)], (lx, ly, 0), lin("#ffd98a"), "glow", steps=6),
        *[tube([(lx + .15 * math.cos(a), ly + .15 * math.sin(a), 1.62), (lx + .205 * math.cos(a), ly + .205 * math.sin(a), 1.99)], .017, iron, "gloss", 6) for a in [math.tau * k / 6 for k in range(6)]],
        lathe([(0, 1.97), (.27, 1.97), (.28, 2.0), (.13, 2.13), (.05, 2.17), (0, 2.17)], (lx, ly, 0), iron, "gloss", steps=24), ball(.055, (lx, ly, 2.21), BRASS, "metal", seg=12),
    ]
    # traffic cones
    for x, y, k in ((-1.25, 1.62, 1.0), (-.8, 1.45, .72)):
        cone = lambda z: (.27 - .235 * z / .82) * k
        back += [box((.68 * k, .68 * k, .07 * k), (x, y, .035 * k), BRIGHT, "gloss", .025),
                 lathe([(0, .06 * k), (cone(0), .06 * k), (cone(.76), .82 * k), (cone(.8), .86 * k), (0, .87 * k)], (x, y, 0), BRIGHT, "gloss", steps=24),
                 *[lathe([(cone(a) + .002, .06 * k + a * k), (cone(a) + .012, .06 * k + a * k), (cone(b) + .012, .06 * k + b * k), (cone(b) + .002, .06 * k + b * k)], (x, y, 0), IVORY, "matte", steps=24) for a, b in ((.2, .36), (.5, .62))]]
    back += folded_map(.72, 1.65)

    # service van, nose to the left, doors open at the back
    L, W = 1.02, .56  # body
    z0 = .15
    nose = [(-.52, 0), (-.05, 0), (-.05, .56), (-.2, .56), (-.36, .3), (-.5, .24), (-.52, .2)]
    van = [
        box((L, W, .07), (0, 0, z0 + .02), lin("#8a2f0b"), "gloss", .02),
        prism(nose, W, (0, 0, z0), BRIGHT, "gloss", .04),
        *[box((.6, .035, .56), (.21, s * (W / 2 - .018), z0 + .29), BRIGHT, "gloss", .016) for s in (-1, 1)],
        box((.68, W, .045), (.17, 0, z0 + .57), BRIGHT, "gloss", .02),
        box((.03, W - .06, .5), (-.06, 0, z0 + .3), IVORY, "matte", .0),
        box((.55, W - .07, .02), (.22, 0, z0 + .065), WOOD_L, "matte", .004),
        *[box((L * .98, .02, .07), (0, s * (W / 2 + .004), z0 + .12), IVORY, "gloss", .008) for s in (-1, 1)],
        # windows, lamps, bumper
        prism([(-.32, .31), (-.1, .31), (-.1, .5), (-.2, .5)], W + .012, (0, 0, z0), lin("#243f4a"), "gloss", .008),
        box((.018, W - .12, .24), (-.292, 0, z0 + .435), lin("#243f4a"), "gloss", .008, (0, .555, 0)),
        *[cyl(.055, .04, (-.515, s * .18, z0 + .15), GOLD, "glow", SIDE, .012, 16) for s in (-1, 1)],
        box((.07, W + .04, .07), (-.52, 0, z0 + .02), BRASS, "metal", .02), box((.06, W + .04, .06), (.53, 0, z0 - .0), BRASS, "metal", .02),
        # roof rack with a ladder
        *[box((.03, W - .06, .05), (x, 0, z0 + .61), STEEL, "metal", .008) for x in (0, .36)],
        *[box((.78, .035, .035), (.16, y, z0 + .65), WOOD_L, "gloss", .01) for y in (-.2, -.02)],
        *[box((.03, .18, .025), (-.16 + i * .13, -.11, z0 + .65), WOOD_L, "gloss", .006) for i in range(6)],
        cyl(.05, .05, (-.12, .12, z0 + .61), BRASS, "metal", steps=14), ball(.05, (-.12, .12, z0 + .65), GOLD, "glow", seg=14),
        # load
        box((.26, .2, .17), (.33, -.1, z0 + .165), RED, "gloss", .025), tube([(.33, -.16, z0 + .25), (.33, -.16, z0 + .31), (.33, -.04, z0 + .31), (.33, -.04, z0 + .25)], .014, STEEL, "metal", 8),
        box((.24, .2, .26), (.33, .13, z0 + .205), WOOD_L, "matte", .02), box((.25, .05, .265), (.33, .13, z0 + .205), GOLD, "matte", .004),
        box((.2, .2, .14), (.33, .13, z0 + .41), TEAL, "gloss", .02),
    ]
    for x in (-.32, .3):
        for s in (-1, 1):
            van += [cyl(.135, .1, (x, s * (W / 2 - .01), .135), INK, "matte", FRONT, .03, 24), cyl(.07, .115, (x, s * (W / 2 - .01), .135), IVORY, "gloss", FRONT, .012, 16)]
    for s in (-1, 1):  # doors hinged at the body's rear corners
        door = [box((.03, .26, .5), (0, s * .135, 0), BRIGHT, "gloss", .012), box((.036, .16, .16), (0, s * .135, .11), lin("#243f4a"), "gloss", .01), box((.05, .03, .1), (0, s * .225, -.06), BRASS, "metal", .008)]
        van += move(door, (.515, s * (W / 2 - .01), z0 + .3), (0, 0, s * -.35))
    for p in van:  # a taller, toy-like body above the wheel arches
        for v in p.data.vertices:
            v.co.z += .4 * max(0, v.co.z - z0 - .24)
    main = move(van, (-.1, 0, 0), (0, 0, -.72))
    token = [
        box((.38, .2, .16), (0, 0, .08), RED, "gloss", .02), box((.39, .21, .025), (0, 0, .16), lin("#7d2113"), "gloss", .008),
        prism([(-.1, 0), (.1, 0), (.06, .07), (-.06, .07)], .37, (0, 0, .17), RED, "gloss", .014, (0, 0, math.pi / 2)),
        tube([(-.1, 0, .23), (-.1, 0, .29), (-.08, 0, .31), (.08, 0, .31), (.1, 0, .29), (.1, 0, .23)], .014, STEEL, "metal", 8), cyl(.022, .13, (0, 0, .31), WOOD, "gloss", SIDE, .006, 12),
        *[box((.045, .02, .07), (x, -.105, .15), BRASS, "metal", .006) for x in (-.11, .11)],
    ]
    return {"back": back, "main": main, "token": token}
