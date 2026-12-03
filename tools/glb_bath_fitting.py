# Bathroom-fitting extraction (2026-11-12): keep only the named parts of a downloaded fitting GLB, turn it so its FRONT
# (the side that faces the room, away from the wall) is Blender -Y (= three.js +z after export), scale it to metres and
# export it with all transforms baked. lib.model() then re-origins it (floor / back face / centre).
#   Blender -b --factory-startup --python tools/glb_bath_fitting.py -- src.glb out.glb --front -y|+y|+x|-x
#       [--keep REGEX] [--drop REGEX] [--scale S]
# --keep / --drop match object OR material names (case-insensitive). Prints the final bounds (metres, Blender axes).
import bpy, sys, re, math, mathutils
a = sys.argv[sys.argv.index('--') + 1:]
src, out = a[0], a[1]
opt = {k.lstrip('-'): v for k, v in zip(a[2::2], a[3::2])}
front, keep, drop, scale = opt.get('front', '-y'), opt.get('keep'), opt.get('drop'), float(opt.get('scale', 1))
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=src)
def label(o):
    return o.name + ' ' + ' '.join(s.material.name for s in o.material_slots if s.material)
for o in list(bpy.context.scene.objects):
    if o.type != 'MESH': continue
    t = label(o)
    if (keep and not re.search(keep, t, re.I)) or (drop and re.search(drop, t, re.I)):
        bpy.data.objects.remove(o, do_unlink=True)
meshes = [o for o in bpy.context.scene.objects if o.type == 'MESH']
# bake world transforms into the mesh data, drop the empties
for o in meshes:
    mw = o.matrix_world.copy(); o.parent = None; o.matrix_world = mw
bpy.ops.object.select_all(action='DESELECT')
for o in meshes: o.select_set(True)
bpy.context.view_layer.objects.active = meshes[0]
bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
for o in list(bpy.context.scene.objects):
    if o.type != 'MESH': bpy.data.objects.remove(o, do_unlink=True)
# rotate about Z so the front points to -Y, then scale
rz = {'-y': 0, '+x': -math.pi / 2, '-x': math.pi / 2, '+y': math.pi}[front]
M = mathutils.Matrix.Rotation(rz, 4, 'Z') @ mathutils.Matrix.Scale(scale, 4)
for o in meshes: o.data.transform(M)
# --wall Y (after the turn): delete faces whose centre lies behind the wall face y = Y (concealed rough-in / thread stubs)
if 'wall' in opt:
    import bmesh
    wy = float(opt['wall'])
    for o in meshes:
        bm = bmesh.new(); bm.from_mesh(o.data)
        bmesh.ops.delete(bm, geom=[f for f in bm.faces if f.calc_center_median().y > wy + 0.001], context='FACES')
        bmesh.ops.delete(bm, geom=[v for v in bm.verts if not v.link_faces], context='VERTS')
        bm.to_mesh(o.data); bm.free()
    for o in [o for o in meshes if not o.data.polygons]: meshes.remove(o); bpy.data.objects.remove(o, do_unlink=True)
pts = [v.co for o in meshes for v in o.data.vertices]
lo = [min(p[i] for p in pts) for i in range(3)]; hi = [max(p[i] for p in pts) for i in range(3)]
print('BOUNDS', ' '.join(f'{x:.4f}..{y:.4f}' for x, y in zip(lo, hi)), 'size', ' '.join(f'{y - x:.4f}' for x, y in zip(lo, hi)), 'tris', sum(sum(len(p.vertices) - 2 for p in o.data.polygons) for o in meshes))
for o in meshes: print('PART', o.name[:70], label(o)[len(o.name):][:60])
bpy.ops.export_scene.gltf(filepath=out, export_format='GLB', export_apply=True)
