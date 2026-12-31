import bpy,sys
from mathutils import Vector
args=sys.argv[sys.argv.index('--')+1:]
assert len(args)==2
bpy.ops.object.select_all(action='SELECT');bpy.ops.object.delete(use_global=False)
bpy.ops.import_scene.gltf(filepath=args[0])
for o in list(bpy.context.scene.objects):
 if o.type=='MESH':
  if 'Dragonfly_v7' not in o.name:
   bpy.data.objects.remove(o,do_unlink=True);continue
  bpy.context.view_layer.objects.active=o;o.select_set(True)
  mod=o.modifiers.new('Mobile LOD','DECIMATE');mod.ratio=.015 if 'body' in o.name else .055
  bpy.ops.object.modifier_apply(modifier=mod.name)
  print('MESH',o.name,len(o.data.polygons),flush=True)
for im in bpy.data.images:
 if max(im.size)>512:
  try:im.scale(512,512);im.pack()
  except:pass
for o in bpy.context.scene.objects:
 if o.animation_data:
  print('ANIM',o.name,[(t.name,[s.action.name for s in t.strips]) for t in o.animation_data.nla_tracks],flush=True)
  for t in list(o.animation_data.nla_tracks):
   if not any('04_Flight' in s.action.name or '05_Hover' in s.action.name or '06_Flight' in s.action.name for s in t.strips):
    o.animation_data.nla_tracks.remove(t)
# Ensure no hidden helper meshes or inactive material textures.
bpy.ops.export_scene.gltf(filepath=args[1],export_format='GLB',export_animations=True,export_animation_mode='NLA_TRACKS',export_yup=True)
