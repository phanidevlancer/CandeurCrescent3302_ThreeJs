// Master bedroom · side walls (east + west) 'terracotta-panels' (owner references 2026-11-12:
// references/master-bedroom/2026-11-12_side-wall-terracotta-panels.png + 2026-11-12_side-wall-terracotta-panels-2.png —
// "add this as a design option for my master bedroom side walls").
// The reference's whole look, mapped onto option 3's two side walls (builder frames: origin = floor, wall face, +z = room):
//   WEST (bed side, origin (0, 2.835) ry +π/2, local x = 2.835 − world z, i.e. +x = north):
//     terracotta moulded-panel strip | plain white field with two framed Pichwai prints | terracotta strip at the bed head;
//     brass swing-arm sconce with a white drum shade on the panels beside the pillows + black modular switch plate;
//     the split AC stays centred over the white field (option 3 plans it there).
//   EAST (origin (3.658, 1.24) ry −π/2, local x = world z − 1.24, +x = south):
//     one continuous terracotta panel wall with the walk-in door HIDDEN in it (owner 2026-11-12: no greige section, no knob —
//     seams down the centre of two stiles, every stile carries the same centre line, push-to-open).
//   Moulding = the reference's: painted backing board, raised stile/rail grid (40 mm, 14 mm proud) and a slim bead
//   inside every field (12 mm, 6 mm proud), short bottom row, three tall rows to the ceiling; oak-greige skirting.
// Colour: terracotta-rust (between the two photos); it is a wall colour — the bed stays mushroom taupe (owner rule: no pink bed).
export const SIDE_REF = ['references/master-bedroom/2026-11-12_side-wall-terracotta-panels.png', 'references/master-bedroom/2026-11-12_side-wall-terracotta-panels-2.png'];

// measured 2026-11-12: the master-bedroom ceiling is at 2.91 m along both side walls (2.85 left a 6 cm band) → 2 mm under it
const CEIL = 2.908, SK = 0.07;

