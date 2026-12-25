"""Shapes several sets share: gears, plates with a hole, leaves, and moving a group of parts."""
from kit import *

FRONT = (math.pi / 2, 0, 0)  # turns a lathe's +z to face the viewer
SIDE = (0, math.pi / 2, 0)   # turns a cylinder's axis to run along x


def move(parts, loc=(0, 0, 0), rot=(0, 0, 0)):
    for p in parts:
        place(p, loc, rot)
    return parts


def plate(outer, inner, depth, loc, color, material="matte", bevel=.0, rot=(0, 0, 0), segs=1):
    """Flat plate in XZ with a hole: two loops with the same number of points."""
    bm, n = bmesh.new(), len(outer)
    loops = [[bm.verts.new((x, y, z)) for x, z in pts] for y in (-depth / 2, depth / 2) for pts in (outer, inner)]
    of, inf, ob_, ib = loops
    for a, b in ((of, inf), (inf, ib), (ib, ob_), (ob_, of)):
        for k in range(n):
            j = (k + 1) % n
            bm.faces.new((a[k], a[j], b[j], b[k]))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    return place(finish(bm, "p", color, material, bevel, segs), loc, rot)


def circle(r, n, cx=0, cz=0):
    return [(cx + r * math.cos(math.tau * k / n), cz + r * math.sin(math.tau * k / n)) for k in range(n)]


def gear(r, teeth, depth, loc, color, material="metal", spokes=4, rot=(0, 0, 0), bevel=.008, tooth=None):
    """Gear in XZ, axis along Y, centred on loc."""
    h = tooth or r * .2
    outer, inner = [], []
    for k in range(teeth):
        for f, rr in ((-.30, r - h), (-.17, r), (.17, r), (.30, r - h)):
            a = math.tau * (k + f) / teeth
            outer.append((rr * math.cos(a), rr * math.sin(a)))
            inner.append(((r - h) * .72 * math.cos(a), (r - h) * .72 * math.sin(a)))
    parts = [plate(outer, inner, depth, (0, 0, 0), color, material, bevel),
             cyl(r * .24, depth * 1.35, (0, 0, 0), color, material, FRONT, .012, 18)]
    rim = (r - h) * .78
    for k in range(spokes):
        a = math.tau * (k + .5) / spokes
        parts.append(box((rim, depth * .7, r * .15), (rim / 2 * math.cos(a), 0, rim / 2 * math.sin(a)), color, material, .008, (0, -a, 0), 1))
    return move(parts, loc, rot)


def leaf(base, azimuth, length, width, color, rise=1.0, droop=1.2, seg=12):
    """Thick bending leaf: starts at base, leaves at angle `rise` above the horizon and droops."""
    ob = ball(1, (0, 0, 0), color, "matte", seg=seg)
    ca, sa = math.cos(azimuth), math.sin(azimuth)
    for v in ob.data.vertices:
        u, side, t = (v.co.x + 1) / 2, v.co.y, v.co.z
        a = rise - droop * u / 2
        out, up = length * u * math.cos(a), length * u * math.sin(a) + t * .018 + abs(side) * width * .22
        w = side * width / 2 * (1.25 - .5 * u)
        v.co = (base[0] + out * ca - w * sa, base[1] + out * sa + w * ca, base[2] + up)
    return ob
