export const HA_DI=Object.freeze({cost:30,minRange:.75,maxRange:20,minFacing:.83,release:.47,impact:.82,recover:1.5,push:2.7,knockbackDuration:.82,knockbackPeak:1.15,offset:.40,hitRadius:2.7,telegraph:1.15,airHitHeight:.85});
const gap=(a,b)=>Math.hypot(b.x-a.x,b.z-a.z);
export function makeHaDiMark(source,target){
 const d=gap(source,target);
 if(d<HA_DI.minRange||d>HA_DI.maxRange)return null;
 return {x:target.x-(target.x-source.x)*HA_DI.offset/d,y:target.y,z:target.z-(target.z-source.z)*HA_DI.offset/d};
}
// Ground marks retain the original supported-base rule. Air marks are at the live chest.
// A stationary construct can stand on its own raised stone pedestal; the
// pedestal transfers the ground impact to the statue's supported base.
// Restrict this exception to verified Shabti support geometry so a jumping
// mage, familiar in flight, or descending construct cannot inherit it.
export function makeHaDiTargetMark(source,target,floor){
 const p=target?.position??target,mark=makeHaDiMark(source,p);if(!mark)return null;
 const airborne=target?.kind==='actor'&&p.y>floor+.48&&Number.isFinite(target.chest?.y);
 return {...mark,y:airborne?target.chest.y:floor,airborne};
}
export function haDiTargetInMark(target,mark){
 const position=target?.position??target;
 if(!mark||!position||!(gap(position,mark)<=HA_DI.hitRadius))return false;
 if(mark.airborne)return target?.kind==='actor'&&Number.isFinite(target.chest?.y)&&Math.abs(target.chest.y-mark.y)<=HA_DI.airHitHeight;
 const platform=target?.kind==='shabti'&&target.onPedestal&&['stone','awakening'].includes(target.state)&&target.platform?.find(p=>
   position.x>=p.minX&&position.x<=p.maxX&&position.z>=p.minZ&&position.z<=p.maxZ&&Math.abs(position.y-p.maxY)<=.03);
 const surfaceY=platform?platform.minY:position.y;
 return Math.abs(surfaceY-mark.y)<=.48;
}
