// Master bedroom · false ceiling 'soft-tray-grid' (owner 2026-11-13: "apply this false ceiling to master bed room";
// reference references/master-bedroom/2026-11-13_false-ceiling-soft-tray-grid.png). Ceiling only — walls, bed, TV wall stay.
//
// Measured 2026-11-13 (scene-lookup): room x 0 → 3.658, z 0.2 → 5.067; the v1 ceiling is a flat plane at 3.05 with a 0.24 m
// perimeter fascia (underside 2.91), a concealed cove LED at 3.01 and four corner downlights; the structural slab soffit
// ('Continuous_upper_ceiling_plane') is at 3.165. Every option's wall joinery is built up to 2.908 (sidewalls / panelWall /
// softWall), the bed-wall frames and TV walls stop ≤ 2.86, the fixed south curtain track hangs at 2.91, the AC tops are 2.72.
//
// The design (WORLD coordinates, one group per layer, all tagged cat 'ceiling'):
//  - TIER 1: matt white perimeter band 0.60 m wide (wider on a side only where a screen cassette must be recessed in it),
//    underside 2.91 (= the old fascia, so every wall unit still meets it; 2.85 m clear over the 0.06 floor), 90 mm thick with a
//    full half-round BULL-NOSE on its inner edge; the opening has 0.30 m radius corners in plan.
//  - concealed COVE between tier 1 (top 3.00) and tier 2 (underside 3.03): an emissive LED line on the band top behind the lip
//    + one real RectAreaLight per side aimed 60° up / inward (moods.glow); a 12 mm upstand closes the cove behind the LED.
//  - TIER 2: inset ring 0.20 m wide, underside 3.03, 70 mm half-round bull-nose, corner radius 0.22 m.
//  - FIELD: the raised centre at 3.10 (6 cm under the slab) = flat tiles 19 mm thick separated by 12 mm shadow grooves that are
//    REAL recesses (darker backing 3 cm above the tile faces); 3 × 5 tiles over the visible field (≈ 0.69 × 0.65 m).
//  - FAN: matte black 1200 mm three-blade fan (fixtures.js 'fan', finish black) hung from the field centre; the room's fixed
//    teak-blade site fan is suppressed while this ceiling is on.
//  - No downlights (the reference has none): the v1 corner downlights are hidden with the v1 fascia / cove.
import * as THREE from 'three';

export const CEILING_REF = 'references/master-bedroom/2026-11-13_false-ceiling-soft-tray-grid.png';
export const MASTER_CEILING = { x0: 0, x1: 3.658, z0: 0.2, z1: 5.067, band: 0.6, under: 2.91, t1top: 3.0, r1: 0.045, rc1: 0.30,
  t2under: 3.03, t2top: 3.10, r2: 0.035, inset2: 0.2, rc2: 0.22, field: 3.101, groove: 0.014, nx: 3, nz: 5 };
const C = MASTER_CEILING;

export const CEILING_VARIANTS = [
  { id: 'soft-tray-grid', ref: CEILING_REF, name: 'Soft stepped tray · grid field · black fan',
    summary: 'Owner reference: a matt-white false ceiling with a 0.60 m perimeter band (underside 2.91 m, 2.85 m clear) whose inner edge is a thick rounded bull-nose with 0.30 m rounded corners, a second rounded tier 0.20 m inside it, and the raised centre at 3.10 m divided into large panels by real shadow grooves (3 × 5). Soft indirect light from a concealed cove between the two tiers (no visible LED line, no downlights); a matte black three-blade fan at the centre. The projector screen cassette sits recessed in the band; the projector drops from a flush hatch in the grid.',
    search: ['rounded false ceiling bedroom', 'bull nose false ceiling cove', 'stepped tray ceiling rounded corners', 'false ceiling grid panel groove bedroom', 'soft curved gypsum ceiling minimal'] },
  { id: 'current', name: 'Current · flat ceiling + narrow cove', summary: 'The version-1 ceiling: a flat 3.05 m ceiling with a 0.24 m perimeter fascia, a concealed warm cove and four corner downlights; the room’s teak-blade fan (and, per option, its canopy / beams).', search: ['simple cove ceiling bedroom'] },
];
export const ceilingSlot = (def = 'soft-tray-grid') => ({ id: 'ceiling', label: 'False ceiling', default: def, anchor: [2.75, 2.7, 2.1], variants: CEILING_VARIANTS });

