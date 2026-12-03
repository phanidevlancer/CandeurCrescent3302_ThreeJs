// Printable multi-material miniature of the flat (open-top dollhouse) → four binary STL files.
//   1 floor_base     solid slab 0 → 3.0 mm with a 0.6 mm groove (2.4 → 3.0) under every wall, door/window slot and railing,
//                    widened 0.2 mm per side. ONE watertight heightfield solid (no CSG, no overlapping shells).
//   2 walls          exterior walls ≥ 2.2 mm, partitions ≥ 1.6 mm, 22 mm tall (parapets at their real height), every
//                    door / window / slider = full-height slot (no lintels, no sills). One watertight heightfield solid
//                    per wall cluster, bottom at Y = 0 (prints separately, drops into the groove).
//   3 doors_windows  one insert per slot (door panel, slider frame, window frame with sill/solid parts) + balcony railings,
//                    0.2 mm clearance per side, bars ≥ 1.2 mm, laid flat on a print-bed grid (2 mm spacing).
//   4 furniture      the CURRENT design's floor-standing pieces as closed massing (typed: bed = base + mattress + headboard,
//                    chair = seat + back + 4 legs, table = top + 4 legs, shower = tray; everything else = stepped massing
//                    from the piece's own triangles), bottoms at Y = 0, in house positions (glued on the base).
// Source = the exported architecture (Blender wall pieces "… | pier", "… | lintel", "… | sill", balcony kerbs), never
// the rendered meshes. Units: 1 = 1 mm, Y up, model centred on x/z 0, X = east, Z = south (three.js frame).
// NOTE for the slicer: most slicers treat +Z as up → rotate 90° about X (or "place on face") after import.
import { STLExporter } from 'three/addons/exporters/STLExporter.js';

export const PRINT = {
  longSide: 250,      // mm, longest outer dimension of the flat
  slab: 3.0, groove: 0.6, tol: 0.2,
  wallH: 22.0, outerMin: 2.2, innerMin: 1.6,
  bar: 1.2, leg: 1.5, gap: 2.0, bedRow: 230,
  cell: 0.027,        // m, furniture raster (3 cells = 81 mm ≈ 1.28 mm printed: the narrowest feature kept)
  minTop: 0.12,       // m, plan cells lower than this are dropped (rugs, plinth recesses)
  standFrom: 0.3,     // m, a group whose lowest point is above this is floating / wall-hung / sits on something → skipped
  hungFrom: 0.8,      // m, meshes starting above this (wall cabinets, TVs, microwave on the worktop) are ignored
  parapet: 1.1,       // m, balcony glass balustrade top
};
export const FILES = ['floor_base', 'walls', 'doors_windows', 'furniture'];

// Flat outline (three.js metres, x east, z south): main flat to the outer wall faces, east balconies to the parapet face,
// master balcony + utility strip to z 7.327. The corridor outside the main door and the north service shafts are excluded.
export const OUTLINE = [[-0.2, -8.513], [10.48, -8.513], [10.48, -8.393], [12.54, -8.393], [12.54, 0.067], [10.48, 0.067],
  [10.48, 5.267], [10.44, 5.267], [10.44, 7.327], [-0.16, 7.327], [-0.16, 5.267], [-0.2, 5.267]];

const WALL_MAT = /warm ivory lime plaster/i;
const OUTER_RX = /perimeter|parapet|upstand|outer|return|base_rail/i;
const KERB_RX = /upstand|base_rail/i;
// furniture: skipped by group id / by name (fixtures, decor, light, soft furnishings, wall finishes, ceiling items)
const SKIP_RX = /curtain|ceiling-fan|(^|\/)ac$|plant|decor|lamp|light|chandelier|lantern|cushion|throw|rug|runner|dhurrie|jute|projector|string|-art|print|mirror|fittings|valve|faucet|blind|cassette|garment|hanging|monitor|-tv|inch|media|set-top|niche|drain|brass|linen|folded|book|shelf|shelves|dish|ceramic|botanical|triptych|picture|wall-to-ceiling|softwall|slat-wall|balcony-wall|east-panels|study-wall|west-wall|desk-wall|wall-decor|door-ledge|fluted|panel|shrine-walls|puja-doors|foyer|canopy|halo|glow|ceiling|sconce|pendant|vine|keyboard|mouse|laptop|pc$|underbed/i;
const SKIP_NAME_RX = /\brug\b|carpet|television|\bTV\b|chandelier|sconce|pendant|curtain|ceiling fan|plaster|art print/i;
const KEEP_RX = /gaming-wall|pipe-enclosure/i;

