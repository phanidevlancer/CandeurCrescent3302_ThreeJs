// Kitchen fridge bay · real double-door refrigerator models whose doors open (owner 2026-11-12: "get nice double door fridge
// that opens as part of the model design, get multiple double door fridge options").
// Every model is a Sketchfab CC BY 4.0 file processed by tools/glb_fridge_split.py: the doors / drawer are separate nodes
// (door_l, door_r, drawer, door_a, door_b, door_top, door_bottom) in the model frame (floor, back-face centre, front +z).
// Each one becomes a mover here: cab doors swing on a pivot at the hinge edge just behind the door's front face; the
// French-door freezer drawer slides out. Models without a modelled interior get a liner, glass shelves, crisper, a cool
// LED strip (emissive only, no glow planes / lights) and a few groceries, so an open door never shows a hollow box.
//
// Bay (kitchen rule 23, measured 2026-11-12): west wall face x 6.885, clear z 1.67 (north) … 2.65 (west counter end),
// 1.844 m clear above the 0.056 finished floor under the bridge cabinet (bottom 1.90). Fridges stand 50 mm off the wall
// (ventilation), centred in the bay; full-height filler panels in the kitchen design's finish close each side to 15 mm.

import { makeStock, planSideBySide } from './groceries.js';

export const FRIDGE_MODELS = [
  { id: 'fr3-french-steel', key: 'fridge_french', type: 'french', finish: 'steel',
    name: 'Fridge 3 · French door + freezer drawer, stainless (Jimmy Johansson, CC BY 4.0)',
    summary: 'French-door refrigerator, 910 × 1800 × 678 mm (≈ 600 L class), real model size: two fridge doors on top with door bins and glass shelves, a full-width bottom freezer drawer that slides out. Brushed stainless. Doors open 90° on the counter side and 110° on the passage side; 15 mm filler panels each side, 44 mm above, 50 mm ventilation behind.',
    search: ['french door refrigerator kitchen india', 'french door fridge bottom freezer stainless'] },
  { id: 'fr4-sbs-black-glass', key: 'fridge_sbs_modern', type: 'sbs', finish: 'black-glass',
    name: 'Fridge 4 · Side-by-side with water dispenser, black glass (dylanheyes, CC BY 4.0)',
    summary: 'Side-by-side refrigerator, 902 × 1780 × 704 mm (≈ 650 L class): freezer on the left with water / ice dispenser and touch panel, fresh food on the right, both full-height doors open. Finish: black glass doors and cabinet with steel handles. 15 mm filler panels each side.',
    search: ['side by side refrigerator black glass kitchen', 'black glass side by side fridge india'] },
  { id: 'fr5-bottom-matte-black', key: 'fridge_bottom_freezer', type: 'bottom', finish: 'matte-black',
    name: 'Fridge 5 · Bottom-freezer double door, matte black (patrakeevasveta, CC BY 4.0)',
    summary: 'Bottom-mount double-door refrigerator, 580 × 1800 × 755 mm (≈ 350 L class, scaled from the 2.03 m model to fit under the bridge cabinet): fridge door on top, freezer door below, both hinged on the passage side so they open towards the counter; glass shelves, crisper and freezer bins inside. Narrower than the bay: 185 mm filler panels in the kitchen finish each side.',
    search: ['bottom freezer double door refrigerator black', 'bottom mount fridge kitchen cabinet filler'] },
  { id: 'fr6-top-freezer-grey', key: 'fridge_top_freezer', type: 'top', finish: 'grey-steel',
    name: 'Fridge 6 · Top-freezer double door, grey polished steel (Glowbox 3D, CC BY 4.0)',
    summary: 'The common Indian "double door": freezer on top, fridge below, 886 × 1780 × 765 mm (≈ 500 L class). Grey polished metal; both doors hinged on the passage side so they open towards the counter. 32 mm filler panels each side.',
    search: ['top freezer double door refrigerator india kitchen', 'double door fridge in kitchen niche'] },
  { id: 'fr7-french-beige-glass', key: 'fridge_french', type: 'french', finish: 'beige-glass',
    name: 'Fridge 7 · French door, satin beige glass panels (Jimmy Johansson, CC BY 4.0)',
    summary: 'Same French-door fridge as Fridge 3 (910 × 1800 × 678 mm) with a premium satin beige glass finish on the doors, drawer and sides (Bespoke-style panels), stainless handles; sits with the teak, cashmere and oak kitchens. 15 mm filler panels each side.',
    search: ['bespoke beige glass refrigerator kitchen', 'french door fridge beige glass panel'] },
];

