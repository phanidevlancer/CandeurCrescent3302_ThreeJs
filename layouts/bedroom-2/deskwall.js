import { concreteTex, beigeTex, hexTex, marbleTex, oakTex, uvPlane, fluteGeo } from './walltex.js';
// Bedroom 2 · desk (south) wall 'charcoal-walnut-shelves' (owner reference 2026-11-12:
// references/bedroom-2/2026-11-12_desk-wall-charcoal-walnut-shelves.png — "give this as another computer wall option, don't
// change my existing computer setup, only the wall"). ONLY the wall: desk, monitor, keyboard, mouse, PC, laptop stand and
// chair stay exactly as they are.
// Same frame as lib.studyWallDark: origin = the wall's EAST end at the door corner (world (4.78, −4.503)), placed with ry π,
// local +x runs WEST (local x = 4.78 − world x), +z into the room. Measured 2026-11-12 (local x): desk 1.40–3.00 (top 0.74,
// back 37 mm off the wall), monitor 1.80–2.52 (top 1.23), PC 1.42–1.63 (top 1.13), laptop stand 2.63–2.95 (top 0.93), wall end
// 3.10 (west wall, AC above 2.43 on it). Door leaf folds onto x < 0.98 below 2.32 → only the flat paint there.
// The reference's whole look on this wall: matt charcoal paint end to end; floating walnut shelves at staggered heights
// (speakers + plant over the laptop, headphones + speaker over the PC, plants + bonsai over the monitor); framed black-and-white
// city-map prints in pale frames; a black planter on a wall bracket with a wire cage (high, west); a trailing pothos hanging
// from a bracket beside the desk; warm LED glow on the wall right behind the desk top + under every shelf.
// NOT built (not wall): the fern / pots standing on the desk, the corner shelf on the side wall, the dark carpet.
export const DESKWALL_REF = 'references/bedroom-2/2026-11-12_desk-wall-charcoal-walnut-shelves.png';

