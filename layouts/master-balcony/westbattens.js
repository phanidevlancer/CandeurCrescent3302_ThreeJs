// Master balcony · west wall 'staggered-battens' (owner reference 2026-11-12:
// references/master-balcony/2026-11-12_west-wall-staggered-battens.png — "give this as an option west wall option of the
// master bed room balcony"). The WHOLE look of the reference, built in WORLD coordinates (each piece added at (0, 0), ry 0):
//   - wall painted slate blue-grey (matt) from the bedroom wall (z 5.315) to the railing end (z 7.29), floor → slab underside
//   - 30 rows of horizontal walnut battens (45 mm tall, 32 mm proud, 45 mm gaps) starting at the INSIDE CORNER and stopping at
//     staggered lengths (the reference is anchored on its left inside corner; here the inside corner is the bedroom wall =
//     north = the RIGHT side when you face the wall from the balcony, so the composition is mirrored: battens grow from the
//     bedroom wall, the free paint + floating shelves are on the railing side, where the plants get the daylight)
//   - three thicker plank ledges inside the batten field (rows widened to 170 mm) carrying ZZ plants in white pots
//   - three floating walnut shelves (0.62 × 0.15 × 0.05, concealed brackets) on the open paint: ZZ plant (white pot),
//     broad-leaf ZZ (white pot), spider plant in a terracotta pot (lowest, as in the reference)
//   - a white 2-gang socket plate on the paint between short battens (the reference's outlet — a real balcony point)
//   - walnut skirting; evening: a concealed ceiling-line grazer LED washing down over the battens (the reference shows no
//     fixture; this keeps the wall readable at night without a fitting in view)
// Nothing stands on the balcony floor (owner 2026-11-11: no floor plants).
import { WW } from './westwall.js';

export const BATTEN_REF = 'references/master-balcony/2026-11-12_west-wall-staggered-battens.png';

