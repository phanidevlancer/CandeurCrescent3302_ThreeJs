// Master bedroom · mini fridge for the 'beige-wave-fridge*' TV-wall variants (owner 2026-11-12: "add a provision for a mini fridge;
// consider the Haier 50 L … HRD-752KSA and the Danby USA 55 L inverter toughened-glass door mini fridge — these dimensions and designs").
// Built parametric at the products' published external sizes (no CC model matched either look; no logos):
//   Haier HRD-752KSA 50 L: 465 W × 554 H × 490 D (Amazon.in B0GP7FQNKN / Pai International / ValuePlus / neverowned.in listings),
//     solid black-steel door with a pocket handle, lock & key, 5 L freezer (chiller) box, 1 toughened-glass shelf, door racks 1 full + 1 half.
//   Danby USA 55 L inverter: 450 W × 500 H × 470 D (Amazon.in B0D1CP364D / B0D1CNXK2R), black toughened double-glass door, LED interior, touch control.
// Local frame: floor (pad top) at y 0, back-face centre, front +z. Door hinged on the left (seen from the front) — mini fridges of this kind
// usually have reversible doors (not stated in the listings): set it left on delivery so it folds towards the west wall.
import * as THREE from 'three';
import { makeStock } from '../kitchen/groceries.js';

export const MINI_FRIDGES = {
  haier: { w: 0.465, h: 0.554, d: 0.49, name: 'Haier HRD-752KSA 50 L mini bar (black steel) — 465 × 554 × 490' },
  danby: { w: 0.45, h: 0.5, d: 0.47, name: 'Danby USA 55 L inverter, toughened-glass door (black) — 450 × 500 × 470' },
};