const FILLER = { 'teak-blue': ['__kitchen_teak_flat', 0xa1602f], 'cashmere-sage': ['__kitchen_cashmere_matt', 0xcdbfad], 'sage-walnut': ['__kitchen_walnut_flat', 0x6b4a32],
  'oak-sage': ['__kitchen_oak_flat', 0xc49a6c], 'terracotta-walnut': ['__kitchen_walnut_flat', 0x6b4a32] };

// bay constants (world): fridges are placed with ry π/2 → builder +x = world −z (north), builder +z = world +x (aisle)
export const BAY = { wall: 6.885, back: 6.935, zN: 1.67, zS: 2.65, floor: 0.056, top: 1.90, side: 0.015 };

export function buildModelFridge(ctx, v, style) {
  const THREE = ctx.THREE, lib = ctx.lib, M = lib.mat, box = lib.box;
  const m = lib.model(v.key); if (!m) return null;
  const holder = m.obj; holder.updateMatrixWorld(true);
  const W = m.size.x, H = m.size.y, D = m.size.z;
  const bbOf = o => new THREE.Box3().setFromObject(o);
  const part = n => holder.getObjectByName(n);
  // exterior finish overrides (clone per fridge so nothing shared with other models changes)
  const swap = (test, mk) => holder.traverse(o => { if (o.isMesh && test(o.material.name || '')) o.material = mk(o.material); });
  if (v.finish === 'black-glass') swap(n => n === 'Fridge', () => new THREE.MeshPhysicalMaterial({ color: 0x0b0c0e, roughness: 0.08, metalness: 0.1, clearcoat: 1, clearcoatRoughness: 0.04, name: '__fridge_black_glass' }));
  if (v.finish === 'matte-black') swap(n => n === 'skin', () => new THREE.MeshPhysicalMaterial({ color: 0x1c1c1e, roughness: 0.62, metalness: 0.25, name: '__fridge_matte_black' }));
  if (v.finish === 'beige-glass') swap(n => n === 'skin', () => new THREE.MeshPhysicalMaterial({ color: 0xd9cbb3, roughness: 0.32, metalness: 0, clearcoat: 1, clearcoatRoughness: 0.12, name: '__fridge_beige_glass' }));
  // the vertex nearest the front at the hinge edge = door front face; the pivot sits 12 mm behind it
  const hingeZ = (o, x) => {
    let zMax = -Infinity; const p = new THREE.Vector3();
    o.traverse(c => { if (!c.isMesh) return; const a = c.geometry.attributes.position; c.updateWorldMatrix(true, false);
      for (let i = 0; i < a.count; i++) { p.fromBufferAttribute(a, i).applyMatrix4(c.matrixWorld); if (Math.abs(p.x - x) < 0.03 && p.z > zMax) zMax = p.z; } });
    return zMax - 0.012;
  };
  if (v.type === 'bottom') swap(n => n === 'glass', mt => { const c = mt.clone(); c.opacity = 0.16; c.color = new THREE.Color(0xeef4f6); c.depthWrite = false; return c; });
  let seq = 0;
  const tag = (o, spec) => { const id = 'fd' + (++seq); o.traverse(c => { if (c.isMesh) c.userData.moverSpec = { id, fitted: true, ...spec }; }); };
  const OPEN = 1.92, COUNTER = Math.PI / 2;   // 110° on the free (passage) side, 90° next to the counter
  // builder −x = world south = counter side, +x = north = passage side
  const door = (n, side, label) => {
    const o = part(n); if (!o) return null; const b = bbOf(o);
    const x = side > 0 ? b.max.x : b.min.x;   // side +1: hinge on the +x (north) edge
    tag(o, { type: 'cab', hinge: [x, 0, hingeZ(o, x)], a1: side > 0 ? OPEN : -COUNTER, label });
    return b;
  };
  const doors = [];
  if (v.type === 'french') { doors.push(door('door_l', -1, 'left fridge door'), door('door_r', 1, 'right fridge door'));
    const dr = part('drawer'); if (dr) tag(dr, { type: 'slide', slide: [0, 0, 0.46], label: 'freezer drawer' }); }
  if (v.type === 'sbs') doors.push(door('door_a', -1, 'freezer door'), door('door_b', 1, 'fridge door'));
  if (v.type === 'top') doors.push(door('door_top', 1, 'freezer door'), door('door_bottom', 1, 'fridge door'));
  if (v.type === 'bottom') doors.push(door('door_top', 1, 'fridge door'), door('door_bottom', 1, 'freezer door'));
  const root = new THREE.Group(); root.add(holder); holder.updateMatrixWorld(true);
  // groceries (vegetarian; real scanned produce + printed packs, layouts/kitchen/groceries.js)
  const ST = makeStock({ model: lib.model });
  const onBody = list => ST.put(root, list);
  const inDoor = (n, list) => { const o = part(n); if (!o) return; let spec = null; o.traverse(c => { if (c.isMesh && !spec && c.userData.moverSpec) spec = c.userData.moverSpec; });
    o.updateWorldMatrix(true, false); ST.put(o, list, new THREE.Matrix4().copy(o.matrixWorld).invert(), spec); };
  // built interior for the two models that come as an empty shell (sbs, top-freezer)
  if (v.type === 'sbs' || v.type === 'top') {
    const zf = Math.min(...doors.filter(Boolean).map(b => b.min.z)) - 0.004;      // cavity front = door back face
    const t = 0.04, x0 = -W / 2 + t, x1 = W / 2 - t, z0 = 0.05, y0 = 0.1, y1 = H - 0.05;
    const LIN = () => M('__fridge_liner', 0xf3f4f2), RIM = () => M('__fridge_gasket', 0x6b6e72);
    const clear = new THREE.MeshPhysicalMaterial({ color: 0xe6f2f2, transparent: true, opacity: 0.32, roughness: 0.05, name: '__fridge_glass', depthWrite: false });
    const bin = new THREE.MeshPhysicalMaterial({ color: 0xf6f8f8, transparent: true, opacity: 0.55, roughness: 0.25, name: '__fridge_bin', depthWrite: false });
    const liner = (a, b2, ya, yb) => { root.add(box(b2 - a, yb - ya, 0.004, LIN, (a + b2) / 2, ya, z0)); root.add(box(0.004, yb - ya, zf - z0, LIN, a + 0.002, ya, z0)); root.add(box(0.004, yb - ya, zf - z0, LIN, b2 - 0.002, ya, z0));
      root.add(box(b2 - a, 0.004, zf - z0, LIN, (a + b2) / 2, ya, z0)); root.add(box(b2 - a, 0.004, zf - z0, LIN, (a + b2) / 2, yb - 0.004, z0)); };
    // front rim: closes the gap between the outer skin and the liner
    root.add(box(t, H - 0.01, 0.012, RIM, -W / 2 + t / 2, 0.01, zf - 0.012)); root.add(box(t, H - 0.01, 0.012, RIM, W / 2 - t / 2, 0.01, zf - 0.012));
    root.add(box(W - 2 * t, y0, 0.012, RIM, 0, 0, zf - 0.012)); root.add(box(W - 2 * t, H - y1, 0.012, RIM, 0, y1, zf - 0.012));
    const sd = zf - z0 - 0.11;
    const shelf = (a, b2, y, wire) => { if (wire) for (let k = 0; k < 8; k++) root.add(box(0.005, 0.005, sd, LIN, a + 0.02 + k * (b2 - a - 0.04) / 7, y, z0 + 0.01));
      else root.add(box(b2 - a - 0.01, 0.006, sd, clear, (a + b2) / 2, y, z0 + 0.01)); root.add(box(b2 - a - 0.01, 0.016, 0.012, RIM, (a + b2) / 2, y - 0.006, z0 + sd)); };
    const tray = new THREE.MeshPhysicalMaterial({ color: 0xf2f8fa, transparent: true, opacity: 0.2, roughness: 0.15, name: '__fridge_tray', depthWrite: false });
    // open tray (bottom + 4 walls) — a solid see-through box washed the vegetables out to white ovals
    const drawer = (a, b2, ya, h) => { const w2 = b2 - a - 0.016, cx2 = (a + b2) / 2, d2 = sd - 0.02; root.add(box(w2, 0.006, d2, tray, cx2, ya, z0 + 0.02)); root.add(box(w2, h, 0.004, tray, cx2, ya, z0 + 0.02)); root.add(box(w2, h, 0.006, tray, cx2, ya, z0 + 0.02 + d2 - 0.006));
      root.add(box(0.004, h, d2, tray, cx2 - w2 / 2 + 0.002, ya, z0 + 0.02)); root.add(box(0.004, h, d2, tray, cx2 + w2 / 2 - 0.002, ya, z0 + 0.02)); root.add(box((b2 - a) * 0.5, 0.02, 0.012, LIN, (a + b2) / 2, ya + h - 0.035, z0 + sd)); };
    const ledM = lib.led(0xf4f8ff, 2.2);
    // door bins on the inside of every door (move with the door: added to the door node in its own frame)
    const bins = (n, ys) => { const o = part(n); if (!o) return; let spec = null; o.traverse(c => { if (c.isMesh && !spec) spec = c.userData.moverSpec; }); const b = bbOf(o), bw = b.max.x - b.min.x - 0.1, cx = (b.min.x + b.max.x) / 2;
      const inv = new THREE.Matrix4().copy(o.matrixWorld).invert();
      const zb = Math.max(...doors.filter(Boolean).map(d2 => d2.min.z));     // door slab back (the dispenser pocket reaches deeper)
      { const lp = new THREE.Group(); lp.add(box(b.max.x - b.min.x - 0.05, b.max.y - b.min.y - 0.06, 0.008, LIN, 0, 0, -0.008)); lp.position.set(cx, b.min.y + 0.03, zb);
        lp.applyMatrix4(inv); o.add(lp); lp.traverse(c => { if (c.isMesh) c.userData.moverSpec = spec; }); }   // door inner liner (the model's door back is bare)
      for (const y of ys) { const gB = new THREE.Group();
        gB.add(box(bw, 0.012, 0.085, bin, 0, 0, -0.085)); gB.add(box(bw, 0.07, 0.006, bin, 0, 0, -0.085)); for (const s of [-1, 1]) gB.add(box(0.006, 0.07, 0.085, bin, s * (bw / 2 - 0.003), 0, -0.085));
        gB.position.set(cx, y, zb - 0.008); gB.applyMatrix4(inv); o.add(gB); gB.traverse(c => { if (c.isMesh) c.userData.moverSpec = spec; }); } };
    if (v.type === 'sbs') {
      const split = (doors[0].max.x + doors[1].min.x) / 2, mt = 0.03, fa = x0, fb = split - mt / 2, ra = split + mt / 2, rb = x1;
      liner(fa, fb, y0, y1); liner(ra, rb, y0, y1);
      root.add(box(mt, H - 0.01, zf - z0, LIN, split, 0.01, z0));
      for (const y of [0.62, 0.92, 1.22]) shelf(fa, fb, y, true);
      drawer(fa, fb, y0 + 0.02, 0.2); drawer(fa, fb, y0 + 0.25, 0.2);
      for (const y of [0.66, 0.95, 1.22, 1.48]) shelf(ra, rb, y, false);
      drawer(ra, rb, y0 + 0.02, 0.32); drawer(ra, rb, y0 + 0.38, 0.1);
      root.add(box(rb - ra - 0.04, 0.01, 0.02, ledM, (ra + rb) / 2, y1 - 0.016, z0 + sd * 0.6)); root.add(box(fb - fa - 0.04, 0.01, 0.02, ledM, (fa + fb) / 2, y1 - 0.016, z0 + sd * 0.6));
      bins('door_a', [0.35, 1.4]); bins('door_b', [0.3, 0.68, 1.06, 1.42]);
      onBody(planSideBySide(ST, { fa: fa + 0.01, fb: fb - 0.01, ra: ra + 0.01, rb: rb - 0.01, z0, sd, crisper: y0 + 0.022, deli: y0 + 0.382 }));
      const bz = Math.max(...doors.map(d2 => d2.min.z)) - 0.0585, A = doors[0], Bd = doors[1];
      inDoor('door_a', [...ST.row(['can', 'can', 'can', 'can', 'can'], A.min.x + 0.06, A.max.x - 0.06, 0.362, bz), ...ST.row(['icetray'], A.min.x + 0.07, A.max.x - 0.05, 1.412, bz)]);
      inDoor('door_b', [...ST.row(['milk', 'juice', 'water'], Bd.min.x + 0.05, Bd.max.x - 0.05, 0.312, bz), ...ST.row(['ketchup', 'chilli', 'redchilli', 'jam'], Bd.min.x + 0.05, Bd.max.x - 0.05, 0.692, bz),
        ...ST.row(['can', 'can', 'can', 'can'], Bd.min.x + 0.05, Bd.max.x - 0.05, 1.072, bz), ...ST.row(['butter', 'lemon', 'lemon', 'lemon'], Bd.min.x + 0.05, Bd.max.x - 0.05, 1.432, bz)]);
    } else {
      const ys = doors[1].max.y, mid = ys + 0.004;    // freezer above the door split
      liner(x0, x1, y0, mid - 0.03); liner(x0, x1, mid + 0.03, y1);
      root.add(box(x1 - x0, 0.06, zf - z0, LIN, 0, mid - 0.03, z0));
      shelf(x0, x1, mid + 0.03 + (y1 - mid) * 0.5, true);
      for (const y of [0.55, 0.85]) shelf(x0, x1, y, false);
      drawer(x0, x1, y0 + 0.02, 0.26);
      root.add(box(x1 - x0 - 0.06, 0.01, 0.02, ledM, 0, mid - 0.046, z0 + sd * 0.6));
      bins('door_bottom', [0.3, 0.62, 0.94]); bins('door_top', [mid + 0.12]);
      const a = x0 + 0.02, b2 = x1 - 0.02, cy = y0 + 0.022, zc = z0 + sd / 2, f1 = 0.556, f2 = 0.856, fz = mid + 0.03;
      onBody([...ST.heap('tomato', a, a + 0.25, z0 + 0.04, z0 + sd - 0.04, cy, 8), ...ST.heap('capsicum', a + 0.27, a + 0.45, z0 + 0.04, z0 + sd - 0.04, cy, 3),
        ['greens', b2 - 0.1, cy, z0 + 0.12], ...ST.heap('cucumber', b2 - 0.2, b2, z0 + 0.24, z0 + sd - 0.04, cy, 4),
        ['dabba', a + 0.09, f1, z0 + 0.1], ['dabba', a + 0.09, f1 + 0.095, z0 + 0.1], ['paneer', a + 0.32, f1, zc], ['curd', b2 - 0.17, f1, z0 + 0.1], ['curd', b2 - 0.06, f1, z0 + 0.1], ['jam', b2 - 0.08, f1, z0 + 0.3],
        ...ST.fruitBowl(a + 0.12, f2, zc), ['greens', a + 0.38, f2, zc], ['water', b2 - 0.05, f2, z0 + 0.08], ['water', b2 - 0.15, f2, z0 + 0.08], ...ST.heap('cucumber', b2 - 0.19, b2, z0 + 0.22, z0 + 0.36, f2, 3),
        ['icecream', a + 0.12, fz, zc], ['peas', 0, fz, zc], ['peas', 0, fz + 0.04, zc + 0.01, 0.25], ['icetray', b2 - 0.14, fz, zc - 0.04], ['icetray', b2 - 0.14, fz + 0.031, zc - 0.04], ['peas', a + 0.12, mid + 0.03 + (y1 - mid) * 0.5 + 0.006, zc, -0.2]]);
      const bz = Math.max(...doors.map(d2 => d2.min.z)) - 0.0585, Bd = doors[1];
      inDoor('door_bottom', [...ST.row(['milk', 'juice', 'can', 'can', 'ketchup', 'chilli', 'redchilli'], Bd.min.x + 0.05, Bd.max.x - 0.05, 0.312, bz),
        ...ST.row(['can', 'can', 'jam', 'butter', 'lemon', 'lemon', 'lemon'], Bd.min.x + 0.05, Bd.max.x - 0.05, 0.632, bz), ...ST.row(['ketchup', 'butter', 'can', 'can'], Bd.min.x + 0.05, Bd.max.x - 0.05, 0.952, bz)]);
      inDoor('door_top', ST.row(['icetray', 'can', 'can'], Bd.min.x + 0.05, Bd.max.x - 0.05, mid + 0.132, bz));
    }
  }
  // models with their own interior: plans from the measured shelf / bin levels (probe 2026-11-12, model frame)
  if (v.type === 'french') {      // fresh x ±0.42, shelf depth z 0.05–0.52; door bins z 0.53–0.60 at 0.816 / 1.15 / 1.458; drawer floor 0.099
    onBody([...ST.fruitBowl(-0.27, 0.708, 0.3), ...ST.heap('tomato', -0.12, 0.1, 0.12, 0.46, 0.708, 8), ...ST.heap('capsicum', 0.13, 0.4, 0.1, 0.24, 0.708, 3),
      ...ST.heap('carrot', 0.14, 0.4, 0.3, 0.48, 0.708, 5),
      ['dabba', -0.32, 1.018, 0.15], ['dabba', -0.32, 1.113, 0.15], ['paneer', -0.08, 1.018, 0.28], ['curd', 0.14, 1.018, 0.18], ['curd', 0.26, 1.018, 0.18], ['jam', 0.36, 1.018, 0.4], ['curd', 0.14, 1.018, 0.36],
      ['water', -0.37, 1.418, 0.12], ['water', -0.28, 1.418, 0.12], ['greens', -0.08, 1.418, 0.28], ...ST.heap('cucumber', 0.1, 0.4, 0.1, 0.26, 1.418, 4), ...ST.heap('mango', 0.12, 0.4, 0.32, 0.48, 1.418, 3)]);
    const bz = 0.565, L = doors[0], R = doors[1];
    inDoor('door_l', [...ST.row(['milk', 'juice', 'can', 'can'], L.min.x + 0.04, L.max.x - 0.04, 0.817, bz), ...ST.row(['ketchup', 'chilli', 'redchilli', 'butter'], L.min.x + 0.04, L.max.x - 0.04, 1.151, bz),
      ...ST.row(['butter', 'can', 'can', 'can'], L.min.x + 0.04, L.max.x - 0.04, 1.459, bz)]);
    inDoor('door_r', [...ST.row(['juice', 'milk', 'can', 'can'], R.min.x + 0.04, R.max.x - 0.04, 0.817, bz), ...ST.row(['can', 'can', 'ketchup', 'chilli', 'jam'], R.min.x + 0.04, R.max.x - 0.04, 1.151, bz),
      ...ST.row(['lemon', 'lemon', 'lemon', 'lime', 'lime'], R.min.x + 0.04, R.max.x - 0.04, 1.459, bz)]);
    inDoor('drawer', [['peas', -0.28, 0.1, 0.2], ['peas', -0.28, 0.14, 0.21, 0.2], ['peas', -0.28, 0.1, 0.45], ['icecream', 0.0, 0.1, 0.22], ['icecream', 0.0, 0.1, 0.4, 0.1],
      ['icetray', 0.28, 0.1, 0.2], ['icetray', 0.28, 0.131, 0.2], ['peas', 0.28, 0.1, 0.43, -0.3]]);
  }
  if (v.type === 'bottom') {      // x ±0.22; crisper floor 0.85 (two boxes, z 0.03–0.38); shelves 1.085 / 1.38 / 1.545; door bins z 0.6–0.65; freezer bins 0.117 / 0.319 / 0.521
    onBody([...ST.heap('capsicum', -0.21, -0.03, 0.08, 0.34, 0.851, 4), ['greens', 0.12, 0.851, 0.15], ...ST.heap('cucumber', 0.03, 0.21, 0.26, 0.36, 0.851, 3),   // big, clearly coloured produce behind the model's own crisper glass (small tomatoes read as eggs there)
      ['dabba', -0.12, 1.086, 0.2], ['paneer', 0.11, 1.086, 0.2], ['curd', -0.12, 1.086, 0.42], ['jam', 0.12, 1.086, 0.42],
      ...ST.row(['can', 'can', 'butter'], -0.21, 0.21, 1.381, 0.18), ...ST.heap('lemon', -0.2, 0.2, 0.36, 0.46, 1.381, 5),
      ...ST.fruitBowl(0, 1.546, 0.3)]);
    const bz = 0.612, T = doors[0];
    inDoor('door_top', [...ST.row(['milk', 'juice', 'ketchup', 'chilli'], T.min.x + 0.03, T.max.x - 0.03, 0.994, bz), ...ST.row(['can', 'can', 'can', 'can', 'can'], T.min.x + 0.03, T.max.x - 0.03, 1.306, bz),
      ...ST.row(['butter', 'lemon', 'lemon', 'lime'], T.min.x + 0.03, T.max.x - 0.03, 1.448, bz)]);
    onBody([['peas', -0.07, 0.118, 0.45], ['peas', 0.08, 0.118, 0.47, 0.3], ['icecream', -0.06, 0.32, 0.45], ['icetray', 0.0, 0.522, 0.45], ['icetray', 0.0, 0.553, 0.45]]);
  }
  // fillers: full-height panels in the kitchen finish close each side of the bay to 15 mm
  const fill = (BAY.zS - BAY.zN - W) / 2 - BAY.side, fl = FILLER[style] || FILLER['teak-blue'];
  const fillers = fill > 0.008 ? { w: fill, d: Math.min(0.6, D - 0.08), mat: () => M(fl[0], fl[1]) } : null;
  return { obj: root, size: { w: W, h: H, d: D }, fillers };
}