const HIDE_STATIC = /^Master_bedroom_(ceiling|ceiling_side_fascia|concealed_cove_LED|cove_fascia|cove_fascia001)$/;
const HIDE_GROUPS = ['recessed-downlight#0', 'recessed-downlight#1', 'recessed-downlight#2', 'recessed-downlight#3', 'warm-downlight#0', 'warm-downlight#1', 'warm-downlight#2', 'warm-downlight#3'];

// rounded rectangle (plan: shape x = world x, shape y = world z)
function rrect(p, x0, z0, x1, z1, r) {
  r = Math.max(0.001, Math.min(r, (x1 - x0) / 2 - 1e-4, (z1 - z0) / 2 - 1e-4));
  p.moveTo(x0 + r, z0); p.lineTo(x1 - r, z0); p.absarc(x1 - r, z0 + r, r, -Math.PI / 2, 0, false);
  p.lineTo(x1, z1 - r); p.absarc(x1 - r, z1 - r, r, 0, Math.PI / 2, false);
  p.lineTo(x0 + r, z1); p.absarc(x0 + r, z1 - r, r, Math.PI / 2, Math.PI, false);
  p.lineTo(x0, z0 + r); p.absarc(x0 + r, z0 + r, r, Math.PI, Math.PI * 1.5, false);
  return p;
}
const inRR = (x, z, [x0, z0, x1, z1], r) => {
  if (x < x0 || x > x1 || z < z0 || z > z1) return false;
  const cx = Math.min(Math.max(x, x0 + r), x1 - r), cz = Math.min(Math.max(z, z0 + r), z1 - r);
  return Math.hypot(x - cx, z - cz) <= r + 1e-9;
};
// plan slab with holes → mesh. top / under = world heights of the slab's top and underside; r = bull-nose radius (0 = square)
function slab(T, outer, holes, top, under, r, mat, segs = 10) {
  const sh = rrect(new T.Shape(), ...outer.rect, outer.r);
  for (const h of holes) sh.holes.push(rrect(new T.Path(), ...h.rect, h.r));
  const bev = r > 0, depth = Math.max(0.001, top - under - (bev ? 2 * r : 0));
  let geo = new T.ExtrudeGeometry(sh, { depth, curveSegments: 20, bevelEnabled: bev, bevelThickness: r, bevelSize: r, bevelOffset: 0, bevelSegments: segs });
  // smooth the bull-nose (ExtrudeGeometry is non-indexed → faceted): weld by position, then vertex normals
  if (bev) { geo.deleteAttribute('uv'); geo.deleteAttribute('normal'); geo = weld(T, geo); geo.computeVertexNormals(); }   // square slabs keep flat normals
  const m = new T.Mesh(geo, mat);
  m.rotation.x = Math.PI / 2;                  // shape y → world z, extrusion → world −y
  m.position.y = top - (bev ? r : 0);
  return m;
}
function weld(T, geo) {
  const p = geo.attributes.position, map = new Map(), idx = [], pos = [];
  for (let i = 0; i < p.count; i++) {
    const k = `${Math.round(p.getX(i) * 1e4)},${Math.round(p.getY(i) * 1e4)},${Math.round(p.getZ(i) * 1e4)}`;
    let j = map.get(k); if (j === undefined) { j = pos.length / 3; map.set(k, j); pos.push(p.getX(i), p.getY(i), p.getZ(i)); }
    idx.push(j);
  }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setIndex(idx); return g;
}

