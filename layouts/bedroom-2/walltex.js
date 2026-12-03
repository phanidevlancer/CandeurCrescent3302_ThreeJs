// Bedroom 2 desk-wall finishes (owner sheet 2026-11-12: references/bedroom-2/2026-11-12_desk-wall-five-designs-sheet.png).
// Tileable canvas textures in METRES (colour map + bump map) and real geometry helpers shared by deskwall.js and westwall.js:
//   concrete (mottling, pores, optional panel joints + form-tie dots), beige fine-relief wallpaper, black hex geometric wallpaper,
//   soft white marble, pale-oak grain; `uvPlane` = PlaneGeometry whose UVs count tiles (texture RepeatWrapping);
//   `fluteGeo` = real rounded flutes (custom BufferGeometry with analytic normals, ~28 mm pitch).
const cache = new Map();

function rng(seed) { let s = seed; return () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; }; }
function canvas(w, h) { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; return cv; }
// draw fn(dx, dy) at the 9 wrapped offsets so shapes crossing an edge reappear on the other side (seamless tile)
const wrap = (W, H, fn) => { for (const dx of [-W, 0, W]) for (const dy of [-H, 0, H]) fn(dx, dy); };
function grain(x, W, H, r, amp) {
  // per-pixel noise (tiles by construction)
  const id = x.getImageData(0, 0, W, H), d = id.data;
  for (let i = 0; i < d.length; i += 4) { const n = (r() - 0.5) * amp; d[i] += n; d[i + 1] += n; d[i + 2] += n; }
  x.putImageData(id, 0, 0);
}
function blob(x, cx, cy, rad, col) { const g = x.createRadialGradient(cx, cy, 0, cx, cy, rad); g.addColorStop(0, col); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(cx - rad, cy - rad, 2 * rad, 2 * rad); }
function finish(T, cv, bump) {
  const map = new T.CanvasTexture(cv); map.colorSpace = T.SRGBColorSpace; map.wrapS = map.wrapT = T.RepeatWrapping; map.anisotropy = 8;
  let bm = null; if (bump) { bm = new T.CanvasTexture(bump); bm.wrapS = bm.wrapT = T.RepeatWrapping; }
  return { map, bump: bm };
}

