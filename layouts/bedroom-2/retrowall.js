// Bedroom 2 · desk wall 'retro-pegboard' (owner reference 2026-11-12: references/bedroom-2/2026-11-12_desk-wall-retro-posters-pegboard.png,
// "add this as one of the computer wall options"). WALL ONLY: desk, monitor, keyboard, mouse, PC, laptop stand and chair stay exactly
// as they are; the reference's drawer-pedestal desk, chair, carpet, shoe boxes and desk-top props (speakers, plant, figure, camera,
// clock, phone, monitor riser + light bar) are NOT built.
// The reference's wall look, mapped to this room:
//   desk (south) wall — buildRetroDeskWall, same frame as studyWallDark (origin (4.78, −4.503), ry π, local x runs WEST 0 → 3.10):
//     warm light-grey matt paint end to end + 6 mm warm-white skirting; warm LED line under the cove fascia (2.91) wall to wall with a
//     real RectAreaLight washing DOWN the wall (the reference's pelmet glow); two large black-framed posters above the monitor
//     (monitor x 1.80–2.52, top 1.23) = ORIGINAL art in the reference's spirit: a stylised rocket lift-off print with a dates band
//     (no real mission / programme names) and a layered sunset-circle print; door side (x < 0.98 below 2.32 = door-leaf zone) gets two
//     FLAT 6.5 mm retro prints (arcade "PRESS START", 70s rainbow stripes) like the other variants' doorSideFinish.
//   west (side) wall — buildRetroWestWall, frame of westwall.js (origin (1.68, −4.503), ry +π/2, local x runs NORTH 0 → 0.85 = corner →
//     toilet jamb, +z = into the room): same paint + skirting; the cove LED turns the corner; a WHITE PEGBOARD of two panels (real hole
//     grid: ExtrudeGeometry, Ø 6 mm holes at 25.4 mm pitch, 15 mm off the wall) mounted 1.06 → 1.98 m (clear of the desk end 0.10 m and
//     the laptop stand top 0.93): two mechanical keyboards leaning on white ledges, two game controllers in hook cradles, headphones on a
//     hook + a coiled cable, a small black shelf with a potted pothos (trailing) and a small wooden speaker, a pen cup; above it a black
//     felt pennant "PLAYER ONE" with an orange chevron (generic — no team), below 2.43 (AC level). Every pegboard prop is ≤ 0.15 m deep.
// Models (real, owner rule): keyboards = 'Mechanical Keyboard - Aesthetic' by M.Reslan (CC BY 4.0) ×2 (second one recoloured
// graphite + orange caps), speaker = 'Speaker Bookshelf V2 - Optimized' by rendysix (CC BY 4.0), headphones = decor_headphones
// (AndreiVNK, CC BY 4.0), pothos = decor_pothos_pot / decor_pothos_trail, controllers = ps5_dualsense (KIARASH 3D, CC BY 4.0).
// Lighting (owner: no fake washes): thin emissive LED lines + RectAreaLights in moods.glow (size sets the output).
export const RETRO_REF = 'references/bedroom-2/2026-11-12_desk-wall-retro-posters-pegboard.png';

export function kit(ctx) {
  const T = ctx.THREE, L = ctx.lib;
  const mat = (o) => new T.MeshStandardMaterial(o);
  const at = (m, x, y, z) => { m.position.set(x, y, z); return m; };
  const texOf = (cv) => { const t = new T.CanvasTexture(cv); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t; };
  const canvas = (w, h) => { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; return cv; };
  const loose = o => { o.traverse(c => { if (c.isMesh) c.userData.loose = true; }); return o; };
  const PAINT = mat({ color: 0xcdc7bd, roughness: 0.93, name: '__retro_warm_grey_paint' });
  const SKIRT = mat({ color: 0xe8e3da, roughness: 0.6, name: '__retro_skirting_white' });
  const FRAME = mat({ color: 0x141414, roughness: 0.45, name: '__retro_frame_black' });
  const moods = { strips: [], halos: [], glow: [], accent: [] };
  const area = (o, w, h, x, y, z, tx, ty, tz, col = 0xffc27a) => { const l = new T.RectAreaLight(col, 4, w, h); l.position.set(x, y, z); l.lookAt(tx, ty, tz); o.add(l); moods.glow.push(l); return l; };
  // warm cove line under the fascia (visible top 2.91) + a real light washing down this wall
  const cove = (o, len, top) => {
    const s = L.ledStrip({ w: len - 0.02, wash: 0, dir: 'down' }); s.obj.position.set(len / 2, top - 0.009, 0.016); o.add(s.obj); moods.strips.push(...s.moods.strips);
    area(o, len - 0.08, 0.09, len / 2, top - 0.016, 0.07, len / 2, 0.9, -0.30);
  };
  return { T, L, mat, at, texOf, canvas, loose, PAINT, SKIRT, FRAME, moods, area, cove };
}

