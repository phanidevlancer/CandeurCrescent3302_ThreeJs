#!/usr/bin/env python3
"""Validate binary STL files for printing (pure Python, no numpy).
Shells = triangles connected through shared EDGES (so separate volumes that only touch / overlap stay separate).
Per shell: watertight (every undirected edge used by exactly 2 triangles), consistently oriented (each directed edge
once and its reverse once), outward normals (signed volume > 0). Also: bounds (Y up), triangle count, degenerate
triangles, file size, the thinnest shell (smallest horizontal bbox side) and the lowest / highest point.
Usage: python3 tools/stl_check.py file.stl [more.stl …]   (exit 1 if any check fails)"""
import struct, sys
from collections import defaultdict

def load(path):
    with open(path, 'rb') as f:
        data = f.read()
    n = struct.unpack_from('<I', data, 80)[0]
    assert len(data) == 84 + 50 * n, 'not a binary STL (size mismatch)'
    return [struct.unpack_from('<12f', data, 84 + 50 * i)[3:] for i in range(n)], len(data)

def check(path):
    tris, size = load(path)
    vid = {}; T = []
    for t in tris:
        T.append(tuple(vid.setdefault((round(t[k], 4), round(t[k + 1], 4), round(t[k + 2], 4)), len(vid)) for k in (0, 3, 6)))
    pts = [None] * len(vid)
    for k, i in vid.items(): pts[i] = k
    degen = sum(1 for a, b, c in T if a == b or b == c or a == c)
    par = list(range(len(T)))
    def find(a):
        while par[a] != a:
            par[a] = par[par[a]]; a = par[a]
        return a
    edge_tri = {}
    for i, (a, b, c) in enumerate(T):
        for e in ((a, b), (b, c), (c, a)):
            k = (min(e), max(e))
            if k in edge_tri: par[find(i)] = find(edge_tri[k])
            else: edge_tri[k] = i
    shells = defaultdict(list)
    for i in range(len(T)): shells[find(i)].append(i)
    bad_open = bad_orient = inward = 0; thin = []
    for idx in shells.values():
        directed = defaultdict(int)
        for i in idx:
            a, b, c = T[i]
            for e in ((a, b), (b, c), (c, a)): directed[e] += 1
        und = defaultdict(int)
        for (a, b), k in directed.items(): und[(min(a, b), max(a, b))] += k
        vs = {j for i in idx for j in T[i]}
        bb = [(min(pts[j][k] for j in vs), max(pts[j][k] for j in vs)) for k in range(3)]
        if any(k != 2 for k in und.values()):
            bad_open += 1
            if bad_open <= 5: print('  open shell: %d tris, bounds %s' % (len(idx), [(round(a, 2), round(b, 2)) for a, b in bb]))
        if any(k != 1 or directed.get((b, a), 0) != 1 for (a, b), k in directed.items()): bad_orient += 1
        vol = 0.0
        for i in idx:
            (x1, y1, z1), (x2, y2, z2), (x3, y3, z3) = (pts[j] for j in T[i])
            vol += (x1 * (y2 * z3 - y3 * z2) - y1 * (x2 * z3 - x3 * z2) + z1 * (x2 * y3 - x3 * y2)) / 6
        if vol <= 0: inward += 1
        thin.append(min(bb[0][1] - bb[0][0], bb[2][1] - bb[2][0], bb[1][1] - bb[1][0]))
    mn = [min(p[k] for p in pts) for k in range(3)]; mx = [max(p[k] for p in pts) for k in range(3)]
    ok = not (bad_open or bad_orient or inward or degen)
    print(f'{path}: {size/1048576:.2f} MB, {len(T)} triangles, {len(shells)} shells, {degen} degenerate')
    print(f'  size mm: X {mx[0]-mn[0]:.2f} ({mn[0]:.2f}..{mx[0]:.2f})  Y {mx[1]-mn[1]:.2f} ({mn[1]:.2f}..{mx[1]:.2f})  Z {mx[2]-mn[2]:.2f} ({mn[2]:.2f}..{mx[2]:.2f})')
    print(f'  not watertight: {bad_open}  inconsistent orientation: {bad_orient}  inward: {inward}  thinnest shell bbox side: {min(thin):.3f} mm  -> {"OK" if ok else "FAIL"}')
    return ok

def min_width(path, res=0.1):
    """Thinnest solid seen from above: rasterise every upward face (top view, union) on a res-mm grid; per occupied cell
    take min(run along X, run along Z) of the occupied cells through it; report the minimum (± res)."""
    tris, _ = load(path)
    occ = {}
    for t in tris:
        a, b, c = (t[0], t[2]), (t[3], t[5]), (t[6], t[8])
        ny = (t[5] - t[2]) * (t[6] - t[0]) - (t[3] - t[0]) * (t[8] - t[2])   # y of (b-a)×(c-a)
        if ny <= 1e-9: continue                                               # upward faces only
        den = (b[1] - c[1]) * (a[0] - c[0]) + (c[0] - b[0]) * (a[1] - c[1])
        if abs(den) < 1e-12: continue
        i0, i1 = int(min(a[0], b[0], c[0]) // res), int(max(a[0], b[0], c[0]) // res)
        j0, j1 = int(min(a[1], b[1], c[1]) // res), int(max(a[1], b[1], c[1]) // res)
        for j in range(j0, j1 + 1):
            pz = (j + 0.5) * res
            for i in range(i0, i1 + 1):
                px = (i + 0.5) * res
                w0 = ((b[1] - c[1]) * (px - c[0]) + (c[0] - b[0]) * (pz - c[1])) / den
                w1 = ((c[1] - a[1]) * (px - c[0]) + (a[0] - c[0]) * (pz - c[1])) / den
                if w0 >= 0 and w1 >= 0 and w0 + w1 <= 1: occ[(i, j)] = 1
    runx, runz = {}, {}
    for (i, j) in occ:
        if (i - 1, j) not in occ:
            k = i
            while (k, j) in occ: k += 1
            for q in range(i, k): runx[(q, j)] = k - i
        if (i, j - 1) not in occ:
            k = j
            while (i, k) in occ: k += 1
            for q in range(j, k): runz[(i, q)] = k - j
    m, at = min((min(runx[c], runz[c]), c) for c in occ)
    print(f"  {path}: thinnest solid seen from above ≈ {m * res:.2f} mm (± {res} mm, {len(occ)} cells) at x {at[0]*res:.1f} z {at[1]*res:.1f}")
    return m * res

if __name__ == '__main__':
    args = [a for a in sys.argv[1:] if not a.startswith('--')]
    ok = all([check(p) for p in args])
    if '--minwidth' in sys.argv:
        for p in args: min_width(p)
    sys.exit(0 if ok else 1)
