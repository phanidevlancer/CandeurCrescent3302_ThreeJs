// Bedroom 2 · desk wall 'charcoal-moon-pipe' (owner reference 2026-11-12: references/bedroom-2/2026-11-12_desk-wall-charcoal-moon-pipe-shelves.png,
// "add this as one of the computer wall options"). WALL ONLY: desk, monitor, keyboard, mouse, PC, laptop stand and chair stay exactly as
// they are; the reference's butcher-block desk, studio monitors, microphone arm, desk riser, desk-top gadgets, fiddle-leaf fig and chest
// of drawers are NOT built.
// Mapping (coordinator brief): the reference's stacked shelves (its left) go at the WEST end above the laptop stand and the small ones on
// the door side → the composition is mirrored vs the photo (our side wall is on the right like the photo's, but the laptop sits west).
//   desk wall — buildMoonDeskWall, frame of studyWallDark (origin (4.78, −4.503), ry π, local x runs WEST 0 → 3.10):
//     matt charcoal paint end to end + 6 mm white skirting; warm LED line under the cove fascia + RectAreaLight washing down;
//     black SLATTED moon-phase panel 1.20 × 0.50 over the monitor (x 1.50–2.70, y 1.52–2.02; 6 cm east of the monitor centre so the upper west shelf clears it): frame, horizontal slats in the
//     centre band, chevron diagonal slats in both end fields (real slats, clipped polygons extruded), five natural-oak moon phases
//     (crescent → quarter → full → quarter → crescent, real terminator shapes);
//     two butcher-block oak shelves (0.46 × 0.20, 38 mm) at the west end over the laptop stand on black iron PIPE brackets (wall flange →
//     ½″ nipple → 90° elbow → riser → flange under the board): lower = full-size keyboard (Logitech model), upper (x 2.72–3.06) = graphite 65% keyboard; two small pipe shelves (0.32 × 0.16) on the door side at x 1.03–1.35 (outside the door-leaf zone): pastel 65%
//     keyboard, a small cat figure + pothos; an iron-pipe EDISON sconce under them (real bulb: clear amber glass + emissive filament + a small
//     RectAreaLight); in the door-leaf zone (x < 0.98 below 2.32) only flat things: white switch plate (6 mm), a flat mountain-lake print.
//   west wall — buildMoonWestWall, frame of westwall.js (origin (1.68, −4.503), ry +π/2, local x NORTH 0 → 0.85): charcoal + skirting,
//     the cove turns the corner, a black WIRE GRID (0.50 × 0.70, real 3 mm wires at 50 mm pitch, 5 mm border, on standoff clips) at
//     x 0.28–0.78, y 1.30–2.00 with headphones on an S-hook, a small wire shelf (candle jar, succulent), two clipped photos.
// Models: logitech_keyboard (Vertex_Bro, CC BY 4.0), decor_keyboard_mech (M.Reslan, CC BY 4.0) ×2, decor_headphones (AndreiVNK, CC BY 4.0),
// decor_figure_cat / decor_vase_small / decor_candle_jar / decor_pothos_pot (Poly Haven CC0 / decor library).
import { kit } from './retrowall.js';

export const MOON_REF = 'references/bedroom-2/2026-11-12_desk-wall-charcoal-moon-pipe-shelves.png';

