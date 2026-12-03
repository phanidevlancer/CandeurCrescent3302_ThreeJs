// Fridge groceries (owner 2026-11-12: "items inside the fridge look fake, add a few items, like coke, vegetables, etc. — NO
// non-veg items please — sauce bottles too, make it look realistic"). Vegetarian only.
// Produce = real scanned models (manifest keys groc_*: Poly Haven CC0 / Sketchfab CC BY, real size, ≤ 3k triangles each);
// packaged goods = lathe-turned / box packs at real size with printed labels (generic, no brand names or logos).
// Every item: base on y 0, centred on x / z, label facing +z. Used by layouts/kitchen/fridges.js (model fridges) and
// lib.fridgeSideBySide (built fallback).
import * as THREE from 'three';

const texCache = new Map();
function canvasTex(key, w, h, draw) {
  if (texCache.has(key)) return texCache.get(key);
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; texCache.set(key, t); return t;
}
const matCache = new Map();
const mat = (key, make) => { if (!matCache.has(key)) matCache.set(key, make()); return matCache.get(key); };
const std = (name, o) => mat(name, () => new THREE.MeshStandardMaterial({ name, ...o }));
const phys = (name, o) => mat(name, () => new THREE.MeshPhysicalMaterial({ name, ...o }));
const ALU = () => std('__groc_aluminium', { color: 0xd4d6d8, metalness: 0.9, roughness: 0.28 });
const STEEL = () => std('__groc_steel', { color: 0xc9ccd0, metalness: 1, roughness: 0.22 });

// label wraps (canvas → map on the lathe's side; u runs round the item, centre of the canvas faces +z)
function label(key, colour, draw) {
  return std('__groc_lbl_' + key, { map: canvasTex(key, 512, 256, (x, w, h) => { x.fillStyle = colour; x.fillRect(0, 0, w, h); draw(x, w, h); }), roughness: 0.35, metalness: 0 });
}
const txt = (x, s, px, py, size, col, weight = 'bold', font = 'Helvetica, Arial, sans-serif') => { x.fillStyle = col; x.font = `${weight} ${size}px ${font}`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(s, px, py); };

// lathe from a [r, y] profile; side material on the main band, caps material elsewhere
function lathe(profile, m, seg = 28) {
  const g = new THREE.LatheGeometry(profile.map(([r, y]) => new THREE.Vector2(r, y)), seg);
  g.rotateY(-Math.PI / 2);            // texture seam at the back, label centre faces +z
  const me = new THREE.Mesh(g, m); return me;
}
const grp = (...ms) => { const o = new THREE.Group(); ms.forEach(m => o.add(m)); return o; };

