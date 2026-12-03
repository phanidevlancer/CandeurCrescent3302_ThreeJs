// Formal (drawing) hall — real products. Room: x 0–3.838, z −4.303 (north, TV console wall) … 0 (south wall).
import { placeProduct } from '../lib/products.js';
// owner 2026-11-12: one false ceiling over both halls (layouts/living-ceiling.js builds this hall's half)
import { ceilingSlot, buildLivingCeiling } from '../living-ceiling.js';
// switchable main entrance OUTSIDE the flat (owner 2026-11-10: "I meant outside the flat" + "add a corridor to walk and feel the entrance"):
// a walkable building corridor (assumed 1.8 × 7.6 m — confirm) and the foyer design on the outer face of the entrance wall
const ENTRANCE = [
  { id: 'wavy-foyer', ref: 'references/entrance/2026-11-10_wavy-backlit-foyer-wall.png', name: 'Wavy backlit foyer (corridor side)', summary: 'Owner reference (references/entrance/2026-11-10_wavy-backlit-foyer-wall.png), outside the main door: terracotta wall, a wavy textured-white plaster panel with a warm LED edge (high at the door, stepping down), floating grey shoe cabinet with a rounded top and cane doors + cane drawers, long timber bench with a turned leg and grey backrest, engraved geometric terracotta panels, black globe pendant, plants — in a walkable corridor with a black/white striped marble floor, downlights and the lift lobby (corridor size assumed).', search: ['entrance foyer wall design with bench', 'wavy backlit wall panel', 'cane shoe cabinet entryway', 'terracotta foyer wall', 'geometric engraved wall panels', 'floating bench shoe rack foyer'] },
  { id: 'plain', name: 'Plain corridor', summary: 'The corridor outside the main door with a plain wall (no foyer design).', search: ['apartment entrance door decor ideas'] },
];
// coffee table (owner 2026-11-12: Alkove table dropped completely). The owner's first file (Downloads/Chiminey.glb) is the
// kitchen chimney hood, not a table → only the retro table so far; add the second table here when the owners send it.
const TABLES = [
  { id: 'retro-bentply', name: 'Retro bent-ply walnut-tone table (warpmaster)', summary: 'Owner model “60’s Inspired Retro Coffee Table” by warpmaster (Sketchfab, CC BY-NC 4.0): walnut-tone bent-plywood shell with a lower shelf on splayed tapered legs, real size 1128 × 732 × 296 mm, standing on the rug 0.45 m in front of the sofa.', search: ['60s retro bent plywood coffee table', 'mid century bentwood coffee table walnut', 'retro coffee table with shelf tapered legs'] },
];
export default {
  id: 'option1',
  slots: [{ id: 'entrance', label: 'Main entrance (outside)', anchor: [-0.75, 2.5, -2.4], default: 'wavy-foyer', variants: ENTRANCE },
    { id: 'table', label: 'Coffee table', default: 'retro-bentply', variants: TABLES },
    ceilingSlot([0.95, 2.72, -2.15])],
  name: 'Option 1 · Real products',
  summary: 'Same layout as the original, furnished with real catalogue products (3D models from Amazon Berkeley Objects): an emerald velvet tufted sofa facing the TV wall, the owner’s retro bent-ply walnut-tone coffee table (warpmaster) and a pair of tufted wood-frame armchairs.',
  facts: [
    ['Sofa', 'Rivet Brooke mid-century tufted velvet sofa, emerald — 2090 × 870 × 790'],
    ['Armchairs (×2)', 'Stone & Beam Laurel rounded accent chair, sand linen, wood frame — 710 × 760 × 770'],
    ['Coffee table', 'Owner model: 60’s inspired retro bent-ply walnut-tone coffee table by warpmaster (Sketchfab, CC BY-NC 4.0) — 1128 × 732 × 296'],
    ['Note', 'Stand-ins chosen for look and size; the shopping list (bom.md) still prices the IKEA LANDSKRONA / EKENÄSET / KRAGSTA picks. Tell me if you want the list switched to these.'],
  ],
  apply(ctx) {
    // owner 2026-11-12: "remove all the 3 plant pots on the floor from the living area 1, and also the lamp next to the sofa"
    // → floor plants at both sofa ends (plant#19 east, plant#20 west) + the tripod floor lamp; the third pot (living-and-dining
    // plant#18, on the Hall 1 / Hall 2 boundary by the north wall) is hidden by living-and-dining/option1
    ['plant#19', 'plant#20', 'approved-h1-tripod#0'].forEach(id => { const g = ctx.one(id); if (g) ctx.hide(g); });
    ctx.find(/^(approved-h1-sectional|approved-h1-olive|approved-h1-travertine|approved-h1-fluted|guest-lounge|approved-h1-chaise|approved-h1-cushion)/).forEach(ctx.hide);
    placeProduct(ctx, 'B082VN4F4K', 'sofa', 'Rivet Brooke velvet sofa (emerald)', 1.81, -0.06, Math.PI, { seat: true });
    // coffee table = owner model, real size, long axis along the sofa, centred on the sofa axis x 1.81, 0.45 m in front of the
    // sofa (front z −0.927); it stands on the beige rug (approved-h1-plain, top y 0.082; hall floor 0.0355)
    const RUG_TOP = 0.082, SOFA_FRONT = -0.927, GAP = 0.45;
    const tm = ctx.slot('table') === 'retro-bentply' ? ctx.lib.model('retro_coffee_table') : null;
    if (tm) {
      tm.obj.position.y = RUG_TOP;
      const tz = SOFA_FRONT - GAP - tm.size.z, top = RUG_TOP + tm.size.y;
      ctx.add('coffee-table', tm, 1.81, tz, 0, { name: '60’s retro bent-ply walnut-tone coffee table (warpmaster, CC BY-NC 4.0)', loose: true });
      // the v1 table decor (book stack, potted plant, vase + branch) stood on the travertine top at y 0.43–0.47: hide it and
      // re-add copies standing on the new top (each set on the top, shifted onto the table’s east half); they follow the table
      const T = ctx.THREE, deco = new T.Group(), dx = -0.125, dz = (tz + tm.size.z / 2) + 1.61;
      for (const set of [['approved-h1-table#0'], ['plant#0'], ['handmade-ceramic#0', 'vase-neck#0', 'dried-branch#0']]) {
        const ms = [];
        for (const id of set) { const g = ctx.one(id); if (!g) continue; g.meshes.forEach(m => { if (m.visible && !m.userData.suppressed) ms.push(m); }); ctx.hide(g); }
        if (!ms.length) continue;
        let y0 = Infinity;
        for (const m of ms) { m.updateWorldMatrix(true, false); y0 = Math.min(y0, new T.Box3().setFromObject(m).min.y); }
        for (const m of ms) {
          if (Array.isArray(m.material)) continue;
          const c = new T.Mesh(m.geometry.clone().applyMatrix4(m.matrixWorld), m.material);
          c.geometry.translate(dx, top + 0.001 - y0, dz); c.userData.loose = true; deco.add(c);
        }
      }
      if (deco.children.length) ctx.add('table-decor', { obj: deco }, 0, 0, 0, { name: 'Coffee-table decor (books, plant)', loose: true, follow: 'coffee-table' });
    }
    placeProduct(ctx, 'B075X4N3JH', 'armchair-west', 'Stone & Beam Laurel armchair', 0.08, -1.65, Math.PI / 2, { seat: true });
    // corridor outside the main door (separate parts → thin collision footprints, walkable)
    // owner: 3× wider (9 m) and 3× longer (≈ 22.8 m, centred on the old span), no walls blocking the view
    const cor = ctx.lib.entranceCorridor({ xw: -9.2, xf: -0.2, z0: -14.0, z1: 8.8, walls: false });
    for (const [k, part] of Object.entries(cor)) { ctx.add('corridor-' + k, part, 0, 0, 0, { name: 'Corridor ' + k }); if (part.moods) ctx.mood(part.moods); }
    if (ctx.slot('entrance') === 'wavy-foyer') {
      const fw = ctx.lib.foyerWall({ L: 3.0 }); fw.obj.scale.x = -1;   // mirrored so the cabinet end sits next to the door (north)
      ctx.add('foyer-wall', fw, -0.2, -1.56, -Math.PI / 2, { name: 'Main entrance foyer (corridor side)' }); ctx.mood(fw.moods);
    }
    placeProduct(ctx, 'B075X4N3JH', 'armchair-east', 'Stone & Beam Laurel armchair', 3.6, -1.65, -Math.PI / 2, { seat: true });
    if (ctx.slot('ceiling') !== 'current') buildLivingCeiling(ctx);
    return {};
  },
};
