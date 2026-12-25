from kit import *

SUN, PEACH, HORN = lin("#e9a83c"), lin("#eda57a"), lin("#d6521a")
FLARE = lin("#f6efdf")


def group(parts, loc=(0, 0, 0), rot=(0, 0, 0)):
    return [place(p, loc, rot) for p in parts]


def ring(R, r, loc, color, material="metal", rot=(0, 0, 0), steps=28, seg=6):
    return lathe([(R + r * math.cos(a), r * math.sin(a)) for a in (math.tau * k / seg for k in range(seg + 1))], loc, color, material, rot, steps)


def poster(w, h):
    """Abstract sunrise print: flat paper shapes, facing -y, centred on the origin."""
    s = w / 1.2
    arc = lambda cx, cz, r, a0, a1, n: [(cx + r * math.cos(math.radians(a0 + (a1 - a0) * i / n)), cz + r * math.sin(math.radians(a0 + (a1 - a0) * i / n))) for i in range(n + 1)]
    iw, ih = w / 2 - .06 * s, h / 2 - .06 * s
    base = -ih
    hill = [(-iw, base), (iw, base)] + [(iw - 2 * iw * t, base + s * (.30 + .16 * math.sin(2.2 + t * 4.4))) for t in [i / 14 for i in range(15)]]
    wave = [(-iw, base), (iw, base)] + [(iw - 2 * iw * t, base + s * (.15 + .07 * math.sin(.4 + t * 5))) for t in [i / 14 for i in range(15)]]
    flat = lambda poly, y, c: prism(poly, .008, (0, y, 0), c, "matte")
    parts = [
        box((w, .03, h), (0, 0, 0), IVORY, "matte", .008, segs=1),
        flat([(-iw, -ih), (iw, -ih), (iw, ih), (-iw, ih)], -.017, ORANGE),
        flat(arc(.06 * s, .1 * s, .40 * s, 0, 360, 36)[:-1], -.023, PEACH),
        flat(arc(.06 * s, .1 * s, .27 * s, 0, 360, 30)[:-1], -.029, SUN),
        flat(hill, -.035, TEAL),
        flat(wave, -.041, lin("#1f4a5c")),
    ]
    return parts


def roll(length, r, band, color=IVORY, edge=ORANGE):
    """Rolled poster along x, with a spiral of paper showing at both ends."""
    parts = [lathe([(r * .55, -length/2), (r * .97, -length/2), (r, -length/2 + .008), (r, length/2 - .008), (r * .97, length/2), (r * .55, length/2), (r * .55, -length/2)],
                   (0, 0, 0), color, "matte", (0, math.pi / 2, 0), 20)]
    parts += [ring(r * .74, r * .07, (s * length / 2, 0, 0), edge, "matte", (0, math.pi / 2, 0), 16, 4) for s in (-1, 1)]
    parts.append(lathe([(r, -.03), (r + .008, -.028), (r + .008, .028), (r, .03)], (0, 0, 0), band, "cloth", (0, math.pi / 2, 0), 20))
    return parts


def easel():
    lean = .17
    parts = group(poster(1.3, 1.45), (0, -.03, 1.27), (-lean, 0, 0))
    y = lambda z: (z - 1.27) * math.tan(lean)
    for s in (-1, 1):
        parts.append(tube([(s * .2, y(2.2) + .06, 2.2), (s * .74, y(.04) + .04, .04)], .045, WOOD, "gloss", 10))
    parts += [
        tube([(0, y(2.12) + .1, 2.12), (0, .6, .04)], .04, WOOD, "gloss", 10),
        box((.52, .1, .1), (0, y(2.1) + .03, 2.1), WOOD_D, "gloss", .025, (-lean, 0, 0)),
        box((1.44, .2, .075), (0, y(.5) - .07, .5), WOOD_D, "gloss", .025, (-lean, 0, 0)),
        box((1.44, .035, .06), (0, y(.5) - .16, .555), WOOD_D, "gloss", .012, (-lean, 0, 0)),
        *[cyl(.04, .05, (s * .6, y(.5) - .185, .5), BRASS, "metal", (math.pi / 2, 0, 0), steps=12) for s in (-1, 1)],
        box((.17, .1, .12), (0, y(1.98) - .03, 2.0), BRASS, "metal", .025, (-lean, 0, 0)),
    ]
    return parts