const BUILT = {
  // 330 ml can 66 × 115: red, white wave band, "COLA" (generic)
  can() {
    const lbl = label('cola', '#b3121b', (x, w, h) => { x.fillStyle = '#ffffff'; x.beginPath(); x.moveTo(0, h * 0.62); for (let i = 0; i <= 20; i++) x.lineTo(i * w / 20, h * (0.6 + 0.06 * Math.sin(i * 0.9))); x.lineTo(w, h * 0.7); for (let i = 20; i >= 0; i--) x.lineTo(i * w / 20, h * (0.68 + 0.06 * Math.sin(i * 0.9))); x.fill();
      txt(x, 'COLA', w * 0.5, h * 0.36, 78, '#ffffff', 'bold italic', 'Georgia, serif'); txt(x, '330 ml', w * 0.5, h * 0.86, 22, '#ffffff', 'normal'); });
    const body = lathe([[0.0001, 0.006], [0.026, 0.002], [0.0325, 0.009], [0.033, 0.013]], ALU());
    const side = new THREE.Mesh(new THREE.CylinderGeometry(0.033, 0.033, 0.088, 28, 1, true), lbl); side.rotation.y = -Math.PI / 2; side.position.y = 0.013 + 0.044;
    const top = lathe([[0.033, 0.101], [0.027, 0.112], [0.0265, 0.115], [0.024, 0.114], [0.0001, 0.112]], ALU());
    return grp(body, side, top);
  },
  // 1 L water bottle Ø 80 × 300, clear blue PET, blue cap, label band
  water() {
    const pet = phys('__groc_pet', { color: 0xdbeef6, transparent: true, opacity: 0.42, roughness: 0.06, metalness: 0, depthWrite: false });
    const b = lathe([[0.0001, 0], [0.036, 0.002], [0.04, 0.02], [0.04, 0.2], [0.036, 0.23], [0.02, 0.265], [0.014, 0.278], [0.014, 0.285]], pet);
    const lbl = label('water', '#e9f4fb', (x, w, h) => { const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#1d6fb8'); g.addColorStop(1, '#53a7e0'); x.fillStyle = g; x.fillRect(0, h * 0.2, w, h * 0.6); txt(x, 'MINERAL WATER', w * 0.5, h * 0.42, 34, '#ffffff'); txt(x, '1 litre', w * 0.5, h * 0.62, 24, '#e8f4ff', 'normal'); });
    const band = new THREE.Mesh(new THREE.CylinderGeometry(0.0405, 0.0405, 0.07, 28, 1, true), lbl); band.rotation.y = -Math.PI / 2; band.position.y = 0.12;
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.0155, 0.0155, 0.018, 20), std('__groc_cap_blue', { color: 0x1f5fae, roughness: 0.5 })); cap.position.y = 0.293;
    return grp(b, band, cap);
  },
  // 1 L juice carton 95 × 195 × 65 (mango / orange), printed
  juice() { return carton('juice', 0.095, 0.2, 0.065, '#f4a21b', (x, w, h) => { x.fillStyle = '#fff3d6'; x.beginPath(); x.ellipse(w * 0.5, h * 0.55, w * 0.32, h * 0.2, 0, 0, 7); x.fill();
    x.fillStyle = '#f28c00'; x.beginPath(); x.arc(w * 0.44, h * 0.56, w * 0.13, 0, 7); x.fill(); x.fillStyle = '#ffb52e'; x.beginPath(); x.arc(w * 0.6, h * 0.52, w * 0.11, 0, 7); x.fill(); x.fillStyle = '#3e8e2b'; x.beginPath(); x.ellipse(w * 0.62, h * 0.4, w * 0.06, h * 0.025, -0.6, 0, 7); x.fill();
    txt(x, 'MANGO', w * 0.5, h * 0.2, w * 0.16, '#ffffff'); txt(x, '100% juice · 1 L', w * 0.5, h * 0.85, w * 0.07, '#7a3d00', 'normal'); }); },
  // 1 L milk carton (toned milk), white + blue
  milk() { return carton('milk', 0.09, 0.2, 0.065, '#ffffff', (x, w, h) => { x.fillStyle = '#1e5aa8'; x.fillRect(0, h * 0.62, w, h * 0.38); x.fillStyle = '#ffffff'; x.beginPath(); x.moveTo(0, h * 0.62); for (let i = 0; i <= 10; i++) x.lineTo(i * w / 10, h * (0.6 + 0.04 * Math.sin(i * 1.3))); x.lineTo(w, h * 0.62); x.fill();
    txt(x, 'MILK', w * 0.5, h * 0.3, w * 0.22, '#1e5aa8'); txt(x, 'toned · 1 L', w * 0.5, h * 0.45, w * 0.08, '#4a6f9c', 'normal'); }); },
  // tomato ketchup Ø 60 × 200, red PET, white flip cap
  ketchup() { return sauce('ketchup', 0x9e1410, '#ffffff', 'TOMATO KETCHUP', '#b5121b', 0.03, 0.2, 0xf2f2f2); },
  // green chilli sauce Ø 50 × 180
  chilli() { return sauce('chilli', 0x2c5a1c, '#fff7e0', 'GREEN CHILLI SAUCE', '#2f7d28', 0.025, 0.18, 0xd9261c); },
  // red chilli / soy style dark sauce
  redchilli() { return sauce('redchilli', 0x7a120c, '#ffe9b0', 'RED CHILLI SAUCE', '#c0261a', 0.025, 0.18, 0x222222); },
  // jam jar Ø 75 × 100 glass, mixed-fruit jam, gingham lid
  jam() {
    const glass = phys('__groc_jar_glass', { color: 0xffffff, transparent: true, opacity: 0.3, roughness: 0.05, depthWrite: false });
    const jam = std('__groc_jam', { color: 0x6e0d1c, roughness: 0.25 });
    const j = lathe([[0.0001, 0.003], [0.035, 0.004], [0.0375, 0.012], [0.0375, 0.08], [0.033, 0.088], [0.033, 0.092]], glass);
    const fill = new THREE.Mesh(new THREE.CylinderGeometry(0.034, 0.034, 0.075, 24), jam); fill.position.y = 0.004 + 0.0375;
    const lidM = std('__groc_lid_gingham', { map: canvasTex('gingham', 64, 64, (x, w, h) => { x.fillStyle = '#ffffff'; x.fillRect(0, 0, w, h); x.fillStyle = 'rgba(200,30,40,0.65)'; for (let i = 0; i < 8; i += 2) { x.fillRect(i * 8, 0, 8, h); x.fillRect(0, i * 8, w, 8); } }), roughness: 0.6 });
    const lid = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.036, 0.014, 24), lidM); lid.position.y = 0.099;
    const band = new THREE.Mesh(new THREE.CylinderGeometry(0.0378, 0.0378, 0.04, 24, 1, true), label('jam', '#f6ead2', (x, w, h) => { txt(x, 'MIXED FRUIT JAM', w * 0.5, h * 0.5, 34, '#7a1020'); })); band.rotation.y = -Math.PI / 2; band.position.y = 0.045;
    return grp(j, fill, lid, band);
  },
  // 100 g butter block in its carton 100 × 40 × 60
  butter() { const o = carton('butter', 0.1, 0.04, 0.06, '#f7d23d', (x, w, h) => { txt(x, 'BUTTER', w * 0.5, h * 0.5, h * 0.42, '#1e4fa0'); }, true); return o; },
  // curd (dahi) cup Ø 95/75 × 70 with printed foil lid
  curd() {
    const cup = lathe([[0.0001, 0], [0.037, 0], [0.047, 0.068], [0.048, 0.07]], label('curd', '#ffffff', (x, w, h) => { x.fillStyle = '#2a7bc4'; x.fillRect(0, h * 0.55, w, h * 0.12); txt(x, 'FRESH DAHI · 400 g', w * 0.5, h * 0.35, 34, '#2a7bc4'); }));
    { const uv = cup.geometry.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, 1 - uv.getX(i), 1 - uv.getY(i)); }   // lathe UVs run the other way round: print upright
    const foil = new THREE.Mesh(new THREE.CylinderGeometry(0.049, 0.049, 0.002, 28), std('__groc_foil', { color: 0xc9d7e8, metalness: 0.7, roughness: 0.35 })); foil.position.y = 0.071;
    return grp(cup, foil);
  },
  // paneer block 200 g on a steel plate, wrapped in film
  paneer() {
    const plate = lathe([[0.0001, 0], [0.07, 0], [0.085, 0.012], [0.088, 0.014]], STEEL());
    const p = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.035, 0.085, 3, 1, 3), std('__groc_paneer', { color: 0xf3eedf, roughness: 0.85 })); p.position.y = 0.003 + 0.0175;
    const film = new THREE.Mesh(new THREE.BoxGeometry(0.114, 0.038, 0.089), phys('__groc_film', { color: 0xffffff, transparent: true, opacity: 0.18, roughness: 0.1, depthWrite: false })); film.position.y = 0.003 + 0.019;
    return grp(plate, p, film);
  },
  // stainless dabba with lid (leftover dal / sabzi), Ø 150 × 80
  dabba() {
    const b = lathe([[0.0001, 0], [0.068, 0], [0.072, 0.004], [0.074, 0.06], [0.0745, 0.062]], STEEL());
    const lid = lathe([[0.0001, 0.082], [0.06, 0.081], [0.075, 0.074], [0.077, 0.064], [0.0765, 0.058]], STEEL());
    const knob = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.014, 0.012, 16), STEEL()); knob.position.y = 0.088;
    return grp(b, lid, knob);
  },
  // shallow steel bowl, fruit is put into it by the layout (fruitBowl())
  bowl() { return lathe([[0.0001, 0], [0.05, 0], [0.09, 0.045], [0.095, 0.05], [0.092, 0.052], [0.087, 0.047], [0.047, 0.004], [0.0001, 0.004]], STEEL()); },
  // frozen green peas pack 180 × 250 × 40 (pillow pouch)
  peas() {
    const g = new THREE.BoxGeometry(0.18, 0.04, 0.25, 12, 2, 16), a = g.attributes.position;
    for (let i = 0; i < a.count; i++) { const x = a.getX(i) / 0.09, z = a.getZ(i) / 0.125, y = a.getY(i); a.setY(i, y * Math.max(0.15, (1 - x * x * x * x) * (1 - z * z * z * z))); }
    g.computeVertexNormals(); g.translate(0, 0.02, 0);
    const m = std('__groc_lbl_peas', { map: canvasTex('peas', 256, 256, (x, w, h) => { x.fillStyle = '#1f7a3a'; x.fillRect(0, 0, w, h); for (let k = 0; k < 60; k++) { x.fillStyle = `hsl(${95 + Math.random() * 20},70%,${38 + Math.random() * 15}%)`; x.beginPath(); x.arc(w * (0.2 + Math.random() * 0.6), h * (0.45 + Math.random() * 0.35), 9, 0, 7); x.fill(); }
      txt(x, 'GREEN PEAS', w * 0.5, h * 0.2, 30, '#ffffff'); txt(x, 'frozen · 500 g', w * 0.5, h * 0.32, 18, '#dff5dc', 'normal'); }), roughness: 0.3 });
    // UV from the top: map the box's x/z onto the label
    const uv = g.attributes.uv; for (let i = 0; i < a.count; i++) uv.setXY(i, a.getX(i) / 0.18 + 0.5, 0.5 - a.getZ(i) / 0.25);
    return grp(new THREE.Mesh(g, m));
  },
  // 1 L ice-cream tub 170 × 110 × 120
  icecream() { return carton('icecream', 0.17, 0.11, 0.12, '#f6efe2', (x, w, h) => { x.fillStyle = '#7b4a2a'; x.fillRect(0, h * 0.72, w, h * 0.28); txt(x, 'VANILLA', w * 0.5, h * 0.35, h * 0.24, '#7b4a2a', 'bold italic', 'Georgia, serif'); txt(x, 'ice cream · 1 L', w * 0.5, h * 0.58, h * 0.1, '#a07050', 'normal'); }, true, 0.006); },
  // ice tray 250 × 30 × 100, translucent white, 2 × 7 cubes
  icetray() {
    const tm = phys('__groc_icetray', { color: 0xf2f6fa, transparent: true, opacity: 0.75, roughness: 0.35, depthWrite: true });
    const o = grp(); const base = new THREE.Mesh(new THREE.BoxGeometry(0.25, 0.006, 0.1), tm); base.position.y = 0.003; o.add(base);
    for (const [w, d, x, z] of [[0.25, 0.004, 0, 0.048], [0.25, 0.004, 0, -0.048], [0.004, 0.1, 0.123, 0], [0.004, 0.1, -0.123, 0], [0.25, 0.003, 0, 0]]) { const m = new THREE.Mesh(new THREE.BoxGeometry(w, 0.03, d), tm); m.position.set(x, 0.015, z); o.add(m); }
    for (let k = 1; k < 7; k++) { const m = new THREE.Mesh(new THREE.BoxGeometry(0.003, 0.028, 0.1), tm); m.position.set(-0.125 + k * 0.25 / 7, 0.014, 0); o.add(m); }
    const ice = phys('__groc_ice', { color: 0xeaf6ff, transparent: true, opacity: 0.6, roughness: 0.05, depthWrite: false });
    for (let i = 0; i < 7; i++) for (const z of [-0.024, 0.024]) { const c = new THREE.Mesh(new THREE.BoxGeometry(0.028, 0.022, 0.038), ice); c.position.set(-0.107 + i * 0.25 / 7, 0.017, z); o.add(c); }
    return o;
  },
};
function carton(key, w, h, d, colour, draw, plain = false, r = 0) {
  const m = label(key, colour, draw), side = std('__groc_side_' + key, { color: new THREE.Color(colour), roughness: 0.4 });
  const top = plain ? side : std('__groc_top_' + key, { color: 0xf4f4f4, roughness: 0.45 });
  const geo = new THREE.BoxGeometry(w, h, d); geo.translate(0, h / 2, 0);
  const o = grp(new THREE.Mesh(geo, [side, side, top, side, m, side]));
  if (!plain) { const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.012, 16), std('__groc_cap_' + key, { color: key === 'milk' ? 0x1e5aa8 : 0x2e8b3a, roughness: 0.5 })); cap.position.set(0, h + 0.006, d * 0.15); o.add(cap); }
  return o;
}
function sauce(key, liquid, lblCol, name, ink, r, h, capCol) {
  const pet = phys('__groc_sauce_' + key, { color: liquid, roughness: 0.12, clearcoat: 1, clearcoatRoughness: 0.05 });
  const b = lathe([[0.0001, 0], [r * 0.9, 0.002], [r, 0.02], [r, h * 0.62], [r * 0.85, h * 0.72], [r * 0.5, h * 0.82], [r * 0.48, h * 0.86]], pet);
  const lbl = label(key, lblCol, (x, w, hh) => { x.fillStyle = ink; x.fillRect(0, hh * 0.08, w, hh * 0.1); x.fillRect(0, hh * 0.82, w, hh * 0.1); txt(x, name, w * 0.5, hh * 0.5, 30, ink); });
  const band = new THREE.Mesh(new THREE.CylinderGeometry(r * 1.01, r * 1.01, h * 0.32, 24, 1, true), lbl); band.rotation.y = -Math.PI / 2; band.position.y = h * 0.3;
  const cap = lathe([[r * 0.5, h * 0.85], [r * 0.52, h * 0.97], [r * 0.3, h], [0.0001, h]], std('__groc_capc_' + key, { color: capCol, roughness: 0.45 }), 20);
  return grp(b, band, cap);
}
function fixMat(o) {   // groups built from shared cached materials: single material per mesh except cartons (array) → split
  const out = new THREE.Group();
  o.updateMatrixWorld(true);
  o.traverse(c => { if (!c.isMesh) return;
    if (!Array.isArray(c.material)) { const m = new THREE.Mesh(c.geometry, c.material); m.applyMatrix4(c.matrixWorld); out.add(m); return; }
    // multi-material box → one mesh per material group
    for (const gr of c.geometry.groups) { const g = c.geometry.clone(); g.setIndex(new THREE.BufferAttribute(c.geometry.index.array.slice(gr.start, gr.start + gr.count), 1)); g.clearGroups();
      const m = new THREE.Mesh(g, c.material[gr.materialIndex]); m.applyMatrix4(c.matrixWorld); out.add(m); } });
  return out;
}

