// Bedroom 2 · west wall from the desk-wall corner to the toilet door (owner 2026-11-12: "for all the designs, make sure the west wall
// till the bathroom entrance is designed properly"). One composition per desk-wall variant, same palette + materials as its desk wall.
// Measured 2026-11-12 (scene-lookup): west wall face x 1.68; toilet door jambs x 1.57–1.69, z −5.440…−5.365 and −6.240…−6.166,
// head 2.095–2.165; the west side fascia (bulkhead) underside is 2.91 → that is this wall's visible top. AC on the wall z −5.70…−6.70,
// 2.44–2.72 (over the door head, untouched). Desk west end x 1.78 (z −4.54…−5.24), laptop stand x 1.83–2.15 top 0.93, chair ≈ z −5.6.
// Local frame: origin = the corner (world (1.68, −4.503)), placed with ry +π/2 → local +x runs NORTH along the wall (local x = −4.503 − z),
// +z = into the room (east). The stretch is x 0 → WL 0.85 (the jamb at 0.862 stays visible). Below 1.0 m within x < 0.75 nothing is
// deeper than 0.08 m (desk + laptop stand are 0.10 / 0.15 off this wall). Lighting: thin LED lines + real RectAreaLights in moods.glow.
import { gamingFieldMat, gamingStripMat } from './deskwall.js';
import { uvPlane, fluteGeo } from './walltex.js';

export const WEST_ORIGIN = [1.68, -4.503, Math.PI / 2];