function inPoly(x, z, poly) {
  let c = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [xi, zi] = poly[i], [xj, zj] = poly[j];
    if ((zi > z) !== (zj > z) && x < (xj - xi) * (z - zi) / (zj - zi) + xi) c = !c;
  }
  return c;
}
// present in the current design, independent of view mode (room isolation, cutaway, furniture toggle, hidden walls)
function present(o) {
  if (o.userData.suppressed || o.userData.fixtureRetired) return false;
  for (let p = o.parent; p; p = p.parent) if (!p.visible && !p.isScene) return false;
  return true;
}
const isGlassy = m => !m || m.blending === 2 || (m.transparent && (m.opacity ?? 1) < 0.6) || /glass|glazing|wash|glow|halo|pool|neon/i.test(m.name || '');
const uniq = a => [...new Set(a.map(v => Math.round(v * 1e4) / 1e4))].sort((p, q) => p - q);

// ---- watertight heightfield on a non-uniform grid: cell (i, j) = [xs[i], xs[i+1]] × [zs[j], zs[j+1]], height h (0 = empty).
// Top + bottom face per cell, vertical faces split at every height level → every edge is shared by exactly 2 triangles.
function heightfield(THREE, xs, zs, h) {
  const nx = xs.length - 1, nz = zs.length - 1, H = (i, j) => (i < 0 || j < 0 || i >= nx || j >= nz) ? 0 : h[j * nx + i];
  const levels = [...new Set([0, ...h])].sort((a, b) => a - b), pos = [];   // exact values (rounding broke the level tests)
  const tri = (a, b, c, n) => {
    const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], vx = c[0] - a[0], vy = c[1] - a[1], vz = c[2] - a[2];
    const d = (uy * vz - uz * vy) * n[0] + (uz * vx - ux * vz) * n[1] + (ux * vy - uy * vx) * n[2];
    pos.push(...a, ...(d >= 0 ? b : c), ...(d >= 0 ? c : b));
  };
  const quad = (a, b, c, d, n) => { tri(a, b, c, n); tri(a, c, d, n); };
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) {
    const hc = H(i, j); if (hc <= 0) continue;
    const x0 = xs[i], x1 = xs[i + 1], z0 = zs[j], z1 = zs[j + 1];
    quad([x0, hc, z0], [x1, hc, z0], [x1, hc, z1], [x0, hc, z1], [0, 1, 0]);
    quad([x0, 0, z0], [x1, 0, z0], [x1, 0, z1], [x0, 0, z1], [0, -1, 0]);
    for (const [di, dj, n, A, B] of [[-1, 0, [-1, 0, 0], [x0, z0], [x0, z1]], [1, 0, [1, 0, 0], [x1, z0], [x1, z1]],
      [0, -1, [0, 0, -1], [x0, z0], [x1, z0]], [0, 1, [0, 0, 1], [x0, z1], [x1, z1]]]) {
      const hn = H(i + di, j + dj); if (hn >= hc) continue;
      for (let k = 0; k < levels.length - 1; k++) {
        const la = levels[k], lb = levels[k + 1]; if (la < hn || lb > hc) continue;
        quad([A[0], la, A[1]], [B[0], la, B[1]], [B[0], lb, B[1]], [A[0], lb, A[1]], n);
      }
    }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.computeVertexNormals();
  return g;
}
// rects [x0, x1, z0, z1, h] → cell heights (max of covering rects; optional base height for cells inside the outline)
function rasterRects(rects, poly, baseH = 0) {
  const xs = uniq([...rects.flatMap(r => [r[0], r[1]]), ...(baseH ? poly.map(p => p[0]) : [])]);
  const zs = uniq([...rects.flatMap(r => [r[2], r[3]]), ...(baseH ? poly.map(p => p[1]) : [])]);
  const nx = xs.length - 1, nz = zs.length - 1, h = new Array(nx * nz).fill(0);
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) {
    const cx = (xs[i] + xs[i + 1]) / 2, cz = (zs[j] + zs[j + 1]) / 2;
    if (!inPoly(cx, cz, poly)) continue;
    let v = baseH;
    for (const r of rects) if (cx > r[0] && cx < r[1] && cz > r[2] && cz < r[3]) v = baseH ? Math.min(v, r[4]) : Math.max(v, r[4]);
    h[j * nx + i] = v;
  }
  return { xs, zs, h };
}
const boxGeo = (THREE, x0, y0, z0, x1, y1, z1) => { const g = new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0); g.translate((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2); return g; };

