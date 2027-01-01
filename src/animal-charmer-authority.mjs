import {aaMotion,AA_BITE_CONTACT,AA_BITE_DURATION} from './crocodile-aa-motion.mjs?v=cdv-unified-20261231-85';
import {CROC_RIDE} from './crocodile-rider.mjs?v=cdv-unified-20261231-85';
// Animal charmer gameplay adaptations. Authority owns travel, physical contact,
// ward outcomes, HP, bind duration and despawn. Presentation never applies damage.
export const ANIMAL_CLASS='animal-charmer';
export const ANIMAL_SPELLS=Object.freeze({
 'animal-cobra':Object.freeze({id:'animal-cobra',name:'SERPENTE GIGANTE',desc:'Serpente gigante persegue, acerta uma mordida e envolve o alvo, travando seu movimento por 2,4 s.',classId:ANIMAL_CLASS,kind:'animal',theme:'ward',cost:36,range:29,cooldown:11,duration:11.5,damage:20,bind:2.4,speed:8.2,emerge:.75,reach:2.65,hp:22,height:1.6,radius:.55}),
 'animal-scarab-swarm':Object.freeze({id:'animal-scarab-swarm',name:'ENXAME VOADOR',desc:'Libélulas mágicas voam ao redor do adversário, atacando em seis investidas.',classId:ANIMAL_CLASS,kind:'animal',theme:'ward',cost:38,range:27,cooldown:11,duration:10.5,damage:4.7,ticks:6,interval:.76,speed:11.2,emerge:.40,reach:1.8,hp:16,height:1.5,radius:.4}),
 'animal-crocodile':Object.freeze({id:'animal-crocodile',name:'CROCODILO DE SOBEK',desc:'Um crocodilo gigante e lento de Sobek persegue o inimigo e dá duas mordidas pesadas.',classId:ANIMAL_CLASS,kind:'animal',theme:'ward',cost:60,range:32,cooldown:18,duration:18,damage:30,attacks:2,speed:4.3,emerge:1.10,reach:3.0,hp:42,height:1.5,radius:1.05})
});
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
export const animalSpell=id=>Object.hasOwn(ANIMAL_SPELLS,id);
export function createAnimalCharmerAuthority({T,readActor,readTargets,canStand,canRide=()=>true,avoidCircle=()=>null,canMove=()=>true,protectedTarget=(_owner,t)=>t,lineClear,hit,bind=()=>false,onEvent=()=>{},zone='first-nome',ground=0}){
 const active=new Map(),history=[],flat=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);let serial=0;
 const barrierMargin=r=>r.kind==='crocodile'?2.45:r.kind==='cobra'?1.65:1.20;
 const groundOf=()=>typeof ground==='function'?ground():ground;
 const actor=id=>readActor(id);
 const seek=(owner,id)=>readTargets(owner).find(t=>t.id===id&&t.alive!==false&&!t.hidden);
 const emit=(phase,r,extra={})=>{onEvent(phase,{id:r.id,owner:r.owner,target:r.target,spell:r.spec.id,kind:r.kind,position:r.position.clone(),direction:r.direction.clone(),phase:r.phase,age:r.age,phaseAge:r.phaseAge,health:r.health,rideSpeed:r.rideSpeed??0,...extra});};
 function phase(r,name){if(r.kind==='crocodile')r.previousSeat=aaMotion(r);r.phase=name;r.phaseAge=0;emit('phase',r);}
 function end(r,reason){if(!active.delete(r.id))return;emit('end',r,{reason});history.push({id:r.id,owner:r.owner,spell:r.spec.id,hits:r.hits,attempts:r.attempts,reason});if(history.length>24)history.shift();}
 function isActive(owner,id){return [...active.values()].some(r=>r.owner===owner&&r.spec.id===id);}
 function canCast(owner,id,target){
  const s=ANIMAL_SPELLS[id],a=actor(owner),t=seek(owner,target);
  return !!s&&a?.alive&&a.profile?.classId===ANIMAL_CLASS&&!!t&&flat(a.position,t.position)<=s.range&&!isActive(owner,id)&&[...active.values()].filter(r=>r.owner===owner).length<2;
 }
 function summon(owner,id,target){
  if(!canCast(owner,id,target))return false;
  const s=ANIMAL_SPELLS[id],a=actor(owner),t=seek(owner,target),direction=t.position.clone().sub(a.position).setY(0);
  if(direction.lengthSq()<.001)direction.copy(a.forward??new T.Vector3(0,0,1));direction.normalize();
  const kind=id==='animal-cobra'?'cobra':id==='animal-crocodile'?'crocodile':'swarm';
  let p=null;for(const step of (kind==='crocodile'?[3.85,3.2,2.5,1.8]:kind==='cobra'?[2.8,2.3,1.65,1.1]:[1.65,1.1,.65,0])){for(const side of [0,.65,-.65]){const q=a.position.clone().addScaledVector(direction,step).add(new T.Vector3(-direction.z*side,0,direction.x*side)).setY(groundOf());if(canStand(q,s.radius)&&canMove(owner,q,q,s.radius)){p=q;break;}}if(p)break;}
  if(!p)return false;
  const r={id:'animal-'+(++serial),owner,target,spec:s,kind,position:p,direction,phase:'emerge',age:0,phaseAge:0,health:s.hp,hits:0,attempts:0,wait:0,delivered:false};active.set(r.id,r);emit('spawn',r,{duration:s.emerge});return true;
 }
 function move(r,t,dt,stop){
  if(r.kind==='swarm')r.position.y+=(t.position.y+.85-r.position.y)*clamp(dt*5,0,1);
  const desired=t.position.clone().sub(r.position).setY(0),d=desired.length();if(d<.0001)return 0;desired.normalize();
  const turn=clamp(dt*9,0,1);r.direction.lerp(desired,turn).normalize();
  const step=Math.min(r.spec.speed*dt,Math.max(0,d-stop));
  if(step<=.001)return 0;
  for(const a of [0,.65,-.65,1.22,-1.22]){
   const v=desired.clone().applyAxisAngle(new T.Vector3(0,1,0),a),q=r.position.clone().addScaledVector(v,step).setY(r.kind==='swarm'?r.position.y:groundOf());
   if(canStand(q,r.spec.radius)&&canMove(r.owner,r.position,q,barrierMargin(r))&&lineClear(r.position.clone().add(new T.Vector3(0,.22,0)),q.clone().add(new T.Vector3(0,.22,0)))){r.position.copy(q);r.direction.lerp(v,clamp(dt*12,0,1)).normalize();return step;}
  }
  return 0;
 }
 function contact(r,t,index){
  if(!t||(r.kind==='swarm'?Math.abs(t.position.y+.85-r.position.y)>1.2:Math.abs(t.position.y-groundOf())>(r.kind==='crocodile'?1.10:2.0))||flat(t.position,r.position)>r.spec.reach+.56)return {kind:'miss'};
  if(r.mounted&&t.position.clone().sub(r.position).setY(0).normalize().dot(r.direction)<.42)return {kind:'miss'};
  const source=r.position.clone().addScaledVector(r.direction,r.kind==='crocodile'?1.9:r.kind==='cobra'?1.85:Math.min(1.0,flat(t.position,r.position)*.6)).add(new T.Vector3(0,r.kind==='cobra'?.70:r.kind==='crocodile'?.66:.18,0));
  if(!lineClear(source,t.chest))return {kind:'miss'};
  const res=hit({actor:r.owner,target:t.id,spell:r.spec.id,damage:r.spec.damage,origin:source,point:t.chest.clone(),castId:r.id,strike:index,kind:'summon',push:r.kind==='crocodile'?1.25:0})??{kind:'miss'};
  if(res.kind==='impact'){r.hits++;if(r.kind==='cobra'&&bind(t.id,r.spec.bind,r.owner,r.id)){phase(r,'bind');r.boundFor=r.spec.bind; r.position.copy(t.position).setY(groundOf());}}
  if(res.kind==='impact'||res.kind==='blocked'){r.attempts++;emit('contact',r,{result:res.kind,point:res.point?.clone?.()??t.chest.clone(),normal:res.normal?.clone?.()});}
  return res;
 }
 const ownCroc=owner=>[...active.values()].find(r=>r.owner===owner&&r.kind==='crocodile'&&!['emerge','retreat'].includes(r.phase));
 const mounted=owner=>{const r=ownCroc(owner);return r?.mounted?r:null;};
 const seat=r=>{const m=aaMotion(r),old=r.previousSeat,w=Math.min(1,r.phaseAge/.12);if(old&&w<1)for(const k of ['x','y','z'])m[k]=old[k]+(m[k]-old[k])*w;return r.position.clone().addScaledVector(r.direction,m.z).addScaledVector(new T.Vector3(r.direction.z,0,-r.direction.x),m.x).setY(groundOf()+m.y-.735);};
 function board(owner){const r=ownCroc(owner),a=actor(owner);if(!r||r.mounted||!a?.alive||a.stunned||a.frozen||a.grounded||a.gear!=null||!a.falling||r.age<(r.remountAt??0))return null;
  const p=a.position.clone().sub(seat(r)),side=new T.Vector3(r.direction.z,0,-r.direction.x);
  if(Math.abs(p.dot(side))>CROC_RIDE.boardWidth||Math.abs(p.dot(r.direction))>CROC_RIDE.boardLength||a.position.y>seat(r).y+.735+.20||a.position.y<seat(r).y+.735-.45||r.phase==='strike')return null;
  r.mounted=true;r.rideSpeed=0;r.delivered=false;phase(r,'ridden-idle');return r;
 }
 function unmount(owner){const r=mounted(owner);if(!r)return null;r.mounted=false;r.remountAt=r.age+CROC_RIDE.remountDelay;r.rideSpeed=0;
  phase(r,r.attempts>=r.spec.attacks?'retreat':'pursue');return r;}
 function ride(owner,direction,dt){const r=mounted(owner);if(!r)return null;if(r.phase==='ridden-strike'||r.phase==='ridden-recover')return r;
  const vec=direction.clone().setY(0),power=clamp(vec.length(),0,1),turn=clamp(dt*7,0,1),oldDir=r.direction.clone();if(power>.025){vec.normalize();r.direction.lerp(vec,turn).normalize();if(r.direction.lengthSq()<.01)r.direction.copy(oldDir);}
  const clear=(p,d)=>[-2.55,0,2.55].every(offset=>{const q=p.clone().addScaledVector(d,offset);return canStand(q,r.spec.radius)&&canRide(r.owner,q,offset>0?.58:r.spec.radius);});
  if(!clear(r.position,r.direction))r.direction.copy(oldDir);
  r.rideSpeed+=(power*r.spec.speed-r.rideSpeed)*clamp(dt*8,0,1);const q=r.position.clone().addScaledVector(r.direction,r.rideSpeed*dt).setY(groundOf());
  if(r.rideSpeed>.05&&clear(q,r.direction)&&canMove(r.owner,r.position,q,barrierMargin(r))&&lineClear(r.position.clone().add(new T.Vector3(0,.22,0)),q.clone().add(new T.Vector3(0,.22,0))))r.position.copy(q);else r.rideSpeed=0;
  const next=r.rideSpeed>.08?'ridden-walk':'ridden-idle';if(r.phase!==next)phase(r,next);
  const t=seek(owner,r.target);emit('frame',r,{targetPosition:t?.position.clone(),targetChest:t?.chest.clone(),emerge:r.spec.emerge,mounted:true});return r;
 }
 function bite(owner,target){const r=mounted(owner),t=seek(owner,target);if(!r||!t||r.attempts>=r.spec.attacks||r.phase==='ridden-strike'||r.phase==='ridden-recover')return false;
  const d=t.position.clone().sub(r.position).setY(0);if(d.lengthSq()>.001){d.normalize();if([-2.55,0,2.55].every(offset=>canStand(r.position.clone().addScaledVector(d,offset),r.spec.radius)))r.direction.copy(d);}r.target=t.id;r.delivered=false;r.rideSpeed=0;phase(r,'ridden-strike');return true;}
 function tick(r,dt){
  const a=actor(r.owner);let t=seek(r.owner,r.target);if(r.mounted&&!t&&a?.alive){t=readTargets(r.owner).find(x=>x.alive!==false&&!x.hidden);if(t)r.target=t.id;}if(!a?.alive||!t){end(r,'target-lost');return;}const evicted=avoidCircle(r.owner,r.position,barrierMargin(r));if(evicted){r.position.copy(evicted);r.delivered=false;phase(r,r.mounted?'ridden-idle':'pursue');}t=protectedTarget(r.owner,t,r.position);if(r.health<=0){end(r,'defeated');return;}
  r.age+=dt;r.phaseAge+=dt;if(r.age>=r.spec.duration){end(r,'expired');return;}
  if(r.mounted){
   if(a.stunned||a.frozen||!a.alive){unmount(r.owner);}
   else if(r.phase==='ridden-strike'){if(!r.delivered&&r.phaseAge>=AA_BITE_CONTACT){r.delivered=true;contact(r,t,r.attempts);}if(r.phaseAge>=AA_BITE_DURATION)phase(r,'ridden-recover');}
   else if(r.phase==='ridden-recover'&&r.phaseAge>=.76)phase(r,'ridden-idle');
   if(active.has(r.id))emit('frame',r,{targetPosition:t.position.clone(),targetChest:t.chest.clone(),emerge:r.spec.emerge,mounted:!!r.mounted});return;
  }
  if(r.phase==='emerge'){if(r.phaseAge>=r.spec.emerge)phase(r,r.kind==='crocodile'?'boardable':'pursue');}
  else if(r.phase==='boardable'){if(r.phaseAge>=2.5)phase(r,'pursue');}
  else if(r.kind==='swarm'){
   const d=flat(r.position,t.position);if(r.phase!=='retreat')move(r,t,dt,.32);
   if(r.phase==='pursue'&&d<=r.spec.reach)phase(r,'orbit');
   if(r.phase==='orbit'){
    if(d>r.spec.reach+2.2){phase(r,'pursue');}
    else if(r.age>=1.65&&r.wait<=0&&Math.abs(t.position.y+.85-r.position.y)<=1.2){const h=contact(r,t,r.attempts);if(h.kind!=='miss')r.wait=r.spec.interval;if(r.attempts>=r.spec.ticks){phase(r,'retreat');}}
    else r.wait-=dt;
   }
   if(r.phase==='retreat'&&r.phaseAge>.65){end(r,'complete');return;}
  }else if(r.phase==='pursue'){
   const distance=flat(r.position,t.position);
   if(distance<=r.spec.reach&&Math.abs(t.position.y-groundOf())<=(r.kind==='cobra'?2.0:1.10)){phase(r,'strike');r.delivered=false;}
   else move(r,t,dt,r.spec.reach-.08);
  }else if(r.phase==='strike'){
   const distance=flat(r.position,t.position);
   if(!r.delivered&&r.phaseAge>=(r.kind==='cobra'?.38:AA_BITE_CONTACT)){r.delivered=true;const h=contact(r,t,r.attempts);if(r.phase==='bind'){}else if(r.kind==='cobra'&&h.kind!=='miss'){phase(r,'retreat');}else if(r.kind==='crocodile'&&r.attempts>=r.spec.attacks){phase(r,'retreat');}}
   if(r.phase==='strike'&&r.phaseAge>=(r.kind==='cobra'?.85:AA_BITE_DURATION))phase(r,'recover');
   if(r.phase==='strike'&&distance>r.spec.reach+2&& !r.delivered)phase(r,'pursue');
  }else if(r.phase==='bind'){
   if(r.phaseAge>=r.boundFor){phase(r,'retreat');}
   else {const d=t.position.clone().sub(r.position).setY(0);if(d.lengthSq()>.001)r.direction.lerp(d.normalize(),clamp(dt*6,0,1)).normalize();}
  }else if(r.phase==='recover'){if(r.phaseAge>=(r.kind==='cobra'?.30:.76))phase(r,'pursue');}
  else if(r.phase==='retreat'&&r.phaseAge>.75){end(r,'complete');return;}
  if(active.has(r.id))emit('frame',r,{targetPosition:t.position.clone(),targetChest:t.chest.clone(),emerge:r.spec.emerge});
 }
 function update(dt){for(const r of [...active.values()])tick(r,clamp(dt,0,.12));}
 function targetsOf(owner){return [...active.values()].filter(r=>r.owner===owner&&r.phase!=='emerge'&&r.phase!=='retreat').map(r=>({id:r.id,position:r.position.clone(),chest:r.position.clone().add(new T.Vector3(0,r.kind==='cobra'?.8:r.kind==='crocodile'?.75:.2,0)),height:r.spec.height,radius:r.spec.radius+.20,contactRadius:r.spec.radius,health:r.health,maxHealth:r.spec.hp,animal:true,kind:'summon',receiveHit:({damage=1}={})=>{if(!active.has(r.id)||r.health<=0||damage<=0)return false;r.health=Math.max(0,r.health-damage);emit('hurt',r);if(r.health<=0)end(r,'defeated');return true;}}));}
 return {canCast,summon,update,targetsOf,isActive,ownCroc,mounted,board,unmount,ride,bite,seat,clear(){for(const r of [...active.values()])end(r,'cancel');},inspect:()=>({history:history.slice(),active:[...active.values()].map(r=>({id:r.id,owner:r.owner,target:r.target,spell:r.spec.id,phase:r.phase,phaseAge:r.phaseAge,position:r.position.toArray(),hits:r.hits,attempts:r.attempts,health:r.health,mounted:!!r.mounted,direction:r.direction.toArray()}))})};
}
