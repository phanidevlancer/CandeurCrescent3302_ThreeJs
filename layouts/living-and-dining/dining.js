// Living + dining — switchable compact 6-seater dining sets (owner 2026-11-12: "find nice 6-seater dining table options" →
// "give me 10 different dining table options" → same seating plan as the Rivet set: 2 + 2 on the long sides + 1 + 1 at the
// ends, or a bench on one long side → "it should not occupy much of the space, as we have 2 living rooms … compact yet 6").
// Slot 'dining' of option1; 'rivet-walnut' = the current ABO Rivet set (built in option1.js, unchanged).
// Every new table is ≈ 1.72 × 0.90 (owner: "a little more length and depth"; the Rivet table is shown at the same size), chairs
// pulled in at rest so the set stays as compact as the Rivet set; table centred under the existing chandelier (x 5.45, z −2.10),
// long axis north–south, side chairs at ±0.45 like the Rivet set.
// Models: assets/models/dining/ (Sketchfab CC BY 4.0, credit the author) and assets/abo/ (Amazon Berkeley Objects,
// CC BY-NC 4.0 = non-commercial only). Originals in assets/models/originals/dining/. Processing: tools/glb_dining_fit.py.
// table: key, L (length, model x), W (width). chair: key, w, d (depth), tuck (seat front under the table edge at rest),
// tuckEnd (end chairs; less where the base sits near the ends), s (side-chair offset from the table centre, default 0.42).
// bench: key, D (depth), gap (how far its outer edge stands past the table edge) — replaces the two EAST side chairs
// (the sectional side, where a bench saves the most walking space).
export const DINING_ANCHOR = [5.45, 1.75, -2.10];   // ⇄ ≈ 1.0 m above the table top
const SK = 'Sketchfab, CC BY 4.0', NC = 'ABO, CC BY-NC 4.0';
const C = {
  aac: { key: 'dining_scandi_chair', w: 0.600, d: 0.563, tuck: 0.21, by: '"[Free] Dining Set Scandinavian Style" by AllQuad (' + SK + ')' },
  leather: { key: 'dining_leather_chair', w: 0.550, d: 0.550, tuck: 0.16, by: '"Destiny Vegan Leather Dining Chair" by Clipping Path Studio (' + SK + ')' },
  cane: { key: 'dining_cane_chair', w: 0.552, d: 0.508, tuck: 0.12, by: '"Rattan Dining Chair" by Taufiq K (' + SK + ')' },
  malida: { key: 'B075YQ4778', w: 0.548, d: 0.605, tuck: 0.21, by: 'Rivet Malida open-back chair, felt grey (' + NC + ')' },
  ray: { key: 'B075YN3HN9', w: 0.472, d: 0.561, tuck: 0.17, by: 'Rivet Ray quilted faux-leather chair, charcoal (' + NC + ')' },
  wishbone: { key: 'dining_wishbone_chair', w: 0.550, d: 0.510, tuck: 0.12, by: '"Wishbone Chair" by Average3DmodelEnjoyer (' + SK + ')' },
};
const BENCH = { key: 'B07B7BX336', D: 0.36, gap: 0.03, len: 1.52, by: 'Rivet Boundary wood bench, shown 1520 × 360 (' + NC + ')' };
export const DINING_SETS = [
  { id: 'rivet-walnut', name: '0 · Rivet walnut + juniper chairs (current)', summary: 'The current set: Rivet mid-century walnut-finish oak table 1610 × 810 with six welt-trimmed juniper upholstered chairs (two per side + one at each end). Amazon Berkeley Objects stand-in, CC BY-NC 4.0 (non-commercial).', search: ['mid century walnut dining table six chairs'] },
  { id: 'scandi-oak', name: '1 · Scandinavian oak + shell chairs',
    summary: 'Light oak table 1720 × 900 on four splayed round legs, six moulded shell chairs (dusty blue-grey shells on oak legs, HAY AAC look) — 2 per side + 1 at each end. Sketchfab "[Free] Dining Set Scandinavian Style" by AllQuad, CC BY 4.0 (table resized from 1900 × 900, the chair used six times).',
    search: ['scandinavian oak dining table shell chairs', 'hay about a chair dining oak'],
    table: { key: 'dining_scandi_table', L: 1.720, W: 0.900, by: 'AllQuad (' + SK + ')' }, chair: C.aac },
  { id: 'travertine-leather', name: '2 · Travertine on fluted drums + tan leather chairs',
    summary: 'Travertine-look stone top 1720 × 900 on two fluted walnut drums (well inside the ends, so the end chairs tuck in), six curved-back tan vegan-leather armless chairs on slim tapered legs. Table: Sketchfab "round dining table" by bahattin_tasarim (CC BY 4.0, recoloured stone + walnut, resized); chairs: "Destiny Vegan Leather Dining Chair" by Clipping Path Studio (CC BY 4.0).',
    search: ['travertine dining table fluted pedestal', 'tan leather curved back dining chair'],
    table: { key: 'dining_travertine_table', L: 1.720, W: 0.900, by: 'bahattin_tasarim (' + SK + ')' }, chair: C.leather },
  { id: 'walnut-cane', name: '3 · Walnut slab on black sled legs + cane-back chairs',
    summary: 'Solid walnut slab 1660 × 900 with a rounded edge on two thin black steel sled (U) legs at the ends, six cane-back chairs with black bentwood frames and blue-grey seat pads. Table: Sketchfab "Dining Table Solid Wood with Rounded Table Edge" by XaaH (CC BY 4.0, resized without thickening the legs); chairs: "Rattan Dining Chair" by Taufiq K (CC BY 4.0). The sled legs stand 5 cm in from the ends, so the end chairs only slide 3 cm under — the table is 1.66 m so the set stays close to the Rivet set’s footprint.',
    search: ['walnut dining table black sled legs', 'cane back dining chair black frame'],
    table: { key: 'dining_walnut_slab_table', L: 1.660, W: 0.900, by: 'XaaH (' + SK + ')' }, chair: { ...C.cane, tuckEnd: 0.03 } },
  { id: 'marble-malida', name: '4 · Carrara marble on black steel + open-back grey chairs',
    summary: 'Grey-veined Carrara marble 1720 × 900 on a slim black steel box frame, six Rivet Malida open-back felt-grey chairs on walnut legs (armless, they slide well under). Table: Sketchfab "Modern Table with Steel and Carrara Marble" by alexandro.g (CC BY 4.0 — a coffee table, frame lengthened and raised to dining height without thickening the steel); chairs: Amazon Berkeley Objects, CC BY-NC 4.0 (non-commercial).',
    search: ['marble dining table black metal frame', 'open back grey upholstered dining chair walnut legs'],
    table: { key: 'dining_marble_table', L: 1.720, W: 0.900, by: 'alexandro.g (' + SK + ')' }, chair: C.malida },
  { id: 'hairpin-quilted', name: '5 · Walnut hairpin + quilted charcoal chairs (ABO, NC)',
    summary: 'Rivet industrial mid-century walnut table on black hairpin legs (shown at 1720 × 900), six slim Rivet Ray chairs: diamond-quilted charcoal faux-leather shells on black metal legs. Amazon Berkeley Objects, CC BY-NC 4.0 (non-commercial, US brand stand-ins).',
    search: ['walnut hairpin leg dining table', 'quilted faux leather dining chair black legs'],
    table: { key: 'B075YPTG8S', L: 1.720, W: 0.900, by: 'Rivet (' + NC + ')' }, chair: C.ray },
  { id: 'teak-wishbone', name: '6 · Mid-century teak racetrack + wishbone chairs',
    summary: 'Danish mid-century teak table with a soft racetrack (surfboard) top 1720 × 920 on inset tapered legs, six dark-oak wishbone (CH24-style) chairs with woven paper-cord seats. Table: Sketchfab "Mid Century Teak Dining Table" by calebkung (CC BY 4.0, shortened from 1.74 m); chairs: "Wishbone Chair" by Average3DmodelEnjoyer (CC BY 4.0).',
    search: ['mid century teak oval dining table', 'wishbone chair dining teak table'],
    table: { key: 'dining_teak_table', L: 1.720, W: 0.920, by: 'calebkung (' + SK + ')' }, chair: C.wishbone },
  { id: 'oak-z-bench', name: '7 · Wild-oak Z-pedestal + bench (bench + 4 cane chairs) (ABO, NC)',
    summary: 'Alkove Hayes solid wild-oak table (shown at 1720 × 900) on one sculptural oak Z-pedestal with a brushed-steel foot plate; a Rivet Boundary wood bench (1400 × 360, slides under) on the sofa side + four cane-back chairs (2 on the west side, 1 at each end). Table + bench: Amazon Berkeley Objects, CC BY-NC 4.0 (non-commercial); chairs: "Rattan Dining Chair" by Taufiq K (CC BY 4.0).',
    search: ['oak dining table with bench and cane chairs', 'japandi dining bench oak'],
    table: { key: 'B07K7K25NM', L: 1.720, W: 0.900, by: 'Alkove (' + NC + ')' }, chair: C.cane, bench: BENCH },
  { id: 'oak-xframe-wishbone', name: '8 · Light oak on a black frame + wishbone chairs (table ABO, NC)',
    summary: 'Movian Kyyvesi oak-effect table (shown at 1720 × 900) on a thin black steel frame with a cross brace, six wishbone chairs; the side chairs sit between the inset legs. Table: Amazon Berkeley Objects, CC BY-NC 4.0 (non-commercial); chairs: "Wishbone Chair" by Average3DmodelEnjoyer (CC BY 4.0).',
    search: ['light oak dining table black metal legs wishbone chairs'],
    table: { key: 'B07VDD563W', L: 1.720, W: 0.900, by: 'Movian (' + NC + ')' }, chair: { ...C.wishbone, s: 0.34 } },
  { id: 'mango-bench', name: '9 · Mango wood + bench (bench + 4 grey chairs) (ABO, NC)',
    summary: 'Stone & Beam industrial mango-wood table on slim black square legs (shown at 1720 × 900), Rivet Boundary bench on the sofa side + four Rivet Malida open-back felt-grey chairs. Amazon Berkeley Objects, CC BY-NC 4.0 (non-commercial, stand-ins).',
    search: ['mango wood dining table bench black legs', 'dining bench and chairs compact six seater'],
    table: { key: 'B07HSJJF2X', L: 1.720, W: 0.900, by: 'Stone & Beam (' + NC + ')' }, chair: C.malida, bench: BENCH },
  { id: 'walnut-bench-wishbone', name: '10 · Walnut slab + bench (bench + 4 wishbone chairs)',
    summary: 'The walnut slab on black sled legs (set 3, 1660 × 900) with a Rivet Boundary bench (1440 long, fits between the sled legs) on the sofa side + four dark-oak wishbone chairs (2 on the west side, 1 at each end). Table: Sketchfab, XaaH (CC BY 4.0); chairs: Average3DmodelEnjoyer (CC BY 4.0); bench: Amazon Berkeley Objects, CC BY-NC 4.0 (non-commercial).',
    search: ['walnut dining table bench wishbone chairs'],
    table: { key: 'dining_walnut_slab_table', L: 1.660, W: 0.900, by: 'XaaH (' + SK + ')' }, chair: { ...C.wishbone, tuckEnd: 0.03 }, bench: { ...BENCH, len: 1.44 } },
];
// The v1 centrepiece on the table (plant + ceramic bowl) was modelled on the Rivet top (0.755): lift it onto the chosen top.
// The exported height is kept in pivot.userData.y0; app.js setRoomLayout puts every such group back to y0 before an option applies.
export const RIVET_TOP = 0.755;
export function seatTableDecor(ctx, top) {
  for (const g of ctx.find(/^(plant#13|handmade-ceramic#0)$/)) {
    const u = g.pivot.userData; if (u.y0 === undefined) u.y0 = g.pivot.position.y;
    g.pivot.position.y = u.y0 + (top - RIVET_TOP); g.pivot.updateMatrixWorld(true);
  }
}
// Builds the chosen set; returns false for 'rivet-walnut' / unknown ids (option1 then builds the Rivet set) or a missing model.
export function buildDiningSet(ctx, id, TX, TZ, floorY) {
  const v = DINING_SETS.find(s => s.id === id);
  if (!v || !v.table) return false;
  const T = v.table, Ch = v.chair, B = v.bench;
  const tm = ctx.lib.model(T.key), probe = ctx.lib.model(Ch.key), bm = B ? ctx.lib.model(B.key) : null;
  if (!tm || !probe || (B && !bm)) return false;
  const n = v.name.split(' · ')[0];
  tm.obj.position.y = floorY;
  // owner 2026-11-12: "a little more length and depth" → the 1.60 × 0.85 files are shown at T.L × T.W (≤ 7.5 % stretch, legs stay at the corners)
  tm.obj.scale.set(T.L / tm.size.x, 1, T.W / tm.size.z);
  seatTableDecor(ctx, floorY + tm.size.y);
  ctx.add(`dining-${n}-table`, tm, TX - T.W / 2, TZ, Math.PI / 2, { name: `Dining table — set ${n}, ${T.by}`, loose: true });   // back face = west long side
  // Rivet plan: side chairs at ±s along the table, end chairs centred on the short sides; all face the table
  const s = Ch.s ?? 0.45, side = T.W / 2 + Ch.d - Ch.tuck, end = T.L / 2 + Ch.d - (Ch.tuckEnd ?? Ch.tuck);
  const spots = [[TX - side, TZ - s, Math.PI / 2], [TX - side, TZ + s, Math.PI / 2]];
  if (!B) spots.push([TX + side, TZ - s, -Math.PI / 2], [TX + side, TZ + s, -Math.PI / 2]);
  spots.push([TX, TZ - end, 0], [TX, TZ + end, Math.PI]);
  spots.forEach(([x, z, r], i) => {
    const cm = i === 0 ? probe : ctx.lib.model(Ch.key);
    cm.obj.position.y = floorY;
    ctx.add(`dining-${n}-chair-${i + 1}`, cm, x, z, r, { name: `Dining chair — set ${n}, ${Ch.by}`, seat: true });
  });
  if (B) {
    // east long side (towards the sectional): slides under the table, outer edge `gap` past the table edge
    bm.obj.position.y = floorY;
    if (B.len && Math.abs(bm.size.x - B.len) > 0.01) bm.obj.scale.x = B.len / bm.size.x;
    ctx.add(`dining-${n}-bench`, bm, TX + T.W / 2 + B.gap, TZ, -Math.PI / 2, { name: `Dining bench — set ${n}, ${B.by}`, seat: true });
  }
  return true;
}
