// Decorative light fittings as real 3D models (owner 2026-11-12: "these lights can be replaced with better models, review
// everything and fix them" + "the lights must look real and natural"). One model per fitting TYPE, reused for every instance
// (manifest keys 'light_*', originals in assets/models/originals/lights/, credits in the manifest + item names).
//
//   lightFixture(kind, opts) → { obj, size, moods: { lamps: [RectAreaLight], lampMats: [Material] }, name } | null (model not loaded)
//
// Frames (same as the builders): wall kinds — back plate on z 0, front +z, the plate's centre at (0, opts.y);
// ceiling kinds — hang point (top of the canopy) at y 0, the fitting hangs below it (callers place it at the ceiling height);
// base kinds (table / floor lamps) — base on y 0, centred on x and z.
// Light: the bulb / shade / globe glows (emissive, listed in moods.lampMats with userData.base = its normal intensity) and the
// light it throws is ONE real RectAreaLight (moods.lamps, userData.base = normal intensity; it joins the app's rect-light pool
// automatically). No additive glow planes. The app's setMood scales both by the mood (normal 1, gaming 1.4, movie 0.23, off 0).
//
// opts (all optional): y (wall: plate centre height), drop (ceiling: hang point → lowest point; the rod / cord is stretched,
// the fitting itself keeps its size), w / h (scale the fitting uniformly to this width / height), finish ('brass' | 'black' |
// 'bronze' | 'white' | 'chrome'), shade (hex colour), wood (Material for fan blades), light (false = no RectAreaLight),
// power (× the kind's light intensity).
import * as THREE from 'three';

// kind → manifest key, mount, default size, which parts glow, light emitter (in the fitted frame), rod zone to stretch
export const FIXTURE_KINDS = {
  // glow = parts that light up (bulb = fully lit, base 2.6; other glow = lit shade / opal, base 0.55); glass = clear glass;
  // rod = fraction of the height (from the bottom) where the rod / cord / chain starts (stretched or shortened by opts.drop)
  'fan':               { key: 'light_ceiling_fan', mount: 'ceiling', w: 1.2, light: null },
  'sconce-shade':      { key: 'light_sconce_shade', mount: 'wall', h: 0.3, glow: /Cloth|LightBulb/i, bulb: /LightBulb/i, light: { dir: 'down', w: 0.14, h: 0.14, at: 'shadeBottom', i: 24 } },
  'sconce-globe':      { key: 'light_sconce_globe', mount: 'wall', h: 0.45, glow: /^Light$/, opal: true, light: { dir: 'front', w: 0.14, h: 0.14, at: 'glowCentre', i: 22 } },
  'sconce-black':      { key: 'light_sconce_black', mount: 'wall', h: 0.34, glow: /bulb/i, bulb: /bulb/i, light: { dir: 'down', w: 0.12, h: 0.12, at: 'shadeBottom', i: 24 } },
  'pendant-cone':      { key: 'light_pendant_cone', mount: 'ceiling', w: 0.3, rod: 0.38, glow: /Clear_Fog|vnytri/i, bulb: /Clear_Fog/i, light: { dir: 'down', w: 0.24, h: 0.24, at: 'bottom', i: 26 } },
  'pendant-cage':      { key: 'light_pendant_cage', mount: 'ceiling', w: 0.3, rod: 0.3, glow: /Emission/i, bulb: /Emission/i, glass: /^Glass$/, light: { dir: 'down', w: 0.22, h: 0.22, at: 'bottom', i: 24 } },
  'pendant-globe':     { key: 'light_pendant_globe', mount: 'ceiling', w: 0.3, rod: 0.36, glow: /globe/i, opal: true, glass: /glass/i, light: { dir: 'down', w: 0.24, h: 0.24, at: 'bottom', i: 24 } },
  'pendant-bulb':      { key: 'light_bulb_edison', mount: 'ceiling', w: 0.06, glow: /glass/i, bulb: /glass/i, cord: true, light: { dir: 'down', w: 0.08, h: 0.08, at: 'bottom', i: 40 } },
  'chandelier-globes': { key: 'light_chandelier_globes', mount: 'ceiling', w: 0.72, rod: 0.4, glow: /bulb_glow/, bulb: /bulb_glow/, glass: /globe_glass/, light: { dir: 'down', w: 0.55, h: 0.55, at: 'bottom', i: 18 } },
  'chandelier-ring':   { key: 'light_chandelier_ring', mount: 'ceiling', w: 0.7, rod: 0.36, glow: /Glass_White|Plastic_white/i, opal: true, light: { dir: 'down', w: 0.5, h: 0.5, at: 'bottom', i: 16 } },
  'lantern-brass':     { key: 'light_lantern_brass', mount: 'ceiling', h: 0.36, rod: 0.4, canopy: 0.02, glow: /flame/i, bulb: /flame/i, glass: /glass/i, light: { dir: 'down', w: 0.14, h: 0.14, at: 'glowCentre', i: 18 } },
  'lantern-candle':    { key: 'light_lantern_candle', mount: 'base', h: 0.26, glow: /LemonChiffon/i, bulb: /LemonChiffon/i, glass: /glass/i, light: { dir: 'up', w: 0.08, h: 0.08, at: 'glowCentre', i: 10 } },
  'lamp-mushroom':     { key: 'light_lamp_mushroom', mount: 'base', h: 0.3, glow: /Ceramic02|^Glass$/, bulb: /^Glass$/, light: { dir: 'down', w: 0.16, h: 0.16, at: 'shadeBottom', i: 20 } },
  'lamp-table':        { key: 'light_lamp_table', mount: 'base', h: 0.5, glow: /lamp_shade/, light: { dir: 'down', w: 0.2, h: 0.2, at: 'shadeBottom', i: 20 } },
  'lamp-desk':         { key: 'light_lamp_desk', mount: 'base', h: 0.45, glow: /_light$/i, bulb: /_light$/i, light: { dir: 'down', w: 0.1, h: 0.1, at: 'glowPart', i: 34 } },
};

