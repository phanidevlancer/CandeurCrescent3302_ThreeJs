#!/usr/bin/env python3
# usage: Blender -b --factory-startup --python tools/glb_bed_fit.py -- src.glb out.glb tools/bed_fit/<name>.json  (master-bed fitting, 2026-11-12)
# Bed processing: bake transforms, unit-scale, rotate head to Blender +y (three -z), fit the MATTRESS to 1829 x 2134,
# optional piecewise z-compression (zcut), decimate named objects, split/rename parts, textures <= 1024, export GLB.
import bpy, sys, json, math, numpy as np, mathutils
argv = sys.argv[sys.argv.index('--') + 1:]; src, out, cfg = argv[0], argv[1], json.loads(open(argv[2]).read())
bpy.ops.wm.read_factory_settings(use_empty=True); bpy.ops.import_scene.gltf(filepath=src)
sc = bpy.context.scene
def meshes(): return [o for o in sc.objects if o.type == 'MESH']
# bake world transforms into mesh data, clear parents
for o in meshes():
    mw = o.matrix_world.copy(); o.parent = None; o.matrix_world = mw
for o in [o for o in sc.objects if o.type != 'MESH']: bpy.data.objects.remove(o)
for o in meshes():
    o.data = o.data.copy() if o.data.users > 1 else o.data
    o.data.transform(o.matrix_world); o.matrix_world = mathutils.Matrix.Identity(4)
U = cfg.get('unit', 1.0); rot = cfg.get('rotz', 0.0)   # degrees about z so the headboard ends at +y
R = mathutils.Matrix.Rotation(math.radians(rot), 4, 'Z') @ mathutils.Matrix.Scale(U, 4)
for o in meshes(): o.data.transform(R)
def P(o):
    n = len(o.data.vertices); a = np.empty(n * 3, dtype=np.float32); o.data.vertices.foreach_get('co', a); return a.reshape(-1, 3)
def setP(o, a): o.data.vertices.foreach_set('co', a.astype(np.float32).ravel()); o.data.update()
# optional loose split of named objects and part renaming by rules
for spec in cfg.get('split', []):
    for o in [o for o in meshes() if o.name.startswith(spec)]:
        bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.context.view_layer.objects.active = o
        bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.mesh.separate(type='LOOSE'); bpy.ops.object.mode_set(mode='OBJECT')
# piecewise z map: z' = z*k below zc ; z - zc*(1-k) above  (lowers a too-tall base)
zc = cfg.get('zcut')
if zc:
    k = cfg['zk']; z0 = min(P(o)[:, 2].min() for o in meshes())
    for o in meshes():
        a = P(o); z = a[:, 2] - z0; a[:, 2] = z0 + np.where(z < zc, z * k, z - zc * (1 - k)); setP(o, a)
# group parts into named objects: rules [name, {"box":[x0,x1,y0,y1,z0,z1]} or {"prefix": ...}] (bbox fully inside box)
def bb(o): a = P(o); return a.min(0), a.max(0)
groups = {}
for name, rule in cfg.get('groups', []):
    for o in meshes():
        if o.get('_g'): continue
        lo, hi = bb(o); ok = True
        if 'prefix' in rule: ok = o.name.startswith(rule['prefix'])
        if ok and 'box' in rule:
            x0, x1, y0, y1, z0, z1 = rule['box']; ok = lo[0] >= x0 and hi[0] <= x1 and lo[1] >= y0 and hi[1] <= y1 and lo[2] >= z0 and hi[2] <= z1
        if ok and 'thin' in rule: ok = (hi - lo).min() <= rule['thin']
        if ok: o['_g'] = name; groups.setdefault(name, []).append(o)
for name, obs in groups.items():
    bpy.ops.object.select_all(action='DESELECT')
    for o in obs: o.select_set(True)
    bpy.context.view_layer.objects.active = obs[0]
    if len(obs) > 1: bpy.ops.object.join()
    j = bpy.context.view_layer.objects.active; j.name = name; j.data.name = name
    if name in cfg.get('newmat', {}):
        m = bpy.data.materials.new(cfg['newmat'][name]); m.use_nodes = True
        m.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value = (0.5, 0.5, 0.5, 1)
        j.data.materials.clear(); j.data.materials.append(m)