// concrete: base '#rrggbb'-ish grey as [r,g,b]; tile w × h metres; panels = joints at the tile edges + 4 form-tie dots
export function concreteTex(T, { base = [92, 93, 94], tw = 0.8, th = 0.8, panels = false, seed = 11 } = {}) {
  const key = 'conc' + base + tw + th + panels + seed; if (cache.has(key)) return cache.get(key);
  const PX = 640, W = Math.round(tw * PX), H = Math.round(th * PX), r = rng(seed);
  const cv = canvas(W, H), x = cv.getContext('2d'), bc = canvas(W, H), b = bc.getContext('2d');
  x.fillStyle = `rgb(${base})`; x.fillRect(0, 0, W, H); b.fillStyle = '#808080'; b.fillRect(0, 0, W, H);
  // cloudy mottling (light + dark), then finer patches
  for (let k = 0; k < 70; k++) { const cx = r() * W, cy = r() * H, rad = 40 + r() * 160, light = r() < 0.5, a = 0.05 + r() * 0.09;
    wrap(W, H, (dx, dy) => blob(x, cx + dx, cy + dy, rad, light ? `rgba(255,255,255,${a})` : `rgba(0,0,0,${a})`)); }
  for (let k = 0; k < 160; k++) { const cx = r() * W, cy = r() * H, rad = 10 + r() * 30, light = r() < 0.35, a = 0.03 + r() * 0.04;
    wrap(W, H, (dx, dy) => { blob(x, cx + dx, cy + dy, rad, light ? `rgba(255,255,255,${a})` : `rgba(0,0,0,${a})`); blob(b, cx + dx, cy + dy, rad, light ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.06)'); }); }
  grain(x, W, H, r, 14); grain(b, W, H, r, 30);
  // pores / bug holes
  for (let k = 0; k < 200; k++) { const cx = r() * W, cy = r() * H, rr = 0.5 + r() * (r() < 0.08 ? 2.6 : 1.1);
    wrap(W, H, (dx, dy) => { x.fillStyle = 'rgba(25,25,25,0.4)'; x.beginPath(); x.ellipse(cx + dx, cy + dy, rr, rr * (0.6 + r() * 0.4), 0, 0, 7); x.fill();
      b.fillStyle = 'rgba(0,0,0,0.8)'; b.beginPath(); b.arc(cx + dx, cy + dy, rr, 0, 7); b.fill(); }); }
  if (panels) {
    // 3 mm panel joints at the tile edges (drawn on 0 so each edge gets half) + form-tie dots 0.1 m in from the corners
    x.fillStyle = 'rgba(30,30,30,0.85)'; b.fillStyle = '#000';
    for (const ctx of [x, b]) { ctx.fillStyle = ctx === x ? 'rgba(30,30,30,0.85)' : '#000'; ctx.fillRect(0, 0, W, 1); ctx.fillRect(0, H - 1, W, 1); ctx.fillRect(0, 0, 1, H); ctx.fillRect(W - 1, 0, 1, H); }
    for (const [u, v] of [[0.12, 0.08], [0.88, 0.08], [0.12, 0.5], [0.88, 0.5], [0.12, 0.92], [0.88, 0.92]]) {
      const cx = u * W, cy = v * H, rr = 0.011 * PX;
      x.fillStyle = 'rgba(255,255,255,0.10)'; x.beginPath(); x.arc(cx, cy, rr * 1.7, 0, 7); x.fill();
      x.fillStyle = 'rgba(28,28,28,0.9)'; x.beginPath(); x.arc(cx, cy, rr, 0, 7); x.fill();
      b.fillStyle = '#202020'; b.beginPath(); b.arc(cx, cy, rr, 0, 7); b.fill();
    }
  }
  const t = { ...finish(T, cv, bc), tw, th }; cache.set(key, t); return t;
}

// beige textured wallpaper: fine woven / plaster relief (cross-hatched micro strokes + soft clouding)
export function beigeTex(T, { seed = 5 } = {}) {
  if (cache.has('beige')) return cache.get('beige');
  const tw = 0.6, PX = 900, W = Math.round(tw * PX), H = W, r = rng(seed);
  const cv = canvas(W, H), x = cv.getContext('2d'), bc = canvas(W, H), b = bc.getContext('2d');
  x.fillStyle = 'rgb(214,201,180)'; x.fillRect(0, 0, W, H); b.fillStyle = '#808080'; b.fillRect(0, 0, W, H);
  for (let k = 0; k < 60; k++) { const cx = r() * W, cy = r() * H, rad = 30 + r() * 120, a = 0.03 + r() * 0.05, light = r() < 0.5;
    wrap(W, H, (dx, dy) => blob(x, cx + dx, cy + dy, rad, light ? `rgba(255,250,240,${a})` : `rgba(90,70,45,${a})`)); }
  // fine relief: thousands of short strokes in two directions (like a textured vinyl / grasscloth weave)
  for (let k = 0; k < 9000; k++) { const cx = r() * W, cy = r() * H, l = 3 + r() * 9, a = r() < 0.5 ? 0.35 : -0.35 + Math.PI / 2, v = r();
    const sx = Math.cos(a) * l, sy = Math.sin(a) * l;
    wrap(W, H, (dx, dy) => { if (cx + dx < -12 || cx + dx > W + 12 || cy + dy < -12 || cy + dy > H + 12) return;
      x.strokeStyle = v < 0.5 ? 'rgba(120,98,70,0.10)' : 'rgba(255,250,238,0.14)'; x.lineWidth = 1; x.beginPath(); x.moveTo(cx + dx, cy + dy); x.lineTo(cx + dx + sx, cy + dy + sy); x.stroke();
      b.strokeStyle = v < 0.5 ? 'rgba(0,0,0,0.35)' : 'rgba(255,255,255,0.35)'; b.lineWidth = 1.2; b.beginPath(); b.moveTo(cx + dx, cy + dy); b.lineTo(cx + dx + sx, cy + dy + sy); b.stroke(); }); }
  grain(x, W, H, r, 8); grain(b, W, H, r, 40);
  const t = { ...finish(T, cv, bc), tw, th: tw }; cache.set('beige', t); return t;
}

// black geometric wallpaper: pointy-top hexagon outlines (r = 0.07 m), slightly raised lines, faint per-cell tone shifts
export function hexTex(T) {
  if (cache.has('hex')) return cache.get('hex');
  const R = 0.07, PX = 1000, hp = Math.sqrt(3) * R, tw = 4 * hp, th = 6 * R, W = Math.round(tw * PX), H = Math.round(th * PX), r = rng(23);
  const cv = canvas(W, H), x = cv.getContext('2d'), bc = canvas(W, H), b = bc.getContext('2d');
  x.fillStyle = 'rgb(30,31,34)'; x.fillRect(0, 0, W, H); b.fillStyle = '#707070'; b.fillRect(0, 0, W, H);
  const sx = W / tw, sy = H / th, hex = (ctx, cx, cy, rr) => { ctx.beginPath(); for (let k = 0; k < 6; k++) { const a = Math.PI / 6 + k * Math.PI / 3; ctx.lineTo(cx + Math.cos(a) * rr * sx, cy + Math.sin(a) * rr * sy); } ctx.closePath(); };
  for (let row = 0; row < 4; row++) for (let col = 0; col < 4; col++) {
    const cx = (col * hp + (row % 2 ? hp / 2 : 0)) * sx, cy = row * 1.5 * R * sy, tone = (r() - 0.5) * 10;
    wrap(W, H, (dx, dy) => {
      hex(x, cx + dx, cy + dy, R * 0.985); x.fillStyle = `rgb(${32 + tone},${33 + tone},${37 + tone})`; x.fill();
      hex(x, cx + dx, cy + dy, R * 0.97); x.lineWidth = 3; x.strokeStyle = 'rgb(62,64,70)'; x.stroke();
      hex(x, cx + dx, cy + dy, R * 0.94); x.lineWidth = 1; x.strokeStyle = 'rgba(0,0,0,0.6)'; x.stroke();
      hex(b, cx + dx, cy + dy, R * 0.97); b.lineWidth = 4; b.strokeStyle = '#d0d0d0'; b.stroke();
    });
  }
  grain(x, W, H, r, 6); grain(b, W, H, r, 12);
  const t = { ...finish(T, cv, bc), tw, th }; cache.set('hex', t); return t;
}

// subtle white marble: off-white, soft grey veins (blurred bezier strokes) + fine hairlines, 1.0 m tile
export function marbleTex(T) {
  if (cache.has('marble')) return cache.get('marble');
  const tw = 1.0, PX = 1024, W = PX, H = PX, r = rng(41);
  const cv = canvas(W, H), x = cv.getContext('2d');
  x.fillStyle = 'rgb(236,233,228)'; x.fillRect(0, 0, W, H);
  for (let k = 0; k < 40; k++) { const cx = r() * W, cy = r() * H, rad = 60 + r() * 200, a = 0.03 + r() * 0.04;
    wrap(W, H, (dx, dy) => blob(x, cx + dx, cy + dy, rad, r() < 0.5 ? `rgba(255,255,255,${a})` : `rgba(150,150,155,${a})`)); }
  const vein = (blur, width, alpha, n) => { x.filter = `blur(${blur}px)`;
    for (let k = 0; k < n; k++) { const x0 = r() * W, y0 = r() * H, ang = -0.9 + (r() - 0.5) * 0.5, len = 500 + r() * 700, ex = Math.cos(ang) * len, ey = Math.sin(ang) * len;
      const c1 = [x0 + ex * 0.3 + (r() - 0.5) * 160, y0 + ey * 0.3 + (r() - 0.5) * 160], c2 = [x0 + ex * 0.7 + (r() - 0.5) * 160, y0 + ey * 0.7 + (r() - 0.5) * 160];
      wrap(W, H, (dx, dy) => { x.strokeStyle = `rgba(120,120,128,${alpha})`; x.lineWidth = width; x.beginPath(); x.moveTo(x0 + dx, y0 + dy); x.bezierCurveTo(c1[0] + dx, c1[1] + dy, c2[0] + dx, c2[1] + dy, x0 + ex + dx, y0 + ey + dy); x.stroke(); }); }
    x.filter = 'none'; };
  vein(12, 18, 0.16, 3); vein(3, 4, 0.32, 5); vein(0.6, 1.2, 0.45, 9);
  grain(x, W, H, r, 4);
  const t = { ...finish(T, cv, null), tw, th: tw }; cache.set('marble', t); return t;
}

// pale oak grain for the light flutes (vertical streaks, 0.6 × 1.2 m tile)
export function oakTex(T, { base = [226, 212, 188] } = {}) {
  const key = 'oak' + base; if (cache.has(key)) return cache.get(key);
  const tw = 0.6, th = 1.2, W = 384, H = 768, r = rng(3), cv = canvas(W, H), x = cv.getContext('2d');
  x.fillStyle = `rgb(${base})`; x.fillRect(0, 0, W, H);
  for (let k = 0; k < 260; k++) { const cx = r() * W, w = 0.5 + r() * 2.2, a = 0.03 + r() * 0.07, dark = r() < 0.6, wob = r() * 6;
    wrap(W, H, (dx) => { x.strokeStyle = dark ? `rgba(140,110,75,${a})` : `rgba(255,245,225,${a})`; x.lineWidth = w; x.beginPath();
      for (let y = 0; y <= H; y += 24) x.lineTo(cx + dx + Math.sin(y / 90 + wob) * 2.5, y); x.stroke(); }); }
  grain(x, W, H, r, 6);
  const t = { ...finish(T, cv, null), tw, th }; cache.set(key, t); return t;
}

// PlaneGeometry w × h (bottom-left at its local (−w/2, −h/2)) whose UVs count tiles of tw × th metres; x0/y0 offset the pattern
export function uvPlane(T, w, h, tw, th, x0 = 0, y0 = 0) {
  const geo = new T.PlaneGeometry(w, h), uv = geo.attributes.uv;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, (x0 + uv.getX(i) * w) / tw, (y0 + uv.getY(i) * h) / th);
  return geo;
}

// real rounded flutes: w wide (x 0 → w), h tall (y 0 → h), crest depth d in +z, pitch p; smooth analytic normals; uv in metres / 0.6
export function fluteGeo(T, w, h, { p = 0.028, d = 0.011, seg = 8 } = {}) {
  const n = Math.max(1, Math.round(w / p)), pp = w / n, pos = [], nor = [], uv = [], idx = [];
  let col = 0;
  for (let f = 0; f < n; f++) for (let s = 0; s <= seg; s++) {
    if (f > 0 && s === 0) continue;
    const u = s / seg, sx = 2 * u - 1, root = Math.sqrt(Math.max(0.0001, 1 - sx * sx)), z = d * Math.max(0.12, root);
    const dzdx = -d * (2 / pp) * sx / Math.max(0.18, root), nl = Math.hypot(dzdx, 1), X = f * pp + u * pp;
    for (const y of [0, h]) { pos.push(X, y, z); nor.push(-dzdx / nl, 0, 1 / nl); uv.push(X / 0.6, y / 0.6); }
    if (col > 0) { const a = (col - 1) * 2; idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); }
    col++;
  }
  const geo = new T.BufferGeometry();
  geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); geo.setAttribute('normal', new T.Float32BufferAttribute(nor, 3)); geo.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); geo.setIndex(idx);
  return geo;
}