// ---------------------------------------------------------------------------------------------------------------- poster art
function rocketArt(K, W = 520, H = 740) {
  const cv = K.canvas(W, H), x = cv.getContext('2d');
  x.fillStyle = '#efe5d2'; x.fillRect(0, 0, W, H);
  // paper grain
  for (let i = 0; i < 2600; i++) { x.fillStyle = `rgba(90,60,30,${Math.random() * 0.05})`; x.fillRect(Math.random() * W, Math.random() * H, 1.5, 1.5); }
  // title band + dates band
  x.fillStyle = '#e0522a'; x.fillRect(28, 30, W - 56, 92);
  x.fillStyle = '#f6ecd8'; x.font = 'bold 58px "Helvetica Neue", Arial, sans-serif'; x.textAlign = 'left'; x.fillText('LIFT-OFF', 52, 98);
  x.fillStyle = '#1a1614'; x.font = 'bold 34px "Helvetica Neue", Arial, sans-serif'; x.fillText('2019', 52, 168); x.textAlign = 'right'; x.fillText('2026', W - 52, 168);
  x.fillRect(150, 156, W - 300, 3);
  // shield: rounded-bottom badge with stripes radiating from the top centre
  const cx = W / 2, top = 200, bw = 330, bh = 420;
  x.save(); x.beginPath(); x.moveTo(cx - bw / 2, top); x.lineTo(cx + bw / 2, top); x.lineTo(cx + bw / 2, top + bh * 0.55);
  x.quadraticCurveTo(cx + bw / 2, top + bh, cx, top + bh); x.quadraticCurveTo(cx - bw / 2, top + bh, cx - bw / 2, top + bh * 0.55); x.closePath(); x.clip();
  const cols = ['#1a1614', '#f29a2e', '#e0522a', '#f6c45a', '#b8391c', '#f29a2e', '#1a1614'];
  x.fillStyle = '#1a1614'; x.fillRect(0, 0, W, H);
  for (let k = 0; k < 15; k++) { const a0 = Math.PI * (0.18 + k * 0.045), a1 = a0 + 0.045; x.fillStyle = cols[k % cols.length];
    x.beginPath(); x.moveTo(cx, top - 40); x.lineTo(cx + Math.cos(a0) * 900, top - 40 + Math.sin(a0) * 900); x.lineTo(cx + Math.cos(a1) * 900, top - 40 + Math.sin(a1) * 900); x.closePath(); x.fill(); }
  x.restore();
  x.strokeStyle = '#1a1614'; x.lineWidth = 8; x.beginPath(); x.moveTo(cx - bw / 2, top); x.lineTo(cx + bw / 2, top); x.lineTo(cx + bw / 2, top + bh * 0.55);
  x.quadraticCurveTo(cx + bw / 2, top + bh, cx, top + bh); x.quadraticCurveTo(cx - bw / 2, top + bh, cx - bw / 2, top + bh * 0.55); x.closePath(); x.stroke();
  // rocket: cream body outlined black, nose cone, side boosters, fins, flame
  const ry = top + 70, rh = 250;
  const body = (bx, w, h, y0, nose) => { x.beginPath(); x.moveTo(bx - w / 2, y0 + h); x.lineTo(bx - w / 2, y0 + nose); x.quadraticCurveTo(bx - w / 2, y0, bx, y0 - nose * 0.4); x.quadraticCurveTo(bx + w / 2, y0, bx + w / 2, y0 + nose); x.lineTo(bx + w / 2, y0 + h); x.closePath(); x.fill(); x.stroke(); };
  x.lineWidth = 5; x.strokeStyle = '#1a1614';
  x.fillStyle = '#f6ecd8'; body(cx - 40, 26, rh * 0.78, ry + 50, 30); body(cx + 40, 26, rh * 0.78, ry + 50, 30);
  x.fillStyle = '#f6ecd8'; body(cx, 52, rh, ry, 60);
  x.fillStyle = '#1a1614'; x.fillRect(cx - 26, ry + 95, 52, 14); x.beginPath(); x.arc(cx, ry + 70, 9, 0, 7); x.fill();
  x.beginPath(); x.moveTo(cx - 26, ry + rh - 60); x.lineTo(cx - 62, ry + rh + 6); x.lineTo(cx - 26, ry + rh); x.fill(); x.beginPath(); x.moveTo(cx + 26, ry + rh - 60); x.lineTo(cx + 62, ry + rh + 6); x.lineTo(cx + 26, ry + rh); x.fill();
  for (const [fx, fw, fl] of [[cx, 30, 80], [cx - 40, 16, 50], [cx + 40, 16, 50]]) {
    const gr = x.createLinearGradient(0, ry + rh, 0, ry + rh + fl); gr.addColorStop(0, '#fff4c8'); gr.addColorStop(0.5, '#f6c45a'); gr.addColorStop(1, 'rgba(224,82,42,0)');
    x.fillStyle = gr; x.beginPath(); x.moveTo(fx - fw / 2, ry + rh + 2); x.quadraticCurveTo(fx, ry + rh + fl * 1.3, fx + fw / 2, ry + rh + 2); x.fill(); }
  x.fillStyle = '#1a1614'; x.font = '18px "Helvetica Neue", Arial, sans-serif'; x.textAlign = 'center'; x.fillText('ORBITAL CLASS  ·  FLIGHT 07  ·  REUSABLE', cx, H - 52);
  return K.texOf(cv);
}
function sunsetArt(K, W = 520, H = 740) {
  const cv = K.canvas(W, H), x = cv.getContext('2d');
  const bg = x.createLinearGradient(0, 0, 0, H); bg.addColorStop(0, '#3e110c'); bg.addColorStop(0.7, '#7a2412'); bg.addColorStop(1, '#5a170e');
  x.fillStyle = bg; x.fillRect(0, 0, W, H);
  const cx = W / 2, hz = H * 0.80;
  const rings = ['#8e2814', '#a7341a', '#bf431d', '#d4561f', '#e56c26', '#f08530', '#f6a03f', '#f9bd5a'];
  x.save(); x.beginPath(); x.rect(0, 0, W, hz); x.clip();
  rings.forEach((c, k) => { x.fillStyle = c; x.beginPath(); x.arc(cx, hz, W * 0.62 - k * 30, 0, Math.PI * 2); x.fill(); });
  x.restore();
  // horizon + reflection stripes
  x.fillStyle = '#2c0b08'; x.fillRect(0, hz, W, H - hz);
  for (let k = 0; k < 7; k++) { x.fillStyle = rings[7 - k]; const y = hz + 6 + k * 15, w = W * (0.6 - k * 0.07); x.fillRect(cx - w / 2, y, w, 6 - k * 0.5); }
  for (let i = 0; i < 3000; i++) { x.fillStyle = `rgba(0,0,0,${Math.random() * 0.06})`; x.fillRect(Math.random() * W, Math.random() * H, 1.5, 1.5); }
  return K.texOf(cv);
}
function smallRetroArt(K, kind, W = 240, H = 304) {
  const cv = K.canvas(W, H), x = cv.getContext('2d');
  if (kind === 'press-start') {
    x.fillStyle = '#171513'; x.fillRect(0, 0, W, H);
    // pixel controller
    const P = 10, ox = 30, oy = 70, px = (c, r, col) => { x.fillStyle = col; x.fillRect(ox + c * P, oy + r * P, P - 1, P - 1); };
    const shape = ['..XXXXXXXXXXXXXX..', '.XXXXXXXXXXXXXXXX.', 'XXOXXXXXXXXXXXRXXX', 'XOOOXXXXXXXXXRXRXX', 'XXOXXXXXXXXXXXRXXX', 'XXXXXXXXXXXXXXXXXX', 'XXXXX........XXXXX', '.XXX..........XXX.'];
    shape.forEach((row, r) => [...row].forEach((ch, c) => { if (ch !== '.') px(c, r, ch === 'X' ? '#e0522a' : ch === 'O' ? '#f6ecd8' : '#f6c45a'); }));
    x.fillStyle = '#f6c45a'; x.font = 'bold 26px "Courier New", monospace'; x.textAlign = 'center'; x.fillText('PRESS START', W / 2, 210);
    x.fillStyle = '#8a8178'; x.font = '14px "Courier New", monospace'; x.fillText('1P  ·  READY', W / 2, 240);
  } else {
    x.fillStyle = '#efe5d2'; x.fillRect(0, 0, W, H);
    const cols = ['#5a2a17', '#a3401c', '#e0522a', '#f29a2e', '#f6c45a'];
    cols.forEach((c, k) => { x.strokeStyle = c; x.lineWidth = 16; x.beginPath(); x.arc(W * 0.78, H * 0.78, 60 + k * 18, Math.PI, Math.PI * 1.5); x.lineTo(W * 0.78, H * 0.78 - 60 - k * 18 - 200); x.stroke(); });
    x.fillStyle = '#1a1614'; x.font = 'bold 20px "Helvetica Neue", Arial, sans-serif'; x.textAlign = 'left'; x.fillText('GOOD', 22, 40); x.fillText('VIBES', 22, 64);
  }
  return K.texOf(cv);
}

