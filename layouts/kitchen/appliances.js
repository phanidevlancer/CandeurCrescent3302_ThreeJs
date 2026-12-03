// Kitchen counter appliances that open (owner 2026-11-12: "microwave, mixer grinder — choose better ones, which open").
// Microwave: "Microwave Oven" by MustafaYerebasmaz (Sketchfab, CC BY 4.0), stainless + black glass, real size 549 × 342 × 488;
// tools/glb_fridge_split.py microwave splits it into body (+ glass turntable) and door (+ handle). The door is a cab mover hinged
// on its left edge (seen from the front) and opens 90° (the hinge side is 72 mm from the south wall — more would hit it).
// A built cavity (enamel liner, glass turntable, lamp) stands behind the door.
// Mixer grinder: the owners' own model (lib.mixerGrinder, "Mixer grinder machine from India" by ASHISH) — no better Indian
// mixer grinder exists on Sketchfab under CC BY / CC0 (searched 2026-11-12). Its main jar's lid is split off at runtime and
// lifts 80 mm as a slide mover.
import * as THREE from 'three';

export function microwaveModel(ctx) {
  const lib = ctx.lib, M = lib.mat, box = lib.box;
  const m = lib.model('microwave_steel_mustafa'); if (!m) return null;
  const h = m.obj; h.updateMatrixWorld(true);
  const door = h.getObjectByName('door'), body = h.getObjectByName('body');
  if (!door || !body) return m;
  const db = new THREE.Box3().setFromObject(door), W = m.size.x, H = m.size.y, D = m.size.z;
  // door front face at the hinge edge (handle is at the other edge)
  let zf = -Infinity; const p = new THREE.Vector3();
  door.traverse(c => { if (!c.isMesh) return; const a = c.geometry.attributes.position; c.updateWorldMatrix(true, false);
    for (let i = 0; i < a.count; i++) { p.fromBufferAttribute(a, i).applyMatrix4(c.matrixWorld); if (p.x < db.min.x + 0.03 && p.z > zf) zf = p.z; } });
  const spec = { id: 'mw1', type: 'cab', hinge: [db.min.x, 0, zf - 0.01], a1: -Math.PI / 2, label: 'microwave door', fitted: true };
  door.traverse(c => { if (c.isMesh) c.userData.moverSpec = spec; });
  const root = new THREE.Group(); root.add(h);
  // cavity behind the door (enamel liner, glass turntable on its roller ring, lamp), inside the body shell
  const cx0 = db.min.x + 0.025, cx1 = db.max.x - 0.03, cy0 = db.min.y + 0.03, cy1 = db.max.y - 0.035, cz0 = 0.06, cz1 = db.min.z - 0.004;
  const LIN = () => M('__mw_enamel', 0xd9d6cf), cw = cx1 - cx0, ch = cy1 - cy0, cd = cz1 - cz0, cxc = (cx0 + cx1) / 2;
  root.add(box(cw, ch, 0.004, LIN, cxc, cy0, cz0)); root.add(box(cw, 0.004, cd, LIN, cxc, cy0, cz0)); root.add(box(cw, 0.004, cd, LIN, cxc, cy1 - 0.004, cz0));
  root.add(box(0.004, ch, cd, LIN, cx0 + 0.002, cy0, cz0)); root.add(box(0.004, ch, cd, LIN, cx1 - 0.002, cy0, cz0));
  // front frame closing the gap between the shell and the cavity (dark, like the door seal)
  const RIM = () => M('__mw_rim', 0x2a2b2d);
  root.add(box(cw + 0.02, 0.012, 0.006, RIM, cxc, cy0 - 0.012, cz1 - 0.006)); root.add(box(cw + 0.02, 0.012, 0.006, RIM, cxc, cy1, cz1 - 0.006));
  const r = Math.min(cw, cd) * 0.44;
  const plate = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 0.006, 40), new THREE.MeshPhysicalMaterial({ color: 0xe8f2f2, transparent: true, opacity: 0.45, roughness: 0.05, name: '__mw_turntable', depthWrite: false }));
  plate.position.set(cxc, cy0 + 0.018, cz0 + cd / 2); root.add(plate);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(r * 0.6, 0.004, 6, 32), M('__mw_roller', 0x3a3a3a)); ring.rotation.x = Math.PI / 2; ring.position.set(cxc, cy0 + 0.01, cz0 + cd / 2); root.add(ring);
  root.add(box(0.05, 0.03, 0.004, lib.led(0xfff1d6, 1.6), cx1 - 0.05, cy1 - 0.06, cz0 + 0.002));   // lamp behind its grille (emissive only)
  return { obj: root, size: m.size, name: m.name, W, H, D };
}

// owners' mixer grinder with its main jar lid as a lift-off mover (lid = the jar faces above the rim, 153 mm over the jar base)
export function mixerWithLid(ctx) {
  const t = ctx.lib.mixerGrinder(); if (!t) return null;
  const h = t.obj; h.updateMatrixWorld(true);
  const jar = h.getObjectByName('part032_low') || h.getObjectByName('part.032_low'); if (!jar) return t;
  const mesh = []; jar.traverse(c => { if (c.isMesh) mesh.push(c); });
  const jb = new THREE.Box3().setFromObject(jar), cut = jb.min.y + 0.1525;
  for (const c of mesh) {
    c.updateWorldMatrix(true, false);
    const g = c.geometry, pos = g.attributes.position, idx = g.index ? g.index.array : [...Array(pos.count).keys()], keep = [], lid = [], v = new THREE.Vector3();
    for (let i = 0; i < idx.length; i += 3) {
      let low = Infinity; for (let k = 0; k < 3; k++) { v.fromBufferAttribute(pos, idx[i + k]).applyMatrix4(c.matrixWorld); low = Math.min(low, v.y); }
      (low >= cut - 0.0005 ? lid : keep).push(idx[i], idx[i + 1], idx[i + 2]);
    }
    if (!lid.length) continue;
    const gk = g.clone(); gk.setIndex(keep); const gl = g.clone(); gl.setIndex(lid);
    c.geometry = gk;
    const lm = new THREE.Mesh(gl, c.material); lm.name = 'mixer_jar_lid'; lm.position.copy(c.position); lm.quaternion.copy(c.quaternion); lm.scale.copy(c.scale);
    lm.userData.moverSpec = { id: 'lid1', type: 'slide', slide: [0, 0.08, 0], label: 'mixer jar lid', fitted: true };
    c.parent.add(lm);
  }
  return t;
}