export function buildDeskWestWall(ctx, { style = 'dark-slats' } = {}) {
  const T = ctx.THREE, L = ctx.lib, WL = 0.85, FLOOR = 0.056, TOP = 2.905;
  const mat = (o) => new T.MeshStandardMaterial(o);
  const at = (m, x, y, z) => { m.position.set(x, y, z); return m; };
  const root = new T.Group(), decor = new T.Group();
  const line = L.led(0xffc27a, 2.6), moods = { strips: [line], halos: [], glow: [], accent: [] };
  const area = (w, h, x, y, z, tx, ty, tz, col = 0xffc27a) => { const l = new T.RectAreaLight(col, 4, w, h); l.position.set(x, y, z); l.lookAt(tx, ty, tz); root.add(l); return l; };
  const glow = (l) => { moods.glow.push(l); return l; };
  const WALNUT = L.mat('Approved mid walnut veneer', 0x6b4a32), BACK = mat({ color: 0x141210, roughness: 0.95, name: '__slat_backing_dark' });
  const FRAME = mat({ color: 0x121212, roughness: 0.45, name: '__frame_black_west' }), PALE = mat({ color: 0xe9e4da, roughness: 0.6, name: '__pale_print_frame' });
  const GAMING = ['dark-concrete', 'warm-beige', 'tech-hex', 'light-marble', 'industrial-concrete'].includes(style);
  const SLATFRAME = style === 'slat-frame-shelf' || style === 'slat-frame-triptych';

  // ---------- field (flat finish wall to jamb) ----------
  let fieldM, tw = 1, th = 1;
  if (GAMING) { const f = gamingFieldMat(ctx, style); fieldM = f.m; tw = f.t.tw; th = f.t.th; }
  else if (style === 'charcoal-shelves') fieldM = mat({ color: 0x2a2c2f, roughness: 0.93, name: '__charcoal_matt_wall' });
  else if (SLATFRAME) fieldM = mat({ color: 0xe4ddd2, roughness: 0.9, name: '__warm_offwhite_wall' });
  else fieldM = L.mat('__study_dark_green', 0x2f3532);
  { const m = new T.Mesh(uvPlane(T, WL, TOP - 0.04, tw, th, 0.4, 0), fieldM); m.position.set(WL / 2, 0.04 + (TOP - 0.04) / 2, 0.003); root.add(m); }
  const SKIRT = style === 'light-marble' ? mat({ color: 0xe7e3dc, roughness: 0.6, name: '__skirting_white' })
    : GAMING ? mat({ color: 0x1b1b1d, roughness: 0.6, name: '__skirting_black' }) : WALNUT;
  root.add(L.box(WL, 0.075, 0.006, SKIRT, WL / 2, FLOOR, 0.003));

  // ---------- corner return: the desk wall's west-end feature turns the corner (same flutes / slats), 0.30–0.34 m ----------
  let artX = 0.62;
  const R0 = 0.045, R1 = 0.38;
  if (['dark-concrete', 'tech-hex', 'light-marble'].includes(style)) {
    const S = gamingStripMat(ctx, style);
    root.add(L.box(R1 - R0, TOP - FLOOR, 0.010, BACK, (R0 + R1) / 2, FLOOR, 0));
    const fl = new T.Mesh(fluteGeo(T, R1 - R0 - 0.012, TOP - FLOOR - 0.004, { p: 0.028, d: 0.011 }), S); fl.position.set(R0 + 0.006, FLOOR + 0.002, 0.010); root.add(fl);
    for (const x of [R0 + 0.003, R1 - 0.003]) root.add(L.box(0.006, TOP - FLOOR, 0.021, S, x, FLOOR, 0.002));
  } else if (style === 'warm-beige' || SLATFRAME) {
    const S = WALNUT, top = SLATFRAME ? 2.80 : TOP, SW = SLATFRAME ? 0.020 : 0.030, G = SLATFRAME ? 0.015 : 0.014;
    root.add(L.box(R1 - R0, top - FLOOR, 0.010, BACK, (R0 + R1) / 2, FLOOR, 0));
    const n = Math.floor((R1 - R0 - 0.01 + G) / (SW + G)), off = (R1 - R0 - (n * (SW + G) - G)) / 2;
    for (let k = 0; k < n; k++) root.add(L.box(SW, top - FLOOR - 0.004, SLATFRAME ? 0.012 : 0.020, S, R0 + off + k * (SW + G) + SW / 2, FLOOR + 0.002, 0.010, 0.0015));
  } else if (style === 'dark-slats') {
    // echoes the desk wall's tall slat panel (desk top → 2.30) + its long walnut shelf, which end in this corner
    root.add(L.box(R1 - R0, 2.3 - 0.75, 0.01, BACK, (R0 + R1) / 2, 0.75, 0.004));
    for (let x = R0 + 0.025; x < R1 - 0.01; x += 0.055) root.add(L.box(0.035, 2.3 - 0.76, 0.035, WALNUT, x, 0.755, 0.014, 0.003));
    root.add(L.box(R1 - R0 + 0.02, 0.04, 0.22, WALNUT, (R0 + R1) / 2, 2.3, 0.004, 0.004));
    const s = L.ledStrip({ w: R1 - R0 - 0.06, wash: 0, dir: 'down' }); s.obj.position.set((R0 + R1) / 2, 2.295, 0.054); root.add(s.obj); moods.strips.push(...s.moods.strips);
    glow(area(R1 - R0 - 0.08, 0.07, (R0 + R1) / 2, 2.29, 0.064, (R0 + R1) / 2, 1.2, -0.05));
    // small trailing plant on that shelf (above 2.34, clear of the desk)
    const POT = mat({ color: 0x1a1a1a, roughness: 0.5, name: '__pot_black' }), LEAF = mat({ color: 0x5f7d3e, roughness: 0.55, name: '__leaf_green' });
    decor.add(at(new T.Mesh(new T.CylinderGeometry(0.06, 0.05, 0.12, 18), POT), 0.2, 2.40, 0.12));
    for (let k = 0; k < 12; k++) { const lf = new T.Mesh(new T.SphereGeometry(0.035, 8, 6), LEAF); lf.scale.set(1, 0.45, 0.7); lf.position.set(0.2 + Math.cos(k * 2.1) * 0.07, 2.46 - (k % 4) * 0.05, 0.12 + Math.sin(k * 2.1) * 0.06); decor.add(lf); }
  } else if (style === 'industrial-concrete') {
    // the walnut slat accent answered by a slim slat column beside the toilet door, with an LED line on its corner side
    const C0 = 0.56, C1 = 0.80, SW = 0.034, G = 0.016;
    root.add(L.box(C1 - C0, TOP - FLOOR, 0.010, BACK, (C0 + C1) / 2, FLOOR, 0.003));
    const n = Math.floor((C1 - C0 - 0.02 + G) / (SW + G)), off = (C1 - C0 - (n * (SW + G) - G)) / 2;
    for (let k = 0; k < n; k++) root.add(L.box(SW, TOP - FLOOR - 0.004, 0.022, gamingStripMat(ctx, style), C0 + off + k * (SW + G) + SW / 2, FLOOR + 0.002, 0.013, 0.002));
    root.add(L.box(0.008, TOP - FLOOR - 0.1, 0.008, line, C0 - 0.006, FLOOR + 0.05, 0.006));
    glow(area(0.04, TOP - 0.3, C0 - 0.006, TOP / 2 + 0.05, 0.035, C0 + 1, TOP / 2 + 0.05, 0.0));
    artX = 0.27;
  } else artX = 0.43;

  // ---------- corner edge light continuing from the desk wall (designs 1 + 3; tech = red) grazing the return ----------
  if (style === 'dark-concrete' || style === 'tech-hex') {
    const HEX = style === 'tech-hex', col = HEX ? 0xff2a24 : 0xffc27a, m = HEX ? L.led(col, 3.2) : line;
    if (HEX) moods.accent.push(m);
    const l = area(0.04, TOP - 0.25, 0.03, TOP / 2 + 0.04, 0.045, 1.2, TOP / 2 + 0.04, 0.02, col);
    moods.glow.push(HEX ? { color: { set() {}, copy() {} }, set intensity(v) { l.intensity = v; }, get intensity() { return l.intensity; } } : l);
  }

  // ---------- top line: LED under the fascia (or under the slat-frame bulkhead, which turns the corner) ----------
  if (SLATFRAME) {
    root.add(L.box(WL, TOP + 0.005 - 2.80, 0.18, mat({ color: 0xe8e2d8, roughness: 0.85, name: '__bulkhead_offwhite' }), WL / 2, 2.80, 0, 0.003));
    const s = L.ledStrip({ w: WL - 0.06, wash: 0, dir: 'down' }); s.obj.position.set(WL / 2, 2.798, 0.15); root.add(s.obj); moods.strips.push(...s.moods.strips);
    glow(area(WL - 0.1, 0.12, WL / 2, 2.792, 0.10, WL / 2, 0.8, -0.35));
  } else {
    const s = L.ledStrip({ w: WL - 0.02, wash: 0, dir: 'down' }); s.obj.position.set(WL / 2, TOP - 0.009, 0.016); root.add(s.obj); moods.strips.push(...s.moods.strips);
    glow(area(WL - 0.06, 0.05, WL / 2, TOP - 0.014, 0.06, WL / 2, 1.0, -0.35));
  }

  // ---------- one tall framed piece in the style's palette (above 1.0 m, so the desk / laptop stand keep their space) ----------
  const ART = {
    'dark-slats': 'blueprint', 'charcoal-shelves': 'city', 'slat-frame-shelf': 'calligraphy', 'slat-frame-triptych': 'coupe',
    'dark-concrete': 'pad', 'warm-beige': 'dunes', 'tech-hex': 'circuit', 'light-marble': 'mist', 'industrial-concrete': 'mist',
  }[style] || 'mist';
  const W = 300, H = 600, cv = document.createElement('canvas'); cv.width = W; cv.height = H; const x = cv.getContext('2d');
  let mount = 0, fr = FRAME;
  if (ART === 'blueprint') { x.fillStyle = '#16191b'; x.fillRect(0, 0, W, H); x.strokeStyle = '#d9b76a'; x.lineWidth = 2; x.strokeRect(12, 12, W - 24, H - 24); x.lineWidth = 1.6;
    const cx = W / 2; x.beginPath(); x.moveTo(cx, 80); x.lineTo(cx + 50, 300); x.lineTo(cx + 110, 420); x.lineTo(cx + 40, 430); x.lineTo(cx, 500); x.lineTo(cx - 40, 430); x.lineTo(cx - 110, 420); x.lineTo(cx - 50, 300); x.closePath(); x.stroke();
    x.beginPath(); x.arc(cx, 260, 26, 0, 7); x.moveTo(cx - 70, 400); x.lineTo(cx + 70, 400); x.stroke(); x.fillStyle = '#d9b76a'; x.font = '13px monospace'; x.fillText('LONG-RANGE SHUTTLE · 1:96', 22, H - 30); }
  else if (ART === 'city') { fr = PALE; x.fillStyle = '#f2f1ee'; x.fillRect(0, 0, W, H); x.strokeStyle = '#6b6e72'; let sd = 9; const r = () => { sd = (sd * 16807) % 2147483647; return sd / 2147483647; };
    for (let i = 0; i < 120; i++) { x.lineWidth = r() < 0.15 ? 2.2 : 0.7; const a = 0.1 + (r() < 0.5 ? 0 : Math.PI / 2) + (r() - 0.5) * 0.3, cx = r() * W, cy = 20 + r() * (H - 120), l = 30 + r() * 160;
      x.beginPath(); x.moveTo(cx - Math.cos(a) * l, cy - Math.sin(a) * l); x.lineTo(cx + Math.cos(a) * l, cy + Math.sin(a) * l); x.stroke(); }
    x.fillStyle = '#f2f1ee'; x.fillRect(0, H - 90, W, 90); x.fillStyle = '#2a2c2f'; x.font = 'bold 30px sans-serif'; x.textAlign = 'center'; x.fillText('HYDERABAD', W / 2, H - 46); x.font = '12px sans-serif'; x.fillText('— CITY MAP —', W / 2, H - 24); }
  else if (ART === 'calligraphy') { x.fillStyle = '#f4f1ea'; x.fillRect(0, 0, W, H); x.fillStyle = '#111'; x.fillRect(40, 40, W - 80, H - 120); x.fillStyle = '#f4f1ea'; x.font = 'bold 60px serif'; x.textAlign = 'center';
    ['和', '敬', '清', '寂'].forEach((c, i) => x.fillText(c, W / 2, 130 + i * 100)); x.font = '14px sans-serif'; x.fillStyle = '#111'; x.fillText('wa · kei · sei · jaku', W / 2, H - 40); }
  else if (ART === 'coupe') { x.fillStyle = '#111216'; x.fillRect(0, 0, W, H); const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#7d0f14'); g.addColorStop(0.5, '#111216'); g.addColorStop(1, '#173a8a'); x.fillStyle = g; x.globalAlpha = 0.6; x.fillRect(0, 0, W, H); x.globalAlpha = 1;
    x.save(); x.translate(W / 2, H / 2); x.rotate(-Math.PI / 2); x.strokeStyle = '#dcdcdc'; x.lineWidth = 3; x.beginPath(); x.moveTo(-220, 30); x.bezierCurveTo(-170, -30, -60, -50, 40, -46); x.lineTo(200, -10); x.lineTo(210, 30); x.closePath(); x.stroke();
    for (const cx of [-140, 130]) { x.beginPath(); x.arc(cx, 34, 30, 0, 7); x.stroke(); } x.restore(); x.fillStyle = '#e8e8e8'; x.font = 'italic 22px serif'; x.textAlign = 'center'; x.fillText('ride your dreams', W / 2, H - 40); }
  else if (ART === 'pad') { x.fillStyle = '#0e0f11'; x.fillRect(0, 0, W, H); x.strokeStyle = '#e6e2d8'; x.lineWidth = 3; const cy = H * 0.42;
    x.beginPath(); x.moveTo(70, cy - 40); x.lineTo(230, cy - 40); x.bezierCurveTo(280, cy - 40, 290, cy + 90, 255, cy + 100); x.bezierCurveTo(230, cy + 105, 215, cy + 40, 190, cy + 40); x.lineTo(110, cy + 40); x.bezierCurveTo(85, cy + 40, 70, cy + 105, 45, cy + 100); x.bezierCurveTo(10, cy + 90, 20, cy - 40, 70, cy - 40); x.stroke();
    for (const [dx, dy] of [[0, -14], [14, 0], [0, 14], [-14, 0]]) { x.beginPath(); x.arc(215 + dx, cy + dy, 6, 0, 7); x.stroke(); } x.fillRect(70, cy - 3, 30, 6); x.fillRect(82, cy - 15, 6, 30);
    x.fillStyle = '#ffc27a'; x.font = 'bold 26px sans-serif'; x.textAlign = 'center'; x.fillText('PLAY · LEARN', W / 2, H * 0.78); x.font = '14px sans-serif'; x.fillStyle = '#9a968e'; x.fillText('PRESS START', W / 2, H * 0.84); }
  else if (ART === 'circuit') { x.fillStyle = '#0c0d0f'; x.fillRect(0, 0, W, H); let sd = 5; const r = () => { sd = (sd * 16807) % 2147483647; return sd / 2147483647; };
    for (let i = 0; i < 46; i++) { let px = 20 + r() * (W - 40), py = 20 + r() * (H - 40); x.strokeStyle = i % 5 ? '#4a4d55' : '#e0262a'; x.lineWidth = i % 5 ? 2 : 3; x.beginPath(); x.moveTo(px, py);
      for (let k = 0; k < 4; k++) { if (k % 2) px += (r() - 0.5) * 120; else py += (r() - 0.5) * 160; x.lineTo(Math.max(14, Math.min(W - 14, px)), Math.max(14, Math.min(H - 14, py))); } x.stroke(); x.fillStyle = x.strokeStyle; x.beginPath(); x.arc(px, py, 5, 0, 7); x.fill(); }
    x.fillStyle = '#e0262a'; x.font = 'bold 34px monospace'; x.textAlign = 'center'; x.fillText('< / >', W / 2, H - 50); }
  else { mount = 0.035; const warm = ART === 'dunes', sky = x.createLinearGradient(0, 0, 0, H);
    sky.addColorStop(0, warm ? '#e8d6bc' : '#c9ccd0'); sky.addColorStop(0.5, warm ? '#f3e7d3' : '#eceef0'); sky.addColorStop(1, warm ? '#7a5a3a' : '#4b4f54'); x.fillStyle = sky; x.fillRect(0, 0, W, H);
    const layers = warm ? [[330, '#c9a27a', 50], [390, '#a57c55', 40], [450, '#7d5a3c', 30]] : [[300, '#9a9ea3', 70], [360, '#6b6f74', 50], [420, '#404347', 30]];
    for (const [y0, col, amp] of layers) { x.fillStyle = col; x.beginPath(); x.moveTo(0, H); for (let px = 0; px <= W; px += 10) x.lineTo(px, y0 - amp * Math.abs(Math.sin(px / 61 + y0)) - amp * 0.4 * Math.sin(px / 23)); x.lineTo(W, H); x.fill(); }
    if (!warm) { const lk = x.createLinearGradient(0, 470, 0, H); lk.addColorStop(0, '#a3a8ad'); lk.addColorStop(1, '#2c2f33'); x.fillStyle = lk; x.fillRect(0, 470, W, H - 470); } }
  const tex = new T.CanvasTexture(cv); tex.colorSpace = T.SRGBColorSpace;
  const fw = 0.36, fh = 0.72, y0 = 1.22, fd = 0.025;
  root.add(L.box(fw, fh, fd, fr, artX, y0, 0.004, 0.002));
  if (mount) decor.add(at(new T.Mesh(new T.PlaneGeometry(fw - 0.03, fh - 0.03), mat({ color: 0xf4f2ee, roughness: 0.9, name: '__photo_mount' })), artX, y0 + fh / 2, 0.0295));
  decor.add(at(new T.Mesh(new T.PlaneGeometry(fw - 0.03 - 2 * mount, fh - 0.03 - 2 * mount), mat({ color: 0xffffff, map: tex, roughness: 0.8, name: '__west_art_' + ART })), artX, y0 + fh / 2, 0.0298));
  root.add(decor);
  return { obj: root, moods };
}
