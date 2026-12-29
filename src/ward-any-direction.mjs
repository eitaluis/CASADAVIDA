// A personal N'DAH ward materializes on the first intersection of the incoming
// attack ray with a torso-centered ellipsoid, independent of the mage's yaw.
// The avatar uses its actual larger dimensions; the duel circle is separate.
export function wardIncomingSurface(T,{position,origin,impact,avatarHeight=0,avatarWidth=0,fallback=null}={}){
 if(!position||!origin||!impact||![position.x,position.y,position.z,origin.x,origin.y,origin.z,impact.x,impact.y,impact.z].every(Number.isFinite))return null;
 const clone=p=>new T.Vector3(p.x,p.y,p.z),giant=avatarHeight>3;
 const center=clone(position).add(new T.Vector3(0,giant?avatarHeight*.52:1.12,0));
 const r=new T.Vector3(giant?Math.max(1.6,avatarWidth*.54):.98,giant?avatarHeight*.52:1.02,giant?Math.max(1.4,avatarWidth*.42):.98);
 const start=clone(origin),end=clone(impact),d=end.clone().sub(start),o=start.clone().sub(center).divide(r),v=d.clone().divide(r);
 const a=v.dot(v),b=2*o.dot(v),c=o.dot(o)-1,disc=b*b-4*a*c;let p=null;
 if(a>1e-9&&disc>=0&&c>=0){const q=(-b-Math.sqrt(disc))/(2*a);if(q>=0&&q<=1+1e-6)p=start.clone().addScaledVector(d,q);}
 // Melee, clones or ground effects may begin INSIDE the protection shell.
 // Place the localized impact on the incoming side, not on its opposite exit.
 if(!p){const dir=start.clone().sub(center);if(dir.lengthSq()<1e-8)dir.copy(start).sub(end);if(dir.lengthSq()<1e-8)dir.copy(fallback??new T.Vector3(0,0,1));dir.normalize();const den=Math.hypot(dir.x/r.x,dir.y/r.y,dir.z/r.z);p=center.clone().addScaledVector(dir,1/Math.max(1e-8,den));}
 const n=p.clone().sub(center).divide(r).divide(r).normalize();
 return {point:p,normal:n,center,radii:r,scale:giant?1.65:1};
}