export function buildPrint({ THREE, scene, groups }) {
  scene.updateMatrixWorld(true);
  const P = PRINT, xs = OUTLINE.map(p => p[0]), zs = OUTLINE.map(p => p[1]);
  const X0 = Math.min(...xs), X1 = Math.max(...xs), Z0 = Math.min(...zs), Z1 = Math.max(...zs), CX = (X0 + X1) / 2, CZ = (Z0 + Z1) / 2;
  const s = P.longSide / Math.max(X1 - X0, Z1 - Z0);   // mm per metre
  const MX = x => (x - CX) * s, MZ = z => (z - CZ) * s;
  const poly = OUTLINE.map(([x, z]) => [MX(x), MZ(z)]);
  const capH = P.wallH - P.groove;                      // visible wall height above the floor (mm)
  const out = Object.fromEntries(FILES.map(f => [f, []])), pre = Object.fromEntries(FILES.map(f => [f, []]));
  const info = { scale: s, ratio: 1000 / s, footprint: [(X1 - X0) * s, (Z1 - Z0) * s], realCutM: capH / s, walls: [], thickened: [], inserts: [], furniture: [], skipped: [] };
  const add = (file, geo, name, exportXf, previewXf) => {   // exportXf / previewXf(mesh) set the transform for each use
    const m = new THREE.Mesh(geo); m.name = name; exportXf?.(m); out[file].push(m);
    const p = new THREE.Mesh(geo); p.name = name; (previewXf || exportXf)?.(p); pre[file].push(p);
  };

  // ---- architecture: wall pieces, slots (lintels), sills, kerbs
  const tb = new THREE.Box3(), pieces = [];
  scene.traverse(o => {
    if (!o.isMesh || o.userData.cat !== 'arch' || !WALL_MAT.test(o.material?.name || '') || o.userData.suppressed) return;
    tb.setFromObject(o);
    if (tb.max.y - tb.min.y < 0.2 || !inPoly((tb.min.x + tb.max.x) / 2, (tb.min.z + tb.max.z) / 2, OUTLINE)) return;
    pieces.push({ name: o.name || '', b: tb.clone() });
  });
  const thick = (p, outer) => {   // footprint in mm, thickened about the centreline
    let x0 = MX(p.b.min.x), x1 = MX(p.b.max.x), z0 = MZ(p.b.min.z), z1 = MZ(p.b.max.z);
    const alongX = x1 - x0 >= z1 - z0, t = alongX ? z1 - z0 : x1 - x0, min = outer ? P.outerMin : P.innerMin;
    if (t < min) { const d = (min - t) / 2; if (alongX) { z0 -= d; z1 += d; } else { x0 -= d; x1 += d; } info.thickened.push([p.name || 'wall', +t.toFixed(2), min]); }
    return { x0, x1, z0, z1, alongX, t: Math.max(t, min) };
  };
  const same = (a, b) => Math.abs(a.min.x - b.min.x) < 0.005 && Math.abs(a.max.x - b.max.x) < 0.005 && Math.abs(a.min.z - b.min.z) < 0.005 && Math.abs(a.max.z - b.max.z) < 0.005;
  const sills = pieces.filter(p => /\|_?sill/.test(p.name));
  const lintels = pieces.filter(p => /\|_?lintel/.test(p.name));
  const kerbs = pieces.filter(p => KERB_RX.test(p.name));
  let wallP = pieces.filter(p => !sills.includes(p) && !lintels.includes(p) && !kerbs.includes(p));
  // option walls raised to the ceiling sit on a named pier with the same footprint → one wall (named, tallest)
  wallP = wallP.filter(p => !(!p.name && wallP.some(q => q.name && same(q.b, p.b) && (q.b.max.y = Math.max(q.b.max.y, p.b.max.y)))));
  const walls = wallP.map(p => { const r = thick(p, OUTER_RX.test(p.name)); r.h = Math.min(P.wallH, P.groove + p.b.max.y * s); r.name = p.name; return r; });
  walls.forEach(w => info.walls.push([w.name, +w.t.toFixed(2), +w.h.toFixed(2)]));

  // slots: free gap along the line between wall pieces
  const freeGap = (r) => {
    let a = r.alongX ? r.x0 : r.z0, b = r.alongX ? r.x1 : r.z1;
    for (const w of walls) {
      const band = r.alongX ? (w.z1 > r.z0 + 1e-3 && w.z0 < r.z1 - 1e-3) : (w.x1 > r.x0 + 1e-3 && w.x0 < r.x1 - 1e-3); if (!band) continue;
      const w0 = r.alongX ? w.x0 : w.z0, w1 = r.alongX ? w.x1 : w.z1;
      if (w1 > a && w0 <= a + 1e-3) a = w1; if (w0 < b && w1 >= b - 1e-3) b = w0;
    }
    return [a, b];
  };
  const slots = [];
  for (const l of lintels) {
    const r = thick(l, OUTER_RX.test(l.name)), sill = sills.find(q => same(q.b, l.b)), span = (r.alongX ? l.b.max.x - l.b.min.x : l.b.max.z - l.b.min.z);
    r.kind = sill ? 'window' : (l.b.min.y >= 2.35 && span >= 2.0 ? 'slider' : 'door'); r.sillM = sill ? sill.b.max.y : 0; r.spanM = span; r.name = l.name;
    [r.a, r.b] = freeGap(r); slots.push(r);
  }
  for (const k of kerbs) {
    const r = thick(k, true); r.kind = 'railing'; r.name = k.name; r.spanM = r.alongX ? k.b.max.x - k.b.min.x : k.b.max.z - k.b.min.z;
    [r.a, r.b] = freeGap(r); slots.push(r);
  }
  for (const r of slots) if (r.alongX) { r.x0 = r.a; r.x1 = r.b; } else { r.z0 = r.a; r.z1 = r.b; }

  // ---- FILE 1 floor base: 3.0 everywhere inside the outline, 2.4 in the grooves (walls + slots, widened by tol)
  const T = P.tol, grooveRects = [...walls, ...slots].map(r => [r.x0 - T, r.x1 + T, r.z0 - T, r.z1 + T, P.slab - P.groove]);
  { const { xs: gx, zs: gz, h } = rasterRects(grooveRects, poly, P.slab); add('floor_base', heightfield(THREE, gx, gz, h), 'floor_base'); }

  // ---- FILE 2 walls (bottom at Y 0; preview seated in the groove)
  { const { xs: gx, zs: gz, h } = rasterRects(walls.map(w => [w.x0, w.x1, w.z0, w.z1, w.h]), poly);
    add('walls', heightfield(THREE, gx, gz, h), 'walls', null, m => { m.position.y = P.slab - P.groove; }); }

  // ---- FILE 3 doors / windows / railings: insert shape in local XY (x along the slot, y up from the groove floor), extruded t
  const bed = [];
  for (const r of slots) {
    const w = r.b - r.a - 2 * T, t = r.t - 2 * T, B = P.bar, floorY = P.groove;
    if (w < 2 || t < B - 1e-6) { info.inserts.push([r.name, r.kind, 'slot too small']); continue; }
    const H = r.kind === 'railing' ? Math.min(P.wallH, floorY + P.parapet * s) : P.wallH;
    // the insert lies flat: local x = along the slot, z = height (0 = groove floor), y = thickness 0 → t.
    // Built as a cell grid (solid / hole) through the watertight heightfield mesher (earcut caps with collinear hole edges
    // gave T-junctions).
    const holes = [], hole = (x0, y0, x1, y1) => { if (x1 - x0 >= 0.8 && y1 - y0 >= 0.8) holes.push([x0, x1, y0, y1]); };
    const panes = (n, y0, y1) => { const pw = (w - B * (n + 1)) / n; for (let k = 0; k < n; k++) hole(B + k * (pw + B), y0, B + k * (pw + B) + pw, y1); };
    if (r.kind === 'slider') panes(2, floorY + B, H - B);
    else if (r.kind === 'window') { const y0 = floorY + r.sillM * s + B; if (y0 < H - B - 1) panes(r.spanM >= 1.2 ? 2 : 1, y0, H - B); }
    else if (r.kind === 'railing') {   // kerb zone solid, top rail, balusters ≥ 1.2 mm with ≈ 2.8 mm gaps
      const y0 = floorY + 0.32 * s, nb = Math.max(1, Math.round((w - B) / 4.0)), gw = (w - B * (nb + 1)) / nb;
      for (let k = 0; k < nb; k++) hole(B + k * (gw + B), y0, B + k * (gw + B) + gw, H - B);
    }
    const ix = uniq([0, w, ...holes.flatMap(q => [q[0], q[1]])]), iz = uniq([0, H, ...holes.flatMap(q => [q[2], q[3]])]);
    const ih = []; for (let j = 0; j < iz.length - 1; j++) for (let i = 0; i < ix.length - 1; i++) {
      const cx = (ix[i] + ix[i + 1]) / 2, cz = (iz[j] + iz[j + 1]) / 2; ih.push(holes.some(q => cx > q[0] && cx < q[1] && cz > q[2] && cz < q[3]) ? 0 : t); }
    const geo = heightfield(THREE, ix, iz, ih), nHoles = holes.length;
    const name = `${r.kind}:${r.name}`, it = { r, w, t, H, name, geo };
    bed.push(it);
    info.inserts.push([r.name, r.kind, +w.toFixed(2), +t.toFixed(2), +H.toFixed(2), nHoles]);
  }
  // print-bed layout: shelf packing, longest first, flat (largest face on Y 0)
  bed.sort((p, q) => q.w - p.w);
  let bx = 0, bz = 0, rowH = 0; const placed = [];
  for (const it of bed) {
    if (bx > 0 && bx + it.w > P.bedRow) { bx = 0; bz += rowH + P.gap; rowH = 0; }
    placed.push([it, bx, bz]); bx += it.w + P.gap; rowH = Math.max(rowH, it.H);
  }
  const bw = Math.max(...placed.map(([it, x]) => x + it.w)), bd = bz + rowH;
  for (const [it, x, z] of placed) {
    const r = it.r;
    add('doors_windows', it.geo, it.name,
      m => { m.position.set(x - bw / 2, 0, z - bd / 2); },   // already flat: thickness = Y
      m => { // stand up (height z → Y, thickness → z −t…0), then turn along the wall
        if (r.alongX) { m.rotation.set(-Math.PI / 2, 0, 0, 'YXZ'); m.position.set(r.a + T, P.slab - P.groove, (r.z0 + r.z1) / 2 + it.t / 2); }
        else { m.rotation.set(-Math.PI / 2, -Math.PI / 2, 0, 'YXZ'); m.position.set((r.x0 + r.x1) / 2 - it.t / 2, P.slab - P.groove, r.a + T); } });
  }
  info.printBed = [+bw.toFixed(1), +bd.toFixed(1)];

  // ---- FILE 4 furniture
  const C = P.cell, capM = capH / s, v = [new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3()], e1 = new THREE.Vector3(), e2 = new THREE.Vector3(), n = new THREE.Vector3();
  const fbox = (x0, y0, z0, x1, y1, z1) => boxGeo(THREE, x0, y0, z0, x1, y1, z1);
  for (const g of groups.values()) {
    const label = g.id + ' ' + (g.name || '');
    if (!present(g.pivot) || !g.pivot.visible) continue;
    const shower = /shower tray/i.test(g.name || '');
    if (!shower && !KEEP_RX.test(label) && (g.fixture || SKIP_RX.test(g.id) || SKIP_NAME_RX.test(g.name || '') || /shower/i.test(g.name || ''))) { info.skipped.push([g.id, 'type']); continue; }
    const meshes = [], gb = new THREE.Box3();
    g.pivot.traverse(o => { if (o.isMesh && present(o) && !isGlassy(o.material) && o.geometry?.attributes?.position) { const mb = new THREE.Box3().setFromObject(o); if (mb.min.y <= P.hungFrom) { meshes.push(o); gb.union(mb); } } });
    if (!meshes.length) continue;
    if (gb.min.y > P.standFrom) { info.skipped.push([g.id, 'not floor-standing']); continue; }
    const pieces3 = [], name = (g.name || g.id).split(' (')[0].slice(0, 60);
    if (shower) {   // tray only (glass screens are not printed)
      const tray = new THREE.Box3(); meshes.forEach(o => { const mb = new THREE.Box3().setFromObject(o); if (mb.max.y < 0.3 && (mb.max.x - mb.min.x) * (mb.max.z - mb.min.z) > 0.1 && Math.min(mb.max.x - mb.min.x, mb.max.z - mb.min.z) > 0.15) tray.union(mb); });
      const b = tray.isEmpty() ? gb : tray;
      pieces3.push(fbox(MX(b.min.x), 0, MZ(b.min.z), MX(b.max.x), tray.isEmpty() ? P.bar : Math.min(Math.max(P.bar, (b.max.y - b.min.y) * s), 0.15 * s), MZ(b.max.z)));
      info.furniture.push([g.id, name, 'shower tray', 1]);
      add('furniture', mergeList(THREE, pieces3), 'furn:' + g.id, null, m => { m.position.y = P.slab; });
      continue;
    }
    const gx0 = Math.floor(gb.min.x / C), gz0 = Math.floor(gb.min.z / C), nx = Math.ceil(gb.max.x / C) - gx0, nz = Math.ceil(gb.max.z / C) - gz0;
    if (nx < 3 || nz < 3 || nx * nz > 400000) { info.skipped.push([g.id, 'too small']); continue; }
    const tops = new Map(), bots = new Map(), push = (m, k, y) => { let a = m.get(k); if (!a) m.set(k, a = []); a.push(y); };
    for (const o of meshes) {
      const pos = o.geometry.attributes.position, idx = o.geometry.index, mw = o.matrixWorld, flip = mw.determinant() < 0;
      const both = o.material.side === 2, cnt = idx ? idx.count : pos.count;
      for (let i = 0; i < cnt; i += 3) {
        for (let k = 0; k < 3; k++) v[k].fromBufferAttribute(pos, idx ? idx.getX(i + k) : i + k).applyMatrix4(mw);
        e1.subVectors(v[1], v[0]); e2.subVectors(v[2], v[0]); n.crossVectors(e1, e2); if (flip) n.negate();
        const ny = n.y / (n.length() || 1); if (Math.abs(ny) < 0.05) continue;
        const ax = v[0].x, az = v[0].z, bx2 = v[1].x, bz2 = v[1].z, cx = v[2].x, cz = v[2].z;
        const den = (bz2 - cz) * (ax - cx) + (cx - bx2) * (az - cz); if (Math.abs(den) < 1e-12) continue;
        const i0 = Math.max(0, Math.ceil(Math.min(ax, bx2, cx) / C - 0.5) - gx0), i1 = Math.min(nx - 1, Math.floor(Math.max(ax, bx2, cx) / C - 0.5) - gx0);
        const j0 = Math.max(0, Math.ceil(Math.min(az, bz2, cz) / C - 0.5) - gz0), j1 = Math.min(nz - 1, Math.floor(Math.max(az, bz2, cz) / C - 0.5) - gz0);
        for (let j = j0; j <= j1; j++) for (let ii = i0; ii <= i1; ii++) {
          const px = (ii + gx0 + 0.5) * C, pz = (j + gz0 + 0.5) * C;
          const w0 = ((bz2 - cz) * (px - cx) + (cx - bx2) * (pz - cz)) / den, w1 = ((cz - az) * (px - cx) + (ax - cx) * (pz - cz)) / den, w2 = 1 - w0 - w1;
          if (w0 < 0 || w1 < 0 || w2 < 0) continue;
          const y = w0 * v[0].y + w1 * v[1].y + w2 * v[2].y, key = j * nx + ii;
          if (ny > 0 || both) push(tops, key, y);
          if (ny < 0 || both) push(bots, key, y);
        }
      }
    }
    // height per cell = highest top surface (capped at the wall cut), if the cell is supported low enough
    const Hc = new Float32Array(nx * nz);
    for (const [key, Tp] of tops) {
      const Bt = bots.get(key), b0 = Bt ? Math.min(...Bt) : Math.min(...Tp);
      if (b0 > P.hungFrom) continue;
      const t = Math.min(Math.max(...Tp), capM), ii = key % nx, j = (key / nx) | 0;
      if (t >= P.minTop && inPoly((ii + gx0 + 0.5) * C, (j + gz0 + 0.5) * C, OUTLINE)) Hc[key] = t;
    }
    const open = (occ) => {   // 3×3 opening: drops features narrower than 3 cells (81 mm ≈ 1.28 mm printed)
      const er = new Uint8Array(nx * nz), o2 = new Uint8Array(nx * nz);
      for (let j = 1; j < nz - 1; j++) for (let i = 1; i < nx - 1; i++) {
        let ok = 1; for (let dj = -1; dj <= 1 && ok; dj++) for (let di = -1; di <= 1; di++) if (!occ[(j + dj) * nx + i + di]) { ok = 0; break; }
        er[j * nx + i] = ok;
      }
      for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) if (er[j * nx + i]) for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++) o2[(j + dj) * nx + i + di] = occ[(j + dj) * nx + i + di];
      return o2;
    };
    const occ = open(Uint8Array.from(Hc, h => h > 0 ? 1 : 0));
    const cells = []; for (let k = 0; k < Hc.length; k++) if (occ[k]) cells.push(k);
    if (!cells.length) { info.skipped.push([g.id, 'nothing printable']); continue; }
    // occupied bounds (m) + edge strips → "back" / "head" side = the edge with the highest mean height
    let ci0 = 1e9, ci1 = -1, cj0 = 1e9, cj1 = -1; for (const k of cells) { const i = k % nx, j = (k / nx) | 0; ci0 = Math.min(ci0, i); ci1 = Math.max(ci1, i); cj0 = Math.min(cj0, j); cj1 = Math.max(cj1, j); }
    const bx0 = (ci0 + gx0) * C, bx1 = (ci1 + 1 + gx0) * C, bz0 = (cj0 + gz0) * C, bz1 = (cj1 + 1 + gz0) * C;
    const hs = cells.map(k => Hc[k]).sort((a, b) => a - b), q = f => hs[Math.min(hs.length - 1, Math.floor(f * hs.length))];
    const edgeMean = (sel) => { let sum = 0, c = 0; for (const k of cells) { const i = k % nx, j = (k / nx) | 0; if (sel(i, j)) { sum += Hc[k]; c++; } } return c ? sum / c : 0; };
    const sw = 2;
    const sides = [['W', edgeMean(i => i <= ci0 + sw)], ['E', edgeMean(i => i >= ci1 - sw)], ['N', edgeMean((i, j) => j <= cj0 + sw)], ['S', edgeMean((i, j) => j >= cj1 - sw)]].sort((a, b) => b[1] - a[1]);
    const back = sides[0][0];
    const type = /(^|\/)bed$/.test(g.id) ? 'bed' : /dining-chair|(^|\/)chair$/.test(g.id) ? 'chair' : /dining-table|coffee-table|side-table|(^|\/)desk$/.test(g.id) ? 'table' : 'massing';
    // mm helpers in plan; strip(side, depth) = rect along an edge
    const R = { x0: MX(bx0), x1: MX(bx1), z0: MZ(bz0), z1: MZ(bz1) }, Y = m => m * s;
    const strip = (side, d, inset = 0) => side === 'W' ? [R.x0 + inset, R.x0 + d, R.z0 + inset, R.z1 - inset] : side === 'E' ? [R.x1 - d, R.x1 - inset, R.z0 + inset, R.z1 - inset]
      : side === 'N' ? [R.x0 + inset, R.x1 - inset, R.z0 + inset, R.z0 + d] : [R.x0 + inset, R.x1 - inset, R.z1 - d, R.z1 - inset];
    const rect = (r4, y0, y1) => pieces3.push(fbox(r4[0], y0, r4[2], r4[1], y1, r4[3]));
    const legs = (r4, top, inset) => { const L = P.leg; for (const [x, z] of [[r4[0] + inset, r4[2] + inset], [r4[1] - inset - L, r4[2] + inset], [r4[0] + inset, r4[3] - inset - L], [r4[1] - inset - L, r4[3] - inset - L]]) pieces3.push(fbox(x, 0, z, x + L, top, z + L)); };
    const full = [R.x0, R.x1, R.z0, R.z1];
    if (type === 'table') {
      const top = Y(q(0.6)), th = Math.max(P.bar, Y(0.04));
      rect(full, top - th, top); legs(full, top - th + 0.05, Math.max(0.1, Y(0.04)));
      info.furniture.push([g.id, name, 'table: top + 4 legs', +top.toFixed(1)]);
    } else if (type === 'chair') {
      const seat = Y(q(0.35)), backH = Y(q(0.98)), th = Math.max(P.bar, Y(0.05)), bd = Math.max(P.bar, Y(0.06));
      rect(full, seat - th, seat); legs(full, seat - th + 0.05, 0.1);
      rect(strip(back, bd + 0.05, 0.05), seat - th + 0.05, Math.max(seat + 1, backH));
      info.furniture.push([g.id, name, `chair: seat + back (${back}) + 4 legs`, +backH.toFixed(1)]);
    } else if (type === 'bed') {
      const mat = Y(q(0.5)), head = Y(q(0.99)), base = Math.max(P.bar, mat - Y(0.22)), hb = Math.max(P.innerMin, Y(0.08));
      const opp = { W: 'E', E: 'W', N: 'S', S: 'N' }[back];
      const baseR = strip(opp, (back === 'W' || back === 'E' ? R.x1 - R.x0 : R.z1 - R.z0) - hb + 0.05);
      rect(baseR, 0, base);
      const ins = Y(0.03), mr = [baseR[0] + ins, baseR[1] - ins, baseR[2] + ins, baseR[3] - ins]; rect(mr, base - 0.05, mat);
      rect(strip(back, hb, 0), 0, Math.max(mat + 1, head));
      info.furniture.push([g.id, name, `bed: base + mattress + headboard (${back})`, +head.toFixed(1)]);
    } else {
      // stepped massing: ≤ 3 height levels, each level region → boxes (overlapping slightly, distinct vertices)
      const hist = new Map(); for (const k of cells) { const r = Math.min(Math.round(Hc[k] * 20) / 20, capM); hist.set(r, (hist.get(r) || 0) + 1); }
      let L = [...hist].sort((a, b) => a[0] - b[0]).map(([h, c]) => ({ h, c }));
      while (L.length > 3) {
        let bi = 0; for (let i = 1; i < L.length - 1; i++) if (L[i + 1].h - L[i].h < L[bi + 1].h - L[bi].h) bi = i;
        const a = L[bi], b = L[bi + 1]; L.splice(bi, 2, { h: b.c >= a.c ? b.h : a.h, c: a.c + b.c });
      }
      const lvl = new Int8Array(nx * nz).fill(-1);
      for (const k of cells) { let best = 0; for (let i = 1; i < L.length; i++) if (Math.abs(L[i].h - Hc[k]) < Math.abs(L[best].h - Hc[k])) best = i; lvl[k] = best; }
      for (let li = 0; li < L.length; li++) {
        const reg = open(Uint8Array.from(lvl, l => l >= li ? 1 : 0)), used = new Uint8Array(nx * nz), e = 0.01 + 0.005 * li;
        for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) {
          if (!reg[j * nx + i] || used[j * nx + i]) continue;
          let i1 = i; while (i1 + 1 < nx && reg[j * nx + i1 + 1] && !used[j * nx + i1 + 1]) i1++;
          let j1 = j; for (;;) { const jj = j1 + 1; if (jj >= nz) break; let ok = true; for (let qq = i; qq <= i1; qq++) if (!reg[jj * nx + qq] || used[jj * nx + qq]) { ok = false; break; } if (!ok) break; j1 = jj; }
          for (let jj = j; jj <= j1; jj++) for (let qq = i; qq <= i1; qq++) used[jj * nx + qq] = 1;
          pieces3.push(fbox(MX((i + gx0) * C) - e, 0, MZ((j + gz0) * C) - e, MX((i1 + 1 + gx0) * C) + e, Math.min(capH, L[li].h * s), MZ((j1 + 1 + gz0) * C) + e));
        }
      }
      info.furniture.push([g.id, name, 'massing ' + L.map(l => +(l.h * s).toFixed(1)).join('/') + ' mm', pieces3.length]);
    }
    add('furniture', mergeList(THREE, pieces3), 'furn:' + g.id, null, m => { m.position.y = P.slab; });
  }
  return { out, pre, info, s, walls, inserts: bed };
}

