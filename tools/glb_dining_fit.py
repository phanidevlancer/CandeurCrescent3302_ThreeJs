#!/usr/bin/env python3
# usage: Blender -b --factory-startup --python tools/glb_dining_fit.py -- src.glb out.glb cfg.json
# Dining-set intake (2026-11-12, owner: "10 different dining table options"). Takes ONE piece (table or chair) out of a
# Sketchfab download and writes it at real size, front facing Blender -y (= three +z, manifest front '+z'), centred on x/y,
# base on z 0. cfg keys (all optional):
#   unit      scale applied first (cm files 0.01, inch 0.0254 …)
#   keep      regex of object names to keep (others deleted)
#   loose     true → separate loose parts before 'region' / 'drop'
#   region    [x0,x1,y0,y1,z0,z1] (after unit) keep loose parts whose bbox CENTRE is inside
#   maxext    drop loose parts longer than this in x or y (table rails caught in a chair's region)
#   drop      list of boxes (same frame as region): loose parts whose centre is inside are removed
#   rotz      degrees about z (after region) so the front faces -y
#   stretch   {"x": [core, total], "y": …, "z": …}: piecewise stretch — vertices within ±core of the centre scale linearly,
#             the rest shift, so legs / frames keep their thickness while the piece reaches `total` along that axis
#   fit       [w, d, h] non-uniform scale to exactly these extents (x, y, z metres)   | fit_h: h → uniform to height h
#   decimate  ratio (collapse) for heavy non-scan meshes
#   colors    {material name regex: [r, g, b, roughness]} → plain base colour (texture dropped)
#   texmax    max texture size (default 1024)
import bpy, sys, json, re, math, numpy as np, mathutils
argv = sys.argv[sys.argv.index('--') + 1:]; src, out, cfg = argv[0], argv[1], json.loads(open(argv[2]).read())
bpy.ops.wm.read_factory_settings(use_empty=True); bpy.ops.import_scene.gltf(filepath=src)
sc = bpy.context.scene
def meshes(): return [o for o in sc.objects if o.type == 'MESH']
for o in meshes():
    mw = o.matrix_world.copy(); o.parent = None; o.matrix_world = mw
for o in [o for o in sc.objects if o.type != 'MESH']: bpy.data.objects.remove(o)
for o in meshes():
    if o.data.users > 1: o.data = o.data.copy()
    o.data.transform(o.matrix_world); o.matrix_world = mathutils.Matrix.Identity(4)
if cfg.get('keep'):
    for o in meshes():
        if not re.search(cfg['keep'], o.name): bpy.data.objects.remove(o)
U = cfg.get('unit', 1.0)
for o in meshes(): o.data.transform(mathutils.Matrix.Scale(U, 4))
def P(o):
    n = len(o.data.vertices); a = np.empty(n * 3, dtype=np.float32); o.data.vertices.foreach_get('co', a); return a.reshape(-1, 3)
def setP(o, a): o.data.vertices.foreach_set('co', a.astype(np.float32).ravel()); o.data.update()
if cfg.get('loose'):
    for o in meshes():
        bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.context.view_layer.objects.active = o
        bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.mesh.separate(type='LOOSE'); bpy.ops.object.mode_set(mode='OBJECT')
if cfg.get('region'):
    regs = cfg['region'] if isinstance(cfg['region'][0], list) else [cfg['region']]   # one box or a list of boxes (union)
    for o in meshes():
        a = P(o); c = (a.min(0) + a.max(0)) / 2
        e = a.max(0) - a.min(0)
        if not any(r[0] <= c[0] <= r[1] and r[2] <= c[1] <= r[3] and r[4] <= c[2] <= r[5] for r in regs) or \
                (cfg.get('maxext') and max(e[0], e[1]) > cfg['maxext']) or \
                any(r[0] <= c[0] <= r[1] and r[2] <= c[1] <= r[3] and r[4] <= c[2] <= r[5] for r in cfg.get('drop', [])): bpy.data.objects.remove(o)   # maxext: drop long parts (table rails) from a chair