function iron(K) {
  const { T, mat } = K;
  const IRON = mat({ color: 0x1e1e1f, roughness: 0.55, metalness: 0.6, name: '__pipe_black_iron' });
  const R = 0.0107;   // ½″ pipe, 21.3 mm OD
  const cylZ = (r, len, x, y, z0) => { const m = new T.Mesh(new T.CylinderGeometry(r, r, len, 16).rotateX(Math.PI / 2), IRON); m.position.set(x, y, z0 + len / 2); return m; };
  const cylY = (r, len, x, y0, z) => { const m = new T.Mesh(new T.CylinderGeometry(r, r, len, 16), IRON); m.position.set(x, y0 + len / 2, z); return m; };
  const elbow = (o, x, y, z, up = 1) => {
    // quarter bend: from (y, z) heading +z to (y + up·RB, z + RB) heading ±y
    const RB = 0.024, pts = [];
    for (let k = 0; k <= 8; k++) { const t = k / 8 * Math.PI / 2; pts.push(new T.Vector3(x, y + up * RB * (1 - Math.cos(t)), z + RB * Math.sin(t))); }
    o.add(new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts), 10, R + 0.0025, 14), IRON));
    o.add(cylZ(R + 0.004, 0.012, x, y, z - 0.006)); o.add(cylY(R + 0.004, 0.012, x, y + up * RB - 0.006, z + RB));
    return { y: y + up * RB, z: z + RB };
  };
  const flangeZ = (o, x, y, z) => { o.add(cylZ(0.032, 0.007, x, y, z)); o.add(cylZ(0.017, 0.016, x, y, z + 0.007)); };
  const flangeY = (o, x, y, z) => { o.add(cylY(0.032, 0.007, x, y - 0.007, z)); o.add(cylY(0.017, 0.016, x, y - 0.023, z)); };
  // shelf bracket: wall flange at (x, yb − drop), nipple out, elbow up, riser, flange under the board (bottom at yb)
  const bracket = (o, x, yb, depth) => {
    const drop = 0.10, y0 = yb - drop, zOut = Math.max(0.05, depth * 0.55);
    flangeZ(o, x, y0, 0.004); o.add(cylZ(R, zOut - 0.024, x, y0, 0.027));
    const e = elbow(o, x, y0, zOut, 1); o.add(cylY(R, yb - 0.023 - e.y, x, e.y, e.z)); flangeY(o, x, yb, e.z);
  };
  return { IRON, R, cylZ, cylY, elbow, flangeZ, bracket };
}