// concatenate closed box geometries into one non-indexed geometry (shells stay separate closed volumes)
function mergeList(THREE, list) {
  const pos = [];
  for (const g of list) { const ng = g.index ? g.toNonIndexed() : g; pos.push(...ng.attributes.position.array); }
  const m = new THREE.BufferGeometry(); m.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); m.computeVertexNormals(); return m;
}

// fit check of every insert in its assembled position against the wall pieces and the groove (mm, plan)
export function fitReport(built) {
  const res = [];
  for (const m of built.pre.doors_windows) {
    m.updateMatrixWorld(true); if (!m.geometry.boundingBox) m.geometry.computeBoundingBox();
    const b = m.geometry.boundingBox.clone().applyMatrix4(m.matrixWorld), it = built.inserts.find(q => q.name === m.name);
    let minD = Infinity, overlap = false;
    for (const w of built.walls) {
      const dx = Math.max(w.x0 - b.max.x, b.min.x - w.x1), dz = Math.max(w.z0 - b.max.z, b.min.z - w.z1);
      if (dx < -1e-6 && dz < -1e-6) overlap = true;
      const d = dx > 0 && dz > 0 ? Math.hypot(dx, dz) : Math.max(dx, dz); if (d > -1e-6 && d < minD) minD = d;
    }
    const r = it.r, T = PRINT.tol, gr = [r.x0 - T, r.x1 + T, r.z0 - T, r.z1 + T];
    const inGroove = Math.min(b.min.x - gr[0], gr[1] - b.max.x, b.min.z - gr[2], gr[3] - b.max.z);
    res.push([m.name, +minD.toFixed(3), overlap, +inGroove.toFixed(3), +(b.max.y - b.min.y).toFixed(2)]);
  }
  return res;
}