export function buildCharcoalShelfWall(ctx, { length = 3.1, ceiling = 2.98, leafTo = 0.98, leafTop = 2.32 } = {}) {
  const T = ctx.THREE, L = ctx.lib;
  const mat = (o) => new T.MeshStandardMaterial(o);
  const canvas = (w, h) => { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; return cv; };
  const texOf = (cv) => { const t = new T.CanvasTexture(cv); t.colorSpace = T.SRGBColorSpace; return t; };
  let seed = 7; const rnd = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
  const at = (m, x, y, z) => { m.position.set(x, y, z); return m; };
  const loose = o => { o.traverse(c => { if (c.isMesh) c.userData.loose = true; }); return o; };
  const cyl = (rt, rb, h, m, x, y, z, seg = 20) => at(new T.Mesh(new T.CylinderGeometry(rt, rb, h, seg), m), x, y + h / 2, z);

  const CHAR = mat({ color: 0x2a2c2f, roughness: 0.93, name: '__charcoal_matt_wall' });
  const WALNUT = L.mat('Approved mid walnut veneer', 0x6b4a32);
  const FRAME = mat({ color: 0xe9e4da, roughness: 0.6, name: '__pale_print_frame' });
  const BLACK = mat({ color: 0x18191b, roughness: 0.45, name: '__matte_black_gear' });
  const SOFT = mat({ color: 0x222325, roughness: 0.85, name: '__headphone_cushion' });
  const POT = mat({ color: 0xeeeae3, roughness: 0.55, name: '__white_pot_desk' });
  const SOIL = mat({ color: 0x3a2c22, roughness: 1, name: '__potting_soil' });
  const LEAF = mat({ color: 0x3f6b30, roughness: 0.55, side: T.DoubleSide, name: '__leaf_deep_desk' });
  const LEAF2 = mat({ color: 0x6f9a3e, roughness: 0.55, side: T.DoubleSide, name: '__leaf_pothos_desk' });
  const SNAKE = mat({ color: 0x3e5a35, roughness: 0.5, side: T.DoubleSide, name: '__snake_leaf' });
  const BARK = mat({ color: 0x5a4030, roughness: 0.9, name: '__bonsai_bark' });
  const led = L.led(0xffc47e, 2.4);
  const moods = { strips: [led], halos: [], glow: [] };
  // owner 2026-11-12: "the lights look so fake and ugly" — no additive wash planes any more: every LED is a thin emissive line
  // plus a REAL RectAreaLight (lights the wall, shelves, gear and plants with proper falloff + shadowed undersides);
  // intensity follows the mood (moods.glow); app.js pools rect lights, so these cost nothing when out of view
  const area = (o, w, h, x, y, z, tx, ty, tz, I = 3) => { const l = new T.RectAreaLight(0xffc58a, I, w, h); l.position.set(x, y, z); l.lookAt(tx, ty, tz); o.add(l); moods.glow.push(l); return l; };
  const root = new T.Group(), shelves = new T.Group(), decor = new T.Group();

  // ---------- wall ----------
  root.add(L.box(length, ceiling, 0.004, CHAR, length / 2, 0, 0));
  // warm glow on the wall right behind the desk top (in the 37 mm gap), washing up
  { const s = L.ledStrip({ w: 1.56, wash: 0, dir: 'up' }); s.obj.position.set(2.20, 0.745, 0.012); root.add(s.obj); moods.strips.push(...s.moods.strips);
    // the strip sits in the 37 mm gap behind the desk top and grazes UP the charcoal wall (soft gradient, brightest at the desk)
    area(root, 1.5, 0.10, 2.20, 0.75, 0.03, 2.20, 2.4, -0.05); }   // size, not intensity, sets the output: the mood presets set every glow light to the same intensity

  // ---------- floating walnut shelves (concealed brackets) + LED under each ----------
  const SH = [
    { id: 'laptop', x0: 2.60, x1: 3.04, y: 1.10, d: 0.18 },     // over the laptop stand (top 0.93)
    { id: 'pc', x0: 1.20, x1: 1.72, y: 1.36, d: 0.18 },         // over the PC (top 1.13)
    { id: 'monitor', x0: 1.78, x1: 2.56, y: 1.66, d: 0.18 },    // over the monitor (top 1.23)
  ];
  for (const s of SH) {
    shelves.add(L.box(s.x1 - s.x0, 0.03, s.d, WALNUT, (s.x0 + s.x1) / 2, s.y, 0.004, 0.003));
    // LED line recessed in the shelf's underside, near the wall, + a real downlight from it (lights the wall below and the gear)
    const st = L.ledStrip({ w: s.x1 - s.x0 - 0.06, wash: 0, dir: 'down' }); st.obj.position.set((s.x0 + s.x1) / 2, s.y - 0.002, 0.03); shelves.add(st.obj);
    moods.strips.push(...st.moods.strips);
    area(shelves, s.x1 - s.x0 - 0.08, 0.07, (s.x0 + s.x1) / 2, s.y - 0.006, 0.05, (s.x0 + s.x1) / 2, s.y - 1, 0.0);
  }
  const top = id => { const s = SH.find(v => v.id === id); return s.y + 0.03; };

  // ---------- city-map prints (generic street grids, original art) ----------
  function mapTex(name, k) {
    const W = 300, H = 400, cv = canvas(W, H), x = cv.getContext('2d');
    x.fillStyle = '#f2f1ee'; x.fillRect(0, 0, W, H);
    x.fillStyle = '#d9dde0'; x.beginPath(); x.moveTo(0, H * (0.55 + k * 0.05)); x.bezierCurveTo(W * 0.3, H * 0.45, W * 0.6, H * 0.75, W, H * (0.6 - k * 0.04)); x.lineTo(W, H * (0.68 - k * 0.04)); x.bezierCurveTo(W * 0.6, H * 0.82, W * 0.3, H * 0.52, 0, H * (0.63 + k * 0.05)); x.fill();
    x.strokeStyle = '#6b6e72';
    for (let i = 0; i < 90; i++) { x.lineWidth = rnd() < 0.15 ? 2.2 : 0.7; const a = (k % 2 ? 0.2 : -0.1) + (rnd() < 0.5 ? 0 : Math.PI / 2) + (rnd() - 0.5) * 0.3, cx = rnd() * W, cy = 30 + rnd() * (H - 110), l = 30 + rnd() * 140;
      x.beginPath(); x.moveTo(cx - Math.cos(a) * l, cy - Math.sin(a) * l); x.lineTo(cx + Math.cos(a) * l, cy + Math.sin(a) * l); x.stroke(); }
    x.fillStyle = '#f2f1ee'; x.fillRect(0, H - 72, W, 72);
    x.fillStyle = '#2a2c2f'; x.font = 'bold 26px sans-serif'; x.textAlign = 'center'; x.fillText(name, W / 2, H - 34); x.font = '11px sans-serif'; x.fillText('— CITY MAP —', W / 2, H - 16);
    return texOf(cv);
  }
  function print(cx, y0, w, h, name, k) {
    const f = new T.Group(), ft = 0.022;
    f.add(L.box(w, h, 0.022, FRAME, 0, 0, 0, 0.002));
    f.add(at(new T.Mesh(new T.PlaneGeometry(w - 2 * ft - 0.03, h - 2 * ft - 0.03), mat({ map: mapTex(name, k), roughness: 0.85, name: '__city_map_' + k })), 0, h / 2, 0.0225));
    f.add(at(new T.Mesh(new T.PlaneGeometry(w - 2 * ft, h - 2 * ft), mat({ color: 0xf7f6f2, roughness: 0.9, name: '__print_mount' })), 0, h / 2, 0.0222));
    f.position.set(cx, y0, 0.004); decor.add(f);
  }
  print(1.60, 1.86, 0.30, 0.40, 'PARIS', 0);
  print(2.02, 1.82, 0.34, 0.46, 'NEW YORK', 1);
  print(2.62, 1.58, 0.30, 0.40, 'LONDON', 2);
  print(2.92, 2.10, 0.26, 0.34, 'TOKYO', 3);

  // ---------- plants ----------
  const pot = (o, x, y, z, r, h, m = POT) => { o.add(cyl(r, r * 0.82, h, m, x, y, z, 22)); o.add(cyl(r * 0.92, r * 0.92, 0.004, SOIL, x, y + h - 0.012, z, 16)); return y + h - 0.01; };
  const heart = (() => { const s = new T.Shape(); s.moveTo(0, 0); s.bezierCurveTo(0.55, 0.25, 0.6, 0.85, 0.08, 1.0); s.quadraticCurveTo(0, 0.95, -0.08, 1.0); s.bezierCurveTo(-0.6, 0.85, -0.55, 0.25, 0, 0); return new T.ShapeGeometry(s, 6); })();
  const leaf = (o, size, m, x, y, z, rx, ry, rz) => { const l = new T.Mesh(heart, m); l.scale.setScalar(size); l.position.set(x, y, z); l.rotation.set(rx, ry, rz, 'YXZ'); o.add(l); };
  const bush = (o, x, y, z, r, n, size) => { for (let k = 0; k < n; k++) { const a = rnd() * 6.283, rr = r * Math.sqrt(rnd()); leaf(o, size * (0.7 + 0.5 * rnd()), k % 3 ? LEAF2 : LEAF, x + Math.cos(a) * rr, y + rnd() * r * 0.8, Math.max(0.05, z + Math.sin(a) * rr), -0.4 - rnd() * 0.9, -a - Math.PI / 2, (rnd() - 0.5) * 0.6); } };
  // trailing vine from (x, y, z) down `len`, leaves alternate, 5–9 cm off the wall
  const vine = (o, x, y, z, len, sway) => { const n = Math.round(len / 0.05), pts = [];
    for (let k = 0; k <= n; k++) { const t = k / n; pts.push(new T.Vector3(x + Math.sin(k * 0.7) * sway, y - t * len, Math.max(0.05, z - t * 0.05 + Math.sin(k * 0.5) * 0.012))); }
    o.add(new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts), n * 3, 0.0018, 4), LEAF));
    pts.forEach((p, k) => { if (k) leaf(o, 0.038 + rnd() * 0.016, k % 2 ? LEAF2 : LEAF, p.x + (k % 2 ? 0.012 : -0.012), p.y - 0.012, p.z + 0.01, -0.25, (k % 2 ? 0.6 : -0.6), (rnd() - 0.5) * 0.5); }); };
  const snake = (o, x, y, z, h) => { for (let k = 0; k < 7; k++) { const a = k * 0.9, l = h * (0.65 + rnd() * 0.4), w = 0.022, sh = new T.Shape(); sh.moveTo(-w / 2, 0); sh.quadraticCurveTo(-w * 0.7, l * 0.6, 0, l); sh.quadraticCurveTo(w * 0.7, l * 0.6, w / 2, 0); sh.closePath();
    const m = new T.Mesh(new T.ShapeGeometry(sh, 5), SNAKE); m.position.set(x + Math.cos(a) * 0.012, y, z + Math.sin(a) * 0.012); m.rotation.set((rnd() - 0.5) * 0.25, a, (rnd() - 0.5) * 0.25, 'YXZ'); o.add(m); } };
  const succulent = (o, x, y, z) => { for (let k = 0; k < 9; k++) { const a = k * 0.7, r = 0.012 + (k % 3) * 0.006, m = new T.Mesh(new T.SphereGeometry(0.014, 8, 6), LEAF); m.scale.set(1.4, 0.6, 0.7); m.position.set(x + Math.cos(a) * r, y + 0.01 + (2 - k % 3) * 0.006, z + Math.sin(a) * r); m.rotation.y = -a; o.add(m); } };
  const bonsai = (o, x, y, z) => { const tr = new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3([new T.Vector3(x, y, z), new T.Vector3(x + 0.02, y + 0.06, z), new T.Vector3(x - 0.02, y + 0.11, z + 0.01), new T.Vector3(x + 0.03, y + 0.15, z)]), 12, 0.008, 6), BARK); o.add(tr);
    for (const [dx, dy, s] of [[0.05, 0.15, 0.05], [-0.04, 0.12, 0.04], [0.0, 0.19, 0.045], [0.08, 0.12, 0.03]]) { const c = new T.Mesh(new T.SphereGeometry(s, 10, 8), LEAF); c.scale.set(1.4, 0.55, 0.9); c.position.set(x + dx, y + dy, z); o.add(c); } };

  // over the monitor: snake plant in a dark pot, two succulents, bonsai in a low dish
  { const y = top('monitor'), z = 0.09;
    const t1 = pot(decor, 1.88, y, z, 0.045, 0.10, BLACK); snake(decor, 1.88, t1, z, 0.26);
    const t2 = pot(decor, 2.04, y, z, 0.03, 0.06); succulent(decor, 2.04, t2, z);
    decor.add(cyl(0.09, 0.075, 0.035, mat({ color: 0x3b3a38, roughness: 0.7, name: '__bonsai_dish' }), 2.28, y, z, 24)); bonsai(decor, 2.28, y + 0.03, z);
    const t3 = pot(decor, 2.48, y, z, 0.03, 0.06); succulent(decor, 2.48, t3, z); }
  // over the laptop: two small black speakers + a small potted plant
  { const y = top('laptop'), z = 0.08;
    for (const x of [2.70, 2.84]) { decor.add(L.box(0.07, 0.13, 0.09, BLACK, x, y, z - 0.045, 0.008)); decor.add(at(new T.Mesh(new T.CylinderGeometry(0.022, 0.022, 0.004, 20), SOFT), x, y + 0.085, z + 0.046)); decor.children[decor.children.length - 1].rotation.x = Math.PI / 2; }
    const t = pot(decor, 2.97, y, z, 0.035, 0.07); bush(decor, 2.97, t, z, 0.05, 14, 0.035); }
  // over the PC: headphones on a stand + slim speaker
  { const y = top('pc'), z = 0.09, hx = 1.38;
    decor.add(cyl(0.05, 0.05, 0.008, BLACK, hx, y, z, 24)); decor.add(cyl(0.006, 0.006, 0.2, BLACK, hx, y, z, 10));
    // decor library (2026-11-12): real over-ear headphones (Sony MDR-7506 by AndreiVNK, CC BY 4.0) hung on the stand; drawn = fallback
    const hp = L.decor && L.decor('headphones', { h: 0.23 });
    if (hp) { hp.position.set(hx, y + 0.012, z); decor.add(hp); }
    else { const band = new T.Mesh(new T.TorusGeometry(0.085, 0.012, 10, 32, Math.PI), BLACK); band.position.set(hx, y + 0.12, z); decor.add(band);
      for (const s of [-1, 1]) { const c = new T.Mesh(new T.CylinderGeometry(0.045, 0.045, 0.04, 24), SOFT); c.rotation.z = Math.PI / 2; c.position.set(hx + s * 0.085, y + 0.11, z); decor.add(c); } }
    decor.add(cyl(0.022, 0.022, 0.16, BLACK, 1.62, y, z, 20)); }
  // high west: black planter on a wall bracket with a wire cage
  { const o = new T.Group(), x = 2.86, y = 2.42, z = 0.16;
    o.add(L.box(0.03, 0.03, 0.20, BLACK, x, y + 0.2, 0.004)); o.add(L.box(0.04, 0.12, 0.01, BLACK, x, y + 0.13, 0.004));
    o.add(cyl(0.095, 0.075, 0.17, BLACK, x, y, z, 24));
    for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4; const rod = cyl(0.0025, 0.0025, 0.2, BLACK, x + Math.cos(a) * 0.105, y - 0.01, z + Math.sin(a) * 0.105, 5); o.add(rod); }
    for (const yy of [y - 0.01, y + 0.18]) { const ring = new T.Mesh(new T.TorusGeometry(0.105, 0.003, 5, 32), BLACK); ring.rotation.x = Math.PI / 2; ring.position.set(x, yy, z); o.add(ring); }
    bush(o, x, y + 0.16, z, 0.09, 26, 0.045);
    for (const [dx, len] of [[-0.06, 0.32], [0.05, 0.22]]) vine(o, x + dx, y + 0.15, z + 0.06, len, 0.01);
    decor.add(o); }
  // trailing pothos in a jute basket hanging from a bracket between the door zone and the desk (x 0.98 → 1.40)
  { const o = new T.Group(), x = 1.10, y = 2.18, z = 0.17;
    o.add(L.box(0.03, 0.03, 0.22, BLACK, x, 2.46, 0.004));
    for (const s of [-1, 1]) { const r = new T.Mesh(new T.CylinderGeometry(0.0015, 0.0015, 0.2, 4), mat({ color: 0xc9b48a, roughness: 0.9, name: '__jute_rope_desk' })); r.position.set(x + s * 0.05, y + 0.2, z); r.rotation.z = s * 0.2; o.add(r); }
    o.add(cyl(0.085, 0.065, 0.12, mat({ color: 0xb59a6a, roughness: 0.95, name: '__jute_basket' }), x, y, z, 24));
    bush(o, x, y + 0.11, z, 0.08, 22, 0.045);
    for (const [dx, len] of [[-0.07, 0.65], [0.0, 0.5], [0.07, 0.8], [0.04, 0.38]]) vine(o, x + dx, y + 0.1, z + 0.05, len, 0.015);
    decor.add(o); }

  // ---------- end to end (owner 2026-11-12): wall-to-wall warm LED line under the cove fascia (real light), walnut skirting, a high
  // walnut ledge over the door zone (above the door leaf, 2.42 m: books + trailing plant) and two flat city prints in the leaf zone ----------
  { const s = L.ledStrip({ w: length - 0.02, wash: 0, dir: 'down' }); s.obj.position.set(length / 2, 2.896, 0.016); root.add(s.obj); moods.strips.push(...s.moods.strips);
    area(root, length - 0.1, 0.05, length / 2, 2.891, 0.06, length / 2, 1.0, -0.35); }
  // the ledge is its own group (in 'shelves' the group box spanned the door sweep → false door clash in __app.audit)
  const ledge = new T.Group();
  { const lx0 = 0.06, lx1 = leafTo - 0.04, ly = leafTop + 0.10; ledge.add(L.box(lx1 - lx0, 0.035, 0.18, WALNUT, (lx0 + lx1) / 2, ly, 0.004, 0.003));
    const top2 = ly + 0.035;
    [0x6b4a32, 0x2e3f5c, 0xc9a77a, 0x3a3631, 0x8a8f86].forEach((c, k) => decor.add(L.box(0.032, 0.20 + (k % 3) * 0.02, 0.15, mat({ color: c, roughness: 0.8, name: '__ledge_book_' + k }), 0.16 + k * 0.034, top2, 0.02)));
    const t = pot(decor, 0.66, top2, 0.09, 0.05, 0.09, BLACK); bush(decor, 0.66, t, 0.09, 0.07, 22, 0.04);
    // (no trailing vines here: anything hanging below leafTop would meet the opening door leaf)
  }
  doorSideFinish(ctx, root, decor, { length, leafTo, skirt: WALNUT, frame: FRAME, arts: ['city', 'city-river'] });
  return { wall: { obj: root, moods }, shelves: { obj: shelves }, ledge: { obj: ledge }, decor: { obj: loose(decor) } };   // moods.glow holds the shelf + desk lights too
}