def build():
    back = group(easel(), (-1.55, 1.55, 0), (0, 0, .12))
    # flat stack of prints with the top one showing, rolls resting on it
    for i in range(7):
        back.append(box((1.18, .8, .035), (1.24 + .02 * math.sin(i * 2.3), 1.42 + .02 * math.cos(i * 3), .02 + i * .037), (IVORY, PEACH, IVORY, TEAL, IVORY, SUN, IVORY)[i], "matte", .008, (0, 0, .06 * math.sin(i * 1.7)), 1))
    back += group(roll(1.05, .1, ORANGE), (1.24, 1.32, .36), (0, 0, .05))
    back += group(roll(1.05, .1, TEAL, PEACH, IVORY), (1.24, 1.535, .36), (0, 0, .05))
    back += group(roll(1.05, .1, BLUE, IVORY), (1.24, 1.43, .535), (0, 0, .05))
    # a bin of standing rolls
    bx, by = 2.17, 1.95
    back += [lathe([(0, 0), (.3, 0), (.33, .03), (.38, .72), (.41, .74), (.41, .79), (.38, .8), (.35, .78), (.31, .1), (0, .1)], (bx, by, 0), TEAL, "gloss", steps=28),
             ring(.352, .018, (bx, by, .28), BRASS), ring(.375, .018, (bx, by, .6), BRASS)]
    for i, (dx, dy, l, tx, ty, c, b) in enumerate(((-.16, -.1, 1.35, .05, -.1, IVORY, ORANGE), (.13, -.13, 1.15, .1, .1, SUN, IVORY), (.14, .14, 1.5, -.06, .07, IVORY, BLUE), (-.12, .15, 1.62, -.05, -.05, PEACH, ORANGE))):
        back += group(group(roll(l, .095, b, c, IVORY if c != IVORY else ORANGE), (0, 0, l / 2 + .12), (0, math.pi / 2, 0)), (bx + dx, by + dy, 0), (tx, ty, 0))

    # megaphone, modelled along +z with "down" = -y, then aimed at the viewer's left
    horn = [
        lathe([(.115, -.12), (.13, -.1), (.15, .02), (.2, .2), (.275, .36), (.36, .47), (.42, .52), (.435, .55), (.415, .565), (.35, .5), (.26, .38), (.18, .2), (.12, .02), (0, -.02)], (0, 0, 0), HORN, "gloss", steps=40),
        lathe([(.30, .397), (.366, .466), (.424, .515), (.445, .55), (.42, .578), (.395, .553), (.34, .49)], (0, 0, 0), FLARE, "gloss", steps=40),
        lathe([(0, -.52), (.13, -.52), (.155, -.5), (.165, -.44), (.165, -.16), (.15, -.12), (.115, -.1)], (0, 0, 0), FLARE, "gloss", steps=28),
        ring(.166, .018, (0, 0, -.17), BRASS), ring(.166, .018, (0, 0, -.42), BRASS),
        lathe([(0, -.62), (.1, -.62), (.12, -.6), (.1, -.56), (.07, -.52)], (0, 0, 0), INK, "matte", steps=20),
        lathe([(0, -.05), (.07, -.05), (.085, .1), (.07, .2), (0, .24)], (0, 0, 0), BRASS, "metal", steps=20),
        # pistol grip and trigger
        tube([(0, -.13, -.36), (0, -.28, -.39), (0, -.43, -.43)], [.06, .055, .06], WOOD_D, "gloss", 12),
        tube([(0, -.16, -.25), (0, -.24, -.26), (0, -.29, -.31)], .02, BRASS, "metal", 8),
        # carrying loop
        tube([(0, .15, -.4), (0, .26, -.38), (0, .3, -.29), (0, .26, -.2), (0, .15, -.18)], .026, BRASS, "metal", 8),
    ]
    c = (.13, .1, .86)
    main = group(horn, c, (math.radians(80), 0, math.radians(-52)))
    main += [
        lathe([(0, 0), (.36, 0), (.39, .025), (.39, .06), (.35, .085), (.16, .11), (.07, .16), (.042, .24), (.04, .62), (.06, .66), (.06, .72), (0, .74)], c[:2] + (0,), BRASS, "metal", steps=32),
        ring(.36, .02, (c[0], c[1], .085), WOOD_D, "gloss", steps=32),
    ]
    return {"back": back, "main": main, "token": group(roll(.4, .075, ORANGE, IVORY, SUN), (0, 0, .083))}
