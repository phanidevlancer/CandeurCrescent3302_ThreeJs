// Site conditions of the real flat that every design must respect (not part of any layout option, survive option switches).
// Owner 2026-11-11 (photo references/master-balcony/2026-11-11_site-photo-pipe-enclosure.png): in the master balcony a
// charcoal louvred enclosure hides the drain pipes (and the master-toilet ventilator) against the toilet wall, from the
// bedroom slider to the utility divider, floor to ceiling, ≈ 1 ft deep — that strip of the balcony is unusable.
// Each fixture: room, name, build(lib, ceil) → built, x/z = back-face centre (three coords), ry (wall facing),
// retire = v1 groups (short id regex) that sat in its volume → hidden, shift = v1 groups moved out of the way.
// ceiling underside for hanging fittings: a false-ceiling module may expose lib.ceilingAt(x, z) (owner 2026-11-12, Formal hall +
// Living and dining); fans + the dining chandelier then hang from it (same plan position, canopy flush, drop kept for the globes)
const ceilAt = (lib, x, z, d) => { const c = lib && typeof lib.ceilingAt === 'function' ? lib.ceilingAt(x, z) : null; return Number.isFinite(c) ? c : d; };
export const SITE_FIXTURES = [
  {
    room: 'Master balcony', name: 'pipe-enclosure', label: 'Drain-pipe enclosure (site, charcoal louvres, 1 ft deep)',
    // owner 2026-11-11: stops exactly ½ inch (12.7 mm) before the washroom exhaust (master-toilet ventilator frame starts at x 6.0525)
    x0: 3.68, x1: 6.0525 - 0.0127, wallZ: 5.267, depth: 0.305,
    build: (lib, ceil, f) => lib.pipeEnclosure({ w: f.x1 - f.x0, d: f.depth, h: ceil, endLeft: true, endRight: true }),
    // wall finish, ledges, trailing plants and the hanging plant were on the wall that is now enclosed
    retire: /^(balcony-warm|balcony-stone|balcony-ledge|balcony-trailing|balcony-restrained|plant#6$)/,
    // the outward-facing four-seat bench (+ its cushions, toe LED, tea table) moves 1 ft out to stand against the louvres:
    // 0.96 m stays free to the railing
    shift: { re: /^(outward-four-seat|outward-bench|balcony-bench|cushion-woven|handloom-accent|compact-balcony|cantilever-tea|balcony-brass|balcony-tea)/, dz: 0.305 },
  },
  // owner 2026-11-12 ("replace all the air conditioner with this model"): the two v1 hall ACs (0.86 × 0.26 × 0.16 'discreet
  // split AC' + its graphite air slot, static 'ceilfix' meshes, top 2.81, back 32 mm inside the north wall face z −4.303) are
  // cut out and the owners' model (lib.splitAC → "AC" by SasiDatla, CC BY 4.0) takes their place: same width, same top,
  // back flush on the wall face, facing south into the room. No layout option touches these walls up there → site fixtures,
  // so the original and every option show it.
  ...[['Formal hall', 'Formal', 2.1], ['Living and dining', 'Family', 8.33]].map(([room, stem, cx]) => ({
    room, name: 'split-ac', label: `Split AC 1.5 T ("AC" by SasiDatla, CC BY 4.0), replaces the v1 ${stem.toLowerCase()} unit`,
    x0: cx - 0.43, x1: cx + 0.43, wallZ: -4.303, depth: 0.25,
    cut: { min: [cx - 0.44, 2.54, -4.345], max: [cx + 0.44, 2.82, -4.15], cats: ['ceilfix'] },
    build: lib => lib.splitAC({ w: 0.86, top: 2.81 }),
  })),
  // the v1 master AC lost its parent transform in the export and lies half under the floor at the NW corner (x 0.30–0.46,
  // z −0.55…0.31, y ±0.13; the 'floor-level pipe sleeve') → removed everywhere; every master design plans its own AC
  // (options: style.js airCon; original: layouts/aircon.js ORIGINAL_ACS)
  { room: 'Master bedroom', name: 'v1-ac-removed', x0: 0.3, x1: 0.46, wallZ: 0, depth: 0.1,
    cut: { min: [0.29, -0.14, -0.56], max: [0.47, 0.14, 0.32], cats: ['ceilfix'] } },
  // owner 2026-11-12 ("ceiling fans look fake"): the five v1 fans are static 'ceilfix' meshes (teak blades Ø 1.14 m at 2.73–2.76 m,
  // dark walnut motor down to 2.70 m, graphite down-rod mount in the bedrooms; no light kit) → cut out for good and ONE modern
  // 1200 mm three-blade fan model hung at the same point (canopy on the 3.05 m ceiling, blades ≈ 2.70–2.76 m, lowest point
  // ≈ 2.63 m — well above the 2.3 m rule). Blades take the room's oiled teak, matte black motor. No rotation (static).
  // Bedroom 1: hung 0.40 m south of the v1 point (z −6.41 ≈ room centre) — the sage loft doors (x 7.78–8.88, closed at z −7.70,
  // 0.55 m leaves up to 2.92 m) swing through the v1 blade circle; now ≈ 0.14 m clear with a loft door fully open
  ...[['Formal hall', 1.92, -1.92], ['Living and dining', 8.48, -2.06], ['Master bedroom', 1.80, 2.34], ['Bedroom 1', 8.38, -6.81, -6.41], ['Bedroom 2', 3.05, -6.65]].map(([room, cx, cz, mz = cz]) => ({
    room, name: 'ceiling-fan', needs: 'fan', label: 'Ceiling fan 1200 mm · 3 teak blades, matte black motor (Poly Haven "Ceiling Fan", CC0)',
    x0: cx - 0.01, x1: cx + 0.01, wallZ: mz, depth: 0,
    cut: { min: [cx - 0.7, 2.68, cz - 0.7], max: [cx + 0.7, 3.046, cz + 0.7], cats: ['ceilfix'] },   // v1 blades reach 0.63 m off-centre
    build: (lib, ceil) => { const fx = lib.lightFixture('fan', { wood: lib.mat('02 Oiled teak - directional grain', 0x8a5a33) }); if (!fx) return null; fx.obj.position.y = ceilAt(lib, cx, mz, ceil); return fx; },
  })),
  // owner 2026-11-12 ("bathroom fittings can also be replaced with the relevant 3D models, only those that look new and nice"):
  // the Bedroom 1 + 2 toilets have no layout options → their v1 brass fittings are swapped here (every design): the wall-rail
  // rain shower → GROHE SmartControl valve + Rainshower 310 head on the same wall + hand-shower kit on the side wall
  // (lib.bathFitAt), the brass vessel spout → GROHE Eurosmart Cosmopolitan L basin mixer on the same deck spot, plus a health
  // faucet beside the WC (standard in India). Brushed-gold finish (the v1 fittings are aged brass). Models: Bimstore UK +
  // trendforward, Sketchfab, CC BY 4.0. Built in WORLD coordinates (x0 = x1 = wallZ = 0); each fitting is its own fixture.
  ...[
    // wall keys = the wall the fitting hangs on (north = −z): Bedroom 1 shower on its south wall (z −5.503), WC on the north wall;
    // Bedroom 2 shower on its north wall (z −8.31), WC on the south wall (z −4.506)
    { room: 'Bedroom 1 toilet', n: 1, shower: { valve: ['s', 5.69, -5.503], hand: ['w', -5.96, 4.942] }, spout: [5.005, -6.77], hf: ['n', 6.15, -8.292] },
    { room: 'Bedroom 2 toilet', n: 2, shower: { valve: ['n', 0.79, -8.305], hand: ['e', -7.8, 1.578] }, spout: [0.075, -6.38], hf: ['s', 1.3, -4.506] },
  ].flatMap(b => [
    // one fixture per wall (valve + head on one wall, hand-shower kit on the side wall) → each group hangs on a single wall
    { room: b.room, name: 'shower-valve-head', label: 'Shower: GROHE Grohtherm SmartControl valve + Rainshower 310 head, brushed gold (Bimstore UK, CC BY 4.0)', x0: 0, x1: 0, wallZ: 0, depth: 0,
      retire: new RegExp(`^bedroom-${b.n}#5$`), needsModel: 'bath_shower_valve',
      build: lib => { const v = lib.bathFitAt('valve', 'brass', ...b.shower.valve, 0.112 + 1.15 - 0.111), r = lib.bathFitAt('rain', 'brass', ...b.shower.valve, 0.112 + 2.05); if (!v || !r) return null; const w = new v.obj.constructor(); w.add(v.obj); w.add(r.obj); return { obj: w }; } },
    { room: b.room, name: 'hand-shower', label: 'Shower: GROHE Euphoria hand shower + holder + Silverflex hose, brushed gold (Bimstore UK, CC BY 4.0)', x0: 0, x1: 0, wallZ: 0, depth: 0,
      needsModel: 'bath_hand_shower',
      build: lib => { const h = lib.bathFitAt('hand', 'brass', ...b.shower.hand, 0.112 + 0.3); if (!h) return null; const w = new h.obj.constructor(); w.add(h.obj); return { obj: w }; } },
    { room: b.room, name: 'basin-mixer', label: 'Basin mixer: GROHE Eurosmart Cosmopolitan L, brushed gold (trendforward, CC BY 4.0)', x0: 0, x1: 0, wallZ: 0, depth: 0,
      hideMesh: new RegExp(`^Bedroom_${b.n}_vanity_spout$`), needsModel: 'bath_basin_mixer',
      build: lib => { const f = lib.bathFitting('basin', { finish: 'brass' }); if (!f) return null; f.obj.rotation.y = Math.PI / 2; f.obj.position.set(b.spout[0], 0.82, b.spout[1]); const o = new f.obj.constructor(); o.add(f.obj); return { obj: o }; } },
    { room: b.room, name: 'health-faucet', label: 'Health faucet beside the WC, brushed gold', x0: 0, x1: 0, wallZ: 0, depth: 0,
      build: lib => { const f = lib.healthFaucet({ finish: 'brass' }), [w, u, face] = b.hf; f.obj.rotation.y = w === 's' ? Math.PI : 0; f.obj.position.set(u, 0.13, face); const o = new f.obj.constructor(); o.add(f.obj); return { obj: o }; } },
  ]),
];

// v1 light fittings (furniture groups) replaced by real models in EVERY design (owner 2026-11-12: "these lights can be replaced
// with better models"; lights must be real + natural → layouts/lib/fixtures.js). app replaceV1Fittings(): for each v1 group whose
// short id matches `re`, its meshes are retired for good (minus `keep` materials) and lib.lightFixture(kind, opts) is added
// INTO that group (child of its pivot): options that hide / move the v1 group hide / move the new fitting too.
// kind null = retire only (the part is covered by another entry's model). place(box) → world { x, y, z, ry } of the fitting's
// frame (wall kinds: back plate centre on the wall face; ceiling kinds: hang point; base kinds: base centre). box = the v1
// group's world bounds.
export const V1_FITTINGS = [
  // Bedroom 1: two brass swing-arm sconces with linen shades on the north wall (plate 7.67–7.74 / 9.85–9.92, y 1.52–1.82,
  // wall face z −4.50) — the owner's screenshot
  { room: 'Bedroom 1', re: /^approved-b1-brass#[01]$/, kind: 'sconce-shade', label: 'Brass swing-arm sconce, fabric shade ("Wall Lamp" by Mark Peters, CC BY 4.0)',
    opts: { h: 0.34 }, place: b => ({ x: (b.min.x + b.max.x) / 2, y: (b.min.y + b.max.y) / 2 + 0.05, z: b.max.z, ry: Math.PI }) },
  { room: 'Bedroom 1', re: /^approved-b1-sconce#[01]$/, kind: null, needs: 'sconce-shade' },
  // Living and dining: the brass eight-arm sputnik over the dining table (hang point (5.45, 3.05, −2.10), globes down to 1.875 m)
  { room: 'Living and dining', re: /^approved-dining-chandelier#0$/, kind: 'chandelier-globes', label: 'Brass 6-arm globe chandelier, clear glass + bulbs ("803263 Globo" by LIGHTSTAR GROUP, CC BY 4.0)',
    // globes' bottom stays at the v1 1.875 m (the brass arms curve 0.16 m below them)
    opts: (b, lib) => ({ w: 0.72, drop: ceilAt(lib, (b.min.x + b.max.x) / 2, (b.min.z + b.max.z) / 2, 3.05) - b.min.y + 0.163 }),
    place: (b, lib) => ({ x: (b.min.x + b.max.x) / 2, y: ceilAt(lib, (b.min.x + b.max.x) / 2, (b.min.z + b.max.z) / 2, 3.05), z: (b.min.z + b.max.z) / 2 }) },
  // Master bedroom v1 bedside lamps (linen shade 0.20 Ø, top 1.06 on the 0.64 nightstands; 'original', and options 1/2 move them
  // with the bed) → the fabric-shade table lamp; their brass base discs go too
  { room: 'Master bedroom', re: /^compact-bedside#[01]$/, kind: 'lamp-table', label: 'Bedside table lamp, fabric shade ("Table Lamp 01" by Nick Havas, CC BY 4.0)',
    opts: { h: 0.42, shade: 0xefe6d6 }, place: b => ({ x: (b.min.x + b.max.x) / 2, y: 0.64, z: (b.min.z + b.max.z) / 2 }) },
  { room: 'Master bedroom', re: /^bedside-brass#[01]$/, kind: null, needs: 'lamp-table' },
  // Master bedroom v1 warm-opal wall sconces high on the north (TV) wall (body 2.36–2.68 m, 'original' only)
  { room: 'Master bedroom', re: /^master-sconce#[01]$/, kind: 'sconce-globe', label: 'Brass + opal globe wall sconce ("CWI Davinci Sconce" by Dallas Market Center, CC BY 4.0)',
    opts: { h: 0.4 }, place: b => ({ x: (b.min.x + b.max.x) / 2, y: (b.min.y + b.max.y) / 2, z: b.min.z, ry: 0 }) },
  // Bedroom 2 'original': the v1 desk task lamp (x 3.06–3.30, top 1.16, on the desk at y 0.75; option1 hides it for the PC)
  { room: 'Bedroom 2', re: /^desk-task#0$/, kind: 'lamp-desk', label: 'Balanced-arm desk lamp (Poly Haven, CC0)',
    opts: { h: 0.42, finish: 'black' }, place: b => ({ x: (b.min.x + b.max.x) / 2, y: b.min.y, z: (b.min.z + b.max.z) / 2, ry: Math.PI }) },
];

// Pieces that make up ONE piece of furniture in the v1 export (seat, back, cushions, LED, side table…): grabbing / dragging any
// member moves the whole set (owner 2026-11-11: "the sofa is not moving as a single unit"). re = short group id regex.
export const BUNDLES = [
  { room: 'Master balcony', name: 'outward bench', re: /^(outward-four-seat|outward-bench|balcony-bench|cushion-woven|handloom-accent|compact-balcony|cantilever-tea|balcony-brass|balcony-tea)/ },
];