// plan rect [x0, x1, z0, z1] of a projectorScreen cassette (style.js projectorSet: screen at (sx, sz), ry; the cassette box spans
// local x ±(width + 0.12) / 2 and local z −0.06 … +0.06 — build.js box() takes the centre z)
export function cassetteRect(sx, sz, ry, width = 2.21) {
  const hw = (width + 0.12) / 2, c = Math.cos(ry), s = Math.sin(ry), xs = [], zs = [];
  for (const [lx, lz] of [[-hw, -0.06], [hw, -0.06], [-hw, 0.06], [hw, 0.06]]) { xs.push(sx + lx * c + lz * s); zs.push(sz - lx * s + lz * c); }
  return [Math.min(...xs), Math.max(...xs), Math.min(...zs), Math.max(...zs)];
}

// geometry of the tray for a given set of recessed cassettes → { h1, h2, fieldCentre, ceilingAt }
export function trayPlan({ slots = [] } = {}) {
  // band widths per side: 0.60, wider only where a cassette slot needs it (slot + bull-nose + 4 cm of band inside it)
  const bw = { n: C.band, s: C.band, w: C.band, e: C.band };
  for (const [x0, x1, z0, z1] of slots) {
    // the cassette belongs to the wall it runs along (long side parallel to the wall), the nearer of the two
    const d = { n: z0 - C.z0, s: C.z1 - z1, w: x0 - C.x0, e: C.x1 - x1 }, cand = x1 - x0 >= z1 - z0 ? ['n', 's'] : ['w', 'e'];
    const side = cand.sort((a, b) => d[a] - d[b])[0];
    const need = { n: z1 - C.z0, s: C.z1 - z0, w: x1 - C.x0, e: C.x1 - x0 }[side] + C.r1 + 0.01 + 0.04;
    bw[side] = Math.max(bw[side], need);
  }
  const h1 = [C.x0 + bw.w, C.z0 + bw.n, C.x1 - bw.e, C.z1 - bw.s], i = C.inset2;
  const h2 = [h1[0] + i, h1[1] + i, h1[2] - i, h1[3] - i];
  const fieldCentre = [(h2[0] + h2[2]) / 2, (h2[1] + h2[3]) / 2];
  // underside height at a plan point (null outside the room): band 2.91, tier-2 ring 3.03, field 3.101
  const ceilingAt = (x, z) => {
    if (!(x >= C.x0 && x <= C.x1 && z >= C.z0 && z <= C.z1)) return null;
    if (!inRR(x, z, h1, C.rc1)) return C.under;
    if (!inRR(x, z, h2, C.rc2)) return C.t2under;
    return C.field;
  };
  return { bw, h1, h2, fieldCentre, ceilingAt };
}

