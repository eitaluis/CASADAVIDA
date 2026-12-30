// Original guardian authority: actual socket-relative latch and repeated contacts.
// Pure numeric state; host owns HP, shield, line-of-sight and opponent rig sockets.
const LIFETIME=32, SEEK=6.2, TETHER=7.2, RELEASE=.233, LIMIT=3, STRIKE_INTERVAL=.92, ARENA_SEEK=68, ARENA_SPRINT=5.9, MAX_LATCH_ATTEMPTS=8;
export const GUARDIAN_CLIMB_RATE=1.15, GUARDIAN_PERCH_SECONDS=.17;
const planar=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z),dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y,a.z-b.z);
const point=(x,y,z)=>({x,y,z}),copy=p=>point(p.x,p.y,p.z);
const add=(a,b)=>point(a.x+b.x,a.y+b.y,a.z+b.z),sub=(a,b)=>point(a.x-b.x,a.y-b.y,a.z-b.z);
const mix=(a,b,t)=>point(a.x+(b.x-a.x)*t,a.y+(b.y-a.y)*t,a.z+(b.z-a.z)*t);
const ease=x=>{const t=Math.max(0,Math.min(1,x));return t*t*(3-2*t);};
const unit={x:0,y:0,z:0,w:1};
function qmul(a,b){return{x:a.w*b.x+a.x*b.w+a.y*b.z-a.z*b.y,y:a.w*b.y-a.x*b.z+a.y*b.w+a.z*b.x,z:a.w*b.z+a.x*b.y-a.y*b.x+a.z*b.w,w:a.w*b.w-a.x*b.x-a.y*b.y-a.z*b.z};}
function inverse(q){return{x:-q.x,y:-q.y,z:-q.z,w:q.w};}
function rotate(q,v){const r=qmul(qmul(q,{...v,w:0}),inverse(q));return point(r.x,r.y,r.z);}
function yawQ(y){return{x:0,y:Math.sin(y/2),z:0,w:Math.cos(y/2)};}
export function createGuardianCombat({floor,clear,targets,hit,clips}){
 let phase='follow',age=0,time=0,lock=null,base=null,offset=null,success=0,lift=0,body=null,releaseFrom=null,contact=null,lastImpact=null,expired=false,trail=[],lastTrail=null,strikeCount=0,latchLocal=null,latchTurn=null,previousImpactCycle=-1,velocity=0,attemptsOnLatch=0,stalled=0;
 const retry=new Map();
 function go(next){if(next!==phase){phase=next;time=0;}}
 function release(delay=.85){
  if(lock)retry.set(lock.id,age+delay);
  lock=null;offset=null;latchLocal=null;latchTurn=null;releaseFrom=copy(body??base);contact=null;go(lift>.03?'release':'follow');
 }
 const joint=t=>({position:t.latch?.position??t.crown,quaternion:t.latch?.quaternion??unit});
 const valid=(t,p,arena)=>t&&t.health>0&&joint(t).position&&(arena||planar(t.position,p)<TETHER);
 function standoff(t,from){const dx=from.x-t.position.x,dz=from.z-t.position.z,d=Math.hypot(dx,dz),r=t.grip??.38;return d>.04?point(dx/d*r,0,dz/d*r):point(0,0,-r);}
 function floorAt(t,ref){const r=add(t.position,offset??point(0,0,0)),y=floor(r.x,r.z,ref.y);return Number.isFinite(y)?point(r.x,y,r.z):null;}
 function clearLane(a,t){const head=joint(t).position;if(!head)return false;const top=point(a.x,head.y+.10,a.z);return head.y>a.y+.68&&head.y<a.y+2.6&&clear(a,top,t.obstacle)&&clear(top,head,t.obstacle);}
 function stepTo(a,b,speed,dt,except=null){const d=planar(a,b);if(d<.015)return a;const k=Math.min(1,speed*dt/d),x=a.x+(b.x-a.x)*k,z=a.z+(b.z-a.z)*k,y=floor(x,z,a.y);if(!Number.isFinite(y)||Math.abs(y-a.y)>.25)return null;const p=point(x,y,z);return clear(a,p,except)?p:null;}
 function initLatch(t){
  const j=joint(t),n=Math.hypot(offset.x,offset.z)||1;
  const f=t.forward??rotate(j.quaternion,point(0,0,1)),flen=Math.hypot(f.x,f.z)||1;
  const side=point(f.z/flen,0,-f.x/flen),sign=side.x*offset.x+side.z*offset.z>=0?1:-1;
  const dir=point(side.x*sign,0,side.z*sign);
  // Feet are beside the neck/shoulder; torso and free hand face inward.
  // Record in actual head-bone coordinates, so translation and rotation both follow.
  const worldOffset=point(dir.x*.190,-.115,dir.z*.190);
  latchLocal=rotate(inverse(j.quaternion),worldOffset);
  latchTurn=qmul(inverse(j.quaternion),yawQ(Math.atan2(-dir.x,-dir.z)));
 }
 function attachment(t){
  const j=joint(t);if(!latchLocal)initLatch(t);
  const pos=add(j.position,rotate(j.quaternion,latchLocal));
  const orient=qmul(j.quaternion,latchTurn);
  const radial=sub(pos,j.position),n=Math.hypot(radial.x,radial.z)||1;
  const grip=point(j.position.x+radial.x/n*.105,j.position.y-.020,j.position.z+radial.z/n*.105);
  const punch=point(j.position.x+radial.x/n*.100,j.position.y+.045,j.position.z+radial.z/n*.100);
  return {pos,orient,grip,punch,joint:j.position};
 }
 function step(dt,ctx,p){
  if(!base){base=copy(p);body=copy(p);}
  dt=Math.min(.05,dt);age+=dt;time+=dt;
  const arena=ctx.zone==='first-nome'&&ctx.duel===true;
  // A summoned guardian in the arena is a combatant, not a short-radius
  // pet. The two starting circles are 18m apart; retain the old leash
  // outside the arena, but let the guardian pursue its opponent independently.
  if(!ctx.available||age>=LIFETIME||(!arena&&planar(ctx.position,base)>24))expired=true;
  if(expired&&!['release','land'].includes(phase)){if(lift>.025)release();else return{expire:true,position:base};}
  if(!expired&&ctx.grounded!==false&&(!lastTrail||planar(ctx.position,lastTrail)>.27||Math.abs(ctx.position.y-lastTrail.y)>.23)){
   if(lastTrail&&planar(ctx.position,lastTrail)>10)trail=[];lastTrail=copy(ctx.position);trail.push(lastTrail);if(trail.length>270)trail.shift();
  }
  const combatZone=['first-nome','training'].includes(ctx.zone),list=combatZone?targets(base):[];
  let t=lock&&list.find(row=>row.id===lock.id);
  if(lock&&!valid(t,ctx.position,arena))release();
  const startPhase=phase;let facing=null,moving=false,position=base,orientation=null,grip=null,attached=false,poseTime=null,moveSpeed=0;
  if(phase==='release'){
   const u=ease(time/.65);position=mix(releaseFrom,base,u);position.y+=Math.sin(Math.PI*u)*.08;lift=Math.max(0,position.y-base.y);
   if(time>=.65){position=base;lift=0;go('land');}
  }else if(phase==='land'){position=base;lift=0;if(time>=Math.min(.45,clips.land??.35))go('follow');
  }else if(phase==='follow'){
   if(!expired&&success<LIMIT&&combatZone){
    for(const row of list.filter(r=>valid(r,ctx.position,arena)&&!r.recoiling&&(retry.get(r.id)||0)<=age&&planar(r.position,base)<(arena?ARENA_SEEK:SEEK)).sort((a,b)=>planar(a.position,base)-planar(b.position,base))){
     offset=standoff(row,base);const next=floorAt(row,base);
     if(!next||Math.abs(next.y-base.y)>.30||!clear(base,next,row.obstacle)||!clearLane(next,row))continue;
     lock=row;t=row;stalled=0;go('approach');break;
    }
   }
   if(phase==='follow'&&!expired){
    while(trail.length&&planar(trail[0],base)<.30&&Math.abs(trail[0].y-base.y)<.27)trail.shift();
    const d=planar(ctx.position,base);
    if(d>1.1||Math.abs(ctx.position.y-base.y)>.32){const direct=Math.abs(ctx.position.y-base.y)<.26&&clear(base,ctx.position),dest=direct?ctx.position:trail[0];const desired=d>3.1?1.9:.70;velocity+=(desired-velocity)*Math.min(1,dt*6);const next=dest&&stepTo(base,dest,velocity,dt);
     if(next){moveSpeed=planar(base,next)/dt;moving=moveSpeed>.02;facing=dest;base=next;}}
   }
  }
  if(t&&lock&&phase==='approach'){
   const next=floorAt(t,base);if(!next||(!arena&&time>5.5)||!clearLane(next,t)){release(1.2);}
   else if(planar(base,next)>.09){const d=planar(base,next),desired=arena?(d>1.3?ARENA_SPRINT:Math.min(ARENA_SPRINT,.72+d*2.2)):(d>1.3?1.9:.72);velocity+=(desired-velocity)*Math.min(1,dt*7);const v=stepTo(base,next,velocity,dt,t.obstacle);if(v){moveSpeed=planar(base,v)/dt;moving=moveSpeed>.02;stalled=moving?0:stalled+dt;base=v;facing=t.position;if(stalled>.8)release(1.2);}else release(1.2);}
   else {facing=t.position;initLatch(t);go('enter');velocity=0;attemptsOnLatch=0;}
  }else if(t&&lock&&['enter','climb','perch','strike'].includes(phase)){
   const next=floorAt(t,base),a=attachment(t);
   // Last clear floor follows a mobile opponent while latched, not a stale
   // pre-climb world point. Never teleport through walls during approach.
   if(next&&clear(base,next,t.obstacle))base=next;
   if(!next||!clearLane(next,t)){release(1.2);}
   else{
    const enter=.33,climb=1.38;
    contact=a.punch;grip=a.grip;facing=t.position;
    if(phase==='enter'){
     const u=ease(time/enter);position=mix(base,point(base.x,base.y+.26,base.z),u);lift=position.y-base.y;poseTime=time/enter*(clips.enter??.7);
     if(time>=enter)go('climb');
    }else if(phase==='climb'){
     const u=ease(time/climb),start=point(base.x,base.y+.26,base.z);
     // Foot climb tracks actual hip and shoulder if provided; keeps contact
     // along the side body, then blends directly to the head socket.
     const hip=t.climbSockets?.hip??point(t.position.x,base.y+.90,t.position.z),shoulder=t.climbSockets?.shoulder??point(t.position.x,a.pos.y-.25,t.position.z);
     const o=point(offset.x*.36,0,offset.z*.36),mid=add(u<.50?mix(hip,shoulder,u*2):shoulder,o);
     position=u<.70?mix(start,mid,ease(u/.70)):mix(mid,a.pos,ease((u-.70)/.30));
     lift=position.y-base.y;poseTime=time*GUARDIAN_CLIMB_RATE;
     if(time>=climb)go('perch');
    }else{
     // Full world transform from the head joint, including turning and leaning.
     attached=true;position=a.pos;orientation=a.orient;lift=position.y-base.y;
     if(phase==='perch'){if(time>=GUARDIAN_PERCH_SECONDS){go('strike');previousImpactCycle=-1;}}
     else{
      const cycle=Math.floor(time/STRIKE_INTERVAL),ageIn=time-cycle*STRIKE_INTERVAL;
      poseTime=Math.min(clips.strike??.75,ageIn*(clips.strike??.75)/STRIKE_INTERVAL);
      const marker=RELEASE/(clips.strike??.75)*STRIKE_INTERVAL;
      if(ageIn>=marker&&cycle>previousImpactCycle&&!ctx.recoiling&&success<LIMIT){
       previousImpactCycle=cycle;strikeCount++;attemptsOnLatch++;
       const result=hit(t,position,{phase,time:RELEASE,over:contact,anchor:a.joint,grip,orientation,attached:true,cycle});
       if(result){success++;lastImpact={age,target:t.id,remaining:result.remaining,foot:position.y};}
       if(result?.remaining<=0){body=position;release(2.2);}
      }
      // Preserve the approved three-success limit, but all three are delivered
      // in one continuous hold, not three independent climbs.
      if(success>=LIMIT&&ageIn>=STRIKE_INTERVAL*.84||attemptsOnLatch>=(arena?MAX_LATCH_ATTEMPTS:6)){body=position;release(1.2);}
     }
    }
   }
  }
  if(phase==='follow'||phase==='approach'||phase==='land')position=base;
  body=copy(position);if(!moving)velocity*=Math.max(0,1-dt*9);
  return {position,facing,moving,phase,lift,time:phase!==startPhase?0:(poseTime??time),over:contact,grip,orientation,attached,moveSpeed,floor:copy(base)};
 }
 return {step,status:()=>({phase,age,time,lift,target:lock?.id??null,hits:success,lastImpact,attached:['perch','strike'].includes(phase),strikes:strikeCount})};
}
