// Continuous world-space displacement for an impact, independent of the animation mixer.
// Source and receiver coordinates are authoritative world positions at contact.
// Segment tests run at short intervals and bisect the first obstruction; a blocked
// horizontal path cannot restart while the body finishes its airborne/fall phase.
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
export function createImpactKnockback({position,origin,ground=position?.y,distance=2.7,duration=.64,peak=.64,startHeight=0,clearSegment=()=>true}={}){
 if(!position||!origin||![position.x,position.z,origin.x,origin.z,ground,distance,duration,peak].every(Number.isFinite)||duration<=0||distance<0||peak<0)return null;
 const dx=position.x-origin.x,dz=position.z-origin.z,len=Math.hypot(dx,dz);
 if(len<1e-4)return null;
 return {direction:{x:dx/len,z:dz/len},start:{x:position.x,y:ground+Math.max(0,startHeight),z:position.z},ground,distance,duration,peak,startHeight:Math.max(0,startHeight),clearSegment,age:0,progress:0,traveled:0,blocked:false,landed:false,height:0};
}
export function stepImpactKnockback(s,dt,position){
 if(!s||!position||s.landed)return {landed:true,height:0,moved:0};
 s.age=clamp(s.age+Math.max(0,Number(dt)||0),0,s.duration);
 const u=s.age/s.duration;
 // Finite impulse followed by drag: initial fast recoil, deceleration before landing.
 const progress=u*(2-u),desired=(progress-s.progress)*s.distance;
 let moved=0;
 if(!s.blocked&&desired>1e-6){
  const n=Math.ceil(desired/.075),stride=desired/n;
  for(let j=0;j<n;j++){
   const from={x:position.x,y:s.ground,z:position.z};
   const at=d=>({x:from.x+s.direction.x*d,y:s.ground,z:from.z+s.direction.z*d});
   let d=stride;
   if(!s.clearSegment(from,at(d))){
    let lo=0,hi=d;
    for(let k=0;k<10;k++){const m=(lo+hi)*.5;if(s.clearSegment(from,at(m)))lo=m;else hi=m;}
    d=lo;s.blocked=true;
   }
   position.x+=s.direction.x*d;position.z+=s.direction.z*d;moved+=d;
   if(s.blocked)break;
  }
 }
 s.progress=progress;s.traveled+=moved;
 s.height=(s.startHeight??0)*(1-u)+4*s.peak*u*(1-u);s.landed=s.age>=s.duration-1e-9;
 if(s.landed)s.height=0;
 position.y=s.ground+s.height;
 return {landed:s.landed,height:s.height,moved,traveled:s.traveled,blocked:s.blocked,age:s.age,direction:s.direction};
}
