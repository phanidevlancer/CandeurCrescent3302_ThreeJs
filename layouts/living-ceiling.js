// Formal hall (Hall 1) + Living and dining (Hall 2) · ONE false ceiling from end to end (owner 2026-11-12: "use this false
// ceiling for both living rooms, build it as a single design from end to end"; reference
// references/living-and-dining/2026-11-12_false-ceiling-cove-linear-tracks.png).
// Both halls are one open space x 0 → 10.28, z −4.303 (north) → 0 (south); no beam or column between them at x 3.838
// (measured 2026-11-12: the v1 ceiling 'Open_common_area_ceiling' is one flat plane at 3.05 over both halls; the v1 cove was a
// 0.24 m perimeter fascia, underside 2.91, with a concealed LED at 3.01 and a 2 cm slot to the ceiling).
// The design (built in WORLD coordinates; each hall's option adds the part over its own floor via buildLivingCeiling(ctx)):
//  - perimeter band 0.60 m wide in matt ceiling white round the combined outline, underside 2.91 (= the v1 fascia / living
//    TV-wall bulkhead level → 2.875 m clear over the 0.035 floor finish), board top 2.96, inner fascia + lip to 2.99;
//  - the raised centre panel = the existing 3.05 ceiling (fans + the dining chandelier keep hanging from it), washed by a warm
//    LED cove: a thin emissive LED line on the lip + RectAreaLights in the slot aimed inward / 30° up (pooled by the app);
//  - two recessed black linear tracks (z −3.35 / −0.95) from x 0.85 to 9.43 with eight bright linear modules each (spacing
//    symmetric about the combined centre, none crosses the hall seam), one downward RectAreaLight per track per hall;
//  - round downlights with black trims: 22 in the band (0.443 m off every wall) + 3 in the centre on the hall seam x 3.838;
//  - the band is notched over both split ACs (top 2.81): the notch opens to the 3.05 ceiling → 0.24 m above the AC.
// Curtains (Living east wall) hang from the band underside 2.91 exactly as before (buildCurtains ray-casts it).
import * as THREE from 'three';

export const LIVING_CEILING = {
  x0: 0, x1: 10.28, z0: -4.303, z1: 0, split: 3.838, band: 0.6,
  under: 2.91, top: 2.96, lip: 2.99, centre: 3.05,
  // split ACs (site fixtures, x centre 2.1 / 8.33, 0.86 wide, front z −4.068, top 2.81): band notched x ±0.55, to z −3.93
  notches: [[1.55, 2.65], [7.78, 8.88]], notchZ: -3.93,
  tracksZ: [-3.35, -0.95], trackX: [0.85, 9.43], trackW: 0.05, modL: 0.45,
};
const L = LIVING_CEILING;
const XI0 = L.x0 + L.band, XI1 = L.x1 - L.band, ZI0 = L.z0 + L.band, ZI1 = L.z1 - L.band;   // centre panel (raised) rectangle

// ceiling underside at a plan point over the two halls (null elsewhere) — fittings (fans, chandelier, lights) hang from it.
// It describes the 'linear-cove' design (the default); with 'current' the centre is the same 3.05 m.
export function ceilingAt(x, z) {
  if (!(x >= L.x0 && x <= L.x1 && z >= L.z0 && z <= L.z1)) return null;
  if (z < L.notchZ && L.notches.some(([a, b]) => x > a && x < b)) return L.centre;
  return (x < XI0 || x > XI1 || z < ZI0 || z > ZI1) ? L.under : L.centre;
}

export const CEILING_VARIANTS = [
  { id: 'linear-cove', ref: 'references/living-and-dining/2026-11-12_false-ceiling-cove-linear-tracks.png', name: 'Cove band + two linear tracks (one design, both halls)',
    summary: 'Owner reference: one false ceiling from the formal-hall west wall to the living east wall — a 0.60 m matt-white perimeter band (underside 2.91 m, 2.875 m clear) round both halls, the raised centre washed by a warm LED cove, two long recessed black linear tracks with bright linear modules running the full 8.6 m, round black-trim downlights in the band (22) and three on the hall seam. Notched over both ACs; the curtains hang from the band as before. Pick it for BOTH halls (each hall builds its own half).',
    search: ['false ceiling cove light linear track living room', 'magnetic track light recessed false ceiling', 'perimeter cove false ceiling minimal white', 'gypsum false ceiling hall cove led downlights'] },
  { id: 'current', name: 'Current · narrow v1 cove', summary: 'The version-1 ceiling: a 0.24 m perimeter fascia with a concealed warm cove and four corner downlights.', search: ['simple cove ceiling living room'] },
];
export const ceilingSlot = anchor => ({ id: 'ceiling', label: 'False ceiling', default: 'linear-cove', anchor, variants: CEILING_VARIANTS });

// v1 pieces this design replaces (static 'ceiling' meshes by name + the four corner downlight groups of each hall)
const HIDE_STATIC = /^Open_common_area_(cove_fascia|cove_fascia001|ceiling_side_fascia|ceiling_side_fascia001|concealed_cove_LED)$/;
const HIDE_GROUPS = ['recessed-downlight#0', 'recessed-downlight#1', 'warm-downlight#0', 'warm-downlight#1'];