// ============================================================================================================================
// Bedroom 2 · desk wall 'slat-frame-shelf' + 'slat-frame-triptych' (owner references 2026-11-12:
// references/bedroom-2/2026-11-12_desk-wall-walnut-slats-calligraphy-shelf.png and …-walnut-slats-triptych.png — "design these
// 2 options as well"). Wall only — the computer setup stays exactly as it is.
// Same frame as above (local x runs west from the door corner, desk 1.40–3.00, monitor 1.80–2.52 top 1.23).
// Both references: dark matt centre panel behind the desk framed by two vertical walnut slat panels (20 mm slats, 15 mm gaps,
// dark backing) with LED glowing from behind the slats onto the centre panel, a warm LED cove under a beam across the top
// (here a slim plaster bulkhead, 0.18 m deep, 2.80 m → ceiling, because this room has no beam) and a glow behind the desk.
// The 3.1 m wall gives 0.35 | 1.35 | 0.35 m (reference 0.45 | 1.80 | 0.45 on 2.70 m) centred near the monitor; east of the
// feature (door zone, x < 1.05) is plain warm off-white like the reference's side walls.
//   'shelf'    = ref 1: warm charcoal-brown centre, floating walnut shelf with LED under at 1.72 m (framed calligraphy print,
//                figurine, plants, small white box) and a trailing pothos falling from its east end.
//   'triptych' = ref 2: charcoal centre with a three-panel sports-car artwork (original art, no brand logos or names).
// NOT built (not wall): speakers, desk riser, lamp arm, bottles, the coat hooks on the door, the wardrobe.
export const SLAT_REFS = { shelf: 'references/bedroom-2/2026-11-12_desk-wall-walnut-slats-calligraphy-shelf.png', triptych: 'references/bedroom-2/2026-11-12_desk-wall-walnut-slats-triptych.png' };