export function buildMoonDeskWall(ctx, { length = 3.1, ceiling = 2.98, leafTo = 0.98 } = {}) {
  const K = kit(ctx), { T, L, mat, at, loose, moods } = K, P = iron(K);
  const FLOOR = 0.056, TOP = Math.min(ceiling, 2.905);
  const CHAR = mat({ color: 0x45464a, roughness: 0.93, name: '__moon_charcoal_paint' });
  const SKIRT = mat({ color: 0xf0eee9, roughness: 0.55, name: '__moon_skirting_white' });
  const OAK = L.mat('Approved light oak', 0xc79a62);
  const BB = mat({ color: 0xc89660, roughness: 0.55, name: '__butcher_block_oak' });
  const SLAT = mat({ color: 0x151516, roughness: 0.6, name: '__moon_panel_black' });
  const root = new T.Group(), decor = new T.Group();
  root.add(at(new T.Mesh(new T.PlaneGeometry(length, TOP - 0.04), CHAR), length / 2, 0.04 + (TOP - 0.04) / 2, 0.003));
  root.add(L.box(length, 0.075, 0.006, SKIRT, length / 2, FLOOR, 0.003));
  K.cove(root, length, TOP);

  // ---------- moon-phase slat panel 1.20 × 0.50, centred over the monitor ----------
  { const pg = new T.Group(), W = 1.2, H = 0.5, B = 0.028, D0 = 0.012, SD = 0.016, X1 = 0.36;
    pg.add(L.box(W, H, D0, SLAT, 0, -H / 2, 0));                       // backing board
    const fr = (w, h, x, y) => pg.add(L.box(w, h, 0.03, SLAT, x, y, D0 - 0.002));
    fr(W, B, 0, -H / 2); fr(W, B, 0, H / 2 - B); fr(B, H - 2 * B, -W / 2 + B / 2, -H / 2 + B); fr(B, H - 2 * B, W / 2 - B / 2, -H / 2 + B);
    for (const sx of [-1, 1]) fr(0.02, H - 2 * B, sx * (X1 + 0.01), -H / 2 + B);
    // horizontal slats in the centre band
    const yb0 = -H / 2 + B + 0.008, yb1 = H / 2 - B - 0.008;
    for (let y = yb0; y + 0.016 <= yb1 + 0.0001; y += 0.028) pg.add(L.box(2 * X1, 0.016, SD, SLAT, 0, y, D0));
    // chevron diagonal slats in each end field: convex clip of 45° strips against the half-field rectangles
    const clip = (poly, a, b, c) => { const out = []; for (let i = 0; i < poly.length; i++) { const p = poly[i], q = poly[(i + 1) % poly.length], fp = a * p[0] + b * p[1] - c, fq = a * q[0] + b * q[1] - c;
      if (fp <= 0) out.push(p); if (fp * fq < 0) { const t = fp / (fp - fq); out.push([p[0] + t * (q[0] - p[0]), p[1] + t * (q[1] - p[1])]); } } return out; };
    const field = (x0, x1, y0, y1, dir) => {
      const n = [Math.SQRT1_2, dir * Math.SQRT1_2];   // strip normal
      for (let c = -1; c <= 1; c += 0.03) {
        let poly = [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];
        poly = clip(poly, n[0], n[1], c + 0.017); poly = clip(poly, -n[0], -n[1], -c);
        if (poly.length < 3) continue;
        const s = new T.Shape(poly.map(p => new T.Vector2(p[0], p[1])));
        const m = new T.Mesh(new T.ExtrudeGeometry(s, { depth: SD, bevelEnabled: false }), SLAT); m.position.z = D0; pg.add(m);
      }
    };
    for (const sx of [-1, 1]) { const xa = sx < 0 ? -W / 2 + B : X1 + 0.02, xb = sx < 0 ? -X1 - 0.02 : W / 2 - B;
      field(xa, xb, 0.002, H / 2 - B, sx); field(xa, xb, -H / 2 + B, -0.002, -sx); }
    // five oak moon phases (terminator = ellipse): c = −1 new … 0 quarter … 1 full; mirrored for the waning side
    const moon = (cx, r, c, flip) => { const pts = [], N = 24;
      for (let k = 0; k <= N; k++) { const y = -r + 2 * r * k / N, w = Math.sqrt(Math.max(0, r * r - y * y)); pts.push([-w, y]); }
      for (let k = N; k >= 0; k--) { const y = -r + 2 * r * k / N, w = Math.sqrt(Math.max(0, r * r - y * y)); pts.push([c * w, y]); }
      const s = new T.Shape(pts.map(p => new T.Vector2(flip ? -p[0] : p[0], p[1])));
      const m = new T.Mesh(new T.ExtrudeGeometry(s, { depth: 0.012, bevelEnabled: true, bevelThickness: 0.002, bevelSize: 0.0015, bevelSegments: 2 }), OAK); m.position.set(cx, 0, D0 + SD); pg.add(m); };
    [[-0.27, -0.45, false], [-0.135, 0, false], [0, 1, false], [0.135, 0, true], [0.27, -0.45, true]].forEach(([x, c, f]) => moon(x, 0.05, c, f));
    pg.position.set(2.10, 1.77, 0.004); root.add(pg); }

  // ---------- butcher-block shelves on iron pipe brackets ----------
  const shelf = (x0, x1, yb, d, th = 0.038) => { root.add(L.box(x1 - x0, th, d, BB, (x0 + x1) / 2, yb, 0.004, 0.003));
    for (const bx of [x0 + 0.07, x1 - 0.07]) P.bracket(root, bx, yb, d); return yb + th; };
  // west end, over the laptop stand (top 0.93): lower full-size keyboard, upper graphite 65% + cat figure
  // the upper shelf starts at 2.72, past the moon panel's west end (2.70); the lower one (top 1.34) sits under the panel (1.52)
  const tW1 = shelf(2.60, 3.06, 1.30, 0.20), tW2 = shelf(2.72, 3.06, 1.70, 0.20);
  const recolour = (o, fn) => o.traverse(c => { if (c.isMesh) { c.material = c.material.clone(); fn(c.material); } });
  { const kb = L.model && L.model('logitech_keyboard');
    if (kb) { const o = kb.obj; o.position.set(2.83, tW1, 0.05); decor.add(o); } }   // re-origined: back-face centre → keyboard back 5 cm off the wall
  { const kb = L.decor && L.decor('keyboard_mech', { l: 0.315 });
    if (kb) { recolour(kb, m => { if (/Chassis/i.test(m.name)) m.color.set(0x2c2c2e); else if (/Big/i.test(m.name)) m.color.set(0x5a5a5e); else m.color.set(0xd8d6d2); }); kb.position.set(2.89, tW2, 0.105); decor.add(kb); } }
  // door side (x ≥ 1.03, outside the door-leaf zone): two small shelves
  const tE1 = shelf(1.03, 1.35, 1.64, 0.16), tE2 = shelf(1.03, 1.35, 1.98, 0.16);
  { const kb = L.decor && L.decor('keyboard_mech', { l: 0.30 }); if (kb) { kb.position.set(1.19, tE1, 0.085); decor.add(kb); }
    const cat = L.decor && L.decor('figure_cat', { h: 0.12, fit: [0.10, 0.12, 0.10] }); if (cat) { cat.position.set(1.10, tE2, 0.08); decor.add(cat); }
    const p = L.decor && L.decor('pothos_pot', { fit: [0.13, 0.16, 0.12] }); if (p) { p.position.set(1.26, tE2, 0.08); decor.add(p); } }

  // ---------- Edison pipe sconce under the small shelves (real bulb + small real light) ----------
  { const x = 1.19, yw = 1.46, zOut = 0.13;
    P.flangeZ(root, x, yw, 0.004); root.add(P.cylZ(P.R, zOut - 0.027, x, yw, 0.027));
    const e = P.elbow(root, x, yw, zOut, -1);
    const BRASS = mat({ color: 0xb08a4a, roughness: 0.35, metalness: 0.9, name: '__edison_socket_brass' });
    decor.add(at(new T.Mesh(new T.CylinderGeometry(0.016, 0.016, 0.045, 18), BRASS), x, e.y - 0.0225, e.z));
    const prof = []; for (let k = 0; k <= 16; k++) { const t = k / 16, y = -t * 0.14; const r = t < 0.25 ? 0.012 + t * 0.06 : 0.032 * Math.sin(Math.min(1, (t - 0.1) / 0.9) * Math.PI) + 0.004; prof.push(new T.Vector2(Math.max(0.0015, r), y)); }
    const GLASS = new T.MeshPhysicalMaterial({ color: 0xffc98a, roughness: 0.05, transparent: true, opacity: 0.22, depthWrite: false, side: T.DoubleSide, emissive: 0xffa040, emissiveIntensity: 0.25, name: '__edison_glass_amber' });
    const bulb = new T.Mesh(new T.LatheGeometry(prof, 24), GLASS); bulb.position.set(x, e.y - 0.045, e.z); decor.add(bulb);
    const FIL = L.led(0xffa040, 5); moods.strips.push(FIL);
    const pts = []; for (let k = 0; k <= 24; k++) { const t = k / 24; pts.push(new T.Vector3(x + 0.012 * Math.sin(t * Math.PI * 6), e.y - 0.08 - 0.03 * t, e.z + 0.006 * Math.cos(t * Math.PI * 3))); }
    decor.add(new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts), 48, 0.0009, 4), FIL));
    for (const dx of [-0.012, 0.012]) decor.add(at(new T.Mesh(new T.CylinderGeometry(0.0006, 0.0006, 0.04, 4), FIL), x + dx, e.y - 0.07, e.z));
    // warm pool on the charcoal wall + light thrown into the corner of the desk
    K.area(root, 0.10, 0.10, x, e.y - 0.11, e.z - 0.01, x, e.y - 0.11, -1, 0xffa860);
    K.area(root, 0.06, 0.06, x, e.y - 0.15, e.z + 0.02, x + 0.3, 0.2, e.z + 0.5, 0xffa860); }

  // ---------- door-leaf zone: flat only (≤ 7 mm) ----------
  { const cv = K.canvas(240, 304), c = cv.getContext('2d'), sky = c.createLinearGradient(0, 0, 0, 152);
    sky.addColorStop(0, '#9aa3ab'); sky.addColorStop(1, '#d9dcdc'); c.fillStyle = sky; c.fillRect(0, 0, 240, 152);
    c.fillStyle = '#5b6168'; c.beginPath(); c.moveTo(0, 130); c.lineTo(70, 80); c.lineTo(120, 40); c.lineTo(165, 85); c.lineTo(240, 110); c.lineTo(240, 152); c.lineTo(0, 152); c.fill();
    c.fillStyle = '#e8eaea'; c.beginPath(); c.moveTo(105, 52); c.lineTo(120, 40); c.lineTo(136, 55); c.lineTo(124, 52); c.lineTo(115, 58); c.fill();
    for (let k = 0; k < 60; k++) { c.fillStyle = k % 3 ? '#2f4a2a' : '#7a5a24'; const tx = k * 4 + (k % 5), th = 18 + (k * 7) % 14; c.beginPath(); c.moveTo(tx, 152); c.lineTo(tx + 3, 152 - th); c.lineTo(tx + 6, 152); c.fill(); }
    const id = c.getImageData(0, 0, 240, 152); c.save(); c.translate(0, 304); c.scale(1, -1); c.putImageData(id, 0, 0); c.restore();
    const ref = c.getImageData(0, 0, 240, 152); c.putImageData(ref, 0, 152); c.globalAlpha = 0.35; c.fillStyle = '#3d4a52'; c.fillRect(0, 152, 240, 152); c.globalAlpha = 1;
    const img = c.getImageData(0, 0, 240, 152); const flip = K.canvas(240, 152), fc = flip.getContext('2d'); fc.putImageData(img, 0, 0);
    c.save(); c.translate(0, 304); c.scale(1, -1); c.globalAlpha = 0.6; c.drawImage(flip, 0, 0); c.restore(); c.globalAlpha = 1;
    const w = 0.30, h = 0.38, cx = leafTo / 2, y0 = 1.42;
    root.add(L.box(w, h, 0.006, mat({ color: 0x131313, roughness: 0.45, name: '__moon_flat_frame' }), cx, y0, 0.004));
    // in the wall group, not the decor group: in decor its box spanned the door sweep (false door clash in __app.audit)
    root.add(at(new T.Mesh(new T.PlaneGeometry(w - 0.03, h - 0.03), mat({ color: 0xffffff, map: K.texOf(cv), roughness: 0.7, name: '__moon_flat_lake' })), cx, y0 + h / 2, 0.0105)); }
  { const SW = mat({ color: 0xf3f2ee, roughness: 0.4, name: '__switch_plate_white' });
    root.add(L.box(0.086, 0.086, 0.006, SW, 0.90, 1.12, 0.004, 0.002));
    root.add(L.box(0.024, 0.040, 0.003, mat({ color: 0xe4e2dc, roughness: 0.35, name: '__switch_rocker' }), 0.90, 1.143, 0.0095)); }
  return { wall: { obj: root, moods }, decor: { obj: loose(decor) } };
}

