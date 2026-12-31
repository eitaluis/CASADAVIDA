import bpy,math
from mathutils import Vector
from pathlib import Path
import sys
args=sys.argv[sys.argv.index('--')+1:]
assert len(args)==2, 'blender --background --python tools/rig-mint-crocodile.py -- SOURCE.glb OUTPUT.glb'
out=args[1]
bpy.ops.object.select_all(action='SELECT');bpy.ops.object.delete(use_global=False)
bpy.ops.import_scene.gltf(filepath=args[0])
o=[o for o in bpy.context.scene.objects if o.type=='MESH'][0]
bpy.context.view_layer.objects.active=o;o.select_set(True)
bpy.ops.object.transform_apply(location=True,rotation=True,scale=True)
# retain the authentic CC0 color and silhouette, simplify topology before skin weights.
mod=o.modifiers.new('Mobile faces','DECIMATE');mod.ratio=.47;bpy.ops.object.modifier_apply(modifier=mod.name)
print('mesh polygons',len(o.data.polygons))
for im in bpy.data.images:
 if im.size[0]>512:
  try:im.scale(512,512);im.pack()
  except:pass
a=bpy.data.armatures.new('CrocodileRig');rig=bpy.data.objects.new('CrocodileRig',a);bpy.context.collection.objects.link(rig);bpy.context.view_layer.objects.active=rig;rig.select_set(True)
bpy.ops.object.mode_set(mode='EDIT')
def bone(n,h,t,parent=None):
 b=a.edit_bones.new(n);b.head=h;b.tail=t
 if parent:b.parent=a.edit_bones[parent]
 return b
bone('root',(.08,-.06,-.05),(.08,-.31,-.05))
bone('spine',(.08,-.12,.025),(.08,-.52,.065),'root')
bone('head',(.08,-.51,.075),(.08,-.94,.12),'spine')
bone('jaw',(.08,-.57,.08),(.08,-.91,.02),'head')
bone('tail0',(.08,.25,.06),(.06,.51,.055),'root')
bone('tail1',(.06,.51,.055),(-.06,.68,.045),'tail0')
bone('tail2',(-.06,.68,.045),(-.32,.83,.04),'tail1')
bone('tail3',(-.32,.83,.04),(-.67,.90,.035),'tail2')
for side,sgn in [('L',1),('R',-1)]:
 for n,y,footY in [('front',-.43,-.61),('hind',.25,.40)]:
  base=(.08+sgn*.22,y,.04);joint=(.08+sgn*.42,y+(.015 if n=='front' else .04),-.10);foot=(.08+sgn*(.61 if n=='front' else .48),footY,-.25)
  bone(n+side,base,joint,'spine' if n=='front' else 'root');bone(n+side+'Foot',joint,foot,n+side)
bpy.ops.object.mode_set(mode='OBJECT');o.parent=rig
arm=o.modifiers.new('Skin','ARMATURE');arm.object=rig
groups={b.name:o.vertex_groups.new(name=b.name) for b in a.bones}
def lerp(x,a,b):return max(0,min(1,(x-a)/(b-a)))
def setweight(v,w):
 total=sum(max(0,x) for x in w.values())
 for n,x in w.items():
  if x>1e-5:groups[n].add([v.index],x/total,'REPLACE')
