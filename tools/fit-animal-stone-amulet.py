import bpy,sys,math,bmesh
from mathutils import Vector
args=sys.argv[sys.argv.index('--')+1:];assert len(args)==3
bpy.ops.object.select_all(action='SELECT');bpy.ops.object.delete(use_global=False)
bpy.ops.import_scene.gltf(filepath=args[0]);stone=[o for o in bpy.context.scene.objects if o.type=='MESH'][0]
bpy.context.view_layer.objects.active=stone;stone.select_set(True);bpy.ops.object.transform_apply(location=True,rotation=True,scale=True)
# Blender Z faces upward; stone center and real volume preserve source shape.
vs=[v.co.copy() for v in stone.data.vertices];lo=Vector(tuple(min(v[i] for v in vs) for i in range(3)));hi=Vector(tuple(max(v[i] for v in vs) for i in range(3)));ctr=(hi+lo)/2
for v in stone.data.vertices:
 v.co-=ctr;v.co*=.086/max(hi.x-lo.x,hi.y-lo.y);v.co.z*=1.48
stone.name='Stone_Quaternius'
# Retain original medallion face, ruby/emerald and inner gold ring. Remove
# chain by clipping outside the radius of the original pendant.
bpy.ops.object.select_all(action='DESELECT');before=set(bpy.context.scene.objects)
bpy.ops.import_scene.gltf(filepath=args[1]);gold=[o for o in bpy.context.scene.objects if o not in before and o.type=='MESH'][0]
bpy.context.view_layer.objects.active=gold;gold.select_set(True);bpy.ops.object.transform_apply(location=True,rotation=True,scale=True)
bm=bmesh.new();bm.from_mesh(gold.data);bmesh.ops.delete(bm,geom=[v for v in bm.verts if math.hypot(v.co.x,v.co.y)>.039],context='VERTS');bm.to_mesh(gold.data);bm.free()
for v in gold.data.vertices:
 v.co.x*=.83;v.co.y*=.83;v.co.z=.019+v.co.z*.65
gold.name='Vinish_Engraved_Medallion';mod=gold.modifiers.new('Medallion mobile','DECIMATE');mod.ratio=.28;bpy.ops.object.modifier_apply(modifier=mod.name)
for im in bpy.data.images:
 if max(im.size)>256:
  try:im.scale(256,256);im.pack()
  except:pass
# Export only the two combined meshes, in their original coordinate frame.
print('triangles',len(stone.data.polygons),len(gold.data.polygons),flush=True)
bpy.ops.export_scene.gltf(filepath=args[2],export_format='GLB',export_yup=True,export_animations=False)