export function buildSlatFeatureWall(ctx, { art = 'shelf', length = 3.1, ceiling = 2.98 } = {}) {
  const T = ctx.THREE, L = ctx.lib, SHELF = art === 'shelf';
  const mat = (o) => new T.MeshStandardMaterial(o);
  const canvas = (w, h) => { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; return cv; };
  const texOf = (cv) => { const t = new T.CanvasTexture(cv); t.colorSpace = T.SRGBColorSpace; return t; };
  let seed = 19; const rnd = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
  const at = (m, x, y, z) => { m.position.set(x, y, z); return m; };
  const loose = o => { o.traverse(c => { if (c.isMesh) c.userData.loose = true; }); return o; };
  const cyl = (rt, rb, h, m, x, y, z, seg = 20) => at(new T.Mesh(new T.CylinderGeometry(rt, rb, h, seg), m), x, y + h / 2, z);

  const OFF = mat({ color: 0xe4ddd2, roughness: 0.9, name: '__warm_offwhite_wall' });
  const CENTRE = mat({ color: SHELF ? 0x3a3430 : 0x2b2a29, roughness: 0.93, name: SHELF ? '__warm_charcoal_brown' : '__dark_charcoal_matt' });
  const BACKING = mat({ color: 0x15110e, roughness: 0.95, name: '__slat_backing_dark' });
  const WALNUT = L.mat('Approved mid walnut veneer', 0x6b4a32);
  const BULK = mat({ color: 0xe8e2d8, roughness: 0.85, name: '__bulkhead_offwhite' });
  const BLACK = mat({ color: 0x141414, roughness: 0.5, name: '__frame_black_slat' });
  const POT = mat({ color: 0xeeeae3, roughness: 0.55, name: '__white_pot_slat' }), DPOT = mat({ color: 0x1e1e1f, roughness: 0.5, name: '__black_pot_slat' });
  const SOIL = mat({ color: 0x3a2c22, roughness: 1, name: '__potting_soil' });
  const LEAF = mat({ color: 0x3f6b30, roughness: 0.55, side: T.DoubleSide, name: '__leaf_deep_slat' }), LEAF2 = mat({ color: 0x6f9a3e, roughness: 0.55, side: T.DoubleSide, name: '__leaf_pothos_slat' });
  const line = L.led(0xffc27a, 2.6);
  const moods = { strips: [line], halos: [], glow: [] };
  // real light (RectAreaLight, mood-driven); its SIZE sets the output (MOODS sets every glow light to the same intensity)
  const area = (o, w, h, x, y, z, tx, ty, tz) => { const l = new T.RectAreaLight(0xffc27a, 4, w, h); l.position.set(x, y, z); l.lookAt(tx, ty, tz); o.add(l); moods.glow.push(l); return l; };
  const root = new T.Group(), decor = new T.Group();

  const E0 = 1.05, C0 = 1.40, C1 = 2.75, W1 = length, TOPY = 2.80, SL = 0.020, GAP = 0.015, SD = 0.012;
  // ---------- paint: off-white east part + full wall above the feature line is the bulkhead ----------
  root.add(L.box(E0, ceiling, 0.004, OFF, E0 / 2, 0, 0));
  root.add(L.box(C1 - C0, TOPY, 0.006, CENTRE, (C0 + C1) / 2, 0, 0));
  // ---------- two slat panels (dark backing + 20 mm slats, 15 mm gaps), floor → bulkhead ----------
  for (const [a, b] of [[E0, C0], [C1, W1]]) {
    root.add(L.box(b - a, TOPY, 0.010, BACKING, (a + b) / 2, 0, 0));
    const n = Math.floor((b - a + GAP) / (SL + GAP)), off = (b - a - (n * (SL + GAP) - GAP)) / 2;
    for (let k = 0; k < n; k++) root.add(L.box(SL, TOPY - 0.004, SD, WALNUT, a + off + k * (SL + GAP) + SL / 2, 0.002, 0.010, 0.0015));
  }
  // ---------- bulkhead over the feature (beam stand-in) with the LED cove under it ----------
  // owner 2026-11-12 ("make sure the wall is end to end design … don't extend the floated panels"): the bulkhead + its LED cove now
  // run wall to wall (door corner → west wall); it sits above the door leaf (2.80 > leafTop), the slat panels keep their size
  root.add(L.box(W1, ceiling - TOPY, 0.18, BULK, W1 / 2, TOPY, 0, 0.003));
  { const s = L.ledStrip({ w: W1 - 0.06, wash: 0, dir: 'down' }); s.obj.position.set(W1 / 2, TOPY - 0.002, 0.15); root.add(s.obj); moods.strips.push(...s.moods.strips);
    area(root, W1 - 0.1, 0.12, W1 / 2, TOPY - 0.008, 0.10, W1 / 2, 0.8, -0.35); }
  // ---------- LED behind the slats' inner edges, glowing onto the centre panel (vertical lines + grazing lights) ----------
  for (const [x, dir] of [[C0 + 0.004, 1], [C1 - 0.004, -1]]) {
    root.add(L.box(0.006, TOPY - 0.12, 0.006, line, x, 0.06, 0.012));
    area(root, 0.05, TOPY - 0.2, x, TOPY / 2, 0.03, x + dir, TOPY / 2, -0.05);
  }
  // ---------- glow behind the desk top (37 mm gap), grazing up the centre panel ----------
  { const s = L.ledStrip({ w: 1.5, wash: 0, dir: 'up' }); s.obj.position.set(2.20, 0.745, 0.012); root.add(s.obj); moods.strips.push(...s.moods.strips);
    area(root, 1.3, 0.08, 2.10, 0.75, 0.03, 2.10, 2.4, -0.05); }

  // ---------- decor helpers ----------
  const pot = (o, x, y, z, r, h, m = POT) => { o.add(cyl(r, r * 0.82, h, m, x, y, z, 22)); o.add(cyl(r * 0.92, r * 0.92, 0.004, SOIL, x, y + h - 0.012, z, 16)); return y + h - 0.01; };
  const heart = (() => { const s = new T.Shape(); s.moveTo(0, 0); s.bezierCurveTo(0.55, 0.25, 0.6, 0.85, 0.08, 1.0); s.quadraticCurveTo(0, 0.95, -0.08, 1.0); s.bezierCurveTo(-0.6, 0.85, -0.55, 0.25, 0, 0); return new T.ShapeGeometry(s, 6); })();
  const leaf = (o, size, m, x, y, z, rx, ry, rz) => { const l = new T.Mesh(heart, m); l.scale.setScalar(size); l.position.set(x, y, z); l.rotation.set(rx, ry, rz, 'YXZ'); o.add(l); };
  const bush = (o, x, y, z, r, n, size) => { for (let k = 0; k < n; k++) { const a = rnd() * 6.283, rr = r * Math.sqrt(rnd()); leaf(o, size * (0.7 + 0.5 * rnd()), k % 3 ? LEAF2 : LEAF, x + Math.cos(a) * rr, y + rnd() * r * 0.8, Math.max(0.05, z + Math.sin(a) * rr), -0.4 - rnd() * 0.9, -a - Math.PI / 2, (rnd() - 0.5) * 0.6); } };
  const vine = (o, x, y, z, len, sway) => { const n = Math.round(len / 0.05), pts = [];
    for (let k = 0; k <= n; k++) { const t = k / n; pts.push(new T.Vector3(x + Math.sin(k * 0.7) * sway, y - t * len, Math.max(0.05, z - t * 0.04 + Math.sin(k * 0.5) * 0.012))); }
    o.add(new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts), n * 3, 0.0018, 4), LEAF));
    pts.forEach((p, k) => { if (k) leaf(o, 0.04 + rnd() * 0.016, k % 2 ? LEAF2 : LEAF, p.x + (k % 2 ? 0.012 : -0.012), p.y - 0.012, p.z + 0.01, -0.25, (k % 2 ? 0.6 : -0.6), (rnd() - 0.5) * 0.5); }); };
  const framed = (o, cx, y0, w, h, tex, z = 0.006, lean = 0) => { const f = new T.Group(); f.add(L.box(w, h, 0.025, BLACK, 0, 0, 0, 0.002));
    f.add(at(new T.Mesh(new T.PlaneGeometry(w - 0.05, h - 0.05), mat({ map: tex, roughness: 0.8, name: '__art_' + Math.round(cx * 100) })), 0, h / 2, 0.0255));
    f.position.set(cx, y0, z); f.rotation.x = -lean; o.add(f); return f; };

  if (SHELF) {
    // floating walnut shelf across the centre panel at 1.72 m with an LED line + real downlight under it
    const SY = 1.72, SX0 = C0 + 0.06, SX1 = C1 - 0.06;
    root.add(L.box(SX1 - SX0, 0.035, 0.20, WALNUT, (SX0 + SX1) / 2, SY, 0.006, 0.003));
    const s = L.ledStrip({ w: SX1 - SX0 - 0.06, wash: 0, dir: 'down' }); s.obj.position.set((SX0 + SX1) / 2, SY - 0.002, 0.05); root.add(s.obj); moods.strips.push(...s.moods.strips);
    area(root, SX1 - SX0 - 0.1, 0.08, (SX0 + SX1) / 2, SY - 0.006, 0.07, (SX0 + SX1) / 2, SY - 1, 0.0);
    const top = SY + 0.035;
    // framed print: black field, white vertical calligraphy 一期一会 ("one time, one meeting") + small roman line
    const cv = canvas(300, 380), x = cv.getContext('2d'); x.fillStyle = '#f4f1ea'; x.fillRect(0, 0, 300, 380); x.fillStyle = '#111'; x.fillRect(40, 40, 220, 300);
    x.fillStyle = '#f4f1ea'; x.font = 'bold 44px serif'; x.textAlign = 'center'; ['一', '期', '一', '会'].forEach((c, i) => x.fillText(c, 150, 100 + i * 52));
    x.font = '14px sans-serif'; x.fillText('ichi-go ichi-e', 150, 318);
    framed(decor, 2.02, top, 0.36, 0.46, texOf(cv), 0.03, 0.06);
    // figurine (generic samurai-style action figure: dark robe, red sash, sword) → real figurine when the decor library is loaded
    if (!(L.decor && (() => { const d = L.decor('figure_adventurer', { h: 0.15, fit: [0.1, 0.16, 0.09] }); if (!d) return false; d.position.set(1.66, top, 0.10); decor.add(d); return true; })()))
    { const f = new T.Group(), RB = mat({ color: 0x1d1c22, roughness: 0.6, name: '__figure_robe' }), RD = mat({ color: 0x8e1d1d, roughness: 0.5, name: '__figure_red' }), SK = mat({ color: 0xd9b89a, roughness: 0.6, name: '__figure_skin' }), WH = mat({ color: 0xe8e6e0, roughness: 0.5, name: '__figure_hair' });
      f.add(cyl(0.035, 0.035, 0.008, BLACK, 0, 0, 0, 20)); f.add(cyl(0.022, 0.034, 0.11, RB, 0, 0.008, 0, 14)); f.add(cyl(0.024, 0.024, 0.012, RD, 0, 0.085, 0, 14)); f.add(cyl(0.02, 0.024, 0.05, RB, 0, 0.097, 0, 14));
      f.add(at(new T.Mesh(new T.SphereGeometry(0.016, 14, 10), SK), 0, 0.164, 0)); f.add(at(new T.Mesh(new T.SphereGeometry(0.017, 12, 8, 0, 6.3, 0, 1.4), WH), 0, 0.168, -0.002));
      const sw = new T.Mesh(new T.BoxGeometry(0.004, 0.16, 0.006), mat({ color: 0xb8bcc2, metalness: 0.9, roughness: 0.25, name: '__figure_sword' })); sw.position.set(0.03, 0.12, 0.01); sw.rotation.z = 0.6; f.add(sw);
      f.position.set(1.66, top, 0.10); decor.add(f); }
    { const t = pot(decor, 1.84, top, 0.10, 0.03, 0.06); bush(decor, 1.84, t, 0.10, 0.035, 10, 0.028); }
    { const t = pot(decor, 2.36, top, 0.10, 0.035, 0.065); bush(decor, 2.36, t, 0.10, 0.04, 14, 0.03); }
    { const t = pot(decor, 2.52, top, 0.10, 0.055, 0.11, DPOT); bush(decor, 2.52, t, 0.10, 0.08, 26, 0.045); }
    decor.add(L.box(0.08, 0.035, 0.08, mat({ color: 0xeeeeec, roughness: 0.4, name: '__white_box_router' }), 2.66, top, 0.06, 0.006));
    // trailing pothos in a pot on the east end, vines falling past the shelf edge over the slats
    { const t = pot(decor, 1.50, top, 0.11, 0.06, 0.10, DPOT); bush(decor, 1.50, t, 0.11, 0.09, 30, 0.045);
      for (const [dx, len] of [[-0.07, 0.55], [-0.03, 0.42], [0.02, 0.3], [-0.1, 0.36]]) vine(decor, 1.50 + dx, top + 0.06, 0.18, len, 0.012); }
  } else {
    // three-panel sports-car artwork (original: a generic low coupe across red → black → blue panels, no logos or names)
    const W = 1200, H = 520, cv = canvas(W, H), x = cv.getContext('2d');
    const g = x.createLinearGradient(0, 0, W, 0); g.addColorStop(0, '#7d0f14'); g.addColorStop(0.33, '#2a0c0d'); g.addColorStop(0.5, '#111216'); g.addColorStop(0.67, '#0c1224'); g.addColorStop(1, '#173a8a'); x.fillStyle = g; x.fillRect(0, 0, W, H);
    x.fillStyle = 'rgba(255,255,255,0.88)'; x.font = 'bold 190px sans-serif'; x.textAlign = 'center'; x.globalAlpha = 0.85; x.fillText('GT', W / 6, 200); x.fillText('RS', W * 5 / 6, 200); x.globalAlpha = 1;
    x.font = 'italic 52px serif'; x.fillStyle = '#f3f3f3'; x.fillText('ride your dreams', W / 2, 250);
    // car body
    // car body: brushed graphite with a light sheen so it reads on the dark middle panel; drawn 1.25× about its centre
    x.save(); x.translate(W / 2, 360); x.scale(1.25, 1.25); x.translate(-W / 2, -360);
    { const cg = x.createLinearGradient(0, 290, 0, 415); cg.addColorStop(0, '#9aa3ad'); cg.addColorStop(0.45, '#4a5058'); cg.addColorStop(1, '#1c1e22'); x.fillStyle = cg; } x.beginPath(); x.moveTo(250, 400); x.bezierCurveTo(300, 330, 420, 300, 560, 290); x.bezierCurveTo(660, 285, 760, 300, 830, 330); x.lineTo(960, 350); x.bezierCurveTo(990, 360, 1000, 385, 990, 405); x.lineTo(260, 415); x.closePath(); x.fill();
    x.fillStyle = '#2d3a4a'; x.beginPath(); x.moveTo(520, 305); x.bezierCurveTo(600, 280, 700, 285, 760, 318); x.lineTo(540, 322); x.closePath(); x.fill();
    x.fillStyle = '#c81e2a'; x.fillRect(270, 370, 710, 6);
    for (const cx of [380, 860]) { x.fillStyle = '#0a0a0a'; x.beginPath(); x.arc(cx, 410, 52, 0, 7); x.fill(); x.fillStyle = '#9aa0a8'; x.beginPath(); x.arc(cx, 410, 30, 0, 7); x.fill(); x.fillStyle = '#c81e2a'; x.fillRect(cx - 6, 385, 12, 10); }
    x.fillStyle = '#2a2d33'; x.fillRect(230, 300, 90, 10); x.fillRect(250, 310, 12, 50);   // rear wing
    x.restore();
    x.fillStyle = 'rgba(255,255,255,0.06)'; x.fillRect(0, 440, W, 80);
    x.fillStyle = '#d6d6d6'; x.font = '22px sans-serif'; x.fillText('TURBO · 3.8 L · 650 PS', W / 2, 490);
    const tex = texOf(cv), pw = 0.44, ph = 0.62, gap = 0.02, cx0 = 2.075, y0 = 1.42;
    for (let k = 0; k < 3; k++) {
      const t = tex.clone(); t.needsUpdate = true; t.repeat.set(1 / 3, 1); t.offset.set(k / 3, 0);
      framed(decor, cx0 + (k - 1) * (pw + gap), y0, pw, ph, t);
    }
  }
  // door side (x < E0, the door leaf folds onto it): flat-only finishes ≤ 7 mm — walnut skirting wall to wall + two flat framed prints
  // that answer the feature (ink ensō / sketch line art in black frames, 6 mm), visible whenever the door is shut
  doorSideFinish(ctx, root, decor, { length: W1, leafTo: E0 - 0.07, skirt: WALNUT, frame: BLACK,
    arts: SHELF ? ['enso', 'ink-hills'] : ['coupe-sketch', 'gauge-sketch'] });
  return { wall: { obj: root, moods }, decor: { obj: loose(decor) } };
}