for v in o.data.vertices:
 x,y,z=v.co;rx=x-.08;side='L' if rx>=0 else 'R';r=abs(rx)
 if y>.40:
  tail=lerp(y,.39,.53)
  # curved tail has meaningful spatial progression as x turns left.
  q=lerp(y,.49,.65);q2=lerp(-x,.05,.32)*lerp(y,.63,.79);q3=lerp(-x,.30,.60)*lerp(y,.76,.88)
  setweight(v,{'root':1-tail,'tail0':tail*(1-q),'tail1':tail*q*(1-q2),'tail2':tail*q*q2*(1-q3),'tail3':tail*q*q2*q3});continue
 if y<-.50 and r<.27:
  h=lerp(-y,.48,.70);jaw=lerp(-y,.62,.80)*(1-lerp(z,.025,.10))
  setweight(v,{'head':h*(1-jaw),'jaw':h*jaw,'spine':1-h});continue
 if r>.225 and (abs(y+.46)<.25 or abs(y-.27)<.21):
  n='front' if abs(y+.46)<abs(y-.27) else 'hind';w=lerp(r,.21,.40)*(.92+.08*(1-lerp(z,-.08,.17)));feet=lerp(r,.39,.57)
  setweight(v,{('spine' if n=='front' else 'root'):1-w,n+side:w*(1-feet),n+side+'Foot':w*feet});continue
 spine=lerp(-y,-.02,.49);setweight(v,{'spine':spine,'root':1-spine})
for pb in rig.pose.bones:pb.rotation_mode='XYZ'
def action(name,frames,pose):
 act=bpy.data.actions.new(name);rig.animation_data_create();rig.animation_data.action=act
 for frame,t in frames:
  for pb in rig.pose.bones:pb.rotation_euler=(0,0,0);pb.location=(0,0,0)
  pose(t)
  for pb in rig.pose.bones:
   pb.keyframe_insert(data_path='rotation_euler',frame=frame);pb.keyframe_insert(data_path='location',frame=frame)
 act.use_fake_user=True
 return act
def wave(t):
 for i in range(4):rig.pose.bones['tail'+str(i)].rotation_euler.z=.17*math.sin(t*math.tau-i*.58)
def idle(t):
 wave(t)
 rig.pose.bones['jaw'].rotation_euler.x=-.23+.04*math.sin(t*math.tau)
 rig.pose.bones['spine'].rotation_euler.x=.018*math.sin(t*math.tau)
def walk(t):
 wave(t)
 for n,k in [('frontL',0),('frontR',math.pi),('hindL',math.pi),('hindR',0)]:
  v=math.sin(t*math.tau+k);rig.pose.bones[n].rotation_euler.z=.22*v;rig.pose.bones[n].rotation_euler.x=.12*max(0,v)
  rig.pose.bones[n+'Foot'].rotation_euler.z=-.16*v;rig.pose.bones[n+'Foot'].rotation_euler.x=-.12*max(0,v)
 rig.pose.bones['jaw'].rotation_euler.x=-.20+.05*math.sin(t*math.tau)
 rig.pose.bones['spine'].rotation_euler.z=.045*math.sin(t*math.tau)
def attack(t):
 wave(t*.55);u=lambda a,b:max(0,min(1,(t-a)/(b-a)))
 # open during wind-up, snap closed at contact, then settle.
 jaw=-.26*(1-u(0,.28)) if t<.40 else -.36*u(.40,.52)*(1-u(.72,1))-.20*u(.72,1)
 rig.pose.bones['jaw'].rotation_euler.x=jaw
 rig.pose.bones['head'].rotation_euler.x=.12*math.sin(math.pi*t)-.18*math.exp(-((t-.45)/.15)**2)
 rig.pose.bones['spine'].rotation_euler.x=.08*math.sin(math.pi*t)
 for n in ['frontL','frontR']:rig.pose.bones[n].rotation_euler.z=.13*math.sin(math.pi*t)*(1 if n.endswith('L') else -1)
frames=[(1+round(i*24/24),i/24) for i in range(25)]
idleact=action('CrocIdle',frames,idle);walkact=action('CrocWalk',frames,walk);attackact=action('CrocAttack',frames,attack)
rig.animation_data.action=idleact
bpy.context.scene.render.fps=24;bpy.context.scene.frame_set(1)
bpy.ops.export_scene.gltf(filepath=out,export_format='GLB',export_animations=True,export_animation_mode='ACTIONS',export_apply=False)
print(out)