export function buildLivingCeiling(ctx) {
  const T = ctx.THREE || THREE, room = ctx.room, FORMAL = room === 'Formal hall';
  const RX0 = FORMAL ? L.x0 : L.split, RX1 = FORMAL ? L.split : L.x1;   // this hall's x range
  const clip = (a, b) => [Math.max(a, RX0), Math.min(b, RX1)];
  ctx.hideStatic(HIDE_STATIC);
  for (const id of HIDE_GROUPS) { const g = ctx.one(id); if (g) ctx.hide(g); }

  const WHITE = ctx.lib.mat('Ceiling warm white', 0xf1ece2);
  const BLACK = new T.MeshStandardMaterial({ name: '__ceil_track_black', color: 0x0f0f10, roughness: 0.55, metalness: 0.2 });
  const TRIM = new T.MeshStandardMaterial({ name: '__ceil_downlight_trim', color: 0x141414, roughness: 0.4, metalness: 0.35 });
  const LED = new T.MeshStandardMaterial({ name: 'LED', color: 0x111111, emissive: new T.Color(0xffc890), emissiveIntensity: 2.4, roughness: 0.6 });
  const MOD = new T.MeshStandardMaterial({ name: '__ceil_track_module', color: 0x222222, emissive: new T.Color(0xfff0dc), emissiveIntensity: 2.4, roughness: 0.5 });
  const DL = new T.MeshStandardMaterial({ name: '__ceil_downlight_lens', color: 0x222222, emissive: new T.Color(0xfff0dc), emissiveIntensity: 2.4, roughness: 0.5 });
  const moods = { strips: [LED], accent: [MOD, DL], glow: [] };
  const box = (root, x0, x1, y0, y1, z0, z1, m) => { if (x1 - x0 < 1e-4 || z1 - z0 < 1e-4) return; const b = new T.Mesh(new T.BoxGeometry(x1 - x0, y1 - y0, z1 - z0), m); b.position.set((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2); root.add(b); };
  const disc = (root, x, z, yUnder) => {
    const t = new T.Mesh(new T.CylinderGeometry(0.048, 0.048, 0.004, 28), TRIM); t.position.set(x, yUnder - 0.002 + 0.002, z); root.add(t);           // trim 2.908–2.912 (top hidden in the board)
    const d = new T.Mesh(new T.CylinderGeometry(0.031, 0.031, 0.002, 24), DL); d.position.set(x, yUnder - 0.002, z); root.add(d);                  // lens 1 mm proud of the trim
  };
  const band = new T.Group(), lights = new T.Group();
  const U = L.under, TP = L.top, FT = 0.015;   // board 2.91–2.96, inner fascia 15 mm thick up to the lip 2.99

  // ---- perimeter band (boards) ----
  // north: full depth outside the AC notches, inner strip (notchZ → ZI0) across them; notch returns up to the 3.05 ceiling
  {
    let cuts = [[RX0, RX1]];
    for (const [a, b] of L.notches) cuts = cuts.flatMap(([p, q]) => (b <= p || a >= q) ? [[p, q]] : [[p, a], [b, q]].filter(([u, v]) => v - u > 1e-4));
    for (const [p, q] of cuts) box(band, p, q, U, TP, L.z0, ZI0, WHITE);
    for (const [a, b] of L.notches) {
      const [p, q] = clip(a, b); if (q - p < 1e-4) continue;
      box(band, p, q, U, TP, L.notchZ, ZI0, WHITE);
      box(band, p, q, U, L.centre - 0.002, L.notchZ, L.notchZ + 0.012, WHITE);                       // return on the strip's notch side
      if (a >= RX0 && a <= RX1) box(band, a - 0.012, a, U, L.centre - 0.002, L.z0, L.notchZ, WHITE);  // west return
      if (b >= RX0 && b <= RX1) box(band, b, b + 0.012, U, L.centre - 0.002, L.z0, L.notchZ, WHITE);  // east return
    }
  }
  { const [p, q] = clip(L.x0, L.x1); box(band, p, q, U, TP, ZI1, L.z1, WHITE); }                       // south (TV walls, sofa wall)
  if (FORMAL) box(band, L.x0, XI0, U, TP, ZI0, ZI1, WHITE);                                         // west (main entrance wall)
  else box(band, XI1, L.x1, U, TP, ZI0, ZI1, WHITE);                                                // east (glazed wall + curtains)
  // inner fascia (2.91 → 2.99) all round the centre rectangle + the LED line on its lip
  { const [p, q] = clip(XI0, XI1);
    for (const [zf, s] of [[ZI0, -1], [ZI1, 1]]) {
      box(band, p, q, U, L.lip, s < 0 ? zf - FT : zf, s < 0 ? zf : zf + FT, WHITE);
      box(band, p, q, L.lip, L.lip + 0.008, s < 0 ? zf - 0.011 : zf + 0.003, s < 0 ? zf - 0.003 : zf + 0.011, LED);
    }
    const xe = FORMAL ? XI0 : XI1, s = FORMAL ? -1 : 1;
    box(band, s < 0 ? xe - FT : xe, s < 0 ? xe : xe + FT, U, L.lip, ZI0 - FT, ZI1 + FT, WHITE);
    box(band, s < 0 ? xe - 0.011 : xe + 0.003, s < 0 ? xe - 0.003 : xe + 0.011, L.lip, L.lip + 0.008, ZI0, ZI1, LED);
  }

  // ---- cove light: one RectAreaLight per long side of this hall, in the slot, aimed into the room 30° up (washes the raised
  // ceiling, a little spill below like a real cove). MOODS drive every glow light at the same intensity → size = output.
  { const [p, q] = clip(XI0, XI1), cx = (p + q) / 2, w = q - p;
    for (const [zf, s] of [[ZI0, 1], [ZI1, -1]]) {
      const l = new T.RectAreaLight(0xffc890, 4, w, 0.16); l.name = 'false-ceiling-cove';
      l.position.set(cx, L.lip + 0.02, zf + s * 0.03); l.lookAt(cx, L.lip + 0.02 + 0.5, zf + s * (0.03 + 0.866));
      lights.add(l); moods.glow.push(l);
    } }

  // ---- two recessed black linear tracks with bright modules (flush with the 3.05 ceiling) + a downward rect light each ----
  const tracks = new T.Group();
  { const [p, q] = clip(L.trackX[0], L.trackX[1]), C = (L.trackX[0] + L.trackX[1]) / 2, S = 1.15, hw = L.trackW / 2;
    const mods = [-3.5, -2.5, -1.5, -0.5, 0.5, 1.5, 2.5, 3.5].map(k => C + k * S).filter(x => x > RX0 && x < RX1);
    for (const z of L.tracksZ) {
      box(tracks, p, q, L.centre - 0.004, L.centre - 0.001, z - hw, z + hw, BLACK);                          // channel face 3 mm below the slab
      box(tracks, p, q, L.centre - 0.012, L.centre - 0.004, z - hw, z - hw + 0.004, BLACK);                   // channel lips (reads recessed)
      box(tracks, p, q, L.centre - 0.012, L.centre - 0.004, z + hw - 0.004, z + hw, BLACK);
      for (const x of mods) box(tracks, x - L.modL / 2, x + L.modL / 2, L.centre - 0.009, L.centre - 0.005, z - 0.016, z + 0.016, MOD);
      const l = new T.RectAreaLight(0xfff0dc, 4, q - p, 0.22); l.name = 'false-ceiling-track';
      l.position.set((p + q) / 2, L.centre - 0.015, z); l.rotation.x = -Math.PI / 2;   // emits straight down, long side along x
      lights.add(l); moods.glow.push(l);
    } }

  // ---- downlights: band row 0.443 m off every wall (corners shared), 3 on the hall seam in the centre ----
  const dls = new T.Group(), off = 0.443, n = 8, xs = [], zs = [];
  for (let k = 0; k <= n; k++) xs.push(L.x0 + off + (L.x1 - L.x0 - 2 * off) * k / n);
  for (let k = 1; k < 3; k++) zs.push(L.z0 + off + (L.z1 - L.z0 - 2 * off) * k / 3);
  const inHall = x => x >= RX0 && x < RX1;
  for (const x of xs) if (inHall(x)) { disc(dls, x, L.z0 + off, U); disc(dls, x, L.z1 - off, U); }
  for (const z of zs) disc(dls, FORMAL ? L.x0 + off : L.x1 - off, z, U);
  if (FORMAL) for (const z of [-1.55, -2.15, -2.75]) disc(dls, L.split, z, L.centre);   // on the seam (tagged to both halls)

  // ---- add: separate groups (band / tracks / downlights / lights), all tagged as ceiling of BOTH halls (open plan: the
  // room view of either hall shows the ceiling up to its clip planes), no collision footprint
  const BOTH = ['Formal hall', 'Living and dining'], tag = g => { if (!g) return; g.fp = null; g.meshes.forEach(m => { m.userData.cat = 'ceiling'; m.userData.rooms = BOTH; }); };
  const nm = FORMAL ? 'Hall 1' : 'Hall 2';
  tag(ctx.add('false-ceiling-band', { obj: band }, 0, 0, 0, { name: `False ceiling · perimeter band + cove (${nm})`, noAutoDecor: true }));
  tag(ctx.add('false-ceiling-tracks', { obj: tracks }, 0, 0, 0, { name: `False ceiling · linear tracks (${nm})`, noAutoDecor: true }));
  tag(ctx.add('false-ceiling-downlights', { obj: dls }, 0, 0, 0, { name: `False ceiling · downlights (${nm})`, noAutoDecor: true }));
  tag(ctx.add('false-ceiling-lights', { obj: lights }, 0, 0, 0, { name: `False ceiling · cove + track light (${nm})`, noAutoDecor: true }));
  ctx.mood(moods);
}
