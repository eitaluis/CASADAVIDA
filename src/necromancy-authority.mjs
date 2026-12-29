// Original Casa da Vida authority adapter. Combat hooks remain the sole owners of HP, MP and status.
export const NECROMANCY=Object.freeze({
 'necromancy-shadow-prison':Object.freeze({id:'necromancy-shadow-prison',cost:28,cooldown:7,range:8,duration:1.8,windup:.38}),
 'necromancy-shadow-clones':Object.freeze({id:'necromancy-shadow-clones',cost:25,cooldown:6,range:9,duration:2.68,windup:.24,damage:8}),
 'necromancy-life-drain':Object.freeze({id:'necromancy-life-drain',cost:30,cooldown:9,range:7,duration:2.8,windup:.25,ticks:8,damage:20,healing:8})
});
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
const pos=a=>a?.feet??a?.position;
// Shared with renderer: world-space actual center of the two existing shadows.
export const CLONE_MARKERS=Object.freeze([1.45,2.12]);
export const CLONE_DASH_DURATION=.48;
export function shadowClonePose(T,a,b,t,i){
 const d=b.clone().sub(a);d.y=0;if(d.lengthSq()<1e-5)d.set(0,0,1);d.normalize();
 const side=i===0?-1:1,marker=CLONE_MARKERS[i],age=t-(marker-CLONE_DASH_DURATION/2),q=clamp(age/CLONE_DASH_DURATION,0,1),ease=q*q*(3-2*q),lateral=new T.Vector3(-d.z,0,d.x);
 const start=b.clone().addScaledVector(lateral,side*2.8).addScaledVector(d,.45),end=b.clone().addScaledVector(lateral,-side*2.8).addScaledVector(d,-.45),direction=end.clone().sub(start).normalize();
 // Native frame's sword extends to model-left, ~0.65m behind the root.
 // Offset the crossing so the actual blade (not the ghost torso) intersects
 // the target at the unchanged timing marker.
 const sideAxis=new T.Vector3(direction.z,0,-direction.x),offset=sideAxis.clone().multiplyScalar(.84).addScaledVector(direction,.64);
 start.add(offset);end.add(offset);const feet=start.clone().lerp(end,ease);
 // Conservative authored contact segment, measured from the original rig
 // at t=.63 of Wide Sword Swing after scale & lowered dash stance.
 const bladeGrip=feet.clone().addScaledVector(sideAxis,-.35).addScaledVector(direction,-.66).add(new T.Vector3(0,1.59,0));
 const bladeTip=feet.clone().addScaledVector(sideAxis,-1.44).addScaledVector(direction,-.65).add(new T.Vector3(0,1.31,0));

 const smooth=x=>{x=clamp(x,0,1);return x*x*(3-2*x);},opacity=smooth((t-.18)/.28)*(1-smooth((age-CLONE_DASH_DURATION)/.22));
 return {feet,center:feet.clone().add(new T.Vector3(0,1.02,0)),ease,opacity,start,end,direction,age,marker,bladeGrip,bladeTip};
}
const unavailable=a=>!a||a.dead||a.health<=0||a.stunned||a.frozen;
const dist=(a,b)=>{const x=pos(a),y=pos(b);return x&&y?Math.hypot(x.x-y.x,x.y-y.y,x.z-y.z):Infinity};
export function createNecromancyAuthority({T,readActor,targets=()=>[],spend,hit,heal,bind,beginMotion,lineClear=()=>true,onEffect=()=>{}}){
 const jobs=new Map(),cooldowns=new Map();let seq=0;
 function key(a,s){return a+'|'+s;}
 function isLegal(a,b,s){return !unavailable(a)&&b&&!b.dead&&b.health>0&&a.team!==b.team&&dist(a,b)<=s.range&&lineClear(pos(a),pos(b),b.id);}
 function canCast(actorId,id,targetId=null){
  const s=NECROMANCY[id],a=readActor(actorId);if(!s||unavailable(a)||a.profile?.classId!=='necromancy'||jobs.has(actorId)||(cooldowns.get(key(actorId,id))??0)>0||a.energy<s.cost)return false;
  return targetId?isLegal(a,readActor(targetId),s):targets(actorId).some(t=>isLegal(a,typeof t==='string'?readActor(t):t,s));
 }
 function emit(phase,j,extra={}){
  const a=readActor(j.actor),b=readActor(j.target);
  onEffect(phase,{id:j.id,spell:j.s.id,actor:j.actor,target:j.target,origin:pos(a),point:pos(b),duration:j.s.duration,windup:j.s.windup,...extra});
 }
 function finish(j,reason='complete'){
  jobs.delete(j.actor);emit('finish',j,{reason,ticks:j.ticks,damage:j.damage,healing:j.healing});
 }
 function cast(actorId,id,targetId=null){
  const s=NECROMANCY[id],a=readActor(actorId);if(!s||!canCast(actorId,id,targetId))return false;
  const b=targetId?readActor(targetId):targets(actorId).map(t=>typeof t==='string'?readActor(t):t).filter(t=>isLegal(a,t,s)).sort((x,y)=>dist(a,x)-dist(a,y))[0];
  if(!b||!beginMotion(actorId,id,{duration:s.duration+s.windup,hands:id==='necromancy-life-drain'?'both-low':'both',staff:false,allowMovement:false,channel:id==='necromancy-life-drain'}))return false;
  if(!spend(actorId,s.cost))return false;
  cooldowns.set(key(actorId,id),s.cooldown);
  const j={id:'necro-'+(++seq),actor:actorId,target:b.id,s,age:0,ticks:0,damage:0,healing:0,started:false,health:a.health,applied:false,cloneHp:[4,4],clonePaths:[null,null]};
  jobs.set(actorId,j);emit('start',j);return true;
 }
 function attack(j,amount,kind,origin=null){
  const r=hit({actor:j.actor,target:j.target,damage:amount,kind,origin:origin??pos(readActor(j.actor)),point:pos(readActor(j.target)),spell:j.s.id});
  const d=clamp(Number(typeof r==='number'?r:r?.damage)||0,0,amount);j.damage+=d;
  return {damage:d,blocked:!!r?.blocked,point:r?.point};
 }
 function update(dt){
  dt=Math.max(0,Math.min(.15,Number(dt)||0));
  for(const [k,v] of cooldowns)if(v<=dt)cooldowns.delete(k);else cooldowns.set(k,v-dt);
  for(const j of [...jobs.values()]){
   const a=readActor(j.actor),b=readActor(j.target),s=j.s;
   if(s.id==='necromancy-shadow-clones'&&j.started){if(!a||a.dead||a.health<=0||!b||b.dead||b.health<=0){finish(j,'interrupted');continue;}}else if(!isLegal(a,b,s)){finish(j,'interrupted');continue;}
   if(s.id==='necromancy-life-drain'&&a.health<j.health-.001){finish(j,'hit-interrupt');continue;}
   j.health=a.health;j.age+=dt;
   if(j.age<s.windup)continue;
   const t=j.age-s.windup;
   if(!j.started){j.started=true;emit('release',j);}
   if(s.id==='necromancy-shadow-prison'&&!j.applied){
    j.applied=true;const r=attack(j,0,'shadow-prison');
    if(r.blocked||b.ward||b.airborne){finish(j,'blocked');continue;}
    if(!bind(j.target,s.duration,j.actor)){finish(j,'invalid');continue;}
    emit('impact',j,{duration:s.duration});
   }else if(s.id==='necromancy-shadow-clones'){
    const markers=CLONE_MARKERS;
    for(let i=0;i<2;i++)if(!j.clonePaths[i]&&t>=markers[i]-CLONE_DASH_DURATION/2){
      j.clonePaths[i]={a:pos(a).clone(),b:pos(b).clone()};emit('clone-dash',j,{index:i,path:j.clonePaths[i]});
    }
    while(j.ticks<markers.length&&t>=markers[j.ticks]){
     const index=j.ticks++;if(j.cloneHp[index]<=0)continue;const path=j.clonePaths[index],pose=shadowClonePose(T,path?.a??pos(a),path?.b??pos(b),markers[index],index);
     const v=pose.bladeTip.clone().sub(pose.bladeGrip),p=pos(b).clone().add(new T.Vector3(0,1.42,0)),along=clamp(p.clone().sub(pose.bladeGrip).dot(v)/v.lengthSq(),0,1),bladeContact=pose.bladeGrip.clone().addScaledVector(v,along),contact=bladeContact.distanceTo(p)<=.72;
     // The slash's center reaches the opponent at the marker; a dodge can escape the actual swept path.
     const r=contact?attack(j,s.damage/2,'shadow-clone',bladeContact.clone().addScaledVector(pose.direction,-.35)):{damage:0,blocked:false,missed:true};
     emit('impact',j,{...r,index,contact});
     if(readActor(j.target)?.dead){finish(j,'target-defeated');break;}
    }
   }else if(s.id==='necromancy-life-drain'){
    while(j.ticks<s.ticks&&t+1e-6>=(j.ticks+1)*s.duration/s.ticks){
     const r=attack(j,s.damage/s.ticks,'life-drain');j.ticks++;
     if(r.blocked||r.damage<=0){finish(j,'blocked');break;}
     const amount=r.damage/s.damage*s.healing;
     if(heal(j.actor,amount))j.healing+=amount;
     j.health=readActor(j.actor)?.health??j.health;
     emit('tick',j,{...r,index:j.ticks-1,amount,damageTotal:j.damage,healingTotal:j.healing});
     if(readActor(j.target)?.dead){finish(j,'target-defeated');break;}
    }
   }
   if(jobs.has(j.actor)&&t>=s.duration-1e-6)finish(j);
  }
 }
 function cloneTargets(ownerId){const out=[];for(const j of jobs.values()){if(j.actor!==ownerId||j.s.id!=='necromancy-shadow-clones'||!j.started)continue;const a=readActor(j.actor),b=readActor(j.target);if(!a||!b)continue;for(let i=0;i<2;i++){if(j.cloneHp[i]<=0)continue;const path=j.clonePaths[i],pose=shadowClonePose(T,path?.a??pos(a),path?.b??pos(b),Math.max(0,j.age-j.s.windup),i);if(pose.opacity<.20)continue;out.push({id:j.id+':'+i,position:pose.feet,chest:pose.center,health:j.cloneHp[i],maxHealth:4,radius:.48,owner:ownerId,receiveHit:({damage=1}={})=>{if(jobs.get(j.actor)!==j||j.cloneHp[i]<=0||!Number.isFinite(damage)||damage<=0)return false;j.cloneHp[i]=Math.max(0,j.cloneHp[i]-damage);emit(j.cloneHp[i]?'clone-hit':'clone-defeated',j,{index:i,health:j.cloneHp[i]});return true;}});}}return out;}
 function cancel(actorId,reason='cancelled'){const j=jobs.get(actorId);if(!j)return false;finish(j,reason);return true;}
 function clear(){for(const j of [...jobs.values()])finish(j,'clear');cooldowns.clear();}
 return {cast,canCast,cloneTargets,update,cancel,clear,available:Object.keys(NECROMANCY),specs:NECROMANCY,inspect:()=>({active:[...jobs.values()].map(j=>({id:j.id,actor:j.actor,target:j.target,spell:j.s.id,ticks:j.ticks,damage:j.damage,healing:j.healing,age:j.age})),cooldowns:Object.fromEntries(cooldowns)})};
}