// Flat (≤ 7 mm) completion of a desk wall's door side, shared by the charcoal + slat-frame designs (owner 2026-11-12 end-to-end rule):
// a 6 mm skirting wall to wall and two flat framed prints centred in the door-leaf zone (x 0 → leafTo, y 1.28 → 1.66 / 1.72 → 2.10)
export function doorSideFinish(ctx, root, decor, { length = 3.1, leafTo = 0.98, skirt, frame, arts = [] } = {}) {
  const T = ctx.THREE, L = ctx.lib;
  root.add(L.box(length, 0.075, 0.006, skirt, length / 2, 0.056, 0.004));
  const draw = {
    enso: (x, W, H) => { x.fillStyle = '#f1ede4'; x.fillRect(0, 0, W, H); x.strokeStyle = '#141414'; x.lineCap = 'round';
      for (let k = 0; k < 26; k++) { x.lineWidth = 14 - k * 0.45; x.globalAlpha = 0.9 - k * 0.025; x.beginPath(); x.arc(W / 2, H * 0.45, W * 0.3, -0.3 + k * 0.2, -0.3 + k * 0.2 + 0.24); x.stroke(); } x.globalAlpha = 1;
      x.fillStyle = '#9b2b22'; x.fillRect(W * 0.72, H * 0.78, 16, 16); },
    'ink-hills': (x, W, H) => { x.fillStyle = '#f1ede4'; x.fillRect(0, 0, W, H);
      for (const [y0, a] of [[0.45, 0.25], [0.58, 0.45], [0.72, 0.8]]) { x.fillStyle = `rgba(20,20,20,${a})`; x.beginPath(); x.moveTo(0, H); for (let px = 0; px <= W; px += 8) x.lineTo(px, H * y0 - 26 * Math.sin(px / 37 + y0 * 9) - 14 * Math.sin(px / 13)); x.lineTo(W, H); x.fill(); }
      x.fillStyle = '#9b2b22'; x.beginPath(); x.arc(W * 0.7, H * 0.25, 18, 0, 7); x.fill(); },
    'coupe-sketch': (x, W, H) => { x.fillStyle = '#16181b'; x.fillRect(0, 0, W, H); x.strokeStyle = '#d8d8d8'; x.lineWidth = 2;
      x.beginPath(); x.moveTo(30, H * 0.62); x.bezierCurveTo(70, H * 0.48, 140, H * 0.42, 200, H * 0.44); x.lineTo(W - 30, H * 0.56); x.lineTo(W - 34, H * 0.64); x.lineTo(30, H * 0.66); x.closePath(); x.stroke();
      for (const cx of [80, W - 80]) { x.beginPath(); x.arc(cx, H * 0.66, 22, 0, 7); x.stroke(); } x.fillStyle = '#c81e2a'; x.fillRect(30, H * 0.8, W - 60, 3);
      x.fillStyle = '#d8d8d8'; x.font = '12px monospace'; x.fillText('SIDE ELEVATION · 1:18', 30, H * 0.9); },
    'gauge-sketch': (x, W, H) => { x.fillStyle = '#16181b'; x.fillRect(0, 0, W, H); x.strokeStyle = '#d8d8d8'; x.lineWidth = 2; const cx = W / 2, cy = H * 0.48, r = W * 0.32;
      x.beginPath(); x.arc(cx, cy, r, Math.PI * 0.75, Math.PI * 2.25); x.stroke(); for (let k = 0; k <= 10; k++) { const a = Math.PI * 0.75 + k * Math.PI * 0.15; x.beginPath(); x.moveTo(cx + Math.cos(a) * r * 0.85, cy + Math.sin(a) * r * 0.85); x.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r); x.stroke(); }
      x.strokeStyle = '#c81e2a'; x.lineWidth = 3; x.beginPath(); x.moveTo(cx, cy); x.lineTo(cx + Math.cos(-0.5) * r * 0.8, cy + Math.sin(-0.5) * r * 0.8); x.stroke();
      x.fillStyle = '#d8d8d8'; x.font = '12px monospace'; x.textAlign = 'center'; x.fillText('RPM × 1000', cx, H * 0.85); },
    city: (x, W, H) => { x.fillStyle = '#f2f1ee'; x.fillRect(0, 0, W, H); x.strokeStyle = '#6b6e72'; let sd = 3; const r = () => { sd = (sd * 16807) % 2147483647; return sd / 2147483647; };
      for (let i = 0; i < 70; i++) { x.lineWidth = r() < 0.15 ? 2 : 0.7; const a = (r() < 0.5 ? 0 : Math.PI / 2) + (r() - 0.5) * 0.3, cx = r() * W, cy = r() * H * 0.8, l = 30 + r() * 120;
        x.beginPath(); x.moveTo(cx - Math.cos(a) * l, cy - Math.sin(a) * l); x.lineTo(cx + Math.cos(a) * l, cy + Math.sin(a) * l); x.stroke(); }
      x.fillStyle = '#f2f1ee'; x.fillRect(0, H * 0.82, W, H * 0.18); x.fillStyle = '#2a2c2f'; x.font = 'bold 22px sans-serif'; x.textAlign = 'center'; x.fillText('— STREETS —', W / 2, H * 0.92); },
    'city-river': (x, W, H) => { draw.city(x, W, H); x.fillStyle = 'rgba(160,175,190,0.6)'; x.beginPath(); x.moveTo(0, H * 0.5); x.bezierCurveTo(W * 0.3, H * 0.35, W * 0.6, H * 0.65, W, H * 0.45); x.lineTo(W, H * 0.52); x.bezierCurveTo(W * 0.6, H * 0.72, W * 0.3, H * 0.42, 0, H * 0.57); x.fill(); },
  };
  const w = 0.30, h = 0.38, cx = leafTo / 2;
  arts.forEach((a, i) => {
    const cv = document.createElement('canvas'); cv.width = 240; cv.height = 304; draw[a](cv.getContext('2d'), 240, 304);
    const tex = new T.CanvasTexture(cv); tex.colorSpace = T.SRGBColorSpace;
    const y0 = i ? 1.72 : 1.28;
    // flat print: 6 mm frame block (from the 4 mm paint face) + print plane on it — total 6.5 mm, clear of the folded door leaf
    root.add(L.box(w, h, 0.006, frame, cx, y0, 0.004));
    const pl = new T.Mesh(new T.PlaneGeometry(w - 0.03, h - 0.03), new T.MeshStandardMaterial({ color: 0xffffff, map: tex, roughness: 0.75, name: '__flat_print_' + a })); pl.position.set(cx, y0 + h / 2, 0.0105); decor.add(pl);
  });
}

