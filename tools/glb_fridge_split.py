# Fridge models for the kitchen fridge slot (2026-11-12): split doors / drawers into separate named nodes, square, scale, export GLB.
# usage: Blender -b --factory-startup --python tools/glb_fridge_split.py -- <french|bottomfreezer|sbs|topfreezer|microwave> <src.glb> <out.glb> [height_m] [rest]
import bpy, bmesh, sys, mathutils, math
argv = sys.argv[sys.argv.index('--') + 1:]; kind, src, out = argv[:3]
bpy.ops.wm.read_factory_settings(use_empty=True); bpy.ops.import_scene.gltf(filepath=src)
sc = bpy.context.scene
for o in sc.objects:
    if o.type == 'ARMATURE' and 'rest' in argv: o.data.pose_position = 'REST'
    if o.animation_data and 'rest' in argv: o.animation_data.action = None
bpy.context.view_layer.update()
dg = bpy.context.evaluated_depsgraph_get()
# bake every mesh (modifiers + world transform) into a new plain object
baked = []
for o in [o for o in sc.objects if o.type == 'MESH']:
    e = o.evaluated_get(dg); me = bpy.data.meshes.new_from_object(e, preserve_all_data_layers=True, depsgraph=dg)
    me.transform(o.matrix_world); n = bpy.data.objects.new(o.name + '_b', me); sc.collection.objects.link(n); baked.append((o.name, n))
for o in list(sc.objects):
    if not o.name.endswith('_b'): bpy.data.objects.remove(o, do_unlink=True)
def centroid_bounds(ob):
    vs = [v.co for v in ob.data.vertices]
    lo = mathutils.Vector([min(v[i] for v in vs) for i in range(3)]); hi = mathutils.Vector([max(v[i] for v in vs) for i in range(3)]); return lo, hi
def split_faces(ob, pick):
    """pick(face_centre, face_normal, material_name, face_area, verts) -> part name or None (stay). Returns {name: obj}."""
    res = {}
    me = ob.data; names = {}
    for f in me.polygons:
        mn = ob.material_slots[f.material_index].material.name if ob.material_slots and ob.material_slots[f.material_index].material else ''
        k = pick(f.center.copy(), f.normal.copy(), mn, f.area, [me.vertices[i].co.copy() for i in f.vertices])
        names.setdefault(k, []).append(f.index)
    for k, idx in names.items():
        if k is None: continue
        bm = bmesh.new(); bm.from_mesh(me); bm.faces.ensure_lookup_table(); keep = set(idx)
        bmesh.ops.delete(bm, geom=[f for f in bm.faces if f.index not in keep], context='FACES')
        nm = bpy.data.meshes.new(k); bm.to_mesh(nm); bm.free()
        for m in me.materials: nm.materials.append(m)
        no = bpy.data.objects.new(k, nm); sc.collection.objects.link(no); res[k] = no
    return res
def join(objs, name):
    objs = [o for o in objs if o]
    bpy.ops.object.select_all(action='DESELECT')
    for o in objs: o.select_set(True)
    bpy.context.view_layer.objects.active = objs[0]
    if len(objs) > 1: bpy.ops.object.join()
    o = bpy.context.view_layer.objects.active; o.name = name; o.data.name = name; return o
parts = {}   # name -> list of objects
def add(name, ob): parts.setdefault(name, []).append(ob)
B = dict(baked)
if kind == 'french':      # Jimmy Johansson: one skinned mesh, bones Left_Door / Right_Door / Freezer → split by dominant weight
    ob = B['Object_13']; src_obj = None
    # vertex-group weights survive new_from_object only if the groups were copied → read from the original import again
    bpy.ops.import_scene.gltf(filepath=src)
    orig = [o for o in sc.objects if o.type == 'MESH' and o.name.startswith('Object_13')][0]
    gnames = [g.name for g in orig.vertex_groups]
    dom = []
    for v in orig.data.vertices:
        best = max(v.groups, key=lambda g: g.weight, default=None); dom.append(gnames[best.group] if best else 'Frame_01')
    for o in list(sc.objects):
        if not o.name.endswith('_b'): bpy.data.objects.remove(o, do_unlink=True)
    me = ob.data
    def pick(c, n, mn, a, vs):
        return None
    lab = {'Left_Door_02': 'door_l', 'Right_Door_03': 'door_r', 'Freezer_04': 'drawer'}
    names = {}
    for f in me.polygons:
        gs = [dom[i] for i in f.vertices]; g = max(set(gs), key=gs.count); names.setdefault(lab.get(g, 'body'), []).append(f.index)
    for k, idx in names.items():
        bm = bmesh.new(); bm.from_mesh(me); bm.faces.ensure_lookup_table(); keep = set(idx)
        bmesh.ops.delete(bm, geom=[f for f in bm.faces if f.index not in keep], context='FACES')
        nm = bpy.data.meshes.new(k); bm.to_mesh(nm); bm.free()
        for m in me.materials: nm.materials.append(m)
        no = bpy.data.objects.new(k, nm); sc.collection.objects.link(no); add(k, no)
    add('body', B['Object_14'])
    bpy.data.objects.remove(B['Icosphere'], do_unlink=True); bpy.data.objects.remove(ob, do_unlink=True)
elif kind == 'bottomfreezer':   # patrakeevasveta: keep the closed copy (x < -0.9), doors + handles are separate objects
    for n, o in B.items():
        lo, hi = centroid_bounds(o)
        if hi.x > -0.9: bpy.data.objects.remove(o, do_unlink=True); continue
        if n.startswith('door refrigerator.002') or n.startswith('handle refrigerator.000'): add('door_top', o)
        elif n.startswith('door refrigerator.003') or n.startswith('handle refrigerator.001'): add('door_bottom', o)
        else: add('body', o)