// produce models (key → target size along the longest side / height) with tints for variety
const PRODUCE = {
  apple: { key: 'groc_apple', h: 0.072 }, lemon: { key: 'groc_lime', h: 0.05, tint: 0xf6e58a }, lime: { key: 'groc_lime', h: 0.048 },
  orange: { key: 'groc_mandarin', h: 0.062 }, pomegranate: { key: 'groc_pomegranate', h: 0.085 }, mango: { key: 'groc_mango', l: 0.11 },
  tomato: { key: 'groc_tomato', h: 0.055 }, capsicum: { key: 'groc_capsicum', h: 0.08 }, carrot: { key: 'groc_carrot', l: 0.16, rot: Math.PI / 2 },
  greens: { key: 'groc_cabbage', h: 0.11 }, cucumber: { key: 'groc_cucumber', l: 0.17 },
};

export function makeStock({ model }) {
  const seeded = (s => () => ((s = (s * 16807) % 2147483647) / 2147483647))(7);
  function produce(kind) {
    const p = PRODUCE[kind]; if (!p) return null;
    const m = model(p.key); if (!m) return builtProduce(kind);
    const s = p.h ? p.h / m.size.y : p.l / Math.max(m.size.x, m.size.z);
    const o = m.obj; o.scale.set(s * (p.sx || 1), s, s * (p.sx || 1)); o.position.set(-0, 0, -m.size.z * s / 2);
    if (p.tint) o.traverse(c => { if (c.isMesh) { c.material = c.material.clone(); c.material.color = new THREE.Color(p.tint); } });
    const w = new THREE.Group(); w.add(o); w.rotation.y = p.l ? (p.rot || 0) : seeded() * Math.PI * 2; return grp(w);   // long items keep their axis along x
  }
  // fallbacks when a produce model is missing (kept simple: rounded shapes in natural colours)
  function builtProduce(kind) {
    const col = { tomato: 0xc8281c, capsicum: 0x2f8a2a, carrot: 0xe46c12, greens: 0x3d7d2a, coriander: 0x4c8f33, cucumber: 0x3f6f2a }[kind] || 0x999999;
    const m = phys('__groc_veg_' + kind, { color: col, roughness: 0.35, clearcoat: 0.6 });
    if (kind === 'carrot') { const c = new THREE.Mesh(new THREE.ConeGeometry(0.014, 0.16, 12), m); c.rotation.z = Math.PI / 2; c.position.y = 0.014; return grp(c); }
    if (kind === 'cucumber') { const c = new THREE.Mesh(new THREE.CapsuleGeometry(0.02, 0.14, 4, 10), m); c.rotation.z = Math.PI / 2; c.position.y = 0.02; return grp(c); }
    if (kind === 'greens' || kind === 'coriander') { const o = grp(); for (let k = 0; k < 14; k++) { const l = new THREE.Mesh(new THREE.SphereGeometry(0.02, 8, 6), m); l.scale.set(1.4, 0.35, 0.8); l.position.set((seeded() - 0.5) * 0.14, 0.01 + seeded() * 0.03, (seeded() - 0.5) * 0.06); l.rotation.y = seeded() * 3; o.add(l); } return o; }
    const r = kind === 'capsicum' ? 0.04 : 0.03, s = new THREE.Mesh(new THREE.SphereGeometry(r, 16, 12), m); s.scale.y = kind === 'tomato' ? 0.8 : 1; s.position.y = r * s.scale.y; return grp(s);
  }
  function item(kind) {
    if (PRODUCE[kind]) return produce(kind);
    const b = BUILT[kind]; return b ? fixMat(b()) : null;
  }
  // put(parent, list, inv?, spec?) — list entries [kind, x, y, z, ry = 0]; inv = inverse world matrix of the parent (door /
  // drawer node), spec = that node's moverSpec so the items swing / slide with it
  function put(parent, list, inv = null, spec = null) {
    if (typeof location !== 'undefined' && /[?&]nogroc=1/.test(location.search)) return;   // test param: fridge without groceries
    for (const [kind, x, y, z, ry = 0] of list) {
      const o = item(kind); if (!o) continue;
      const w = new THREE.Group(); w.add(o); w.position.set(x, y, z); w.rotation.y += ry;
      if (inv) w.applyMatrix4(inv);
      w.traverse(c => { if (c.isMesh) { c.userData.loose = true; c.castShadow = false; if (spec) c.userData.moverSpec = spec; } });
      parent.add(w);
    }
  }
  // a few pieces of produce heaped in a footprint (crisper / bowl): rows with real spacing, slight jitter, second layer on top
  function heap(kind, x0, x1, z0, z1, y, n, layer = 0) {
    const out = [], d = (PRODUCE[kind] && (PRODUCE[kind].h || 0.05)) || 0.06, step = Math.max(d * 1.05, 0.045);
    let k = 0;
    if (PRODUCE[kind] && PRODUCE[kind].l) { for (let z = z0 + 0.02; z <= z1 - 0.02 && k < n; z += 0.036, k++) out.push([kind, (x0 + x1) / 2 + (seeded() - 0.5) * 0.02, y + layer * 0.03, z, (k % 2) * Math.PI]); return out; }
    for (let z = z0 + step / 2; z <= z1 - step / 2 + 1e-6 && k < n; z += step)
      for (let x = x0 + step / 2; x <= x1 - step / 2 + 1e-6 && k < n; x += step, k++) out.push([kind, x + (seeded() - 0.5) * 0.01, y + layer * d * 0.8, z + (seeded() - 0.5) * 0.01, PRODUCE[kind] && PRODUCE[kind].l ? 0 : seeded() * 6]);
    return out;
  }
  // row(kinds, x0, x1, y, z): packs items left → right at their real widths with 12 mm gaps (door bins, shelf fronts);
  // whatever does not fit is left out
  function row(kinds, x0, x1, y, z) {
    const out = []; let x = x0 + 0.006;
    for (const k of kinds) { const w = WIDTH[k] || 0.07; if (x + w > x1 - 0.004) break; out.push([k, x + w / 2, y, z]); x += w + 0.012; }
    return out;
  }
  // a steel bowl with fruit heaped in it (bowl Ø 190, inner floor 4 mm)
  function fruitBowl(x, y, z, kinds = ['apple', 'orange', 'pomegranate', 'apple', 'orange']) {
    const out = [['bowl', x, y, z]], ring = [[-0.045, -0.02], [0.04, -0.03], [0.0, 0.045], [-0.03, 0.035], [0.045, 0.035]];
    kinds.forEach((k, i) => { const [dx, dz] = ring[i % ring.length]; out.push([k, x + dx, y + 0.006 + (i >= 5 ? 0.05 : 0), z + dz, seeded() * 6]); });
    return out;
  }
  return { item, put, heap, row, fruitBowl };
}
const WIDTH = { can: 0.066, water: 0.081, juice: 0.095, milk: 0.09, ketchup: 0.06, chilli: 0.05, redchilli: 0.05, jam: 0.076, butter: 0.1, curd: 0.096,
  lemon: 0.05, lime: 0.048, orange: 0.066, apple: 0.075, tomato: 0.056, paneer: 0.176, dabba: 0.154, icecream: 0.17, peas: 0.18, icetray: 0.25 };

