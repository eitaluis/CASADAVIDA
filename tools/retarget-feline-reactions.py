"""Retarget CC0 Vuena cat Hit/Death onto the approved leopard skeleton.
Usage: python tools/retarget-feline-reactions.py DONOR.glb TARGET.glb OUTPUT.mjs
No donor mesh or texture is included in the game.
"""
import json,struct,sys
import numpy as np
from scipy.spatial.transform import Rotation as R,Slerp
class GLB:
 def __init__(self,path):
  f=open(path,'rb');f.read(12);n=struct.unpack('<I',f.read(4))[0];f.read(4);self.j=json.loads(f.read(n));f.read(8);self.bin=f.read();self.ns=self.j['nodes'];self.ids={n['name']:i for i,n in enumerate(self.ns)};self.pa={c:i for i,n in enumerate(self.ns) for c in n.get('children',[])}
 def acc(self,i):
  a=self.j['accessors'][i];v=self.j['bufferViews'][a['bufferView']];return np.frombuffer(self.bin,dtype='<f4',count=a['count']*{'SCALAR':1,'VEC3':3,'VEC4':4}[a['type']],offset=v.get('byteOffset',0)+a.get('byteOffset',0)).reshape(a['count'],-1)
 def anim(self,name):
  a=next(a for a in self.j['animations'] if a['name']==name);out={}
  for c in a['channels']:
   s=a['samplers'][c['sampler']];out[c['target']['node'],c['target']['path']]=(self.acc(s['input']).flatten(),self.acc(s['output']))
  return out
 def sample(self,a,t):
  out={}
  for key,(ts,vals) in a.items():
   t0=np.clip(t,ts[0],ts[-1]);out[key]=Slerp(ts,R.from_quat(vals))([t0]).as_quat()[0] if key[1]=='rotation' and len(ts)>1 else np.array([np.interp(t0,ts,vals[:,k]) for k in range(vals.shape[1])])
  return out
 def world(self,pose):
  out={}
  def rec(i):
   if i in out:return out[i]
   n=self.ns[i];q=R.from_quat(pose.get((i,'rotation'),n.get('rotation',[0,0,0,1])));p=np.array(pose.get((i,'translation'),n.get('translation',[0,0,0])),float);scale=np.array(n.get('scale',[1,1,1]),float)
   m=np.eye(4);m[:3,:3]=q.as_matrix()@np.diag(scale);m[:3,3]=p
   out[i]=rec(self.pa[i])@m if i in self.pa else m;return out[i]
  for i in range(len(self.ns)):rec(i)
  return out
 def rotworld(self,w,i):
  m=w[i][:3,:3];return R.from_matrix(m/np.linalg.norm(m,axis=0))
d,g=GLB(sys.argv[1]),GLB(sys.argv[2]);idle=g.anim('idle');base=g.sample(idle,0);gw=g.world(base)
mapping={'Hips':'Bip01_Pelvis_05','Spine':'Bip01_Spine1_07','Neck':'Bip01_Neck_09','Head':'Bip01_Head_011','Jaw':'BN_Mouth_0_016','Tail_1':'BN_Tail_01_042','Tail_2':'BN_Tail_02_043'}
for side,suf in [('L','020'),('R','025')]:
 mapping[f'FrontUpperLeg_{side}']=f'Bip01_{side}_UpperArm_{suf}'
 mapping[f'FrontLowerLeg_{side}']=f'Bip01_{side}_Forearm_'+('021' if side=='L' else '026')
 mapping[f'BackUpperLeg_{side}']=f'Bip01_{side}_Thigh_'+('033' if side=='L' else '037')
 mapping[f'BackLowerLeg_{side}']=f'Bip01_{side}_Calf_'+('034' if side=='L' else '038')
out=[]
for name in ['hit','death']:
 an=d.anim(name);duration=max(ts[-1] for ts,v in an.values());times=np.linspace(0,duration,round(duration*30)+1);first=d.sample(an,0);dw=d.world(first)
 # transfer each donor's native local rotational delta into the leopard's
 # corresponding bone-local frame, preserving its own joint axes and lengths.
 tracks={key:[] for key in idle}
 for t in times:
  cur=d.sample(an,t);pose={k:np.copy(v) for k,v in base.items()}
  for dn,gn in mapping.items():
   di,gi=d.ids[dn],g.ids[gn];key=(di,'rotation');tk=(gi,'rotation')
   if key not in cur or tk not in pose:continue
   q0=R.from_quat(first[key]);q1=R.from_quat(cur[key]);delta=q0.inv()*q1
   basis=g.rotworld(gw,gi).inv()*d.rotworld(dw,di)
   pose[tk]=(R.from_quat(base[tk])*basis*delta*basis.inv()).as_quat()
  # Native donor Hips roll is retained; lower leopard body to its side while
  # preserving bone lengths. Local root translation accounts for scale.
  if name=='death':
   roll=R.from_quat(first[d.ids['Hips'],'rotation']).inv()*R.from_quat(cur[d.ids['Hips'],'rotation']);u=min(1,roll.magnitude()/1.45)
   root=g.ids['Bip01_04'];key=(root,'translation');parent=g.pa[root]
   delta=np.linalg.solve(gw[parent][:3,:3],np.array([0,-.22*u,0]))
   pose[key]=base[key]+delta
  for key in tracks:tracks[key].append(pose[key].tolist())
 tt=[]
 for (i,path),values in tracks.items():
  v=np.array(values)
  if path=='rotation':
   for k in range(1,len(v)):
    if np.dot(v[k-1],v[k])<0:v[k]*=-1
  tt.append({'name':g.ns[i]['name']+'.'+('quaternion' if path=='rotation' else 'position'),'type':'quaternion' if path=='rotation' else 'vector','times':np.round(times,6).tolist(),'values':np.round(v,7).flatten().tolist()})
 out.append({'name':name,'duration':float(duration),'tracks':tt})
open(sys.argv[3],'w').write('// Vuena CC0 animal_cat.glb native Hit/Death retargeted to GremorySaiyan leopard. No donor mesh.\nexport const LEOPARD_REACTIONS='+json.dumps(out,separators=(',',':'))+';\n')