# rejoin leftover split pieces per original material (keeps the node count small)
rest = {}
for o in meshes():
    if o.get('_g') or o.name in groups: continue
    rest.setdefault(o.active_material.name if o.active_material else '-', []).append(o)
for mname, obs in rest.items():
    bpy.ops.object.select_all(action='DESELECT')
    for o in obs: o.select_set(True)
    bpy.context.view_layer.objects.active = obs[0]
    if len(obs) > 1: bpy.ops.object.join()
    bpy.context.view_layer.objects.active.name = cfg.get('restnames', {}).get(mname, 'part_' + mname)
# mattress box (after rotation, metres): either from a named object or explicit [x0,x1,y0,y1,ztop]
if 'mattress_obj' in cfg:
    lo, hi = bb(sc.objects[cfg['mattress_obj']]); mb = [lo[0], hi[0], lo[1], hi[1], hi[2]]
else: mb = cfg['mattress']
W, L = mb[1] - mb[0], mb[3] - mb[2]; sx, sy = 1.829 / W, 2.134 / L; sz = cfg.get('sz', (sx + sy) / 2)
allp = np.concatenate([P(o) for o in meshes()]); zmin = allp[:, 2].min(); cx = (mb[0] + mb[1]) / 2; ymax = allp[:, 1].max()
for o in meshes():
    a = P(o); a[:, 0] = (a[:, 0] - cx) * sx; a[:, 1] = (a[:, 1] - ymax) * sy; a[:, 2] = (a[:, 2] - zmin) * sz; setP(o, a)
top = (mb[4] - zmin) * sz
# optional side clamp: squeeze the part of draped bedding that hangs past the mattress sides (top surface untouched)
cl = cfg.get('clampx')
if cl:
    hw = 1.829 / 2
    for o in [o for o in meshes() if o.name in cl['names']]:
        a = P(o); ax = np.abs(a[:, 0]); over = ax > hw; a[over, 0] = np.sign(a[over, 0]) * (hw + (ax[over] - hw) * cl['f']); setP(o, a)
# optional bend: pull the ends of named objects forward (-y) on a parabola -> curved / wrap headboard
for bn in cfg.get('bend', []):
    o = sc.objects[bn['obj']]; a = P(o); hw = np.abs(a[:, 0]).max(); a[:, 1] -= bn['depth'] * (a[:, 0] / hw) ** 2; setP(o, a)
# decimate
for pre, ratio in cfg.get('decimate', {}).items():
    for o in [o for o in meshes() if o.name.startswith(pre)]:
        m = o.modifiers.new('dec', 'DECIMATE'); m.ratio = ratio; bpy.context.view_layer.objects.active = o
        bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.ops.object.modifier_apply(modifier='dec')
for img in bpy.data.images:
    if img.size[0] > 1024 or img.size[1] > 1024:
        f = 1024 / max(img.size); img.scale(max(1, int(img.size[0] * f)), max(1, int(img.size[1] * f)))
allp = np.concatenate([P(o) for o in meshes()])
tris = sum(sum(len(p.vertices) - 2 for p in o.data.polygons) for o in meshes())
print('SCALE', round(sx, 4), round(sy, 4), round(sz, 4), 'axis diff %.1f%%' % (100 * (max(sx, sy, sz) / min(sx, sy, sz) - 1)))
print('MATTRESS W %.4f L %.4f top %.3f' % (W * sx, L * sy, top))
print('OUTSIDE', np.round(np.ptp(allp, 0), 3), 'TRIS', tris)
for o in meshes(): lo, hi = bb(o); print('NODE', o.name, len(o.data.polygons), np.round(lo, 3), np.round(hi, 3))
bpy.ops.export_scene.gltf(filepath=out, export_format='GLB', export_image_format='JPEG', export_jpeg_quality=88, export_extras=True)
print('DONE')