export function buildMiniFridge(ctx, kind) {
  const lib = ctx.lib, M = lib.mat, box = lib.box, F = MINI_FRIDGES[kind]; if (!F) return null;
  const { w, h, d } = F, root = new THREE.Group(), dd = kind === 'haier' ? 0.05 : 0.045, bd = d - dd, t = 0.03;
  const BODY = kind === 'haier' ? new THREE.MeshPhysicalMaterial({ color: 0x2a2c30, metalness: 0.55, roughness: 0.38, clearcoat: 0.3, name: '__minifridge_black_steel' })
    : new THREE.MeshPhysicalMaterial({ color: 0x141416, metalness: 0.2, roughness: 0.45, name: '__minifridge_black' });
  const LIN = () => M(kind === 'haier' ? '__minifridge_liner_white' : '__minifridge_liner_black', kind === 'haier' ? 0xf1f2f0 : 0x26272a);
  // cabinet shell (open front) + liner
  root.add(box(t, h - 0.02, bd, BODY, -w / 2 + t / 2, 0.02, 0)); root.add(box(t, h - 0.02, bd, BODY, w / 2 - t / 2, 0.02, 0));
  root.add(box(w - 2 * t, t, bd, BODY, 0, h - t, 0)); root.add(box(w - 2 * t, 0.06, bd, BODY, 0, 0.02, 0)); root.add(box(w - 2 * t, h - 0.08, 0.03, BODY, 0, 0.05, 0));
  for (const fx of [-1, 1]) for (const fz of [0.04, bd - 0.04]) root.add(lib.box(0.03, 0.02, 0.03, () => M('__minifridge_foot', 0x111111), fx * (w / 2 - 0.04), 0, fz - 0.015));   // feet
  const x0 = -w / 2 + t, x1 = w / 2 - t, y0 = 0.08, y1 = h - t, z0 = 0.03, cw = x1 - x0, cdp = bd - z0;
  root.add(box(cw, y1 - y0, 0.004, LIN, 0, y0, z0)); root.add(box(0.004, y1 - y0, cdp, LIN, x0 + 0.002, y0, z0)); root.add(box(0.004, y1 - y0, cdp, LIN, x1 - 0.002, y0, z0));
  root.add(box(cw, 0.004, cdp, LIN, 0, y0, z0)); root.add(box(cw, 0.004, cdp, LIN, 0, y1 - 0.004, z0));
  const glass = new THREE.MeshPhysicalMaterial({ color: 0xe6f2f2, transparent: true, opacity: 0.3, roughness: 0.05, name: '__minifridge_glass_shelf', depthWrite: false });
  const ST = makeStock({ model: lib.model }), put = (list) => ST.put(root, list);
  if (kind === 'haier') {
    // 5 L freezer / chiller box at the top with a hinged flap, one toughened-glass shelf, LED at the top
    const fb = 0.11; root.add(box(cw - 0.04, 0.006, cdp - 0.06, LIN, 0, y1 - fb, z0 + 0.01)); root.add(box(0.006, fb, cdp - 0.06, LIN, x1 - 0.02, y1 - fb, z0 + 0.01));
    root.add(box(cw - 0.05, fb - 0.01, 0.006, () => M('__minifridge_flap', 0xdcdfe0), -0.005, y1 - fb + 0.004, z0 + cdp - 0.06));
    const sy = y0 + 0.2; root.add(box(cw - 0.01, 0.006, cdp - 0.05, glass, 0, sy, z0 + 0.005));
    root.add(box(0.05, 0.008, 0.012, lib.led(0xf4f8ff, 1.8), x1 - 0.06, y1 - fb - 0.012, z0 + 0.06));
    put([...ST.row(['can', 'can', 'can', 'juice'], x0 + 0.01, x1 - 0.01, y0 + 0.004, z0 + 0.12), ['curd', x0 + 0.08, sy + 0.006, z0 + 0.12], ...ST.row(['can', 'can'], x0 + 0.2, x1 - 0.01, sy + 0.006, z0 + 0.14)]);
  } else {
    // two chrome wire shelves, LED strip at the top, a few drinks seen through the glass
    for (const sy of [y0 + 0.13, y0 + 0.26]) { for (let k = 0; k < 9; k++) root.add(box(0.004, 0.004, cdp - 0.04, () => M('__wire_chrome', 0xd6d8da), x0 + 0.02 + k * (cw - 0.04) / 8, sy, z0 + 0.01)); root.add(box(cw - 0.02, 0.008, 0.006, () => M('__wire_chrome', 0xd6d8da), 0, sy - 0.002, z0 + cdp - 0.04)); }
    root.add(box(cw - 0.06, 0.008, 0.012, lib.led(0xf4f8ff, 2.4), 0, y1 - 0.014, z0 + cdp * 0.6));
    put([...ST.row(['water', 'juice', 'juice'], x0 + 0.01, x1 - 0.01, y0 + 0.004, z0 + 0.1), ...ST.row(['can', 'can', 'can', 'can', 'can'], x0 + 0.01, x1 - 0.01, y0 + 0.134, z0 + 0.12),
      ...ST.row(['can', 'can', 'can'], x0 + 0.01, x1 - 0.01, y0 + 0.264, z0 + 0.12)]);
  }
  // chocolate bars (veg), flat on the top shelf / floor
  const choc = (x, y, z, c) => { const b = box(0.08, 0.012, 0.18, () => M('__choco_wrap_' + c.toString(16), c), x, y, z); b.userData.loose = true; root.add(b); };
  if (kind === 'haier') { choc(x1 - 0.12, y0 + 0.2 + 0.006, z0 + 0.25, 0x5b2a86); choc(x1 - 0.12, y0 + 0.2 + 0.018, z0 + 0.25, 0x7a3b1d); }
  else { choc(x1 - 0.1, y0 + 0.264, z0 + 0.15, 0x5b2a86); }   // bars stay inside the cabinet (0.18 long)
  // door (hinged on the left, seen from the front) — swings to 90°, fitted
  const dg = new THREE.Group(), DW = w - 0.004, DH = h - 0.03;
  if (kind === 'haier') {
    dg.add(box(DW, DH, dd, BODY, DW / 2, 0.025, 0, 0.006));
    dg.add(box(0.03, 0.18, 0.012, () => M('__pocket_handle', 0x111214), DW - 0.03, DH * 0.45, dd - 0.011, 0.004));   // recessed pocket handle (opening edge)
    const lk = new THREE.Mesh(new THREE.CylinderGeometry(0.009, 0.009, 0.006, 16), new THREE.MeshPhysicalMaterial({ color: 0xc9ccd0, metalness: 1, roughness: 0.25, name: '__lock_chrome' }));
    lk.rotation.x = Math.PI / 2; lk.position.set(DW - 0.035, DH * 0.82, dd + 0.002); dg.add(lk);                                         // lock & key
    dg.add(box(DW - 0.04, DH - 0.06, 0.008, LIN, DW / 2, 0.055, -0.008));                                                                  // inner liner
    for (const [ry, full] of [[0.12, true], [0.31, false]]) { const bw = full ? DW - 0.08 : (DW - 0.08) / 2, bx = full ? DW / 2 : DW * 0.68;
      dg.add(box(bw, 0.01, 0.06, LIN, bx, ry, -0.068)); dg.add(box(bw, 0.05, 0.005, LIN, bx, ry, -0.068)); }
    ST.put(dg, [...ST.row(['water'], 0.04, DW / 2, 0.13, -0.038), ...ST.row(['ketchup'], DW / 2, DW - 0.04, 0.13, -0.038)]);   // door rack: a water bottle + sauce
  } else {
    const FR = () => M('__minifridge_frame_black', 0x0d0d0f), tint = new THREE.MeshPhysicalMaterial({ color: 0x202428, transparent: true, opacity: 0.38, roughness: 0.04, metalness: 0.1, clearcoat: 1, name: '__toughened_glass_door', depthWrite: false });
    for (const [bw2, bh, bx, by] of [[DW, 0.045, DW / 2, 0.025], [DW, 0.045, DW / 2, 0.025 + DH - 0.045], [0.04, DH, 0.02, 0.025], [0.04, DH, DW - 0.02, 0.025]]) dg.add(box(bw2, bh, dd, FR, bx, by, 0, 0.004));
    dg.add(box(DW - 0.08, DH - 0.09, 0.008, tint, DW / 2, 0.07, dd * 0.5));
    dg.add(box(0.016, 0.24, 0.02, () => M('__bar_handle_black', 0x0b0b0c), DW - 0.03, DH * 0.32, dd, 0.006));                                 // full-height-look bar handle
    dg.add(box(0.07, 0.012, 0.002, lib.led(0x9fd0ff, 1.4), DW / 2, 0.025 + DH - 0.03, dd + 0.001));                                          // touch-control display in the top frame
  }
  dg.position.set(-w / 2, 0, bd);
  dg.traverse(c => { if (c.isMesh) c.userData.moverSpec = { id: 'mf1', type: 'cab', hinge: [-w / 2, 0, bd + dd - 0.01], a1: -Math.PI / 2, label: 'mini-fridge door', fitted: true }; });
  root.add(dg);
  root.traverse(c => { if (c.isMesh) c.userData.loose = true; });
  return { obj: root, size: { w, h, d } };
}
