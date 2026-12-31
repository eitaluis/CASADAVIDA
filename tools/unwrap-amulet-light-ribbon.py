from PIL import Image
import numpy as np
from scipy.ndimage import map_coordinates,gaussian_filter
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import dijkstra
from pathlib import Path
import sys
if len(sys.argv)!=4:raise SystemExit('Usage: python unwrap-amulet-light-ribbon.py <official-light-ribbon.png> <official-aerial-explosion.png> <output-dir>')
source,explosion,dest=sys.argv[1:];dest=Path(dest);dest.mkdir(parents=True,exist_ok=True)
s=Image.open(source).convert('RGBA')
out=Image.new('RGBA',(6*160,6*32))
for f in range(32):
 x,y=f%6*192,f//6*192;a=np.array(s.crop((x,y,x+192,y+192))).astype(float)
 alpha=a[:,:,3]; lum=alpha*(a[:,:,:3].max(2)/255)
 mask=alpha>9; pts=np.argwhere(mask)
 if len(pts)<10:continue
 idx=np.full((192,192),-1);idx[mask]=np.arange(len(pts));rows=[];cols=[];data=[]
 for dy,dx in [(0,1),(1,0),(1,1),(1,-1)]:
  q=pts+[dy,dx];ok=(q[:,0]>=0)&(q[:,0]<192)&(q[:,1]>=0)&(q[:,1]<192);i=np.where(ok)[0];i=i[idx[q[i,0],q[i,1]]>=0];j=idx[q[i,0],q[i,1]]
  w=(1+5*(1-(lum[pts[i,0],pts[i,1]]+lum[pts[j,0],pts[j,1]])/510))*(dx*dx+dy*dy)**.5
  rows.extend(i);cols.extend(j);data.extend(w)
  rows.extend(j);cols.extend(i);data.extend(w)
 g=coo_matrix((data,(rows,cols)),shape=(len(pts),len(pts))).tocsr()
 start=idx.flat[np.argmax(lum)];dist,pred=dijkstra(g,indices=start,return_predecessors=True);tail=np.argmax(np.where(np.isfinite(dist),dist,0));path=[]
 while tail!=start and tail>=0:
  path.append(pts[tail]);tail=pred[tail]
 if len(path)<6:continue
 path.append(pts[start]);p=np.array(path,dtype=float);p=gaussian_filter(p,(1.4,0));d=np.r_[0,np.cumsum(np.linalg.norm(np.diff(p,axis=0),axis=1))];length=d[-1]
 if length<8:continue
 # Remove last part (the sparkle at head); preserve actual ribbon pixels only.
 v=np.linspace(0,max(1,length-5),160);coord=np.stack([np.interp(v,d,p[:,i]) for i in [0,1]],axis=1);t=np.gradient(coord,axis=0);t/=np.maximum(np.linalg.norm(t,axis=1,keepdims=True),.001);n=np.stack([-t[:,1],t[:,0]],axis=1)
 xy=coord[None,:,:]+np.linspace(-8,8,32)[:,None,None]*n[None,:,:];px=np.stack([map_coordinates(a[:,:,i], [xy[:,:,0],xy[:,:,1]],order=1,mode='constant') for i in range(4)],axis=2)
 # taper final tip against hard cropping, no new art.
 px[:,-7:,3]*=np.linspace(1,.0,7)
 out.paste(Image.fromarray(px.astype(np.uint8),'RGBA'),(f%6*160,f//6*32))
out.save(dest/'light-ribbon-travel.webp',lossless=True)
s.save(dest/'light-ribbon-original.webp',lossless=True)
s=Image.open(explosion).convert('RGBA');s.resize((1024,1024),Image.Resampling.LANCZOS).save(dest/'aerial-explosion.webp',lossless=True)