// world placement helper (option1): fridge + its two filler panels (separate groups, flush finishes stay out of the fridge's box)
export function placeModelFridge(ctx, v, style) {
  const f = buildModelFridge(ctx, v, style); if (!f) return false;
  const zc = (BAY.zN + BAY.zS) / 2;
  f.obj.position.y = BAY.floor;
  ctx.add('fridge', { obj: f.obj }, BAY.back, zc, Math.PI / 2, { name: v.name.replace(/^Fridge \d+ · /, 'Refrigerator · ') + ` — ${Math.round(f.size.w * 1000)} × ${Math.round(f.size.h * 1000)} × ${Math.round(f.size.d * 1000)}`, loose: true });
  if (f.fillers) {
    const { w, d, mat } = f.fillers, h = BAY.top - BAY.floor;
    for (const [nm, z] of [['fridge-filler-n', BAY.zN + w / 2], ['fridge-filler-s', BAY.zS - w / 2]]) {
      const o = new ctx.THREE.Group(); o.add(ctx.lib.box(w, h, d, mat, 0, BAY.floor, 0));
      ctx.add(nm, { obj: o }, BAY.wall, z, Math.PI / 2, { name: `Fridge bay filler panel ${Math.round(w * 1000)} mm` });
    }
  }
  return true;
}