if cfg.get('square'):
    # yaw (0.5° steps) that minimises the footprint of the parts BELOW `square` metres-in-units height (legs / base)
    allp = np.concatenate([P(o) for o in meshes()]); lo = allp[allp[:, 2] < allp[:, 2].min() + cfg['square'] * (allp[:, 2].max() - allp[:, 2].min())][:, :2]
    best = min(((np.ptp(lo @ np.array([[math.cos(t), math.sin(t)], [-math.sin(t), math.cos(t)]]), 0).prod(), t) for t in np.radians(np.arange(0, 90, 0.5))))
    print('SQUARE yaw %.1f deg' % math.degrees(best[1]))
    R = mathutils.Matrix.Rotation(best[1], 4, 'Z')
    for o in meshes(): o.data.transform(R)
if cfg.get('rotz'):
    R = mathutils.Matrix.Rotation(math.radians(cfg['rotz']), 4, 'Z')
    for o in meshes(): o.data.transform(R)
def bounds():
    allp = np.concatenate([P(o) for o in meshes()]); return allp.min(0), allp.max(0)
mn, mx = bounds(); ctr = (mn + mx) / 2; ctr[2] = mn[2]
for o in meshes(): setP(o, P(o) - ctr)
for ax, (core, total) in (cfg.get('stretch') or {}).items():
    i = 'xyz'.index(ax); mn, mx = bounds(); half = (mx[i] - mn[i]) / 2; extra = (total - 2 * half) / 2
    mid = 0 if i < 2 else (mn[i] + mx[i]) / 2
    for o in meshes():
        a = P(o); d = a[:, i] - mid
        a[:, i] = mid + np.where(np.abs(d) <= core, d * (core + extra) / core, d + np.sign(d) * extra); setP(o, a)
mn, mx = bounds(); ext = mx - mn
if cfg.get('fit'):
    k = np.array(cfg['fit']) / ext
elif cfg.get('fit_h'):
    k = np.full(3, cfg['fit_h'] / ext[2])
else:
    k = np.ones(3)
for o in meshes():
    a = P(o) * k; setP(o, a)
mn, mx = bounds(); ctr = (mn + mx) / 2; ctr[2] = mn[2]
for o in meshes(): setP(o, P(o) - ctr)
if cfg.get('decimate'):
    for o in meshes():
        md = o.modifiers.new('dec', 'DECIMATE'); md.ratio = cfg['decimate']
        bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.context.view_layer.objects.active = o
        bpy.ops.object.modifier_apply(modifier='dec')
for rx, col in (cfg.get('colors') or {}).items():
    for m in bpy.data.materials:
        if not re.search(rx, m.name) or not m.use_nodes: continue
        bsdf = next((n for n in m.node_tree.nodes if n.type == 'BSDF_PRINCIPLED'), None)
        if not bsdf: continue
        for inp in ('Base Color', 'Roughness'):
            for l in list(bsdf.inputs[inp].links): m.node_tree.links.remove(l)
        bsdf.inputs['Base Color'].default_value = (*col[:3], 1); bsdf.inputs['Roughness'].default_value = col[3] if len(col) > 3 else 0.6
        if len(col) > 4: bsdf.inputs['Metallic'].default_value = col[4]
        for l in list(bsdf.inputs['Alpha'].links): m.node_tree.links.remove(l)
        bsdf.inputs['Alpha'].default_value = 1.0
        if hasattr(m, 'surface_render_method'): m.surface_render_method = 'DITHERED'
        if hasattr(m, 'blend_method'): m.blend_method = 'OPAQUE'
TM = cfg.get('texmax', 1024)
for im in bpy.data.images:
    if im.size[0] > TM or im.size[1] > TM:
        s = TM / max(im.size); im.scale(max(1, int(im.size[0] * s)), max(1, int(im.size[1] * s)))
mn, mx = bounds(); tris = sum(sum(len(p.vertices) - 2 for p in o.data.polygons) for o in meshes())
print('RESULT size %.3f x %.3f x %.3f  tris %d  objects %d' % (*(mx - mn), tris, len(meshes())))
allp = np.concatenate([P(o) for o in meshes()]); top = allp[allp[:, 2] > mn[2] + 0.8 * (mx[2] - mn[2])]
print('TOP20 centroid x %.3f y %.3f (chair: the back is on this side; front must be -y)' % tuple(top[:, :2].mean(0)))
for o in meshes():
    a = P(o); print('  PART %-30s %s %s' % (o.name[:30], np.round(a.min(0), 3), np.round(a.max(0), 3)))
bpy.ops.object.select_all(action='SELECT')
bpy.ops.export_scene.gltf(filepath=out, export_format='GLB', use_selection=True, export_image_format='JPEG' if cfg.get('jpeg') else 'AUTO')
