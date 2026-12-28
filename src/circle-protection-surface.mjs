// Render contact at the protected ring's true first intersection. This function
// does not decide hits, change the 4-hit protection, or move an actor.
export function circleProtectionSurface(T,{center,radius=5.6,origin,point,targetPosition=point,forward=null}={}){
 if(!center||!origin||!point||![center.x,center.y,center.z,origin.x,origin.y,origin.z,point.x,point.y,point.z,radius].every(Number.isFinite)||radius<=0)return null;
 const ox=origin.x-center.x,oz=origin.z-center.z,dx=point.x-origin.x,dz=point.z-origin.z;
 const A=dx*dx+dz*dz,B=2*(ox*dx+oz*dz),C=ox*ox+oz*oz-radius*radius,disc=B*B-4*A*C;
 if(C>0&&A>1e-8&&disc>=0){
  const t=(-B-Math.sqrt(disc))/(2*A);
  if(t>=0&&t<=1){
   const q=new T.Vector3(origin.x+dx*t,origin.y+(point.y-origin.y)*t,origin.z+dz*t);
   const normal=new T.Vector3(q.x-center.x,0,q.z-center.z).normalize();
   return {point:q,normal,kind:'boundary',fraction:t};
  }
 }
 // Protection is still a personal ward inside the circle. An attacker already
 // inside does not create a fake boundary impact on the far side.
 const toward=new T.Vector3(origin.x-point.x,0,origin.z-point.z);
 if(toward.lengthSq()<1e-8)toward.set(forward?.x??0,0,forward?.z??1);
 toward.normalize();const length=Math.hypot(dx,dz),reach=Math.min(.68,length*.55);
 return {point:new T.Vector3(point.x,point.y,point.z).addScaledVector(toward,reach),normal:toward,kind:'inside',fraction:length>1e-8?1-reach/length:1};
}
