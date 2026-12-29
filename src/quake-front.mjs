// A rotated square, not a target-centered disk or cone. The casting palm is
// the nearest vertex and the diagonal follows the target bearing. It fills
// successive diagonal strips: widening to mid-field, narrowing afterward.
const DIAGONAL=33.6*Math.SQRT2;
export const QUAKE_FRONT=Object.freeze({width:DIAGONAL,length:DIAGONAL,speed:DIAGONAL/2});
export function quakeCoordinates(origin,forward,p){
 const dx=p.x-origin.x,dz=p.z-origin.z;
 return {along:dx*forward.x+dz*forward.z,side:dx*forward.z-dz*forward.x};
}
export const quakeDistanceAt=(age,length=QUAKE_FRONT.length,speed=QUAKE_FRONT.speed)=>Math.max(0,Math.min(length,age*speed));
export function quakeHalfWidthAt(along,width,length){
 const f=Math.max(0,Math.min(1,along/length));
 return width*Math.min(f,1-f);
}
export function quakeFrontContains({origin,forward,width,length},p,distance=length,bounds=null){
 if(bounds&&(p.x<bounds.min.x||p.x>bounds.max.x||p.z<bounds.min.z||p.z>bounds.max.z))return false;
 const q=quakeCoordinates(origin,forward,p);
 return q.along>=-.001&&q.along<=Math.min(distance,length)+.001&&Math.abs(q.side)<=quakeHalfWidthAt(q.along,width,length)+.001;
}
// Fit the visible far vertex and, when practical, both lateral vertices to
// the court. A caster standing next to a side wall may need a clipped
// side corner rather than shrinking the field so far it misses the target.
export function fitQuakeDiamond(origin,forward,bounds,targetDistance=0,max=DIAGONAL){
 if(!bounds)return max;
 const rayLimit=(dx,dz)=>{let d=Infinity;for(const [key,v] of [['x',dx],['z',dz]])if(Math.abs(v)>1e-6){const edge=v>0?bounds.max[key]-.7:bounds.min[key]+.7;d=Math.min(d,(edge-origin[key])/v);}return Math.max(0,d);};
 const rx=forward.z,rz=-forward.x;
 const far=rayLimit(forward.x,forward.z),left=rayLimit((forward.x-rx)*.5,(forward.z-rz)*.5),right=rayLimit((forward.x+rx)*.5,(forward.z+rz)*.5);
 const desired=Math.min(max,far),fit=Math.min(desired,left,right);
 return Math.max(1,fit>=Math.min(desired,Math.max(28,targetDistance+1))?fit:desired);
}