// apply the chosen ceiling in an option. opts.slots = world plan rects [x0, x1, z0, z1] of screen cassettes to recess in the band.
// Returns { on, ceilingAt(x, z) (null when 'current'), fieldCentre, under, screenCeiling }.
export function applyMasterCeiling(ctx, { slots = [] } = {}) {
  const v = ctx.slot('ceiling') || 'current';
  if (v !== 'soft-tray-grid') return { on: false, ceilingAt: () => null };
  const T = ctx.THREE || THREE, lib = ctx.lib, P = trayPlan({ slots });
  ctx.hideStatic(HIDE_STATIC);
  for (const id of HIDE_GROUPS) { const g = ctx.one(id); if (g) ctx.hide(g); }
  // the room's fixed teak-blade fan (site fixture) is replaced by the black fan of this design (suppress = undone on switch)
  const siteFan = ctx.one('fixed/ceiling-fan'); if (siteFan) ctx.suppress(siteFan, /./);

  // smooth matt plaster (the baked 'Ceiling warm white' photo texture speckled along the bull-nose apexes and the grooves)
  const WHITE = new T.MeshStandardMaterial({ name: '__ceiling_plaster_matt_white', color: 0xf2eee6, roughness: 0.93, metalness: 0 });
  const GROOVE = new T.MeshStandardMaterial({ name: '__ceiling_groove_shadow', color: 0x8f887d, roughness: 0.95 });   // reads as a shadow line even without AO
  const LED = new T.MeshStandardMaterial({ name: 'LED', color: 0x111111, emissive: new T.Color(0xffc890), emissiveIntensity: 2.4, roughness: 0.6 });
  const moods = { strips: [LED], glow: [] };
  const OUT = { rect: [C.x0 - 0.08, C.z0 - 0.08, C.x1 + 0.08, C.z1 - C.r1 + 0.002], r: 0.001 };   // band runs into the walls (south: stops at the slider head)

  // ---- tier 1: band with the opening + cassette slots ----
  const band = new T.Group();
  const slotHoles = slots.map(([x0, x1, z0, z1]) => ({ rect: [x0 - 0.01 - C.r1, z0 - 0.01 - C.r1, x1 + 0.01 + C.r1, z1 + 0.01 + C.r1], r: C.r1 + 0.012 }));
  band.add(slab(T, OUT, [{ rect: P.h1, r: C.rc1 }, ...slotHoles], C.t1top, C.under, C.r1, WHITE));
  // cove upstand (closes the cove behind the LED; hidden above the band) + tier 2
  const e1 = 0.11, up = [P.h1[0] - e1, P.h1[1] - e1, P.h1[2] + e1, P.h1[3] + e1];
  band.add(slab(T, { rect: up, r: C.rc1 + e1 }, [{ rect: [up[0] + 0.012, up[1] + 0.012, up[2] - 0.012, up[3] - 0.012], r: C.rc1 + e1 - 0.012 }], C.t2under + 0.002, C.t1top - 0.002, 0, WHITE));
  const e2 = 0.09, o2 = [P.h1[0] - e2, P.h1[1] - e2, P.h1[2] + e2, P.h1[3] + e2];
  band.add(slab(T, { rect: o2, r: C.rc1 + e2 }, [{ rect: P.h2, r: C.rc2 }], C.t2top, C.t2under, C.r2, WHITE));
  // cassette pockets: a closed box above each slot (you see white, not the void, looking up past the cassette)
  for (const [x0, x1, z0, z1] of slots) {
    const b = new T.Mesh(new T.BoxGeometry(x1 - x0 + 0.1 + 2 * C.r1, 0.006, z1 - z0 + 0.1 + 2 * C.r1), WHITE);
    b.position.set((x0 + x1) / 2, C.t1top + 0.03, (z0 + z1) / 2); band.add(b);
  }

  // ---- cove LED + real light: LED line on the band top, 7–8 cm behind the lip; one RectAreaLight per side, 60° up / inward ----
  const lights = new T.Group();
  { const a = 0.07, b = 0.08, oA = [P.h1[0] - b, P.h1[1] - b, P.h1[2] + b, P.h1[3] + b];
    band.add(slab(T, { rect: oA, r: C.rc1 + b }, [{ rect: [P.h1[0] - a, P.h1[1] - a, P.h1[2] + a, P.h1[3] + a], r: C.rc1 + a }], C.t1top + 0.006, C.t1top + 0.001, 0, LED));
    // 18 mm kerb on the band top just behind the bull-nose: hides the LED line from across the room (only a 12 mm slit stays open
    // under tier 2 — the light that reaches the room is the RectAreaLights')
    const k0 = 0.045, k1 = 0.057;
    band.add(slab(T, { rect: [P.h1[0] - k1, P.h1[1] - k1, P.h1[2] + k1, P.h1[3] + k1], r: C.rc1 + k1 }, [{ rect: [P.h1[0] - k0, P.h1[1] - k0, P.h1[2] + k0, P.h1[3] + k0], r: C.rc1 + k0 }], C.t1top + 0.018, C.t1top - 0.002, 0, WHITE));
    const [X0, Z0, X1, Z1] = P.h1, y = C.t1top + 0.012, cx = (X0 + X1) / 2, cz = (Z0 + Z1) / 2, s60 = Math.sin(Math.PI / 3), c60 = 0.5;
    for (const [px, pz, w, dx, dz] of [[cx, Z0 - 0.075, X1 - X0, 0, 1], [cx, Z1 + 0.075, X1 - X0, 0, -1], [X0 - 0.075, cz, Z1 - Z0, 1, 0], [X1 + 0.075, cz, Z1 - Z0, -1, 0]]) {
      const l = new T.RectAreaLight(0xffc890, 4, w - 0.2, 0.1); l.name = 'master-tray-cove';
      l.position.set(px, y, pz); l.lookAt(px + dx * c60, y + s60, pz + dz * c60);
      lights.add(l); moods.glow.push(l);
    } }

  // ---- field: tiles with real shadow grooves over the tier-2 opening (edge tiles run on above tier 2) ----
  const field = new T.Group();
  { const [X0, Z0, X1, Z1] = P.h2, G = C.groove, ov = 0.16, th = 0.019;
    const lines = (a, b, n) => Array.from({ length: n + 1 }, (_, k) => a + (b - a) * k / n);
    const xs = lines(X0, X1, C.nx), zs = lines(Z0, Z1, C.nz);
    for (let i = 0; i < C.nx; i++) for (let k = 0; k < C.nz; k++) {
      const a = i === 0 ? X0 - ov : xs[i] + G / 2, b = i === C.nx - 1 ? X1 + ov : xs[i + 1] - G / 2;
      const c = k === 0 ? Z0 - ov : zs[k] + G / 2, d = k === C.nz - 1 ? Z1 + ov : zs[k + 1] - G / 2;
      const t = new T.Mesh(new T.BoxGeometry(b - a, th, d - c), WHITE); t.position.set((a + b) / 2, C.field + th / 2, (c + d) / 2); field.add(t);
    }
    const bk = new T.Mesh(new T.BoxGeometry(X1 - X0 + 2 * ov, 0.004, Z1 - Z0 + 2 * ov), GROOVE); bk.position.set((X0 + X1) / 2, C.field + 0.031, (Z0 + Z1) / 2); field.add(bk);
  }

  // ---- fan: matte black three-blade fan at the field centre (lowest point 0.36 m below the field → 2.74 m) ----
  const [fx, fz] = P.fieldCentre;
  const fan = lib.lightFixture && lib.lightFixture('fan', { finish: 'black', drop: 0.36 });

  const R = ['Master bedroom'], tag = g => { if (!g) return; g.fp = null; g.meshes.forEach(m => { m.userData.cat = 'ceiling'; m.userData.rooms = R; }); };
  tag(ctx.add('false-ceiling-tray', { obj: band }, 0, 0, 0, { name: 'False ceiling · rounded band + inset tier + cove', noAutoDecor: true }));
  tag(ctx.add('false-ceiling-field', { obj: field }, 0, 0, 0, { name: 'False ceiling · grooved centre field', noAutoDecor: true }));
  tag(ctx.add('false-ceiling-cove-light', { obj: lights }, 0, 0, 0, { name: 'False ceiling · concealed cove light', noAutoDecor: true }));
  if (fan) { fan.obj.position.y = C.field; const g = ctx.add('ceiling-fan', fan, fx, fz, 0, { name: 'Ceiling fan 1200 mm · matte black (Poly Haven "Ceiling Fan", CC0)', noAutoDecor: true }); if (g) g.fp = null; }
  ctx.mood(moods);
  return { on: true, ceilingAt: P.ceilingAt, fieldCentre: P.fieldCentre, under: C.under, field: C.field, plan: P,
    // projectorScreen({ ceiling }) puts the cassette at ceiling − 0.11 … ceiling: 2 mm up inside the band slot
    screenCeiling: C.under + 0.002 + 0.11 };
}
