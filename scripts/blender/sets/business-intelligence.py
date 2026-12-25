from kit import *

CORK = lin("#c08a55")
SPECK = lin("#7d5230")


def wedge(a0, a1, r, depth, color, pull=0.0, material="matte"):
    """Pie slice in the XZ plane between two angles in degrees, moved outward by pull."""
    n = max(4, int((a1 - a0) / 9))
    mid = math.radians((a0 + a1) / 2)
    arc = [math.radians(a0 + 1 + (a1 - a0 - 2) * i / n) for i in range(n + 1)]
    pts = [(0.012 * math.cos(mid), 0.012 * math.sin(mid))] + [(r * math.cos(a), r * math.sin(a)) for a in arc]
    return prism(pts, depth, (pull * math.cos(mid), 0, pull * math.sin(mid)), color, material, .022)


def build():
    # bar chart of stacked wooden blocks; the middle columns stay low behind the robot
    side, xs = .37, [-2.2 + i * .628 for i in range(8)]
    counts = [2, 3, 2, 1, 2, 3, 4, 5]
    paints = [TEAL, ORANGE, BLUE, GOLD, TEAL, BLUE, ORANGE, TEAL]
    woods = [WOOD_L, WOOD, WOOD_L]
    back = [box((5.1, .72, .09), (0, 1.7, .045), WOOD_D, "matte", .03)]
    tops = []
    for i, (x, n, paint) in enumerate(zip(xs, counts, paints)):
        for k in range(n):
            painted = (n - 1 - k) % 2 == 0
            back.append(box((side + .05, side + .05, side - .006), (x + .012 * math.sin(i * 3 + k * 2), 1.7, .09 + side * (k + .5)),
                            paint if painted else woods[(i + k) % 3], "gloss" if painted else "matte", .035,
                            (0, 0, .07 * math.sin(i * 1.7 + k * 2.3))))
        tops.append((x, 1.7, .09 + side * n))
    # brass trend line on short pins
    knots = [(x, y, z + .16) for x, y, z in tops]
    for (x, y, z), top in zip(knots, tops):
        back += [cyl(.018, .16, (x, y, z - .08), BRASS, "metal", steps=10), ball(.062, (x, y, z), BRASS, "metal", seg=14)]
    back.append(tube(knots, .026, BRASS, "metal", 8))

    # pie chart, built flat in XZ and then leaned back with the easel's front legs
    r, cz, lean, foot = .47, .77, -.178, (0, -.12, .015)
    pie = [
        wedge(78, 205, r, .15, CORK),
        wedge(205, 300, r, .15, TEAL, material="gloss"),
        wedge(300, 378, r, .15, IVORY, material="gloss"),
        wedge(18, 78, r, .15, ORANGE, .15, "gloss"),
    ]
    rnd = random.Random(3)
    for _ in range(26):
        a, d = math.radians(rnd.uniform(86, 197)), rnd.uniform(.12, .42)
        pie.append(cyl(rnd.uniform(.008, .017), .008, (d * math.cos(a), -.075, d * math.sin(a)), SPECK, "matte", (math.pi / 2, 0, 0), .002, 7))
    for p in pie:
        place(p, (0, -.115, cz))
    mid = math.radians(48)
    frame = [
        tube([(s * .47, 0, 0), (s * .06, 0, 1.3)], .034, WOOD, "matte", 10) for s in (-1, 1)
    ] + [
        box((1.0, .24, .05), (0, -.11, .265), WOOD, "matte", .016),
        box((1.0, .035, .09), (0, -.225, .285), WOOD_L, "matte", .012),
        box((.52, .05, .07), (0, 0, .92), WOOD, "matte", .015),
        box((.26, .1, .1), (0, 0, 1.29), WOOD_D, "matte", .025),
        tube([(.02 * math.cos(mid), -.1, cz + .02), (.3 * math.cos(mid), -.1, cz + .3 * math.sin(mid))], .016, BRASS, "metal", 8),
        *[cyl(.03, .03, (s * .4, -.245, .285), BRASS, "metal", (math.pi / 2, 0, 0), .006, 12) for s in (-1, 1)],
    ]
    main = [place(p, foot, (lean, 0, 0)) for p in pie + frame]
    main.append(tube([(0, .12, 1.25), (0, .5, .02)], .032, WOOD, "matte", 10))

    token = [box((.33, .33, .33), (0, 0, .165), ORANGE, "gloss", .045, segs=3)]
    token += [box((.21, .012, .21), (0, -.165, .165), WOOD_L, "matte", .005), box((.012, .21, .21), (.165, 0, .165), WOOD_L, "matte", .005),
              box((.012, .21, .21), (-.165, 0, .165), WOOD_L, "matte", .005), box((.21, .21, .012), (0, 0, .33), WOOD_L, "matte", .005)]
    return {"back": back, "main": main, "token": token}
