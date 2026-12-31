import bpy,math,sys
from mathutils import Vector,Matrix
args=sys.argv[sys.argv.index('--')+1:] if '--' in sys.argv else []
assert len(args)==2, 'blender -b --python tools/rig-yaman-snake.py -- SOURCE.glb OUTPUT.glb'
bpy.ops.object.select_all(action='SELECT');bpy.ops.object.delete(use_global=False)
bpy.ops.import_scene.gltf(filepath=args[0])
meshes=[o for o in bpy.context.scene.objects if o.type=='MESH']
for o in meshes:
 bpy.ops.object.select_all(action='DESELECT');bpy.context.view_layer.objects.active=o;o.select_set(True)
 bpy.ops.object.transform_apply(location=True,rotation=True,scale=True)
 # Reduce dense source while retaining skin UVs/materials.
 m=o.modifiers.new('Mobile LOD','DECIMATE');m.ratio=.23;bpy.ops.object.modifier_apply(modifier=m.name)
 print('Mesh',o.name,len(o.data.polygons),flush=True)
for im in bpy.data.images:
 if max(im.size)>512:
  try:im.scale(512,512);im.pack()
  except:pass
N=28
# Rest centerline derived from actual mesh bins; fit independent skin
# segments to an analytic arc-length approximated curve, enabling realistic
# body undulation and physical coiling without a forced translation.
verts=[v.co.copy() for o in meshes for v in o.data.vertices]
z=[]
for i in range(N):
 y=-1+2*i/(N-1);near=[v.z for v in verts if abs(v.y-y)<.042]
 z.append((min(near)+max(near))*.5 if near else .045)
arm=bpy.data.armatures.new('SnakeRig');rig=bpy.data.objects.new('SnakeRig',arm)
bpy.context.collection.objects.link(rig);bpy.context.view_layer.objects.active=rig;rig.select_set(True);bpy.ops.object.mode_set(mode='EDIT')
root=arm.edit_bones.new('Root');root.head=(0,0,0);root.tail=(0,0,.2);root.use_deform=False
names=[]
for i in range(N):
 n=f'Vertebra{i:02d}';b=arm.edit_bones.new(n);y=-1+2*i/(N-1);b.head=(0,y,z[i]);b.tail=(0,y-.075,z[i]);b.parent=root;b.use_connect=False;names.append(n)
bpy.ops.object.mode_set(mode='OBJECT')
for o in meshes:
 o.parent=rig
 for n in names:o.vertex_groups.new(name=n)
 for v in o.data.vertices:
  u=max(0,min(N-1,(v.co.y+1)*.5*(N-1)));i=min(N-2,int(u));t=u-i;s=t*t*(3-2*t);o.vertex_groups[names[i]].add([v.index],1-s,'REPLACE');o.vertex_groups[names[i+1]].add([v.index],s,'REPLACE')
 m=o.modifiers.new('SnakeSkin','ARMATURE');m.object=rig;m.use_vertex_groups=True
for b in rig.pose.bones:b.rotation_mode='QUATERNION'
scene=bpy.context.scene;scene.render.fps=30
rest=[rig.data.bones[n].matrix_local.copy() for n in names]
# In each pose the positions are resampled along a continuous body curve
# at equal rest intervals; head lift, forward strike and constriction are
# explicit clips, not a rigid sliding sculpture.
def path(kind,t,u):
 a=2*math.pi*t
 env=.7+.30*math.sin(math.pi*u)
 if kind=='SnakeBind':
  theta=math.pi*2*(1.34*(1-u))+.11*math.sin(a)
  radius=.20+.018*math.cos(a+u*4)
  return Vector((radius*math.sin(theta),radius*math.cos(theta),.05+.43*(1-u)**1.20))
 if kind=='SnakeWalk' or kind=='SnakeProjectile':
  amp=.126 if kind=='SnakeWalk' else .105
  x=amp*env*math.sin(u*4.7*math.pi-a)
  y=-.94+1.88*u
  h=(.20 if kind=='SnakeWalk' else .04)*max(0,1-u*4.2)**1.45+.010*math.sin(a+u*10)**2
 elif kind=='SnakeAttack':
  intro=math.sin(math.pi*min(1,t/.48))**2 if t<=.48 else 0
  strike=math.exp(-((t-.49)/.102)**2)
  x=.095*env*math.sin(u*3.6*math.pi-a*.40)
  y=-.91+1.82*u-.33*strike*max(0,1-u*2.5)**2+.06*intro*max(0,1-u*3)
  h=(.28+.25*intro-.15*strike)*max(0,1-u*3.6)**1.16
 else:
  x=.10*env*math.sin(u*3.5*math.pi+a*.12)+.02*math.sin(a)*max(0,1-u*3)
  y=-.91+1.82*u
  h=(.34+.035*math.sin(a))*max(0,1-u*3.6)**1.35
 return Vector((x,y,.043+h))
def clip(name,frames):
 anim=rig.animation_data_create();action=bpy.data.actions.new(name);anim.action=action
 for frame in range(0,frames+1,2):
  t=frame/frames;pts=[path(name,t,i/(N-1)) for i in range(N)]
  for i,n in enumerate(names):
   p=pts[i];tan=(pts[max(0,i-1)]-pts[min(N-1,i+1)]).normalized()
   q=Vector((0,-1,0)).rotation_difference(tan);m=Matrix.Translation(p)@q.to_matrix().to_4x4()@rest[i].to_quaternion().to_matrix().to_4x4()
   b=rig.pose.bones[n];b.matrix=m
   b.keyframe_insert('location',frame=frame);b.keyframe_insert('rotation_quaternion',frame=frame)
 for f in action.fcurves:
  for k in f.keyframe_points:k.interpolation='LINEAR'
 track=anim.nla_tracks.new();track.name=name;track.strips.new(name,0,action);track.mute=True;anim.action=None
print('rig ready',flush=True)
for name,frames in [('SnakeIdle',60),('SnakeWalk',36),('SnakeAttack',26),('SnakeBind',60),('SnakeProjectile',28)]:clip(name,frames)
for t in rig.animation_data.nla_tracks:t.mute=False
bpy.ops.export_scene.gltf(filepath=args[1],export_format='GLB',export_animations=True,export_animation_mode='NLA_TRACKS',export_yup=True)