// ============================================================================================================================
// Bedroom 2 · desk wall — five designs from ONE owner sheet (2026-11-12: references/bedroom-2/2026-11-12_desk-wall-five-designs-sheet.png,
// "design all these as individual options"). Wall only: the computer setup (desk, monitor, keyboard, mouse, PC, laptop stand, chair)
// stays exactly as it is. Same frame as above (local x runs WEST from the door corner, x 3.10 = west wall; the cove fascia's
// underside at 2.91 is the visible top of this wall, so everything stops at TOP = 2.905).
// Shared composition of the sheet (its left = the wardrobe side = the WEST end here, its right = the door corner, local x 0):
//   vertical feature strip at the west end (flutes / slats) · textured field to the door · two floating black shelves with LED under
//   them above the monitor (decor: FOCUS BUILD WIN REPEAT print, figurines, framed landscape photo, small plants, trailing pothos from
//   the upper shelf's west end) · warm LED line along the top wall to wall · floor glow · switch plate.
//   'dark-concrete'       = 1 DARK GAMING VIBE: dark concrete wallpaper + charcoal flutes, warm corner line.
//   'warm-beige'          = 2 MODERN WARMTH: beige fine-relief wallpaper + walnut slats on a dark backing.
//   'tech-hex'            = 3 TECH GAMING LOOK: black hexagon wallpaper + black flutes, RED corner edge light.
//   'light-marble'        = 4 LIGHT & CLEAN: soft white marble wallpaper + pale-oak flutes.
//   'industrial-concrete' = 5 INDUSTRIAL EDGE: grey concrete panels (joints + form-tie dots) wall to wall, walnut slats as the centre
//                           accent behind the desk (1.20 → 2.80) with LED lines at both edges; shelves across the slats.
// Lighting (owner: "fake and cheap" washes are banned): every visible LED is a thin emissive line; the light itself is a real
// RectAreaLight in moods.glow (MOODS gives every glow light the same intensity → the rect SIZE sets each output).
// Door-leaf zone (x < leafTo below leafTop): only the flat wallpaper + a 6 mm skirting; shelves, strips and the switch plate are outside it.
export const GAMING_REF = 'references/bedroom-2/2026-11-12_desk-wall-five-designs-sheet.png';

export function gamingFieldMat(ctx, style) {
  // the field finish of each design (also used by westwall.js so the west return matches)
  const T = ctx.THREE, mk = (t, o) => ({ m: new T.MeshStandardMaterial({ color: 0xffffff, map: t.map, bumpMap: t.bump || null, ...o }), t });
  if (style === 'dark-concrete') return mk(concreteTex(T, { base: [84, 85, 87], tw: 0.8, th: 0.8, seed: 11 }), { roughness: 0.92, bumpScale: 1.2, name: '__wallpaper_dark_concrete' });
  if (style === 'warm-beige') return mk(beigeTex(T), { roughness: 0.9, bumpScale: 1.6, name: '__wallpaper_beige_relief' });
  if (style === 'tech-hex') return mk(hexTex(T), { roughness: 0.75, bumpScale: 1.0, name: '__wallpaper_black_hex' });
  if (style === 'light-marble') return mk(marbleTex(T), { roughness: 0.45, name: '__wallpaper_white_marble' });
  return mk(concreteTex(T, { base: [132, 132, 129], tw: 0.6, th: 1.2, panels: true, seed: 29 }), { roughness: 0.9, bumpScale: 1.4, name: '__concrete_panels_grey' });
}
export function gamingStripMat(ctx, style) {
  const T = ctx.THREE;
  if (style === 'dark-concrete') return new T.MeshStandardMaterial({ color: 0x2c2d30, roughness: 0.55, name: '__flute_charcoal' });
  if (style === 'tech-hex') return new T.MeshStandardMaterial({ color: 0x17181a, roughness: 0.45, name: '__flute_black' });
  if (style === 'light-marble') return new T.MeshStandardMaterial({ color: 0xffffff, map: oakTex(T).map, roughness: 0.6, name: '__flute_pale_oak' });
  // design 5's slats are a deep brown walnut in the sheet (mid walnut read orange under the warm LEDs)
  if (style === 'industrial-concrete') return ctx.lib.mat('Dark walnut', 0x3b2a1f);
  return ctx.lib.mat('Approved mid walnut veneer', 0x6b4a32);
}