export function exportGroup(THREE, meshes) {
  const root = new THREE.Group();
  for (const m of meshes) root.add(m);
  root.updateMatrixWorld(true);
  const flat = new THREE.Group();
  for (const m of meshes) { const g = m.geometry.clone(); g.applyMatrix4(m.matrixWorld); flat.add(new THREE.Mesh(g)); }   // baked world matrices
  for (const m of [...root.children]) root.remove(m);
  flat.updateMatrixWorld(true);
  return flat;
}

export function printableSTL(THREE, scene, groups, name) {
  const built = buildPrint({ THREE, scene, groups });
  const pick = name === 'assembled' ? FILES.flatMap(f => built.pre[f]) : name.startsWith('assembled:') ? built.pre[name.slice(10)] : built.out[name];   // assembled* = preview only
  if (!pick) throw new Error('unknown print file ' + name + ' (one of ' + FILES.join(', ') + ', assembled)');
  const flat = exportGroup(THREE, pick);
  const dv = new STLExporter().parse(flat, { binary: true });
  flat.traverse(o => o.geometry?.dispose());
  built.info.fit = fitReport(built);
  return { buffer: dv.buffer.slice(dv.byteOffset, dv.byteOffset + dv.byteLength), info: built.info };
}

// in-viewer preview: the assembled model (walls seated in the groove, inserts in their slots, furniture on the slab),
// shown at house size 4 m east of the balconies
let previewObj = null;
export function togglePreview(THREE, scene, groups) {
  if (previewObj) { scene.remove(previewObj); previewObj.traverse(o => o.geometry?.dispose()); previewObj = null; return false; }
  const built = buildPrint({ THREE, scene, groups }), cols = { floor_base: 0xb08a5a, walls: 0xf2f0ea, doors_windows: 0x3a2a20, furniture: 0x9aa3ad };
  const g = new THREE.Group(); g.name = 'print-preview';
  for (const f of FILES) { const mat = new THREE.MeshStandardMaterial({ color: cols[f], roughness: 0.8 }); for (const m of built.pre[f]) { m.material = mat; m.castShadow = m.receiveShadow = true; g.add(m); } }
  g.scale.setScalar(1 / built.s);
  g.position.set((OUTLINE.reduce((a, p) => Math.max(a, p[0]), -1e9) + OUTLINE.reduce((a, p) => Math.min(a, p[0]), 1e9)) / 2 + 17, 0, (Math.max(...OUTLINE.map(p => p[1])) + Math.min(...OUTLINE.map(p => p[1]))) / 2);
  scene.add(g); previewObj = g; return true;
}