// ---------------------------------------------------------------------------------------------------------------- desk wall
export function buildRetroDeskWall(ctx, { length = 3.1, ceiling = 2.98, leafTo = 0.98 } = {}) {
  const K = kit(ctx), { T, L, mat, at, loose, PAINT, SKIRT, FRAME, moods } = K;
  const FLOOR = 0.056, TOP = Math.min(ceiling, 2.905);
  const root = new T.Group(), decor = new T.Group();
  root.add(at(new T.Mesh(new T.PlaneGeometry(length, TOP - 0.04), PAINT), length / 2, 0.04 + (TOP - 0.04) / 2, 0.003));
  root.add(L.box(length, 0.075, 0.006, SKIRT, length / 2, FLOOR, 0.003));
  K.cove(root, length, TOP);

  // two large posters above the monitor (centre 2.16): black 25 mm frames, white mat, 0.52 × 0.74
  const MAT = mat({ color: 0xf4f0e8, roughness: 0.9, name: '__retro_poster_mat' });
  const poster = (cx, tex, name) => {
    const w = 0.52, h = 0.74, y0 = 1.44, fd = 0.028, b = 0.025;
    const f = new T.Group();
    // frame = 4 rails (a real moulding with a lip, so the print sits recessed behind it)
    f.add(L.box(w, b, fd, FRAME, 0, 0, 0)); f.add(L.box(w, b, fd, FRAME, 0, h - b, 0));
    f.add(L.box(b, h - 2 * b, fd, FRAME, -w / 2 + b / 2, b, 0)); f.add(L.box(b, h - 2 * b, fd, FRAME, w / 2 - b / 2, b, 0));
    f.add(L.box(w - 2 * b, h - 2 * b, 0.006, MAT, 0, b, 0.004));
    f.add(at(new T.Mesh(new T.PlaneGeometry(w - 2 * b - 0.05, h - 2 * b - 0.05), mat({ color: 0xffffff, map: tex, roughness: 0.78, name: '__retro_poster_' + name })), 0, h / 2, 0.0105));
    // glazing: faint reflection only (cheap transparent, no transmission pass)
    f.add(at(new T.Mesh(new T.PlaneGeometry(w - 2 * b, h - 2 * b), new T.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.05, metalness: 0, transparent: true, opacity: 0.06, depthWrite: false, name: '__retro_poster_glass' })), 0, h / 2, fd - 0.004));
    f.position.set(cx, y0, 0.004); decor.add(f);
  };
  poster(1.875, rocketArt(K), 'rocket');
  poster(2.445, sunsetArt(K), 'sunset');

  // door side (x 0 → leafTo below 2.32 = folded door leaf): two FLAT prints, 6 mm frame block + print plane = 6.5 mm in total
  const w = 0.30, h = 0.38, cx = leafTo / 2;
  [['press-start', 1.28], ['good-vibes', 1.72]].forEach(([k, y0]) => {
    root.add(L.box(w, h, 0.006, FRAME, cx, y0, 0.004));
    decor.add(at(new T.Mesh(new T.PlaneGeometry(w - 0.03, h - 0.03), mat({ color: 0xffffff, map: smallRetroArt(K, k), roughness: 0.75, name: '__retro_flat_' + k })), cx, y0 + h / 2, 0.0105));
  });
  return { wall: { obj: root, moods }, decor: { obj: loose(decor) } };
}