export function buildWestBattens(ctx) {
  const T = ctx.THREE, L = ctx.lib, { ZA, FL, TOP } = WW, ZE = 7.29, ZB = 7.165;   // ZB = railing kerb face
  const G = () => new T.Group();
  const mat = (o) => new T.MeshStandardMaterial(o);
  let seed = 23; const rnd = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
  const loose = o => { o.traverse(c => { if (c.isMesh) c.userData.loose = true; }); return o; };
  const at = (m, x, y, z) => { m.position.set(x, y, z); return m; };
  const wbox = (x0, x1, y0, y1, z0, z1, m, r = 0) => L.box(x1 - x0, y1 - y0, z1 - z0, m, (x0 + x1) / 2, y0, z0, r);
  const lathe = (pts, m, seg = 36) => new T.Mesh(new T.LatheGeometry(pts.map(p => new T.Vector2(p[0], p[1])), seg), m);

  // ---------- materials ----------
  const PAINT = mat({ color: 0x6d8188, roughness: 0.92, name: '__slate_blue_paint' });
  const WALNUT = L.mat('Approved mid walnut veneer', 0x6b4a32);
  const POT = new T.MeshPhysicalMaterial({ color: 0xf2efe8, roughness: 0.45, clearcoat: 0.3, clearcoatRoughness: 0.4, name: '__white_pot_satin' });
  const TERRA = mat({ color: 0xa8673f, roughness: 0.85, name: '__terracotta_pot' });
  const SOIL = mat({ color: 0x3a2c22, roughness: 1, name: '__potting_soil' });
  const ZZ = new T.MeshPhysicalMaterial({ color: 0x2f5a2a, roughness: 0.35, clearcoat: 0.6, clearcoatRoughness: 0.35, side: T.DoubleSide, name: '__zz_leaf_gloss' });
  const STEM = mat({ color: 0x4a6b32, roughness: 0.6, name: '__zz_stem' });
  const PLATE = mat({ color: 0xf4f2ec, roughness: 0.4, name: '__socket_plate' });
  const HOLE = mat({ color: 0x8a8780, roughness: 0.6, name: '__socket_face' });
  const SPIDER = mat({ roughness: 0.6, side: T.DoubleSide, name: '__spider_leaf', map: (() => {
    const cv = document.createElement('canvas'); cv.width = 16; cv.height = 4; const x = cv.getContext('2d');
    const g = x.createLinearGradient(0, 0, 16, 0); g.addColorStop(0, '#4f8a2e'); g.addColorStop(0.36, '#6fa83e'); g.addColorStop(0.46, '#e8efd0');
    g.addColorStop(0.54, '#e8efd0'); g.addColorStop(0.64, '#6fa83e'); g.addColorStop(1, '#4f8a2e'); x.fillStyle = g; x.fillRect(0, 0, 16, 4);
    const t = new T.CanvasTexture(cv); t.colorSpace = T.SRGBColorSpace; return t; })() });
  const ledA = L.led(0xffbe78, 2.4);
  const moods = { strips: [ledA], halos: [], glow: [] };

  // merge transformed geometries into one (position + normal + uv + index) → one mesh per plant part
  function merge(list) {
    const pos = [], nor = [], uv = [], idx = []; let off = 0;
    for (const g of list) { const p = g.attributes.position, n = g.attributes.normal, u = g.attributes.uv;
      for (let i = 0; i < p.count; i++) { pos.push(p.getX(i), p.getY(i), p.getZ(i)); nor.push(n.getX(i), n.getY(i), n.getZ(i)); uv.push(u ? u.getX(i) : 0, u ? u.getY(i) : 0); }
      if (g.index) for (let i = 0; i < g.index.count; i++) idx.push(g.index.getX(i) + off); else for (let i = 0; i < p.count; i++) idx.push(i + off);
      off += p.count; }
    const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); geo.setAttribute('normal', new T.Float32BufferAttribute(nor, 3));
    geo.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); geo.setIndex(idx); return geo;
  }
  // nothing behind the batten faces (x < xmin) — plants lean on the wall, never into it
  const clampX = (geo, xmin) => { const p = geo.attributes.position; for (let i = 0; i < p.count; i++) if (p.getX(i) < xmin) p.setX(i, xmin + (xmin - p.getX(i)) * 0.1); return geo; };

  // white tapered pot with a rolled rim; returns the soil height
  const pot = (root, x, y, z, r, h, m = POT) => {
    root.add(at(lathe([[0, 0], [r * 0.78, 0], [r * 0.8, 0.006], [r * 0.97, h * 0.88], [r * 1.04, h * 0.9], [r * 1.04, h], [r * 0.93, h], [r * 0.92, h * 0.9], [0, h * 0.86]], m), x, y, z));
    root.add(at(new T.Mesh(new T.CylinderGeometry(r * 0.9, r * 0.9, 0.004, 20), SOIL), x, y + h * 0.9, z));
    return y + h * 0.9;
  };
  // ZZ plant: arching stems, paired glossy oval leaflets (broad = wider leaflets, fewer pairs)
  const leafShape = (len, wid) => { const s = new T.Shape(); s.moveTo(0, 0); s.bezierCurveTo(len * 0.25, wid * 0.62, len * 0.75, wid * 0.55, len, 0); s.bezierCurveTo(len * 0.75, -wid * 0.55, len * 0.25, -wid * 0.62, 0, 0); return new T.ShapeGeometry(s, 5); };
  function zz(root, x, y, z, h, n, broad = false) {
    const leaves = [], stems = [], up = new T.Vector3(0, 1, 0), lg = leafShape(broad ? 0.075 : 0.058, broad ? 0.04 : 0.026);
    for (let s = 0; s < n; s++) {
      const az = (s / n) * Math.PI * 2 + rnd() * 0.6, lean = 0.18 + rnd() * 0.42, H = h * (0.65 + rnd() * 0.45);
      const dir = new T.Vector3(Math.cos(az), 0, Math.sin(az));
      if (dir.x < 0) dir.x *= 0.35;                                   // lean away from the wall, not into it
      dir.normalize();
      const pts = []; for (let k = 0; k <= 10; k++) { const t = k / 10; pts.push(new T.Vector3(x, y, z).addScaledVector(dir, H * lean * t * t * 1.3).addScaledVector(up, H * t)); }
      const curve = new T.CatmullRomCurve3(pts); stems.push(new T.TubeGeometry(curve, 12, broad ? 0.0045 : 0.0035, 5));
      const pairs = broad ? 5 : 8;
      for (let k = 0; k < pairs; k++) { const t = 0.32 + 0.68 * k / pairs, p = curve.getPointAt(t), tan = curve.getTangentAt(t);
        const side = new T.Vector3().crossVectors(tan, up); if (side.lengthSq() < 1e-6) side.set(1, 0, 0); side.normalize();
        for (const sg of [-1, 1]) {
          const a = side.clone().multiplyScalar(sg).multiplyScalar(Math.cos(0.55)).addScaledVector(tan, Math.sin(0.55)).normalize();
          const nn = new T.Vector3().crossVectors(a, tan).normalize(), b = new T.Vector3().crossVectors(nn, a).normalize();
          const sc = 0.75 + 0.35 * Math.sin(Math.PI * k / pairs);
          const m = new T.Matrix4().makeBasis(a, b, nn).scale(new T.Vector3(sc, sc, 1)).setPosition(p);
          leaves.push(lg.clone().applyMatrix4(m));
        }
        if (k === pairs - 1) { const m = new T.Matrix4().makeBasis(tan, new T.Vector3().crossVectors(tan, side).normalize().negate(), side).setPosition(p); leaves.push(lg.clone().applyMatrix4(m)); }
      }
    }
    root.add(new T.Mesh(clampX(merge(leaves), 0.045), ZZ)); root.add(new T.Mesh(clampX(merge(stems), 0.045), STEM));
  }
  // spider plant: arching strap leaves with a cream centre stripe, tips falling over the pot rim
  function spider(root, x, y, z, n) {
    const geos = [];
    for (let k = 0; k < n; k++) {
      const az = (k / n) * Math.PI * 2 + rnd() * 0.4, Lf = 0.26 + rnd() * 0.16, rise = 0.10 + rnd() * 0.12, wid = 0.011 + rnd() * 0.004, seg = 12;
      const d = new T.Vector3(Math.cos(az), 0, Math.sin(az)), sd = new T.Vector3(-d.z, 0, d.x), pos = [], uv = [], idx = [];
      for (let i = 0; i <= seg; i++) { const t = i / seg, w = wid * (1 - 0.85 * t) * (t < 0.08 ? 0.6 + 5 * t : 1);
        const c = new T.Vector3(x, y, z).addScaledVector(d, Lf * t).add(new T.Vector3(0, rise * 4 * t * (1 - t) * 1.1 - 0.12 * t * t * t, 0));
        const twist = 0.3 * t; const s = sd.clone().multiplyScalar(Math.cos(twist)).add(new T.Vector3(0, Math.sin(twist), 0));
        pos.push(c.x - s.x * w, c.y - s.y * w, c.z - s.z * w, c.x + s.x * w, c.y + s.y * w, c.z + s.z * w); uv.push(0, t, 1, t);
        if (i < seg) { const a = i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } }
      const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); geos.push(g);
    }
    root.add(new T.Mesh(clampX(merge(geos), 0.045), SPIDER));
  }

  // ---------- layout of the field ----------
  const BX0 = 0.004, BX1 = 0.036, BH = 0.045, P = 0.09, Y0 = 0.17, ROWS = 30;              // battens
  const SHELVES = [ { y: 0.80, plant: 'spider' }, { y: 1.47, plant: 'zz-broad' }, { y: 2.16, plant: 'zz' } ];
  const SZ0 = 6.47, SZ1 = 7.09, SD = 0.15, ST = 0.05;                                    // floating shelves (railing side)
  const LEDGES = [ { row: 7, z0: 5.38, z1: 5.82 }, { row: 14, z0: 5.66, z1: 6.10 }, { row: 22, z0: 5.44, z1: 5.88 } ];  // plank ledges in the field
  const SOCKET = { y: 0.42, z: 6.30 };
  const LMAX = SZ0 - 0.05 - ZA;                                                           // batten end before the shelf zone
  const out = {};

  // =============== 1. paint + battens + ledges + skirting + socket + grazer ===============
  { const o = G();
    o.add(wbox(0, 0.002, FL, TOP, ZA, ZE, PAINT));
    o.add(wbox(0.002, 0.014, FL, FL + 0.08, ZA, ZB, WALNUT, 0.002));                        // skirting to the kerb
    const ledgeRow = new Map(LEDGES.map(l => [l.row, l]));
    for (let k = 0; k < ROWS; k++) {
      const y = Y0 + k * P, top = y + BH;
      // staggered rhythm: two slow waves + jitter, like the reference (short/long runs alternate in groups)
      let len = 0.62 + 0.50 * (0.5 + 0.5 * Math.sin(k * 0.83 + 0.6)) + 0.36 * (0.5 + 0.5 * Math.sin(k * 0.31 + 2.1)) + (rnd() - 0.5) * 0.26;
      const inShelf = SHELVES.some(s => top > s.y - 0.06 && y < s.y + ST + 0.42);
      const nearSocket = top > SOCKET.y - 0.07 && y < SOCKET.y + 0.07;
      len = Math.max(0.45, Math.min(inShelf ? LMAX : 1.62, len));
      if (nearSocket) len = Math.min(len, SOCKET.z - 0.12 - ZA);
      const lg0 = ledgeRow.get(k);
      if (lg0) len = Math.max(len, lg0.z1 + 0.06 - ZA);
      o.add(wbox(BX0, BX1, y, top, ZA, ZA + len, WALNUT, 0.002));
      const lg = ledgeRow.get(k);
      if (lg) o.add(wbox(BX1, 0.17, y + BH - 0.035, y + BH, lg.z0, lg.z1, WALNUT, 0.003));   // deeper plank in the row (flush top)
    }
    // white 2-gang socket plate on the paint
    o.add(wbox(0.002, 0.011, SOCKET.y - 0.043, SOCKET.y + 0.043, SOCKET.z - 0.08, SOCKET.z + 0.08, PLATE, 0.004));
    for (const dz of [-0.038, 0.038]) { const c = new T.Mesh(new T.CylinderGeometry(0.019, 0.019, 0.004, 24), HOLE); c.rotation.z = Math.PI / 2; o.add(at(c, 0.012, SOCKET.y, SOCKET.z + dz)); }
    // concealed grazer at the ceiling line (evening), washes down over the battens
    const s = L.ledStrip({ w: ZB - ZA - 0.08, wash: 0.9, dir: 'down', alpha: 0.32 }); s.obj.rotation.y = Math.PI / 2; s.obj.position.set(0.045, TOP - 0.012, (ZA + ZB) / 2); o.add(s.obj);
    moods.strips.push(...s.moods.strips); moods.halos.push(...s.moods.halos);
    out.wall = { obj: o };
  }

  // =============== 2. floating shelves (railing side) ===============
  { const o = G(); for (const s of SHELVES) o.add(wbox(0.002, SD, s.y, s.y + ST, SZ0, SZ1, WALNUT, 0.003)); out.shelves = { obj: o }; }

  // =============== 3. plants (loose: hidden with "Furniture & appliances") ===============
  { const o = G(), zc = (SZ0 + SZ1) / 2;
    for (const s of SHELVES) { const top = s.y + ST, xm = 0.085;
      if (s.plant === 'spider') { const t = pot(o, xm, top, zc + 0.08, 0.062, 0.11, TERRA); spider(o, xm, t, zc + 0.08, 34); }
      else if (s.plant === 'zz-broad') { const t = pot(o, xm, top, zc + 0.05, 0.065, 0.12); zz(o, xm, t, zc + 0.05, 0.30, 7, true); }
      else { const t = pot(o, xm, top, zc + 0.06, 0.07, 0.13); zz(o, xm, t, zc + 0.06, 0.40, 9); } }
    for (const lg of LEDGES) { const top = Y0 + lg.row * P + BH, zm = (lg.z0 + lg.z1) / 2 + (lg.row === 14 ? 0.08 : -0.02);
      const t = pot(o, 0.108, top, zm, 0.058, 0.10); zz(o, 0.108, t, zm, lg.row === 22 ? 0.42 : 0.34, 8); }
    out.plants = { obj: loose(o) };
  }
  out.moods = moods;
  return out;
}