const FINISH = { brass: [0xb08d57, 0.9, 0.32], black: [0x1a1a1a, 0.4, 0.5], bronze: [0x5a4632, 0.8, 0.42], white: [0xf1ede4, 0.0, 0.55], chrome: [0xd8d8d8, 1.0, 0.12] };

export function makeFixtures(model) {
  const glassCache = new Map();
  // cheap clear glass (no transmission pass: transmissive meshes blank the master-toilet mirror probe and cost a full extra pass)
  const clearGlass = (tint = 0xf4f6f4) => {
    if (!glassCache.has(tint)) glassCache.set(tint, new THREE.MeshPhysicalMaterial({ color: tint, roughness: 0.04, metalness: 0, transparent: true, opacity: 0.2,
      depthWrite: false, clearcoat: 1, clearcoatRoughness: 0.03, envMapIntensity: 1.4, side: THREE.DoubleSide, name: '__fixture_glass' }));
    return glassCache.get(tint);
  };

  // bake every mesh's transform into a cloned geometry under one holder (lets us stretch the rod and measure parts in one frame)
  function flatten(root) {
    root.updateMatrixWorld(true);
    const inv = new THREE.Matrix4().copy(root.matrixWorld).invert(), out = new THREE.Group(), list = [];
    root.traverse(c => {
      if (!c.isMesh) return;
      const geo = c.geometry.clone().applyMatrix4(new THREE.Matrix4().multiplyMatrices(inv, c.matrixWorld));
      const m = new THREE.Mesh(geo, c.material); m.name = c.name; out.add(m); list.push(m);
    });
    return { obj: out, meshes: list };
  }
  const boxOf = meshes => { const b = new THREE.Box3(); for (const m of meshes) { m.geometry.computeBoundingBox(); b.union(m.geometry.boundingBox); } return b; };
  const matName = m => (m.material && m.material.name) || '';

  function lightFixture(kind, o = {}) {
    const K = FIXTURE_KINDS[kind]; if (!K) return null;
    const src = model(K.key); if (!src) return null;
    const { obj: flat, meshes } = flatten(src.obj);
    // uniform scale to the requested (or default) size
    let b = boxOf(meshes); const size = b.getSize(new THREE.Vector3());
    const s = o.s || (o.w ? o.w / size.x : o.h ? o.h / size.y : K.w ? K.w / size.x : K.h ? K.h / size.y : 1);
    for (const m of meshes) m.geometry.scale(s, s, s);
    b = boxOf(meshes);
    // origin per mount
    const dx = -(b.min.x + b.max.x) / 2;
    if (K.mount === 'ceiling') for (const m of meshes) m.geometry.translate(dx, -b.max.y, -(b.min.z + b.max.z) / 2);
    else if (K.mount === 'wall') for (const m of meshes) m.geometry.translate(dx, -(b.min.y + b.max.y) / 2, -b.min.z);
    else for (const m of meshes) m.geometry.translate(dx, -b.min.y, -(b.min.z + b.max.z) / 2);
    b = boxOf(meshes);
    // ceiling: stretch the rod / cord so the lowest point sits `drop` below the hang point (vertices in the top 15 % move up)
    // bare-bulb kinds hang on a black cord: ceiling rose + cord + socket, the bulb `drop` below the hang point
    if (K.cord) {
      const H = -b.min.y, d = Math.max(0, (o.drop || 0.4) - H - 0.035);
      for (const m of meshes) m.geometry.translate(0, -d - 0.035, 0);
      const blk = new THREE.MeshStandardMaterial({ color: 0x151515, roughness: 0.5, metalness: 0.2, name: '__fixture_cord' });
      const add = (geo, y) => { geo.translate(0, y, 0); const m = new THREE.Mesh(geo, blk); flat.add(m); meshes.push(m); };
      if (o.rose !== false) add(new THREE.CylinderGeometry(0.04, 0.04, 0.016, 24), -0.008);
      if (d > 0.002) add(new THREE.CylinderGeometry(0.0025, 0.0025, d, 6), -d / 2);
      add(new THREE.CylinderGeometry(0.014, 0.016, 0.04, 16), -d - 0.017);
      b = boxOf(meshes);
    } else if (K.mount === 'ceiling' && o.drop && Math.abs(o.drop + b.min.y) > 0.01 && o.drop > -b.min.y * ((K.rod ?? 0.45) + 0.06)) {   // longer or shorter
      // zones (from the bottom): body (below K.rod × H) moves down by d; canopy (top K.canopy × H) stays; the rod / chain between
      // is stretched linearly — chains keep every link joined, rods just get longer
      const H = -b.min.y, yr = -H + H * (K.rod ?? 0.45), yc = -H * (K.canopy ?? 0.04), d = o.drop - H;
      for (const m of meshes) { const p = m.geometry.attributes.position;
        for (let i = 0; i < p.count; i++) { const y = p.getY(i); p.setY(i, y <= yr ? y - d : y >= yc ? y : y - d * (yc - y) / (yc - yr)); }
        p.needsUpdate = true; m.geometry.computeBoundingBox(); m.geometry.computeBoundingSphere(); }
      // everything below the cut moved down by d, the canopy stays at y 0 and the rod / cord spans the gap
      b = boxOf(meshes);
    }
    // materials: one clone per fixture instance (moods / finishes must not leak to other rooms)
    const lampMats = [], seen = new Map();
    const finish = o.finish && FINISH[o.finish];
    for (const m of meshes) {
      const name = matName(m);
      if (name === '__fixture_cord') continue;
      if (seen.has(m.material)) { m.material = seen.get(m.material); continue; }
      let mt;
      if (K.glass && K.glass.test(name)) mt = clearGlass();
      else {
        mt = m.material.clone();
        if (mt.transmission > 0) { mt.transmission = 0; mt.transparent = true; mt.opacity = Math.min(mt.opacity, 0.25); mt.depthWrite = false; }
        if (kind === 'fan' && mt.emissive) { mt.emissive.set(0); mt.emissiveMap = null; mt.emissiveIntensity = 0; }   // v1 fans had no light kit
        if (kind === 'fan' && /blade/i.test(name) && o.wood) mt = o.wood;
        else if (finish && !(K.glow && K.glow.test(name)) && !(K.keepFinish && K.keepFinish.test(name))) {
          // uniform finish over the whole metal body (the photo maps would keep the old colour); normal map kept for the detail
          mt.color.set(finish[0]); mt.metalness = finish[1]; mt.roughness = finish[2]; mt.map = null; mt.metalnessMap = null; mt.roughnessMap = null; mt.needsUpdate = true;
        }
        if (o.shade && K.glow && K.glow.test(name) && !/bulb|flame/i.test(name)) { mt.color.set(o.shade); mt.map = null; }
      }
      if (K.glow && K.glow.test(name) && mt !== o.wood) {
        if (mt === clearGlass()) mt = mt.clone();
        if (!mt.emissive) mt = new THREE.MeshStandardMaterial({ color: mt.color, map: mt.map, transparent: mt.transparent, opacity: mt.opacity, name: name });
        const bulb = K.bulb ? K.bulb.test(name) : /bulb|flame|filament|candle|fire|emis/i.test(name);
        mt.emissive = new THREE.Color(bulb ? 0xffc27a : 0xffd9a8); mt.emissiveMap = mt.map || null;
        mt.userData.base = bulb ? 2.6 : K.opal ? 1.0 : 0.55; mt.emissiveIntensity = mt.userData.base * (o.glow ?? 1);
        if (mt.transparent && !bulb) { mt.opacity = Math.max(mt.opacity, 0.85); mt.depthWrite = true; }   // lit opal / fabric is opaque-ish
        lampMats.push(mt);
      }
      seen.set(m.material, mt); m.material = mt; m.castShadow = !(mt.transparent || mt.emissive && mt.emissiveIntensity > 0.5);
    }
    // the light it throws: one RectAreaLight at the emitter
    const lamps = [];
    if (K.light && o.light !== false) {
      const L = K.light, glowMs = meshes.filter(m => lampMats.includes(m.material)), gb = glowMs.length ? boxOf(glowMs) : b;
      const c = (L.at === 'bottom' ? new THREE.Vector3((b.min.x + b.max.x) / 2, b.min.y + 0.01, (b.min.z + b.max.z) / 2)
        : L.at === 'shadeBottom' || L.at === 'glowPart' ? new THREE.Vector3((gb.min.x + gb.max.x) / 2, gb.min.y + 0.005, (gb.min.z + gb.max.z) / 2)
        : gb.getCenter(new THREE.Vector3()));   // 'glowCentre' / 'centre'
      const sc = o.w || o.h ? s / (K.w ? K.w / size.x : K.h / size.y) : 1;
      const rect = new THREE.RectAreaLight(0xffc98f, L.i * (o.power ?? 1), L.w * sc, L.h * sc);
      rect.position.copy(c);
      if (L.dir === 'down') rect.lookAt(c.x, c.y - 1, c.z); else if (L.dir === 'up') rect.lookAt(c.x, c.y + 1, c.z); else rect.lookAt(c.x, c.y, c.z + 1);
      if (K.mount === 'wall' && L.dir === 'front') rect.position.z += 0.02;
      rect.userData.base = rect.intensity; rect.name = 'fixture-light:' + kind;
      flat.add(rect); lamps.push(rect);
    }
    // place: wall plate centre at y, base / ceiling as is
    const holder = new THREE.Group(); holder.add(flat);
    if (K.mount === 'wall' && o.y !== undefined) flat.position.y = o.y;
    holder.name = (src.name || kind);
    return { obj: holder, size: boxOf(meshes).getSize(new THREE.Vector3()), moods: { lamps, lampMats }, name: src.name || kind, kind };
  }
  return { lightFixture, FIXTURE_KINDS, clearGlass };
}