// ---------------------------------------------------------------------------------------------------------------- west wall + pegboard
export function buildRetroWestWall(ctx) {
  const K = kit(ctx), { T, L, mat, at, loose, PAINT, SKIRT, moods } = K;
  const WL = 0.85, FLOOR = 0.056, TOP = 2.905;
  const root = new T.Group(), peg = new T.Group();
  root.add(at(new T.Mesh(new T.PlaneGeometry(WL, TOP - 0.04), PAINT), WL / 2, 0.04 + (TOP - 0.04) / 2, 0.003));
  root.add(L.box(WL, 0.075, 0.006, SKIRT, WL / 2, FLOOR, 0.003));
  K.cove(root, WL, TOP);

  const WHITE = mat({ color: 0xf3f1ec, roughness: 0.5, name: '__pegboard_white' });
  const STEEL = mat({ color: 0xd9d9d6, roughness: 0.35, metalness: 0.8, name: '__pegboard_hook_steel' });
  const BLACKM = mat({ color: 0x1b1b1c, roughness: 0.45, metalness: 0.4, name: '__pegboard_shelf_black' });
  const PITCH = 0.0254, HOLE = 0.003, ZB = 0.016, TH = 0.006, ZF = ZB + TH;   // board 15 mm off the wall on spacers, 6 mm thick
  // panel with a real hole grid (shape with circular holes, extruded): x0..x1, y0..y1 in the west-wall frame
  const panel = (x0, x1, y0, y1) => {
    const w = x1 - x0, h = y1 - y0, s = new T.Shape(), r = 0.008;
    s.moveTo(r, 0); s.lineTo(w - r, 0); s.quadraticCurveTo(w, 0, w, r); s.lineTo(w, h - r); s.quadraticCurveTo(w, h, w - r, h); s.lineTo(r, h); s.quadraticCurveTo(0, h, 0, h - r); s.lineTo(0, r); s.quadraticCurveTo(0, 0, r, 0);
    const nx = Math.floor((w - 0.03) / PITCH) + 1, ny = Math.floor((h - 0.03) / PITCH) + 1, ox = (w - (nx - 1) * PITCH) / 2, oy = (h - (ny - 1) * PITCH) / 2;
    for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) { const p = new T.Path(); p.absarc(ox + i * PITCH, oy + j * PITCH, HOLE, 0, Math.PI * 2, true); s.holes.push(p); }
    const geo = new T.ExtrudeGeometry(s, { depth: TH, bevelEnabled: false, curveSegments: 3 });
    const m = new T.Mesh(geo, WHITE); m.position.set(x0, y0, ZB); root.add(m);
    // four spacers behind the corners
    for (const [sx, sy] of [[x0 + 0.02, y0 + 0.02], [x1 - 0.02, y0 + 0.02], [x0 + 0.02, y1 - 0.02], [x1 - 0.02, y1 - 0.02]]) root.add(at(new T.Mesh(new T.CylinderGeometry(0.008, 0.008, ZB, 10).rotateX(Math.PI / 2), WHITE), sx, sy, ZB / 2));
    // hole position helper → nearest real hole centre
    return { hx: v => x0 + ox + Math.round((v - x0 - ox) / PITCH) * PITCH, hy: v => y0 + oy + Math.round((v - y0 - oy) / PITCH) * PITCH };
  };
  const A = panel(0.05, 0.42, 1.10, 1.94), B = panel(0.44, 0.80, 1.06, 1.98);
  // J-hook out of a hole: steel rod in the hole, out 0.06 and up 0.03
  const hook = (x, y, reach = 0.06, up = 0.03) => {
    const c = new T.CatmullRomCurve3([new T.Vector3(x, y, ZB), new T.Vector3(x, y, ZF + 0.004), new T.Vector3(x, y - 0.012, ZF + reach * 0.55), new T.Vector3(x, y - 0.004, ZF + reach), new T.Vector3(x, y + up, ZF + reach + 0.004)]);
    peg.add(new T.Mesh(new T.TubeGeometry(c, 16, 0.0022, 6), STEEL));
  };
  // ledge shelf (white steel tray with a front lip) hooked into two holes
  const ledge = (P, x0, x1, y, d = 0.055, m = WHITE) => {
    const xa = P.hx(x0), xb = P.hx(x1), yy = P.hy(y);
    peg.add(L.box(xb - xa + 0.03, 0.004, d, m, (xa + xb) / 2, yy, ZF + 0.001));
    peg.add(L.box(xb - xa + 0.03, 0.018, 0.003, m, (xa + xb) / 2, yy, ZF + d - 0.002));
    for (const sx of [xa, xb]) { peg.add(L.box(0.003, 0.05, d, m, sx, yy - 0.046, ZF + 0.001)); peg.add(L.box(0.006, 0.006, ZF - ZB + 0.004, STEEL, sx, yy + 0.008, ZB)); }
    return yy + 0.004;
  };
  // place obj so its bounding box sits with the bottom at y, back at z, centred on x (in the wall frame)
  const placeBox = (o, x, y, z) => { const tmp = new T.Group(); tmp.add(o); tmp.updateMatrixWorld(true); const b = new T.Box3().setFromObject(o);
    o.position.x += x - (b.min.x + b.max.x) / 2; o.position.y += y - b.min.y; o.position.z += z - b.min.z; tmp.remove(o); return o; };
  const recolour = (o, fn) => o.traverse(c => { if (c.isMesh) { c.material = c.material.clone(); fn(c.material); } });

  // ---- panel A: two keyboards leaning on ledges, two controllers in cradles
  for (const [y, alt] of [[1.70, false], [1.47, true]]) {
    const top = ledge(A, 0.07, 0.40, y);
    const kb = L.decor && L.decor('keyboard_mech', { l: 0.315 });
    if (!kb) continue;
    kb.rotation.x = 1.15;   // ≈ 66° up, keys facing the room, space bar at the ledge
    if (alt) recolour(kb, m => {   // graphite case + orange / cream caps (the reference's second board)
      if (/Chassis/i.test(m.name)) { m.color.set(0x3a3a3c); }
      else if (/Big/i.test(m.name)) m.color.set(0xff6a2a);
      else m.color.set(0x4a4a4c);
    });
    else recolour(kb, m => { if (/Chassis/i.test(m.name)) m.color.set(0x4a4a4e); });
    peg.add(placeBox(kb, 0.235, top + 0.001, ZF + 0.004));
  }
  const pad = L.model && L.model('ps5_dualsense');
  for (const [x, dark] of [[0.145, false], [0.33, true]]) {
    // cradle: two short steel prongs out of holes
    const xh = A.hx(x), yh = A.hy(1.20);
    for (const dx of [-0.05, 0.05]) hook(A.hx(xh + dx), yh, 0.045, 0.02);
    if (!pad) continue;
    const m = L.model('ps5_dualsense'), inner = m.obj, c = new T.Group();
    inner.traverse(o => { if (o.isMesh && /VRayMtl52/.test(o.material.name)) o.material = L.led(dark ? 0xff7a2a : 0x3a6bff, 2.2); });
    inner.rotation.x = Math.PI / 2; c.add(inner);   // stood up: trigger edge down, grips up, face +z (as lib.dualSense)
    if (dark) recolour(c, mm => { if (mm.name !== 'LED') mm.color.multiplyScalar(0.18); });
    c.rotation.x = -0.12;
    peg.add(placeBox(c, xh, yh + 0.006, ZF + 0.008));
  }

  // ---- panel B: black shelf with pothos + speaker, headphones + coiled cable on hooks, pen cup
  { const sy = B.hy(1.74), x0 = B.hx(0.47), x1 = B.hx(0.77), d = 0.125;
    peg.add(L.box(x1 - x0 + 0.04, 0.012, d, BLACKM, (x0 + x1) / 2, sy, ZF + 0.001, 0.002));
    for (const sx of [x0, x1]) { const br = new T.Shape(); br.moveTo(0, 0); br.lineTo(d - 0.01, 0); br.lineTo(0, -0.09); br.closePath();
      const bm = new T.Mesh(new T.ExtrudeGeometry(br, { depth: 0.004, bevelEnabled: false }), BLACKM); bm.rotation.y = -Math.PI / 2; bm.position.set(sx + 0.002, sy, ZF + 0.001); peg.add(bm); }
    const top = sy + 0.012;
    const spk = L.decor && L.decor('speaker_bookshelf', { h: 0.165, fit: [0.13, 0.17, 0.11] });
    if (spk) peg.add(placeBox(spk, 0.70, top, ZF + 0.006));
    const pot = L.decor && L.decor('pothos_pot', { fit: [0.14, 0.17, 0.11] });
    if (pot) peg.add(placeBox(pot, 0.535, top, ZF + 0.008));
    const tr = L.decor && L.decor('pothos_trail', { fit: [0.10, 0.40, 0.08], squash: true });
    if (tr) { peg.add(placeBox(tr, 0.475, top - 0.40, ZF + 0.03)); }
  }
  { const hx = B.hx(0.60), hy = B.hy(1.56); hook(hx, hy, 0.07, 0.035);
    const hp = L.decor && L.decor('headphones', { h: 0.20, fit: [0.19, 0.20, 0.10] });
    if (hp) { const b0 = new T.Box3().setFromObject(hp); hp.position.set(hx, hy + 0.012 - b0.max.y, ZF + 0.012 - b0.min.z); peg.add(hp); } }
  { const hx = B.hx(0.745), hy = B.hy(1.56); hook(hx, hy, 0.05, 0.03);
    // coiled braided USB-C cable hanging on the hook
    const CAB = mat({ color: 0xe8642c, roughness: 0.7, name: '__retro_cable_orange' });
    for (let k = 0; k < 4; k++) { const t = new T.Mesh(new T.TorusGeometry(0.045 - k * 0.002, 0.0028, 6, 28), CAB); t.position.set(hx + (k - 1.5) * 0.004, hy - 0.04, ZF + 0.052 + k * 0.003); t.rotation.set(0, 0.25 - k * 0.12, 0); peg.add(t); }
    peg.add(L.box(0.008, 0.022, 0.006, mat({ color: 0xcfcfcf, roughness: 0.3, metalness: 0.8, name: '__retro_cable_plug' }), hx + 0.03, hy - 0.13, ZF + 0.05)); }
  { // pen cup (white pegboard container) low on panel B
    const cx = B.hx(0.62), cy = B.hy(1.14);
    peg.add(L.box(0.09, 0.08, 0.06, WHITE, cx, cy, ZF + 0.002, 0.004));
    const PEN = ['#1b1b1c', '#e0522a', '#f6c45a', '#2e3f5c'];
    PEN.forEach((c, k) => { const p = new T.Mesh(new T.CylinderGeometry(0.0045, 0.0045, 0.14, 8), mat({ color: c, roughness: 0.5, name: '__retro_pen_' + k })); p.position.set(cx - 0.027 + k * 0.018, cy + 0.08 + 0.01, ZF + 0.03); p.rotation.z = (k - 1.5) * 0.08; peg.add(p); }); }

  // ---- felt pennant above the pegboard (below the AC level 2.43): black felt, orange chevron + "PLAYER ONE", tip pointing north
  { const W = 1024, H = 360, cv = K.canvas(W, H), x = cv.getContext('2d');
    x.fillStyle = '#151414'; x.fillRect(0, 0, W, H);
    for (let i = 0; i < 9000; i++) { const g = 30 + Math.random() * 40; x.fillStyle = `rgba(${g},${g},${g},0.35)`; x.fillRect(Math.random() * W, Math.random() * H, 1 + Math.random() * 3, 1); }
    x.fillStyle = '#e8642c'; x.beginPath(); x.moveTo(60, 50); x.lineTo(170, H / 2); x.lineTo(60, H - 50); x.lineTo(110, H - 50); x.lineTo(220, H / 2); x.lineTo(110, 50); x.closePath(); x.fill();
    x.fillStyle = '#f2e6d0'; x.beginPath(); x.moveTo(140, 50); x.lineTo(250, H / 2); x.lineTo(140, H - 50); x.lineTo(175, H - 50); x.lineTo(285, H / 2); x.lineTo(175, 50); x.closePath(); x.fill();
    x.fillStyle = '#e8642c'; x.font = 'bold 120px "Arial Black", Arial, sans-serif'; x.textBaseline = 'middle'; x.textAlign = 'left'; x.fillText('PLAYER', 310, H / 2 - 50);
    x.fillStyle = '#f2e6d0'; x.font = 'bold 84px "Arial Black", Arial, sans-serif'; x.fillText('ONE', 330, H / 2 + 62);
    const tex = K.texOf(cv);
    const FELT = new T.MeshPhysicalMaterial({ color: 0xffffff, map: tex, roughness: 1, sheen: 1, sheenRoughness: 0.8, sheenColor: new T.Color(0x555555), side: T.DoubleSide, name: '__retro_felt_pennant' });
    const PW = 0.60, PH = 0.21, geo = new T.PlaneGeometry(PW, PH, 30, 6), p = geo.attributes.position;
    for (let i = 0; i < p.count; i++) { const u = (p.getX(i) + PW / 2) / PW; p.setY(i, p.getY(i) * (1 - 0.96 * u)); p.setZ(i, 0.006 * Math.sin(u * Math.PI) + 0.002 * Math.sin(u * 9)); }
    geo.computeVertexNormals();
    const pen = new T.Mesh(geo, FELT), pg = new T.Group(); pen.position.set(PW / 2, 0, 0); pg.add(pen);
    pg.add(L.box(0.022, PH + 0.012, 0.006, mat({ color: 0xf2e6d0, roughness: 1, name: '__retro_felt_sleeve' }), 0.006, -PH / 2 - 0.006, -0.002));   // sewn sleeve at the hoist
    for (const yy of [PH / 2 - 0.012, -PH / 2 + 0.012]) pg.add(at(new T.Mesh(new T.SphereGeometry(0.005, 10, 8), STEEL), 0.008, yy, 0.006));
    pg.rotation.z = 0.09; pg.position.set(0.12, 2.20, 0.006); peg.add(pg); }

  // the cove light also lights the pegboard a little more from above (the reference's pelmet glow is brightest over the board)
  K.area(root, 0.70, 0.06, 0.43, 2.88, 0.12, 0.43, 1.4, 0.05);
  root.add(loose(peg));
  return { obj: root, moods };
}