elif kind == 'sbs':   # dylanheyes: merged per material; front = -x; doors = front slabs split at y = 0
    for n, o in B.items():
        r = split_faces(o, lambda c, nn, mn, a, vs: ('door_a' if c.y > 0 else 'door_b') if (mn in ('Plastics', 'Control_Panel', 'Handles') or (max(v.x for v in vs) <= -0.3375 and abs(c.y) > 0.012)) else
                        (None if (mn == 'Fridge' and nn.x < -0.99 and min(v.x for v in vs) > -0.3385 and a > 0.2) else 'body'))
        for k, oo in r.items(): add(k, oo)
        bpy.data.objects.remove(o, do_unlink=True)
elif kind == 'topfreezer':   # Glowbox: polygon soup, front = -y; door faces in front of the body front plane (y < -1.115); freezer above z 5.47
    for n, o in B.items():
        def pk(c, nn, mn, a, vs):
            if c.y < -1.115: return 'door_top' if c.z > 5.47 else 'door_bottom'
            if abs(c.y + 1.111) < 0.004 and a > 1.0: return None      # solid body front plane → removed (interior added in the viewer)
            return 'body'
        r = split_faces(o, pk)
        for k, oo in r.items(): add(k, oo)
        bpy.data.objects.remove(o, do_unlink=True)
elif kind == 'microwave':   # MustafaYerebasmaz "Microwave Oven": door (+ handle) and glass turntable are separate objects; cm units
    for n, o in B.items():
        if n.startswith('defaultMaterial.001') or n.startswith('defaultMaterial.002'): add('door', o)
        elif n.startswith('defaultMaterial_') or n == 'defaultMaterial_b': add('turntable', o)
        else: add('body', o)
objs = {k: join(v, k) for k, v in parts.items()}
# orientation: rotate about z so the front faces -y; frame
rot = {'french': None, 'bottomfreezer': 0, 'sbs': math.pi / 2, 'topfreezer': 0, 'microwave': 0}[kind]
if kind == 'french':
    # doors' centroid vs body centroid tells the front
    dl = centroid_bounds(objs['door_l']); bd = centroid_bounds(objs['body'])
    dc = (dl[0] + dl[1]) / 2; bc = (bd[0] + bd[1]) / 2; d = dc - bc
    rot = -math.pi / 2 if d.x > 0 else math.pi / 2   # front is ±x in the file
    print('FRONTDIR', [round(x, 3) for x in d], 'rot', round(math.degrees(rot), 1))
R = mathutils.Matrix.Rotation(rot, 4, 'Z')
for o in objs.values(): o.data.transform(R)
allv = [v.co for o in objs.values() for v in o.data.vertices]
lo = mathutils.Vector([min(v[i] for v in allv) for i in range(3)]); hi = mathutils.Vector([max(v[i] for v in allv) for i in range(3)])
H = next((float(a) for a in argv[3:] if a.replace('.', '').isdigit()), None)
s = (H / (hi.z - lo.z)) if H else 1.0
T = mathutils.Matrix.Scale(s, 4) @ mathutils.Matrix.Translation(mathutils.Vector((-(lo.x + hi.x) / 2, -(lo.y + hi.y) / 2, -lo.z)))
for o in objs.values(): o.data.transform(T)
if kind in ('french', 'bottomfreezer', 'topfreezer'):
    # outer skin (door / drawer fronts, cabinet sides + top) on its own material 'skin', so a finish can be re-coloured
    # without tinting the liner, bins and handles (same textures as the base material)
    allv = [v.co for o in objs.values() for v in o.data.vertices]
    X0 = min(v.x for v in allv); X1 = max(v.x for v in allv); Z1 = max(v.z for v in allv)
    skins = {}
    for k, o in objs.items():
        me = o.data
        # the part's front plane = the -y facing plane with the largest area (handles stand in front of it)
        planes = {}
        for f in me.polygons:
            if f.normal.y < -0.9: key = round(f.center.y / 0.004); planes[key] = planes.get(key, 0) + f.area
        fy = max(planes, key=planes.get) * 0.004 if planes and k != 'body' else None
        for f in me.polygons:
            base = me.materials[f.material_index]
            if base is None or base.name in ('Glass', 'glass') or base.name.startswith('skin'): continue
            c, n = f.center, f.normal
            if (fy is not None and n.y < -0.9 and abs(c.y - fy) < 0.006) or (abs(n.x) > 0.9 and (c.x < X0 + 0.006 or c.x > X1 - 0.006)) or (n.z > 0.9 and c.z > Z1 - 0.006):
                if base.name not in skins: sk = base.copy(); sk.name = 'skin'; skins[base.name] = sk
                sk = skins[base.name]
                if sk.name not in [m.name for m in me.materials if m]: me.materials.append(sk)
                f.material_index = [m.name if m else '' for m in me.materials].index(sk.name)
        print('SKIN', k, 'front plane', fy)
for k, o in objs.items():
    a, b = centroid_bounds(o); print('PART', k, 'tris', sum(len(p.vertices) - 2 for p in o.data.polygons), 'lo', [round(x, 3) for x in a], 'hi', [round(x, 3) for x in b])
allv = [v.co for o in objs.values() for v in o.data.vertices]
lo = mathutils.Vector([min(v[i] for v in allv) for i in range(3)]); hi = mathutils.Vector([max(v[i] for v in allv) for i in range(3)])
print('SIZE W', round(hi.x - lo.x, 3), 'D', round(hi.y - lo.y, 3), 'H', round(hi.z - lo.z, 3), 'scale', round(s, 4))
bpy.ops.export_scene.gltf(filepath=out, export_format='GLB', use_selection=False)
print('DONE')