export function buildGamingDeskWall(ctx, { style = 'dark-concrete', length = 3.1, ceiling = 2.98, leafTo = 0.98, leafTop = 2.32 } = {}) {
  const T = ctx.THREE, L = ctx.lib, IND = style === 'industrial-concrete', HEX = style === 'tech-hex', SLATS = style === 'warm-beige';
  const mat = (o) => new T.MeshStandardMaterial(o);
  const canvas = (w, h) => { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; return cv; };
  const texOf = (cv) => { const t = new T.CanvasTexture(cv); t.colorSpace = T.SRGBColorSpace; return t; };
  let seed = 31; const rnd = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
  const at = (m, x, y, z) => { m.position.set(x, y, z); return m; };
  const loose = o => { o.traverse(c => { if (c.isMesh) c.userData.loose = true; }); return o; };
  const cyl = (rt, rb, h, m, x, y, z, seg = 20) => at(new T.Mesh(new T.CylinderGeometry(rt, rb, h, seg), m), x, y + h / 2, z);
  const FLOOR = 0.056, TOP = Math.min(ceiling, 2.905);

  const field = gamingFieldMat(ctx, style), STRIP = gamingStripMat(ctx, style);
  const BACK = mat({ color: 0x141210, roughness: 0.95, name: '__slat_backing_dark' });
  const SHELF = mat({ color: 0x161618, roughness: 0.5, name: '__shelf_black_matt' });
  const SKIRT = mat({ color: style === 'light-marble' ? 0xe7e3dc : 0x1b1b1d, roughness: 0.6, name: style === 'light-marble' ? '__skirting_white' : '__skirting_black' });
  const FRAME = mat({ color: 0x121212, roughness: 0.45, name: '__frame_black_gaming' });
  const POT = mat({ color: 0xefebe4, roughness: 0.55, name: '__white_pot_gaming' }), DPOT = mat({ color: 0x1c1c1d, roughness: 0.5, name: '__black_pot_gaming' });
  const SOIL = mat({ color: 0x3a2c22, roughness: 1, name: '__potting_soil' });
  const LEAF = mat({ color: 0x3f6b30, roughness: 0.55, side: T.DoubleSide, name: '__leaf_deep_gaming' }), LEAF2 = mat({ color: 0x6f9a3e, roughness: 0.55, side: T.DoubleSide, name: '__leaf_pothos_gaming' });
  const line = L.led(0xffc27a, 2.6);
  const moods = { strips: [line], halos: [], glow: [], accent: [] };
  const area = (o, w, h, x, y, z, tx, ty, tz, col = 0xffc27a) => { const l = new T.RectAreaLight(col, 4, w, h); l.position.set(x, y, z); l.lookAt(tx, ty, tz); o.add(l); moods.glow.push(l); return l; };
  const root = new T.Group(), decor = new T.Group();

  // ---------- textured field (flat wallpaper / panel finish ≤ 4 mm: fine in the door-leaf zone) ----------
  const F1 = IND ? length : length - 0.38;
  { const m = new T.Mesh(uvPlane(T, F1, TOP - 0.04, field.t.tw, field.t.th), field.m); m.position.set(F1 / 2, 0.04 + (TOP - 0.04) / 2, 0.003); root.add(m); }
  // 6 mm skirting wall to wall (flat enough for the door leaf)
  root.add(L.box(length, 0.075, 0.006, SKIRT, length / 2, FLOOR, 0.003));

  // ---------- west-end feature strip (designs 1–4): real rounded flutes ~28 mm pitch / walnut slats on a dark backing ----------
  const S0 = length - 0.38, S1 = length;
  if (!IND) {
    root.add(L.box(S1 - S0, TOP - FLOOR, 0.010, BACK, (S0 + S1) / 2, FLOOR, 0));
    if (SLATS) {
      const SW = 0.030, G = 0.014, n = Math.floor((S1 - S0 - 0.01 + G) / (SW + G)), off = (S1 - S0 - (n * (SW + G) - G)) / 2;
      for (let k = 0; k < n; k++) root.add(L.box(SW, TOP - FLOOR - 0.004, 0.020, STRIP, S0 + off + k * (SW + G) + SW / 2, FLOOR + 0.002, 0.010, 0.002));
    } else {
      const fl = new T.Mesh(fluteGeo(T, S1 - S0 - 0.012, TOP - FLOOR - 0.004, { p: 0.028, d: 0.011 }), STRIP); fl.position.set(S0 + 0.006, FLOOR + 0.002, 0.010); root.add(fl);
      // slim end lips so the flute ends read as a finished panel
      for (const x of [S0 + 0.003, S1 - 0.003]) root.add(L.box(0.006, TOP - FLOOR, 0.021, STRIP, x, FLOOR, 0.002));
    }
  }

  // ---------- design 5: walnut slats as the centre accent behind the desk, LED lines at both edges ----------
  const C0 = 1.20, C1 = 2.80;
  if (IND) {
    root.add(L.box(C1 - C0, TOP - FLOOR, 0.010, BACK, (C0 + C1) / 2, FLOOR, 0.003));
    const SW = 0.034, G = 0.016, n = Math.floor((C1 - C0 - 0.03 + G) / (SW + G)), off = (C1 - C0 - (n * (SW + G) - G)) / 2;
    for (let k = 0; k < n; k++) root.add(L.box(SW, TOP - FLOOR - 0.004, 0.022, STRIP, C0 + off + k * (SW + G) + SW / 2, FLOOR + 0.002, 0.013, 0.002));
    for (const [x, dir] of [[C0 - 0.006, 1], [C1 + 0.006, -1]]) {
      root.add(L.box(0.008, TOP - FLOOR - 0.1, 0.008, line, x, FLOOR + 0.05, 0.006));
      // grazing light from each edge line across the slats (shows the slat relief)
      area(root, 0.04, TOP - 0.3, x, TOP / 2 + 0.05, 0.035, x + dir, TOP / 2 + 0.05, 0.0);
    }
  }

  // ---------- corner edge light (designs 1 + 3): vertical LED line in the west corner grazing the flutes; tech = RED accent ----------
  if (style === 'dark-concrete' || HEX) {
    const col = HEX ? 0xff2a24 : 0xffc27a, m = HEX ? L.led(col, 3.2) : line;
    if (HEX) moods.accent.push(m);
    root.add(L.box(0.008, TOP - FLOOR - 0.06, 0.008, m, length - 0.012, FLOOR + 0.03, 0.026));
    const l = area(root, 0.04, TOP - 0.25, length - 0.03, TOP / 2 + 0.04, 0.045, length - 1.2, TOP / 2 + 0.04, 0.02, col);
    // the red accent keeps its colour in every mood (setMood recolours glow lights): a proxy whose colour setters do nothing,
    // only the intensity follows the mood
    if (HEX) { moods.glow.pop(); moods.glow.push({ color: { set() {}, copy() {} }, set intensity(v) { l.intensity = v; }, get intensity() { return l.intensity; } }); }
  }

  // ---------- warm LED line along the top, wall to wall, tucked under the cove fascia (real light washing down the wall) ----------
  { const s = L.ledStrip({ w: length - 0.02, wash: 0, dir: 'down' }); s.obj.position.set(length / 2, TOP - 0.009, 0.016); root.add(s.obj); moods.strips.push(...s.moods.strips);
    area(root, length - 0.1, 0.05, length / 2, TOP - 0.014, 0.06, length / 2, 1.0, -0.35); }
  // ---------- floor glow: LED line on the skirting from the door-zone end to the west wall, real light grazing up ----------
  { const fx0 = IND ? C0 : leafTo + 0.03, fx1 = IND ? C1 : length - 0.01;
    const s = L.ledStrip({ w: fx1 - fx0, wash: 0, dir: 'up' }); s.obj.position.set((fx0 + fx1) / 2, FLOOR + 0.079, 0.004); root.add(s.obj); moods.strips.push(...s.moods.strips);
    area(root, fx1 - fx0 - 0.06, 0.05, (fx0 + fx1) / 2, FLOOR + 0.09, 0.05, (fx0 + fx1) / 2, 1.6, -0.3); }

  // ---------- two floating black shelves (concealed brackets) with LED under each ----------
  const SX0 = IND ? C0 + 0.08 : 1.15, SX1 = IND ? C1 - 0.08 : S0 - 0.10, SH = [1.62, 1.98], SD = 0.20, ST = 0.035;
  const shelfZ = IND ? 0.035 : 0.004;
  for (const y of SH) {
    root.add(L.box(SX1 - SX0, ST, SD, SHELF, (SX0 + SX1) / 2, y, shelfZ, 0.003));
    const st = L.ledStrip({ w: SX1 - SX0 - 0.06, wash: 0, dir: 'down' }); st.obj.position.set((SX0 + SX1) / 2, y - 0.002, shelfZ + 0.03); root.add(st.obj); moods.strips.push(...st.moods.strips);
    area(root, SX1 - SX0 - 0.08, 0.07, (SX0 + SX1) / 2, y - 0.006, shelfZ + 0.05, (SX0 + SX1) / 2, y - 1, shelfZ - 0.04);
  }
  const UP = SH[1] + ST, LO = SH[0] + ST, dz = shelfZ + 0.10;

  // ---------- switch plate (modular white plate: two rockers + a socket), outside the door-leaf zone ----------
  { const P = mat({ color: 0xf3f1ec, roughness: 0.35, name: '__switch_plate_white' }), K = mat({ color: 0xe3e0da, roughness: 0.3, name: '__switch_rocker' }), H = mat({ color: 0x2a2a2a, roughness: 0.6, name: '__socket_holes' });
    const px = leafTo + 0.11, py = 1.10, pz = IND ? 0.003 : 0.003;
    root.add(L.box(0.17, 0.09, 0.008, P, px, py, pz, 0.002));
    for (const dx of [0.05, 0.02]) root.add(L.box(0.022, 0.05, 0.006, K, px + dx, py + 0.02, pz + 0.008, 0.001));
    for (const [dx, dy, r] of [[-0.035, 0.055, 0.0045], [-0.050, 0.030, 0.0035], [-0.020, 0.030, 0.0035]]) { const c = new T.Mesh(new T.CylinderGeometry(r, r, 0.002, 12), H); c.rotation.x = Math.PI / 2; c.position.set(px + dx, py + dy, pz + 0.0085); root.add(c); } }

  // ---------- decor helpers (same plant vocabulary as the other desk walls) ----------
  const pot = (o, x, y, z, r, h, m = POT) => { o.add(cyl(r, r * 0.82, h, m, x, y, z, 22)); o.add(cyl(r * 0.92, r * 0.92, 0.004, SOIL, x, y + h - 0.012, z, 16)); return y + h - 0.01; };
  const heart = (() => { const s = new T.Shape(); s.moveTo(0, 0); s.bezierCurveTo(0.55, 0.25, 0.6, 0.85, 0.08, 1.0); s.quadraticCurveTo(0, 0.95, -0.08, 1.0); s.bezierCurveTo(-0.6, 0.85, -0.55, 0.25, 0, 0); return new T.ShapeGeometry(s, 6); })();
  const leaf = (o, size, m, x, y, z, rx, ry, rz) => { const l = new T.Mesh(heart, m); l.scale.setScalar(size); l.position.set(x, y, z); l.rotation.set(rx, ry, rz, 'YXZ'); o.add(l); };
  const bush = (o, x, y, z, r, n, size) => { for (let k = 0; k < n; k++) { const a = rnd() * 6.283, rr = r * Math.sqrt(rnd()); leaf(o, size * (0.7 + 0.5 * rnd()), k % 3 ? LEAF2 : LEAF, x + Math.cos(a) * rr, y + rnd() * r * 0.8, Math.max(0.05, z + Math.sin(a) * rr), -0.4 - rnd() * 0.9, -a - Math.PI / 2, (rnd() - 0.5) * 0.6); } };
  const vine = (o, x, y, z, len, sway) => { const n = Math.round(len / 0.05), pts = [];
    for (let k = 0; k <= n; k++) { const t = k / n; pts.push(new T.Vector3(x + Math.sin(k * 0.7) * sway, y - t * len, Math.max(0.06, z + t * 0.03 + Math.sin(k * 0.5) * 0.012))); }
    o.add(new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts), n * 3, 0.0018, 4), LEAF));
    pts.forEach((p, k) => { if (k) leaf(o, 0.04 + rnd() * 0.016, k % 2 ? LEAF2 : LEAF, p.x + (k % 2 ? 0.012 : -0.012), p.y - 0.012, p.z + 0.01, -0.25, (k % 2 ? 0.6 : -0.6), (rnd() - 0.5) * 0.5); }); };
  const framed = (o, cx, y0, w, h, tex, z, lean = 0, mount = 0) => { const f = new T.Group(); f.add(L.box(w, h, 0.022, FRAME, 0, 0, 0, 0.002));
    if (mount) f.add(at(new T.Mesh(new T.PlaneGeometry(w - 0.03, h - 0.03), mat({ color: 0xf4f2ee, roughness: 0.9, name: '__photo_mount' })), 0, h / 2, 0.0222));
    f.add(at(new T.Mesh(new T.PlaneGeometry(w - 0.03 - mount * 2, h - 0.03 - mount * 2), mat({ map: tex, roughness: 0.8, name: '__gaming_art_' + Math.round(cx * 100) })), 0, h / 2, 0.0226));
    f.position.set(cx, y0, z); f.rotation.x = -lean; o.add(f); return f; };
  // generic articulated action figure (original, not a character): base disc, boots, legs, torso, shoulder pads, arms, head
  // decor library (2026-11-12, owner: "these decorative figures look so fake"): real collectible figurines (Ethan Cox adventurer,
  // Melon Polygons chibi plush figures, danepaulson vinyl toy — Sketchfab CC BY 4.0) at the same spot and height; drawn = fallback
  let figN = 0;
  const realFigure = (o, x, y, z, h) => { const keys = ['figure_adventurer', 'plush_a', 'figure_vinyl']; const d = L.decor && L.decor(keys[figN++ % 3], { h: h * 0.85, fit: [0.12, h, 0.09] }); if (!d) return null; d.position.set(x, y, z); o.add(d); return d; };
  const figure = (o, x, y, z, pal, h = 0.16) => { if (realFigure(o, x, y, z, h)) return; const f = new T.Group(), s = h / 0.16, A = mat({ color: pal[0], roughness: 0.5, metalness: pal[3] || 0, name: '__figure_a_' + pal[0].toString(16) }), B = mat({ color: pal[1], roughness: 0.55, name: '__figure_b_' + pal[1].toString(16) }), C = mat({ color: pal[2], roughness: 0.6, name: '__figure_c_' + pal[2].toString(16) });
    f.add(cyl(0.03, 0.032, 0.006, FRAME, 0, 0, 0, 20));
    for (const sx of [-1, 1]) { f.add(at(new T.Mesh(new T.BoxGeometry(0.014, 0.05, 0.016), B), sx * 0.011, 0.031, 0)); f.add(at(new T.Mesh(new T.BoxGeometry(0.016, 0.012, 0.022), A), sx * 0.011, 0.012, 0.003)); }
    f.add(at(new T.Mesh(new T.BoxGeometry(0.04, 0.05, 0.022), A), 0, 0.08, 0));
    f.add(at(new T.Mesh(new T.BoxGeometry(0.03, 0.012, 0.024), B), 0, 0.058, 0));
    for (const sx of [-1, 1]) { f.add(at(new T.Mesh(new T.SphereGeometry(0.012, 10, 8), B), sx * 0.025, 0.103, 0)); const arm = new T.Mesh(new T.BoxGeometry(0.011, 0.048, 0.012), A); arm.position.set(sx * 0.03, 0.08, 0.004); arm.rotation.z = sx * 0.18; f.add(arm); }
    f.add(at(new T.Mesh(new T.SphereGeometry(0.012, 14, 10), C), 0, 0.123, 0)); const vis = new T.Mesh(new T.BoxGeometry(0.016, 0.005, 0.004), mat({ color: 0x0d0d0d, roughness: 0.2, name: '__figure_visor' })); vis.position.set(0, 0.125, 0.011); f.add(vis);
    f.scale.setScalar(s); f.position.set(x, y, z); f.rotation.y = (rnd() - 0.5) * 0.4; o.add(f); };

  // ---------- upper shelf (sheet, west → east): trailing pothos, small plant, figurine, FOCUS print, black candle/speaker ----------
  const P = IND ? { pothos: SX1 - 0.07, plant: SX1 - 0.30, fig: SX1 - 0.52, print: SX0 + 0.40, can: SX0 + 0.12, photo: SX1 - 0.26, plant2: SX1 - 0.58, fig2: SX1 - 0.80, tiny: [SX0 + 0.22, SX0 + 0.12] }
    : { pothos: SX1 - 0.07, plant: SX1 - 0.32, fig: SX1 - 0.56, print: SX0 + 0.42, can: SX0 + 0.13, photo: SX1 - 0.27, plant2: SX1 - 0.62, fig2: SX1 - 0.86, tiny: [SX0 + 0.24, SX0 + 0.13] };
  { const t = pot(decor, P.pothos, UP, dz, 0.055, 0.10, DPOT); bush(decor, P.pothos, t, dz, 0.08, 28, 0.045);
    for (const [dx, len] of [[-0.06, 0.62], [-0.02, 0.48], [0.03, 0.70], [0.06, 0.40], [-0.09, 0.32]]) vine(decor, P.pothos + dx, UP + 0.06, dz + 0.07, len, 0.014); }
  { const t = pot(decor, P.plant, UP, dz, 0.03, 0.06); bush(decor, P.plant, t, dz, 0.035, 10, 0.028); }
  figure(decor, P.fig, UP, dz - 0.02, [0x1d1f24, 0x3b3e45, 0xcfa98a]);
  { const W = 300, H = 400, cv = canvas(W, H), x = cv.getContext('2d'); x.fillStyle = '#0c0c0d'; x.fillRect(0, 0, W, H);
    x.textAlign = 'center'; x.fillStyle = '#f2efe8'; x.font = 'bold 52px sans-serif';
    ['FOCUS', 'BUILD', 'WIN', 'REPEAT'].forEach((w, i) => { x.fillStyle = i === 2 ? '#d8b26a' : '#f2efe8'; x.fillText(w, W / 2, 110 + i * 66); });
    x.fillStyle = '#d8b26a'; x.fillRect(W / 2 - 40, 330, 80, 3);
    framed(decor, P.print, UP, 0.26, 0.34, texOf(cv), shelfZ + 0.03, 0.07); }
  { const c = mat({ color: 0x141414, roughness: 0.35, name: '__black_cylinder_speaker' }); decor.add(cyl(0.035, 0.035, 0.10, c, P.can, UP, dz, 24)); decor.add(cyl(0.03, 0.03, 0.002, mat({ color: 0x333336, roughness: 0.9, name: '__speaker_mesh_top' }), P.can, UP + 0.10, dz, 24)); }
  // ---------- lower shelf: framed landscape photo, plant, figurine, two tiny plants ----------
  { const W = 360, H = 280, cv = canvas(W, H), x = cv.getContext('2d'), sky = x.createLinearGradient(0, 0, 0, H); sky.addColorStop(0, '#c9ccd0'); sky.addColorStop(0.55, '#eceef0'); sky.addColorStop(1, '#5b5f64'); x.fillStyle = sky; x.fillRect(0, 0, W, H);
    for (const [y0, col, amp] of [[150, '#8d9196', 40], [170, '#5f6368', 30], [190, '#3b3e42', 18]]) { x.fillStyle = col; x.beginPath(); x.moveTo(0, H); for (let px = 0; px <= W; px += 12) x.lineTo(px, y0 - amp * Math.abs(Math.sin(px / 47 + y0)) - amp * 0.5 * Math.sin(px / 19)); x.lineTo(W, H); x.fill(); }
    const lake = x.createLinearGradient(0, 200, 0, H); lake.addColorStop(0, '#9da2a7'); lake.addColorStop(1, '#2c2f33'); x.fillStyle = lake; x.fillRect(0, 205, W, H - 205);
    x.fillStyle = 'rgba(255,255,255,0.25)'; x.fillRect(0, 205, W, 2);
    framed(decor, P.photo, LO, 0.30, 0.24, texOf(cv), shelfZ + 0.03, 0.08, 0.025); }
  { const t = pot(decor, P.plant2, LO, dz, 0.042, 0.075); bush(decor, P.plant2, t, dz, 0.05, 16, 0.034); }
  figure(decor, P.fig2, LO, dz - 0.02, [0x6b4a2a, 0x2b2b2e, 0xd2a37e], 0.15);
  for (const x of P.tiny) { const t = pot(decor, x, LO, dz, 0.022, 0.045); bush(decor, x, t, dz, 0.022, 7, 0.02); }

  return { wall: { obj: root, moods }, decor: { obj: loose(decor) } };
}