// tone 'terracotta' = the reference colours; 'beige' (owner 2026-11-12: "another sidewall variation to match the beige colour")
// = the same panels in the Beige S-curve TV wall's plaster (0xd9c7aa, __beige_plaster_wave) with a warm-ivory field, beige
// skirting and the blush print re-tinted to sand so the room stays one beige-walnut palette
export function buildSideWalls(ctx, { tone = 'terracotta' } = {}) {
  const BEIGE = tone === 'beige';
  const T = ctx.THREE, L = ctx.lib;
  const mat = (o) => new T.MeshStandardMaterial(o);
  const canvas = (w, h) => { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; return cv; };
  const texOf = (cv) => { const t = new T.CanvasTexture(cv); t.colorSpace = T.SRGBColorSpace; return t; };
  let seed = 41; const rnd = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
  const at = (m, x, y, z) => { m.position.set(x, y, z); return m; };

  const TERRA = BEIGE ? mat({ color: 0xd9c7aa, roughness: 0.85, name: '__beige_panel_paint' }) : mat({ color: 0xa9534b, roughness: 0.82, name: '__terracotta_panel_paint' });
  const WHITE = mat({ color: BEIGE ? 0xf0e9dd : 0xf2efe9, roughness: 0.9, name: BEIGE ? '__ivory_wall_paint' : '__white_wall_paint' });
  const SKIRT = mat({ color: BEIGE ? 0xc8b394 : 0xb7a493, roughness: 0.7, name: BEIGE ? '__beige_skirting' : '__greige_skirting' });
  const BRASS = new T.MeshStandardMaterial({ color: 0xc49a4c, metalness: 1, roughness: 0.32, name: '__sconce_brass' });
  const BLACK = mat({ color: 0x1b1b1c, roughness: 0.5, name: '__switch_black' });
  // the hidden door's seal plate and every decorative stile groove share one deep shadow colour → identical lines
  const GROOVE = mat({ color: BEIGE ? 0x4a3d30 : 0x2a1512, roughness: 0.95, name: BEIGE ? '__beige_groove_shadow' : '__terracotta_groove_shadow' }), SEAL = GROOVE;
  const FRAME = mat({ color: 0x241c17, roughness: 0.6, name: '__print_frame_dark' });
  const shade = L.led(0xfff1dc, 1.1);                                     // white drum shade, glows with the mood
  const bulb = L.led(0xffd9a8, 2.6);
  const moods = { strips: [shade, bulb], halos: [] };

  // ---------- moulded terracotta panel strip from local x a → b ----------
  const ROWS = (() => { const b = 0.52, r = (CEIL - SK - b) / 3; return [[SK, SK + b], [SK + b, SK + b + r], [SK + b + r, SK + b + 2 * r], [SK + b + 2 * r, CEIL]]; })();
  // edgeA / edgeB = width of the end stiles (a full 40 mm stile at a wall end, HALF a stile where a hidden-door seam runs
  // down the middle of a stile); grooves = a 2 mm dark line down the centre of every vertical stile and through the
  // skirting under it — the hidden door's two real seams are exactly such lines, so nothing tells them apart
  const ST = 0.040, BK = 0.012, SP = 0.014, BV = 0.003, GW = 0.002;
  function strip(root, a, b, { colW = 0.245, edgeA = ST, edgeB = ST, grooveA = false, grooveB = false } = {}) {
    const BW = 0.012, BP = 0.006, IN = 0.026;
    root.add(L.box(b - a, CEIL - SK, BK, TERRA, (a + b) / 2, SK, 0));
    const n = Math.max(1, Math.round((b - a - edgeA - edgeB + ST) / (colW))), f = (b - a - edgeA - edgeB - (n - 1) * ST) / n;
    // stile/rail grid = one extruded shape with a hole per field (outline inset by the bevel so neighbouring strips meet
    // exactly at a / b and a seam stays a clean 2 mm line)
    const sh = new T.Shape(); sh.moveTo(a + BV, SK + BV); sh.lineTo(b - BV, SK + BV); sh.lineTo(b - BV, CEIL - BV); sh.lineTo(a + BV, CEIL - BV); sh.closePath();
    const fields = [], gx = [];
    for (let c = 0; c < n; c++) {
      const fx0 = a + edgeA + c * (f + ST), fx1 = fx0 + f;
      if (c) gx.push(fx0 - ST / 2);
      for (const [y0, y1] of ROWS) {
        const fy0 = y0 + (y0 === SK ? ST * 0.75 : ST / 2), fy1 = y1 - (y1 === CEIL ? ST * 0.75 : ST / 2);
        const hp = new T.Path(); hp.moveTo(fx0, fy0); hp.lineTo(fx0, fy1); hp.lineTo(fx1, fy1); hp.lineTo(fx1, fy0); hp.closePath(); sh.holes.push(hp); fields.push([fx0, fx1, fy0, fy1]);
      }
    }
    if (grooveA) gx.push(a + ST / 2); if (grooveB) gx.push(b - ST / 2);
    root.add(at(new T.Mesh(new T.ExtrudeGeometry(sh, { depth: SP, bevelEnabled: true, bevelThickness: BV, bevelSize: BV, bevelSegments: 2 }), TERRA), 0, 0, BK));
    for (const x of gx) { root.add(L.box(GW, CEIL - SK - 0.004, 0.0008, GROOVE, x, SK + 0.002, BK + SP + BV - 0.0002)); root.add(L.box(GW, SK, 0.0008, GROOVE, x, 0, 0.0162)); }
    // slim bead inside every field
    const beads = [];
    for (const [x0, x1, y0, y1] of fields) {
      const o = new T.Shape(); o.moveTo(x0 + IN, y0 + IN); o.lineTo(x1 - IN, y0 + IN); o.lineTo(x1 - IN, y1 - IN); o.lineTo(x0 + IN, y1 - IN); o.closePath();
      const h = new T.Path(); h.moveTo(x0 + IN + BW, y0 + IN + BW); h.lineTo(x0 + IN + BW, y1 - IN - BW); h.lineTo(x1 - IN - BW, y1 - IN - BW); h.lineTo(x1 - IN - BW, y0 + IN + BW); h.closePath(); o.holes.push(h);
      beads.push(new T.ExtrudeGeometry(o, { depth: BP, bevelEnabled: true, bevelThickness: 0.002, bevelSize: 0.002, bevelSegments: 1 }));
    }
    for (const gb of beads) root.add(at(new T.Mesh(gb, TERRA), 0, 0, BK));
    root.add(L.box(b - a, SK, 0.016, SKIRT, (a + b) / 2, 0, 0, 0.002));
  }
  function whiteField(root, a, b) { root.add(L.box(b - a, CEIL - SK, 0.008, WHITE, (a + b) / 2, SK, 0)); root.add(L.box(b - a, SK, 0.014, SKIRT, (a + b) / 2, 0, 0, 0.002)); }

  // ---------- Pichwai prints (canvas): 0 = night garden with a white cow, 1 = blush grove with cows + figures ----------
  function pichwai(kind) {
    const W = 480, H = 640, cv = canvas(W, H), x = cv.getContext('2d');
    x.fillStyle = kind ? (BEIGE ? '#c8ad88' : '#d9978a') : '#1d2433'; x.fillRect(0, 0, W, H);
    const leaf = (px, py, s, a, c) => { x.save(); x.translate(px, py); x.rotate(a); x.fillStyle = c; x.beginPath(); x.ellipse(0, 0, s, s * 0.38, 0, 0, 7); x.fill(); x.restore(); };
    const lotus = (px, py, s, c) => { for (let k = 0; k < 6; k++) { x.save(); x.translate(px, py); x.rotate(k * Math.PI / 3); x.fillStyle = c; x.beginPath(); x.ellipse(0, -s * 0.6, s * 0.35, s * 0.6, 0, 0, 7); x.fill(); x.restore(); } x.fillStyle = '#f4d27a'; x.beginPath(); x.arc(px, py, s * 0.25, 0, 7); x.fill(); };
    const cow = (px, py, s, flip = 1) => { x.save(); x.translate(px, py); x.scale(flip * s, s); x.fillStyle = '#f5f1e8';
      x.beginPath(); x.ellipse(0, 0, 60, 30, 0, 0, 7); x.fill(); x.fillRect(-48, 10, 10, 42); x.fillRect(-26, 14, 10, 40); x.fillRect(22, 14, 10, 40); x.fillRect(42, 10, 10, 42);
      x.beginPath(); x.ellipse(70, -22, 18, 13, -0.4, 0, 7); x.fill(); x.strokeStyle = '#f5f1e8'; x.lineWidth = 4; x.beginPath(); x.moveTo(-60, -4); x.quadraticCurveTo(-80, 20, -72, 40); x.stroke();
      x.fillStyle = '#c0392b'; x.fillRect(48, -12, 10, 4); x.fillStyle = '#e8b04a'; x.beginPath(); x.arc(-10, -6, 6, 0, 7); x.fill(); x.restore(); };
    if (!kind) {
      for (let i = 0; i < 70; i++) leaf(rnd() * W, rnd() * H, 10 + rnd() * 16, rnd() * 3, ['#3f7a3a', '#5c9a48', '#2f5f32'][i % 3]);
      for (let i = 0; i < 22; i++) lotus(rnd() * W, rnd() * H * 0.9, 9 + rnd() * 9, ['#f2b8c0', '#f7f1ea', '#e58c9a'][i % 3]);
      cow(W * 0.55, H * 0.46, 1.35, -1); cow(W * 0.28, H * 0.82, 0.55);
      for (let i = 0; i < 2; i++) { x.fillStyle = '#f7f1ea'; x.beginPath(); x.ellipse(W * (0.72 + i * 0.1), H * 0.86, 16, 10, 0, 0, 7); x.fill(); x.beginPath(); x.arc(W * (0.72 + i * 0.1) + 12, H * 0.86 - 14, 6, 0, 7); x.fill(); }
    } else {
      for (let i = 0; i < 260; i++) { x.fillStyle = 'rgba(250,235,225,0.7)'; x.beginPath(); x.arc(rnd() * W, rnd() * H, 1.5 + rnd() * 2, 0, 7); x.fill(); }
      for (const [tx, ty, s] of [[110, 150, 1], [360, 120, 1.1], [250, 300, 0.8], [400, 420, 0.9]]) {
        x.fillStyle = '#6b4a35'; x.fillRect(tx - 6 * s, ty, 12 * s, 120 * s);
        for (let k = 0; k < 40; k++) { const a = rnd() * 7, r = rnd() * 60 * s; leaf(tx + Math.cos(a) * r, ty + Math.sin(a) * r * 0.7, 9 * s, rnd() * 3, ['#5b7f4c', '#7a9a5a', '#c47a6a'][k % 3]); } }
      for (const [cx, cy, s, f] of [[150, 360, 0.55, 1], [300, 470, 0.6, -1], [120, 560, 0.5, 1], [380, 590, 0.45, -1], [260, 210, 0.4, 1]]) cow(cx, cy, s, f);
      for (const [fx, fy] of [[330, 250], [200, 450], [420, 300]]) { x.fillStyle = '#f5efe4'; x.fillRect(fx - 9, fy - 30, 18, 46); x.fillStyle = '#7a4a2a'; x.beginPath(); x.arc(fx, fy - 38, 8, 0, 7); x.fill(); x.fillStyle = '#c0392b'; x.fillRect(fx - 10, fy - 4, 20, 6); }
    }
    x.strokeStyle = kind ? '#b56f62' : '#c9a25a'; x.lineWidth = 6; x.strokeRect(14, 14, W - 28, H - 28);
    return texOf(cv);
  }
  function print(root, cx, y0, w, h, kind) {
    const fd = 0.022, ft = 0.018;
    root.add(L.box(w, h, fd, FRAME, cx, y0, 0.008));
    const pm = new T.Mesh(new T.PlaneGeometry(w - 2 * ft, h - 2 * ft), mat({ map: pichwai(kind), roughness: 0.85, name: '__pichwai_print_' + kind + (BEIGE ? '_sand' : '') }));
    root.add(at(pm, cx, y0 + h / 2, 0.008 + fd + 0.001));
  }
  // brass swing-arm sconce with a white tapered drum shade (wall plate at local (cx, y))
  function sconce(root, cx, y) {
    // real model (layouts/lib/fixtures.js 'sconce-shade'): brass swing arm + fabric shade, real RectAreaLight, no glow plane
    const fx = L.lightFixture && L.lightFixture('sconce-shade', { h: 0.3, y: y + 0.2 });
    if (fx) { fx.obj.position.x = cx; fx.obj.traverse(o => { if (o.isMesh) o.userData.loose = true; }); root.add(fx.obj);
      (moods.lamps = moods.lamps || []).push(...fx.moods.lamps); (moods.lampMats = moods.lampMats || []).push(...fx.moods.lampMats); return; }
    const s = new T.Group();
    s.add(at(new T.Mesh(new T.CylinderGeometry(0.038, 0.038, 0.012, 28), BRASS), 0, 0, 0.006)); s.children[0].rotation.x = Math.PI / 2;
    const pts = [new T.Vector3(0, 0, 0.012), new T.Vector3(0, 0.0, 0.08), new T.Vector3(0, 0.06, 0.15), new T.Vector3(0, 0.17, 0.18), new T.Vector3(0, 0.26, 0.19)];
    s.add(new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts), 24, 0.0055, 8), BRASS));
    s.add(at(new T.Mesh(new T.CylinderGeometry(0.014, 0.018, 0.04, 16), BRASS), 0, 0.27, 0.19));
    s.add(at(new T.Mesh(new T.CylinderGeometry(0.06, 0.088, 0.17, 32, 1, true), shade), 0, 0.33, 0.19));
    s.add(at(new T.Mesh(new T.SphereGeometry(0.022, 12, 10), bulb), 0, 0.31, 0.19));
    s.position.set(cx, y, 0); s.traverse(o => { if (o.isMesh) o.userData.loose = true; }); root.add(s);
    // warm pool on the panels around the shade (additive, mood-controlled)
    const pc = canvas(128, 256), px = pc.getContext('2d'), gr = px.createRadialGradient(64, 128, 4, 64, 128, 120);
    gr.addColorStop(0, 'rgba(255,215,160,0.55)'); gr.addColorStop(1, 'rgba(255,215,160,0)'); px.fillStyle = gr; px.fillRect(0, 0, 128, 256);
    const pm = new T.MeshBasicMaterial({ map: new T.CanvasTexture(pc), transparent: true, blending: T.AdditiveBlending, depthWrite: false, toneMapped: false, name: '__sconce_wall_glow' });
    moods.halos.push(pm);
    root.add(at(new T.Mesh(new T.PlaneGeometry(0.5, 0.9), pm), cx, y + 0.33, 0.034));
  }
  function switchPlate(root, cx, y) { root.add(L.box(0.16, 0.085, 0.01, BLACK, cx, y - 0.0425, 0.012, 0.003)); for (const d of [-0.035, 0, 0.035]) root.add(L.box(0.024, 0.036, 0.006, mat({ color: 0x2c2c2e, roughness: 0.4, name: '__switch_rocker' }), cx + d, y - 0.018, 0.022)); }

  // =============== WEST (local x: −2.015 = south end z 4.85 … +2.015 = north end z 0.82) ===============
  const west = new T.Group(), lamp = new T.Group();
  { const S0 = -2.015, F0 = -1.165, F1 = 0.885, N1 = 2.015;          // world z 4.85 | 4.00 | 1.95 | 0.82
    // the TV wall's study-cabinet doors start open and their west leaf folds flat against this wall over z 0.70–1.05:
    // the last 0.28 m at the north corner is a flat 8 mm terracotta skin (no moulding), the moulded strip starts after it
    const LEAF = N1 - 0.28;
    strip(west, S0, F0); whiteField(west, F0, F1); strip(west, F1, LEAF);
    // own materials: meshes merge per material, and a merged box spanning the deep moulding would swallow the leaf zone
    const SKIN = TERRA.clone(); SKIN.name = '__terracotta_flat_skin'; const SKIN_SK = SKIRT.clone(); SKIN_SK.name = '__greige_skirting_skin';
    west.add(L.box(N1 - LEAF, CEIL - SK, 0.008, SKIN, (LEAF + N1) / 2, SK, 0)); west.add(L.box(N1 - LEAF, SK, 0.010, SKIN_SK, (LEAF + N1) / 2, 0, 0, 0.002));
    // two Pichwai prints centred under the AC (AC at world z 2.95 = local −0.115), tops at 2.18 m
    print(west, -0.115 - 0.38, 1.36, 0.62, 0.82, 1); print(west, -0.115 + 0.38, 1.36, 0.62, 0.82, 0);
    // sconce + switch plate on the panels beside the pillows (world z ≈ 4.2)
    // own group: the sconce stands 0.28 m off the wall; inside the wall group it would make the whole wall's box that deep
    sconce(lamp, -1.365, 1.10); switchPlate(lamp, -1.365, 0.86);
  }
  // =============== EAST (local x: 0 = z 1.24 … 3.7 = z 4.94; hidden walk-in door local 1.03 → 2.00) ===============
  const east = new T.Group();
  { const D0 = 1.03, D1 = 2.00, E1 = 3.70, G = GW / 2;
    // owner 2026-11-12: "the whole point is to have a hidden door … no one should be able to say that there is a door".
    // The whole east wall is ONE terracotta panel wall. The door edges run down the centre of two ordinary stiles (half a
    // stile on each side of a 2 mm seam), the rails and beads continue across the door at the same heights, the top seam
    // sits 2 mm under the ceiling, the skirting is cut on the same lines. Every other stile carries the same 2 mm centre
    // line, so the two real seams are just two lines among sixteen. No handle or knob: push-to-open (touch latch).
    strip(east, 0, D0 - G, { edgeB: ST / 2 - G });
    strip(east, D1 + G, E1, { edgeA: ST / 2 - G });
    const dr = new T.Group(), dw = D1 - D0 - GW;
    strip(dr, G, G + dw, { edgeA: ST / 2 - G, edgeB: ST / 2 - G });
    // dark seal plate on the leaf back, 8 mm past both side seams and the top: the seams read as the same dark line as the
    // stile grooves and never show the lit closet; it rides on the leaf behind the wall plane → never blocks the swing
    dr.add(L.box(dw + 0.016, CEIL - 0.002, 0.002, SEAL, G + dw / 2, 0.002, -0.0025));
    dr.position.set(D0, 0, 0);
    const spec = { id: 'mtcdoor', type: 'cab', hinge: [D0, 0, 0], a1: Math.PI * 0.5, label: 'hidden walk-in door (push to open)', fitted: true };
    dr.traverse(o => { if (o.isMesh) o.userData.moverSpec = spec; });
    east.add(dr);
  }
  return { west: { obj: west }, lamp: { obj: lamp, moods: { strips: [shade, bulb], halos: moods.halos, lamps: moods.lamps || [], lampMats: moods.lampMats || [] } }, east: { obj: east } };
}