export function buildMoonWestWall(ctx) {
  const K = kit(ctx), { T, L, mat, at, loose, moods } = K;
  const WL = 0.85, FLOOR = 0.056, TOP = 2.905;
  const CHAR = mat({ color: 0x45464a, roughness: 0.93, name: '__moon_charcoal_paint' });
  const SKIRT = mat({ color: 0xf0eee9, roughness: 0.55, name: '__moon_skirting_white' });
  const WIRE = mat({ color: 0x141414, roughness: 0.4, metalness: 0.7, name: '__wire_grid_black' });
  const root = new T.Group(), grid = new T.Group();
  root.add(at(new T.Mesh(new T.PlaneGeometry(WL, TOP - 0.04), CHAR), WL / 2, 0.04 + (TOP - 0.04) / 2, 0.003));
  root.add(L.box(WL, 0.075, 0.006, SKIRT, WL / 2, FLOOR, 0.003));
  K.cove(root, WL, TOP);
  // wire grid 0.50 × 0.70 on four standoff clips (wires 15 mm off the wall)
  const x0 = 0.28, x1 = 0.78, y0 = 1.30, y1 = 2.00, Z = 0.018, P = 0.05;
  const wx = (len, x, y, r) => { const m = new T.Mesh(new T.CylinderGeometry(r, r, len, 6).rotateZ(Math.PI / 2), WIRE); m.position.set(x, y, Z); grid.add(m); };
  const wy = (len, x, y, r) => { const m = new T.Mesh(new T.CylinderGeometry(r, r, len, 6), WIRE); m.position.set(x, y, Z + 0.003); grid.add(m); };
  for (let y = y0; y <= y1 + 1e-6; y += P) wx(x1 - x0, (x0 + x1) / 2, y, y === y0 || Math.abs(y - y1) < 1e-6 ? 0.0028 : 0.0016);
  for (let x = x0; x <= x1 + 1e-6; x += P) wy(y1 - y0, x, (y0 + y1) / 2, x === x0 || Math.abs(x - x1) < 1e-6 ? 0.0028 : 0.0016);
  for (const [cx, cy] of [[x0 + 0.05, y0], [x1 - 0.05, y0], [x0 + 0.05, y1], [x1 - 0.05, y1]]) grid.add(at(new T.Mesh(new T.CylinderGeometry(0.007, 0.007, Z, 10).rotateX(Math.PI / 2), WIRE), cx, cy, Z / 2 + 0.004));
  // S-hook + headphones
  { const hx = 0.43, hy = 1.85, c = new T.CatmullRomCurve3([new T.Vector3(hx, hy + 0.012, Z - 0.004), new T.Vector3(hx, hy + 0.02, Z + 0.012), new T.Vector3(hx, hy - 0.01, Z + 0.02), new T.Vector3(hx, hy - 0.03, Z + 0.03), new T.Vector3(hx, hy - 0.02, Z + 0.045)]);
    grid.add(new T.Mesh(new T.TubeGeometry(c, 12, 0.0018, 5), WIRE));
    const hp = L.decor && L.decor('headphones', { h: 0.20, fit: [0.19, 0.20, 0.10] });
    if (hp) { const b = new T.Box3().setFromObject(hp); hp.position.set(hx, hy - 0.025 - b.max.y + 0.004, Z + 0.006 - b.min.z); grid.add(hp); } }
  // small wire shelf (hooked on the grid) with a candle jar + succulent
  { const sx0 = 0.57, sx1 = 0.76, sy = 1.55, d = 0.10;
    for (let k = 0; k <= 4; k++) { const m = new T.Mesh(new T.CylinderGeometry(0.0018, 0.0018, d, 5).rotateX(Math.PI / 2), WIRE); m.position.set(sx0 + (sx1 - sx0) * k / 4, sy, Z + d / 2); grid.add(m); }
    wx(sx1 - sx0, (sx0 + sx1) / 2, sy, 0.0022); { const m = new T.Mesh(new T.CylinderGeometry(0.0022, 0.0022, sx1 - sx0, 5).rotateZ(Math.PI / 2), WIRE); m.position.set((sx0 + sx1) / 2, sy, Z + d); grid.add(m); }
    { const m = new T.Mesh(new T.CylinderGeometry(0.0022, 0.0022, sx1 - sx0, 5).rotateZ(Math.PI / 2), WIRE); m.position.set((sx0 + sx1) / 2, sy + 0.03, Z + d); grid.add(m); }
    for (const x of [sx0, sx1]) { const m = new T.Mesh(new T.CylinderGeometry(0.0018, 0.0018, 0.03, 5), WIRE); m.position.set(x, sy + 0.015, Z + d); grid.add(m); }
    const cj = L.decor && L.decor('candle_jar', { fit: [0.08, 0.10, 0.08] }); if (cj) { cj.position.set(0.62, sy + 0.002, Z + 0.05); grid.add(cj); }
    const pl = L.decor && L.decor('pothos_pot', { fit: [0.09, 0.12, 0.08] }); if (pl) { pl.position.set(0.71, sy + 0.002, Z + 0.05); grid.add(pl); } }
  // two clipped photos (flat) with small black clips
  [[0.60, 1.66, 0.04, '#7a8c6a'], [0.68, 1.72, -0.06, '#b07a4a']].forEach(([x, y, rz, col], k) => {
    const cv = K.canvas(120, 140), c = cv.getContext('2d'); c.fillStyle = '#f4f2ec'; c.fillRect(0, 0, 120, 140); const g = c.createLinearGradient(0, 10, 0, 110); g.addColorStop(0, '#c9d2d6'); g.addColorStop(1, col); c.fillStyle = g; c.fillRect(8, 8, 104, 100);
    c.fillStyle = 'rgba(30,30,30,0.6)'; c.beginPath(); c.moveTo(8, 108); c.lineTo(45, 60); c.lineTo(70, 85); c.lineTo(90, 70); c.lineTo(112, 108); c.fill();
    const m = at(new T.Mesh(new T.PlaneGeometry(0.075, 0.088), mat({ color: 0xffffff, map: K.texOf(cv), roughness: 0.6, side: T.DoubleSide, name: '__moon_photo_' + k })), x, y - 0.044, Z + 0.004); m.rotation.z = rz; grid.add(m);
    grid.add(L.box(0.014, 0.018, 0.006, WIRE, x, y - 0.006, Z + 0.003)); });
  root.add(loose(grid));
  return { obj: root, moods };
}
