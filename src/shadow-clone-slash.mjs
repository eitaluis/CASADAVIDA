// Native Wide Sword Swing's authored right-arm/torso arc is traversed in reverse
// from its crossed follow-through (1.05s) into its open side (.86s). A fitted
// palm and horizontal blade plane preserve the requested cross-body cut.
export const GHOST_SLASH_SECONDS=.18;
export const GHOST_SLASH_BLADE_LENGTH=1.1240495;
export function ghostSlashLocal(phase){
 const u=Math.max(0,Math.min(1,phase)),e=u*u*(3-2*u),angle=e*Math.PI;
 return {grip:{x:.35*Math.cos(angle),y:1.34,z:.43+.15*Math.sin(angle)},axis:{x:Math.cos(angle),y:0,z:Math.sin(angle)},nativeTime:1.05-.19*e};
}
export function ghostBladeWorld(T,feet,direction,phase){
 const a=ghostSlashLocal(phase),side=new T.Vector3(direction.z,0,-direction.x);
 const grip=feet.clone().addScaledVector(side,a.grip.x).addScaledVector(direction,a.grip.z).add(new T.Vector3(0,a.grip.y,0));
 const axis=side.clone().multiplyScalar(a.axis.x).addScaledVector(direction,a.axis.z);
 return {grip,tip:grip.clone().addScaledVector(axis,GHOST_SLASH_BLADE_LENGTH),axis};
}
export function closestBladePoint(T,blade,point){
 const delta=blade.tip.clone().sub(blade.grip),u=T.MathUtils.clamp(point.clone().sub(blade.grip).dot(delta)/Math.max(.001,delta.lengthSq()),0,1);
 return blade.grip.clone().addScaledVector(delta,u);
}