// side-by-side interior plan (freezer fa…fb on −x, fresh ra…rb on +x; z0 = liner back, sd = shelf depth). Returns body items.
export function planSideBySide(S, { fa, fb, ra, rb, z0, sd, fresh = [0.666, 0.956, 1.226, 1.486], wire = [0.625, 0.925, 1.225], crisper = 0.122, deli = 0.482, fdraw = [0.122, 0.372] }) {
  const zc = z0 + sd / 2, L = [];
  // crisper: tomatoes + capsicum at the back, green capsicum + cucumbers in front (small pale spheres / carrots seen through the tray front read as eggs / sausages — owner rule: nothing that looks non-veg)
  L.push(...S.heap('tomato', ra + 0.02, ra + (rb - ra) * 0.55, z0 + 0.04, zc, crisper, 6), ...S.heap('capsicum', ra + (rb - ra) * 0.58, rb - 0.02, z0 + 0.04, zc, crisper, 2),
    ...S.heap('capsicum', ra + 0.03, ra + (rb - ra) * 0.55, zc + 0.02, z0 + sd - 0.04, crisper, 2), ...S.heap('cucumber', ra + (rb - ra) * 0.58, rb - 0.02, zc + 0.02, z0 + sd - 0.04, crisper, 3));
  L.push(['butter', ra + 0.07, deli, zc], ['paneer', rb - 0.1, deli, zc]);
  L.push(['dabba', ra + 0.09, fresh[0], z0 + 0.1], ['dabba', ra + 0.09, fresh[0] + 0.095, z0 + 0.1], ['curd', rb - 0.07, fresh[0], z0 + 0.08], ['curd', rb - 0.07, fresh[0], z0 + 0.2], ['jam', ra + 0.1, fresh[0], z0 + 0.3]);
  L.push(...S.fruitBowl(rb - 0.11, fresh[1], zc), ['jam', ra + 0.06, fresh[1], z0 + 0.08], ['curd', ra + 0.07, fresh[1], z0 + 0.3]);
  L.push(['greens', ra + 0.1, fresh[2], z0 + 0.14], ...S.heap('cucumber', rb - 0.2, rb - 0.02, z0 + 0.06, z0 + 0.2, fresh[2], 3), ...S.heap('lemon', rb - 0.16, rb - 0.02, z0 + 0.26, z0 + 0.36, fresh[2], 4));
  L.push(...S.row(['can', 'can', 'can'], ra, ra + 0.24, fresh[3], z0 + 0.1), ...S.heap('mango', rb - 0.16, rb - 0.02, z0 + 0.08, z0 + 0.3, fresh[3], 2));
  // freezer: frozen peas + ice trays in the drawers, ice cream on the shelves
  const fc = (fa + fb) / 2;
  L.push(['peas', fc, fdraw[0], zc], ['peas', fc, fdraw[0] + 0.04, zc + 0.01, 0.2], ['icetray', fc, fdraw[1], zc - 0.03], ['icetray', fc, fdraw[1] + 0.031, zc - 0.03],
    ['icecream', fc, wire[0] + 0.006, z0 + 0.12], ['peas', fc, wire[1] + 0.006, z0 + 0.15], ['icecream', fc - 0.04, wire[2] + 0.006, z0 + 0.12]);
  return L;
}
