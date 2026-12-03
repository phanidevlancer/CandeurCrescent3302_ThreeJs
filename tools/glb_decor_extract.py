# Decor prop extraction (2026-11-12, decor library): one small prop out of a downloaded GLB / glTF, at real size, base on the
# floor, centred, front = Blender −Y (= three.js +z), optionally decimated. Run through Blender:
#   Blender -b --factory-startup --python tools/glb_decor_extract.py -- spec.json
# spec.json = [{ "src": "...glb", "out": "...glb", "keep": "<regex of object names>" (default all), "drop": "<regex>",
#   "parts": "all" | "x-" | "x+" | "y-" | "y+" (keep loose parts whose centre is on that side of the bbox middle → one shoe of a pair)
#   | "nothin:<m>" (drop loose parts thinner than m in their smallest bbox side, in source units — e.g. pot legs),
#   "yaw": deg (about Z, applied first), "toe": true (shoes: rotate so the toe points −Y, found from the top-20 % vertices
#   = collar/heel side; "flip": true turns it 180° afterwards when that guess is wrong, e.g. flip-flops), "square": true (yaw that
#   minimises the footprint, for diagonal scans), "size": {"h": m} | {"l": m} (longest horizontal side) | {"w": m} (x) | {"d": m} (y) | {"s": factor},
#   "tris": max triangles (collapse decimate when above), "join": true (default) }]
# Prints the final size (x, y, z) in metres and the triangle count of every output.
import bpy, sys, json, re, math, mathutils

spec = json.load(open(sys.argv[sys.argv.index('--') + 1:][0]))


def bbox(objs):
    # from the vertices (bound_box and matrix_world are stale right after transform_apply until the view layer updates)
    bpy.context.view_layer.update()
    pts = [o.matrix_world @ v.co for o in objs for v in o.data.vertices]
    lo = mathutils.Vector([min(p[i] for p in pts) for i in range(3)]); hi = mathutils.Vector([max(p[i] for p in pts) for i in range(3)])
    return lo, hi


def yaw(ob, a):
    # rotate the mesh data about Z (glTF imports use quaternion rotation mode, so rotation_euler would be ignored)
    ob.data.transform(mathutils.Matrix.Rotation(a, 4, 'Z')); ob.data.update()


def select(objs):
    bpy.ops.object.select_all(action='DESELECT')
    for o in objs: o.select_set(True)
    bpy.context.view_layer.objects.active = objs[0]


for s in spec:
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.gltf(filepath=s['src'])
    keep, drop = re.compile(s.get('keep', '.')), (re.compile(s['drop']) if s.get('drop') else None)
    for o in list(bpy.context.scene.objects):
        if o.type == 'MESH' and (not keep.search(o.name) or (drop and drop.search(o.name))): bpy.data.objects.remove(o, do_unlink=True)
    meshes = [o for o in bpy.context.scene.objects if o.type == 'MESH']
    # bake every transform, drop empties
    for o in meshes:
        select([o]); bpy.ops.object.parent_clear(type='CLEAR_KEEP_TRANSFORM')
    for o in list(bpy.context.scene.objects):
        if o.type != 'MESH': bpy.data.objects.remove(o, do_unlink=True)
    select(meshes); bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
    if len(meshes) > 1: bpy.ops.object.join()
    ob = bpy.context.view_layer.objects.active
    # stray vertices / edges without faces (scans) would inflate the bounding box
    bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.mesh.delete_loose(use_verts=True, use_edges=True, use_faces=False); bpy.ops.object.mode_set(mode='OBJECT')
    parts = s.get('parts', 'all')
    if parts != 'all':
        bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.mesh.separate(type='LOOSE'); bpy.ops.object.mode_set(mode='OBJECT')
        ps = [o for o in bpy.context.scene.objects if o.type == 'MESH']
        lo, hi = bbox(ps); mid = (lo + hi) / 2
        for o in ps:
            a, b = bbox([o]); c = (a + b) / 2
            if parts.startswith('nothin:'): bad = min(b - a) < float(parts.split(':')[1])
            else: ax = 'xyz'.index(parts[0]); bad = (c[ax] > mid[ax]) if parts[1] == '-' else (c[ax] < mid[ax])
            if bad: bpy.data.objects.remove(o, do_unlink=True)
        ps = [o for o in bpy.context.scene.objects if o.type == 'MESH']; select(ps)
        if len(ps) > 1: bpy.ops.object.join()
        ob = bpy.context.view_layer.objects.active
    if s.get('yaw'):
        yaw(ob, math.radians(s['yaw']))
    if s.get('square'):
        # yaw (0.5° steps) that minimises the footprint → long side on an axis (diagonal shoes / scans)
        vs = [v.co.copy() for v in ob.data.vertices][::max(1, len(ob.data.vertices) // 4000)]
        def area(a):
            c, sn = math.cos(a), math.sin(a); xs = [c * v.x - sn * v.y for v in vs]; ys = [sn * v.x + c * v.y for v in vs]
            return (max(xs) - min(xs)) * (max(ys) - min(ys))
        best = min((area(math.radians(t / 2)), t / 2) for t in range(0, 360))[1]
        yaw(ob, math.radians(best))
    if s.get('toe'):
        # long horizontal axis → along Y; the top 20 % of vertices (collar / heel counter) must sit at +Y, so the toe points −Y
        lo, hi = bbox([ob]); d = hi - lo
        if d.x > d.y:
            yaw(ob, math.pi / 2); lo, hi = bbox([ob])
        bpy.context.view_layer.update(); vs = [ob.matrix_world @ v.co for v in ob.data.vertices]; zc = lo.z + 0.8 * (hi.z - lo.z); top = [v for v in vs if v.z >= zc]
        ty = sum(v.y for v in top) / len(top)
        if ty < (lo.y + hi.y) / 2:
            yaw(ob, math.pi)
    if s.get('flip'):
        yaw(ob, math.pi)
    lo, hi = bbox([ob]); d = hi - lo; z = s.get('size', {})
    k = z['h'] / d.z if 'h' in z else z['l'] / max(d.x, d.y) if 'l' in z else z['w'] / d.x if 'w' in z else z['d'] / d.y if 'd' in z else z.get('s', 1.0)
    ob.scale = (k, k, k); select([ob]); bpy.ops.object.transform_apply(scale=True)
    lo, hi = bbox([ob])
    for v in ob.data.vertices: v.co -= mathutils.Vector(((lo.x + hi.x) / 2, (lo.y + hi.y) / 2, lo.z))
    tris = sum(len(p.vertices) - 2 for p in ob.data.polygons)
    if s.get('tris') and tris > s['tris']:
        m = ob.modifiers.new('dec', 'DECIMATE'); m.decimate_type = 'COLLAPSE'; m.ratio = s['tris'] / tris; m.use_collapse_triangulate = True
        select([ob]); bpy.ops.object.modifier_apply(modifier='dec')
    ob.name = s.get('name', 'prop')
    lo, hi = bbox([ob]); tris = sum(len(p.vertices) - 2 for p in ob.data.polygons)
    select([ob])
    bpy.ops.export_scene.gltf(filepath=s['out'], export_format='GLB', use_selection=True, export_image_format='AUTO', export_yup=True)
    print('OUT', s['out'].split('/')[-1], 'size', [round(v, 3) for v in (hi - lo)], 'tris', tris)
