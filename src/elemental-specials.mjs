import {QUAKE_FRONT,quakeDistanceAt,quakeFrontContains,fitQuakeDiamond} from './quake-front.mjs?v=cdv-unified-20261230-73';
// Character-specific original game adaptations, not purported canonical words.
// This controller owns release/telegraph/timing only. The arena/training adapter
// remains authoritative for shield, damage, energy, knockback and target state.
const make=(id,actor,name,short,cost,range,color,blurb,extra)=>Object.freeze({id,actor,name,short,cost,range,color,blurb,...extra});
export const ELEMENTAL_SPELLS=Object.freeze({
 'elemental-water-wave':make('elemental-water-wave','water','MAW','Onda de impacto',27,28,0x84bdce,'Uma onda de água avança, atinge e empurra o adversário.',{motion:'water-wave',width:2.8,speed:13.4,recover:1.35,cooldown:4.8,damage:17,push:2.5}),
 'elemental-ice-trail':make('elemental-ice-trail','water','SE-KEBEB','Trilha congelante',35,28,0xa3d9ed,'Cristais de gelo surgem sucessivamente no chão. Ao atingir o adversário, causam dano e o imobilizam temporariamente.',{motion:'ice-trail',width:.85,speed:15.2,recover:1.95,cooldown:7.0,damage:12,push:0,freezeDuration:2.3}),
 'elemental-frost-field':make('elemental-frost-field','water','GEADA DO NILO','Piso congelado e escorregadio',58,27,0xadeaff,'A geada se alastra a partir do mago e congela uma ampla área, fazendo os inimigos terrestres escorregarem. Magos de água são imunes.',{motion:'frost-field',radius:27,frontSpeed:15,duration:6.6,cooldown:13.0,recover:2.1,damage:8,strikes:8}),
 'alyssa-earth':make('alyssa-earth','alyssa','TERRA','Fratura em onda',24,30,0xb39761,'Uma sequência de rochas alcança o adversário a até 30 metros; a última, maior, o lança para trás se não for bloqueada.',{motion:'earth-palm',width:.78,speed:13.2,recover:1.95,damage:14}),
 'alyssa-quake':make('alyssa-quake','alyssa','TERREMOTO','Abalo sísmico',44,20,0xb39761,'Um abalo sísmico em losango nasce junto ao mago, atravessa a arena na direção do rival e mantém instável todo o piso atingido.',{motion:'earth-quake',radius:16.8,frontWidth:QUAKE_FRONT.width,frontLength:QUAKE_FRONT.length,frontSpeed:QUAKE_FRONT.speed,duration:8.8,cooldown:12.6,recover:2.77,strikes:8,damage:6,knockdown:true}),
 'amos-lightning':make('amos-lightning','amos','RELÂMPAGO','Descarga contínua',27,20,0x94d5ff,'Mantém uma descarga elétrica por três segundos e imobiliza o rival atingido.',{motion:'lightning-cast',travel:.13,recover:3.45,cooldown:7.8,duration:3.0,tickInterval:.50,ticks:6,damage:3.5}),
 'amos-storm':make('amos-storm','amos','TEMPESTADE','Trovoada',74,20,0x94d5ff,'Invoca uma grande tempestade de longa duração, ventos violentos e descargas que fraturam o solo.',{motion:'storm-charge',radius:16.8,windup:.25,interval:2.65,warning:.45,strikes:5,duration:14.4,cooldown:17,recover:3.6,damage:8})
});
export function elementalSpellsFor(profile){const id=typeof profile==='string'?profile:profile?.id;const affinity=profile?.custom&&profile.classId==='elemental'?{earth:'alyssa',air:'amos',water:'water'}[profile.elementId]:null;return Object.values(ELEMENTAL_SPELLS).filter(s=>s.actor===id||Boolean(affinity&&s.actor===affinity));}
export function canUseElementalSpell(profile,id){return elementalSpellsFor(profile).some(s=>s.id===id);}
const clamp=(x,min,max)=>Math.min(max,Math.max(min,x));
const isPoint=p=>p?.isVector3&&[p.x,p.y,p.z].every(Number.isFinite);
const flatDistance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
export function createElementalSpecials({T,readCaster,readTargets,readFloor,canUseSpell=(c,s)=>canUseElementalSpell(c.profile,s.id),readRoomBounds=()=>null,isGroundOccupied=()=>false,lineClear,canSpend,cannotSpendReason=()=>'Energia insuficiente.',spend,beginMotion,stopMotion=()=>{},resolveContact,previewContact=()=>null,onGroundStrike=()=>{},onBalance=()=>{},onShock=()=>{},readLightningHands=()=>null,quakeImmune=t=>((t.classId??t.profile?.classId)==='elemental'&&(t.elementId??t.profile?.elementId)==='earth')||t.earthAligned===true,onEffect=()=>{}}){
 const live=new Map();let pending=null,serial=0,clock=0;
 const snapshotPoint=(p)=>isPoint(p)?p.clone():null;
 const ctx=()=>{const c=readCaster?.();return c&&{...c,profile:c.profile,position:snapshotPoint(c.position),forward:snapshotPoint(c.forward)?.setY(0).normalize()};};
 function validCaster(c,s,zone=null){return Boolean(c&&canUseSpell(c,s)&&c.position&&c.forward?.lengthSq()>.9&&c.zone&&(zone==null||zone===c.zone)&&c.grounded!==false&&!c.blocked);}
 function floor(p,c){const y=readFloor?.(p,c.zone);return Number.isFinite(y)?y:null;}
 function clear(a,b,c,target=null){return lineClear?.(a,b,c.zone,target)===true;}
 function atFloor(p,c){const y=floor(p,c);return y==null?null:p.clone().setY(y);}
 function targets(c){
  return (readTargets?.(c)??[]).filter(t=>t&&t.id!=null&&t.id!==c.id&&t.zone===c.zone&&!t.hidden&&t.alive!==false&&isPoint(t.position));
 }
 function chest(t){return isPoint(t.chest)?t.chest.clone():t.position.clone().add(new T.Vector3(0,.88,0));}
 function choose(c,s,origin){
  const all=targets(c).filter(t=>{
   const delta=t.position.clone().sub(c.position).setY(0),d=delta.length();
   return d>.28&&d<=s.range&&(s.motion==='storm-charge'||delta.normalize().dot(c.forward)>=.63)&&clear(origin,chest(t),c,t);
  });
  // Honor arena lock when it is still a physically valid visible target.
  return all.find(t=>t.id===c.targetId)??(c.strictTarget?null:all.sort((a,b)=>flatDistance(a.position,c.position)-flatDistance(b.position,c.position))[0]??null);
 }
 function trace(c,s,origin){
  const path=[origin.clone()];let d=0;
  const bounds=readRoomBounds(c.zone);
  const ignoreObstacles=targets(c).map(t=>t.obstacle).filter(Boolean);
  for(let along=.20;along<=s.range+.20;along+=.20){
   const q=atFloor(origin.clone().addScaledVector(c.forward,Math.min(along,s.range)),c),last=path[path.length-1];
   if(!q||(bounds&&(q.x<bounds.min.x+.40||q.x>bounds.max.x-.40||q.z<bounds.min.z+.40||q.z>bounds.max.z-.40))||Math.abs(q.y-last.y)>.32||!clear(last.clone().add(new T.Vector3(0,.12,0)),q.clone().add(new T.Vector3(0,.12,0)),c,{ignoreObstacles}))break;
   d=Math.min(along,s.range);path.push(q);if(along>=s.range)break;
  }
  return {path,length:d};
 }
 const event=(phase,r,extra={})=>onEffect(phase,{id:r.id,spell:r.spec.id,zone:r.zone,point:r.point?.clone(),origin:r.origin?.clone(),forward:r.forward?.clone(),...extra});
 function settle(r,c,t,point,origin=r.origin,strike=0){
  // Revalidate the ID immediately before handing over to authoritative combat.
  const current=targets(c).find(x=>x.id===t?.id);
  if(!current)return {kind:'miss',point};
  const hit=resolveContact?.({spell:r.spec.id,actor:c.id,profile:c.profile,target:current.id,targetRef:current,zone:c.zone,point:point.clone(),origin:origin.clone(),...(['earth-quake','frost-field'].includes(r.spec.motion)?{fieldCenter:r.point.clone()}:{}),damage:r.spec.damage,channelTick:r.spec.motion==='lightning-cast',ticket:r.ticket,castId:r.id,strike})??{kind:'miss'};
  const kind=['impact','blocked','miss'].includes(hit.kind)?hit.kind:'miss';
  return {kind,point:snapshotPoint(hit.point)??point,normal:snapshotPoint(hit.normal),freezeDuration:Number.isFinite(hit.freezeDuration)?hit.freezeDuration:0,targetPoint:snapshotPoint(hit.targetPoint)};
 }
 function finish(r,reason='complete'){
  if(r.shocked){r.shocked=false;onShock({target:r.target,active:false,castId:r.id,reason});}
  for(const [id,m] of r.balancing??[])if(m.active)onBalance({target:id,active:false,castId:r.id,reason,spell:r.spec.id});
  live.delete(r.id);event('end',r,{reason});
 }
 function release(task,data={}){
  if(pending!==task||task.released)return false;
  const c=ctx(),s=task.spec;
  if(!validCaster(c,s,task.zone)||!canSpend?.(s.cost,c,s)){pending=null;stopMotion(s);event('cancel',task,{reason:'interrupted'});return false;}
  let origin=snapshotPoint(data.position);
  if(!origin){pending=null;stopMotion(s);event('cancel',task,{reason:'no-authored-palm'});return false;}
  // Never pretend a palm contacted a floor if the donor/new rig missed.
  if(s.motion==='earth-palm'||s.motion==='earth-quake'||s.motion==='ice-trail'||s.motion==='frost-field'){
   const ground=atFloor(origin,c);
   if(!ground||Math.abs(origin.y-ground.y)>.13){pending=null;stopMotion(s);event('cancel',task,{reason:'no-floor-contact'});return false;}
   origin=ground;
  }
  if(s.motion==='water-wave'){origin=atFloor(c.position.clone().addScaledVector(c.forward,.45),c);if(!origin){pending=null;stopMotion(s);event('cancel',task,{reason:'no-ground'});return false;}}
  const paid=spend?.(s.cost,c,s);if(!paid){pending=null;stopMotion(s);event('cancel',task,{reason:'energy'});return false;}
  task.released=true;pending=null;
  const r={id:task.id,spec:s,ticket:paid===true?null:paid,zone:c.zone,origin,point:origin.clone(),forward:c.forward.clone(),age:0,progress:0,next:0,marks:[],hit:false};
  live.set(r.id,r);
  if(['earth-palm','water-wave','ice-trail'].includes(s.motion)){
   // Earth starts at the authored palm, then follows the actual selected
   // target's bearing (including a rival behind the caster). The ray stays
   // straight after release, so a lateral dodge is a genuine escape.
   if(['earth-palm','water-wave','ice-trail'].includes(s.motion)){
    const target=targets(c).find(t=>t.id===c.targetId)??(!c.strictTarget?targets(c).sort((a,b)=>flatDistance(a.position,origin)-flatDistance(b.position,origin))[0]:null);
    const direction=target?.position.clone().sub(origin).setY(0);
    if(direction&&direction.lengthSq()>.0025)r.forward.copy(direction.normalize());
   }
   const q=trace({...c,forward:r.forward},s,origin);r.path=q.path;r.length=q.length;
   r.point=r.path[r.path.length-1].clone();event('release',r,{path:r.path.map(p=>p.clone()),length:r.length,speed:s.speed,width:s.width,freezeDuration:s.freezeDuration??0});
  }else if(s.motion==='frost-field'){
   r.radius=s.radius;r.speed=s.frontSpeed;r.travel=s.radius/r.speed;r.total=r.travel+s.duration;r.balancing=new Map();
   event('release',r,{radius:r.radius,duration:s.duration,total:r.total,travel:r.travel,frontSpeed:r.speed});
  }else if(s.motion==='earth-quake'){
   const pick=choose(c,s,origin.clone().add(new T.Vector3(0,.2,0)));
   // Palm contact is the nearest vertex of a rotated square, never a target-centered epicenter.
   const delta=pick?.position.clone().sub(origin).setY(0)??c.forward.clone();
   if(delta.lengthSq()<.001)delta.copy(c.forward);
   r.forward.copy(delta.normalize());
   r.bounds=readRoomBounds(c.zone);r.length=fitQuakeDiamond(origin,r.forward,r.bounds,pick?flatDistance(origin,pick.position):0,s.frontLength);r.width=r.length;r.speed=r.length/2;
   r.travel=r.length/r.speed;r.total=s.duration+r.travel;
   r.point.copy(origin).addScaledVector(r.forward,r.length*.5);
   r.balancing=new Map();
   event('release',r,{radius:s.radius,duration:s.duration,total:r.total,travel:r.travel,frontWidth:r.width,frontLength:r.length,frontSpeed:r.speed,length:r.length});
  }else{
   const pick=choose(c,s,origin);
   if(s.motion==='lightning-cast'){
    r.target=pick?.id??null;r.point=pick?chest(pick):origin.clone().addScaledVector(c.forward,s.range);
    const shield=pick&&previewContact({spell:s.id,actor:c.id,target:pick.id,origin:origin.clone(),point:r.point.clone(),zone:c.zone});
    if(isPoint(shield?.point)){r.point.copy(shield.point);r.projected=true;}
    // A miss beam must not pass into another room through a wall.
    if(!clear(origin,r.point,c,pick)){let lo=0,hi=1;for(let i=0;i<12;i++){const m=(lo+hi)*.5;if(clear(origin,origin.clone().lerp(r.point,m),c,pick))lo=m;else hi=m;}r.point.lerpVectors(origin,r.point,lo);r.target=null;}
    event('release',r,{travel:s.travel,duration:s.duration,hands:Array.isArray(data.hands)?data.hands.filter(isPoint).slice(0,2).map(p=>p.clone()):[]});
   }else{
    r.environment=[];r.usedGround=[];r.target=task.target??pick?.id??null;r.point=task.stormCenter?.clone()??atFloor(pick?.position??c.position.clone().addScaledVector(c.forward,Math.min(4,s.range)),c)??atFloor(c.position,c);
    if(!r.point){finish(r,'no-ground');return false;}
    event('release',r,{radius:s.radius,strikes:s.strikes,duration:s.duration});
   }
  }
  return true;
 }
 function stormCenter(c,s,p){const room=readRoomBounds(c.zone),q=atFloor(p,c);if(!q)return null;if(room){const margin=s.radius+1;for(const axis of ['x','z']){const l=room.min[axis]+margin,h=room.max[axis]-margin;q[axis]=l<=h?clamp(q[axis],l,h):(room.min[axis]+room.max[axis])*.5;}}return q;}
 function cast(id){
  const s=ELEMENTAL_SPELLS[id],c=ctx();
  if(!s||!validCaster(c,s)||pending||live.size>=2||[...live.values()].some(r=>r.spec.id===id))return {ok:false,message:'Especialidade indisponível neste momento.'};
  if(!canSpend?.(s.cost,c,s))return {ok:false,message:cannotSpendReason(s.cost,c,s)};
  const task={id:++serial,spec:s,zone:c.zone,origin:c.position.clone(),point:c.position.clone(),forward:c.forward.clone(),started:clock,released:false};
  if(s.motion==='storm-charge'){
   const pick=choose(c,s,c.position.clone().add(new T.Vector3(0,1,0)));
   task.target=pick?.id??null;task.stormCenter=stormCenter(c,s,pick?.position??c.position.clone().addScaledVector(c.forward,Math.min(4,s.range)))??atFloor(c.position,c);
   if(!task.stormCenter)return {ok:false,message:'Sem superfície para a tempestade.'};
   task.point.copy(task.stormCenter);
  }
  pending=task;event('charge',task,{radius:s.radius});
  if(!beginMotion?.(s,data=>release(task,data))){pending=null;event('cancel',task,{reason:'motion-unavailable'});return {ok:false,message:'Movimento de conjuração indisponível.'};}
  return {ok:true,message:s.name+' · conjurando.'};
 }
 function updateEarth(r,c,previous){
  const s=r.spec,newD=Math.min(r.length,r.age*s.speed);
  const crossed=targets(c).map(t=>{const shield=previewContact({spell:s.id,actor:c.id,target:t.id,origin:r.origin.clone(),point:chest(t),zone:c.zone});const contact=isPoint(shield?.point)?shield.point:t.position;
   const d=contact.clone().sub(r.origin).setY(0),along=d.dot(r.forward),side=d.addScaledVector(r.forward,-along).length();return {t,along,side,contact};})
   .filter(q=>q.along>=Math.max(.16,previous-.10)&&q.along<=newD+.09&&q.along<=r.length+.08&&q.side<=s.width&&Math.abs(q.t.position.y-(floor(q.t.position,c)??-999))<=(s.motion==='water-wave'?.85:.40)&&clear(r.origin.clone().add(new T.Vector3(0,.18,0)),q.t.position.clone().add(new T.Vector3(0,.18,0)),c,q.t))
   .sort((a,b)=>a.along-b.along)[0];
  r.progress=newD;
  if(crossed&&!r.hit){
   const impact=settle(r,c,crossed.t,crossed.contact===crossed.t.position?chest(crossed.t):crossed.contact);
   if(impact.kind!=='miss'){
    r.hit=true;r.length=Math.min(r.length,Math.max(0,crossed.along));r.progress=Math.min(r.progress,r.length);
    // The impact and the large terminal rock share the precise same contact
    // location and simulation tick; never use the post-knockback target.
    const terminal=s.motion==='earth-palm'?atFloor(impact.kind==='blocked'?impact.point:crossed.t.position,c):null;
    if(terminal){r.terminal=true;event('earth-terminal',r,{point:terminal,kind:impact.kind});}
    event(impact.kind,r,{point:impact.point,normal:impact.normal,freezeDuration:impact.freezeDuration??0,targetPoint:impact.targetPoint??crossed.t.position.clone()});
    if(impact.kind==='impact'&&impact.freezeDuration>0)r.holdUntil=r.age+impact.freezeDuration+.24;
   }
  }
  if(s.motion==='earth-palm'&&!r.terminal&&newD>=r.length-.0001){
   r.terminal=true;event('earth-terminal',r,{point:r.path.at(-1).clone(),kind:'miss'});
  }
  event('progress',r,{length:r.length,distance:r.progress});
  if(r.age>Math.max(r.length/s.speed+(s.motion==='ice-trail'?1.3:s.motion==='earth-palm'?1.65:.76),r.holdUntil??0))finish(r);
 }
 function updateQuake(r,c,prev){
  const s=r.spec,age=r.age,prior=prev,total=r.total??s.duration,front=quakeDistanceAt(age,r.length,r.speed);
  r.progress=front;
  // Combat and rendering use the same strip coordinate. Every crossed row
  // remains unstable until the whole field expires.
  event('progress',r,{distance:front,length:r.length});
  const eligible=t=>!quakeImmune(t)&&quakeFrontContains(r,t.position,front,r.bounds)&&Math.abs(t.position.y-(floor(t.position,c)??-999))<=.35&&clear(r.origin.clone().add(new T.Vector3(0,.15,0)),t.position.clone().add(new T.Vector3(0,.15,0)),c,t);
  const now=new Map(targets(c).filter(eligible).map(t=>[t.id,t]));
  // Each affected actor is tracked once per field. Jumping, leaving radius,
  // ward activation or defeat exits balance; no forced root motion/fall there.
  for(const [id,m] of r.balancing){
   if(m.done)continue;const t=now.get(id),behind=t&&previewContact({spell:s.id,actor:c.id,target:id,origin:r.origin.clone(),point:chest(t),zone:c.zone});
   if(m.active&&(!t||isPoint(behind?.point))){m.active=false;onBalance({target:id,active:false,castId:r.id,reason:t?'ward':'escape'});}
  }
  for(const [id,t] of now){
   let m=r.balancing.get(id);
   if(!m){if(r.balancing.size>=s.strikes)continue;m={index:r.balancing.size,active:false,done:false};r.balancing.set(id,m);}
   if(m.done)continue;
   const shield=previewContact({spell:s.id,actor:c.id,target:id,origin:r.origin.clone(),point:chest(t),zone:c.zone});
   if(isPoint(shield?.point)){m.done=true;const h=settle(r,c,t,chest(t),r.origin,m.index);event(h.kind,r,{point:h.point,normal:h.normal,knockdown:false});continue;}
   if(!m.active&&age<total-.02&&t.kind!=='summon'&&t.kind!=='construct'){
    m.active=true;onBalance({target:id,active:true,castId:r.id,duration:Math.max(0,total-age),zone:r.zone});
   }
  }
  event('balance-points',r,{points:[...r.balancing].filter(([id,m])=>m.active&&now.has(id)).map(([id])=>now.get(id).position)});
  if(prior<total&&age>=total){
   let hits=0;
   for(const [id,m] of r.balancing){
    if(m.active){m.active=false;onBalance({target:id,active:false,castId:r.id,reason:'field-end'});}
    const victim=now.get(id);if(!victim||m.done)continue;m.done=true;
    const h=settle(r,c,victim,chest(victim),r.origin,m.index);event(h.kind,r,{point:h.point,normal:h.normal,knockdown:h.kind==='impact'});if(h.kind==='impact')hits++;
   }
   if(!r.balancing.size)event('miss',r,{point:r.point,knockdown:false});
   finish(r);
  }
 }
 function updateFrost(r,c,previous){
  const s=r.spec,age=r.age,front=Math.min(r.radius,r.age*r.speed);r.progress=front;
  event('progress',r,{distance:front,length:r.radius});
  const eligible=t=>!(t.classId==='elemental'&&t.elementId==='water')&&t.kind!=='construct'&&t.kind!=='summon'&&flatDistance(t.position,r.origin)<=front&&Math.abs(t.position.y-(floor(t.position,c)??-999))<=.14&&clear(r.origin.clone().add(new T.Vector3(0,.15,0)),t.position.clone().add(new T.Vector3(0,.15,0)),c,t);
  const current=new Map(targets(c).filter(eligible).map(t=>[t.id,t]));
  for(const [id,m] of r.balancing){const t=current.get(id),shield=t&&previewContact({spell:s.id,actor:c.id,target:id,origin:r.origin.clone(),point:chest(t),zone:c.zone});
   if(m.active&&(!t||isPoint(shield?.point))){m.active=false;onBalance({target:id,active:false,castId:r.id,spell:s.id,reason:t?'ward':'escape'});}
  }
  for(const [id,t] of current){
   let m=r.balancing.get(id);if(!m){if(r.balancing.size>=s.strikes)continue;m={index:r.balancing.size,active:false,done:false};r.balancing.set(id,m);}
   if(m.done)continue;
   const ward=previewContact({spell:s.id,actor:c.id,target:id,origin:r.origin.clone(),point:chest(t),zone:c.zone});
   if(isPoint(ward?.point)){m.done=true;const h=settle(r,c,t,chest(t),r.origin,m.index);event(h.kind,r,{point:h.point,normal:h.normal});continue;}
   if(!m.active&&age<r.total-.05){m.active=true;onBalance({target:id,active:true,castId:r.id,spell:s.id,duration:r.total-age,origin:r.origin.clone()});}
  }
  if(previous<r.total&&age>=r.total){for(const [id,m] of r.balancing){if(m.active){m.active=false;onBalance({target:id,active:false,spell:s.id,castId:r.id,reason:'field-end'});}
    if(m.done||!current.has(id))continue;const h=settle(r,c,current.get(id),chest(current.get(id)),r.origin,m.index);event(h.kind,r,{point:h.point,normal:h.normal});}finish(r);}
 }
 function updateLightning(r,c,prev){
  const s=r.spec,hands=readLightningHands?.(c);if(Array.isArray(hands)&&hands.length===2&&hands.every(isPoint))r.origin.copy(hands[0]).lerp(hands[1],.5);
  if(c.blocked||c.grounded===false){finish(r,'interrupted');return;}
  const t=targets(c).find(t=>t.id===r.target);
  const valid=t&&flatDistance(c.position,t.position)<=s.range&&clear(r.origin,chest(t),c,t);
  if(!valid&&r.age>=s.travel){if(!r.hit)event('miss',r,{point:r.point});finish(r,'target-lost');return;}
  if(valid){const pt=chest(t),shield=previewContact({spell:s.id,actor:c.id,target:t.id,origin:r.origin.clone(),point:pt,zone:c.zone});r.point.copy(isPoint(shield?.point)?shield.point:pt);event('lightning-follow',r,{point:r.point.clone(),targetPoint:t.position.clone(),hands:hands?.map(p=>p.clone())??[]});}
  if(r.age<s.travel)return;
  r.tick??=0;
  while(r.tick<s.ticks&&r.age>=s.travel+r.tick*s.tickInterval){
   const victim=targets(c).find(t=>t.id===r.target);
   if(!victim||!clear(r.origin,chest(victim),c,victim)){finish(r,'target-lost');return;}
   const impact=settle(r,c,victim,chest(victim),r.origin,r.tick);
   event(impact.kind,r,{point:impact.point,normal:impact.normal,targetPoint:victim.position.clone(),channel:r.tick});
   if(impact.kind!=='impact'){finish(r,impact.kind==='blocked'?'ward':'miss');return;}
   r.hit=true;r.tick++;
   if(!r.shocked&&victim.kind==='actor'){r.shocked=true;onShock({target:victim.id,active:true,castId:r.id,duration:s.duration});}
   if(!targets(c).some(x=>x.id===r.target)){finish(r,'target-defeated');return;}
  }
  if(r.age>=s.travel+s.duration)finish(r);
 }
 const STORM_GROUND_TIMES=[.85,1.38,2.03,2.97,3.41,4.32,5.08,5.58,6.65,7.24,8.24,9.13,10.06,10.62,11.60,12.36,13.21,13.77];
 function groundOccupied(p,c){return flatDistance(c.position,p)<1.20||targets(c).some(x=>flatDistance(x.position,p)<1.05)||isGroundOccupied(p,c.zone)===true;}
 function groundValid(q,c,r,requireEmpty=true){if(!q||flatDistance(q,r.point)>r.spec.radius||isGroundOccupied(q,c.zone)===true||requireEmpty&&groundOccupied(q,c))return false;const floorY=floor(q,c);if(floorY==null||Math.abs(floorY-q.y)>.18)return false;return clear(r.origin.clone().setY(q.y+.30),q.clone().setY(q.y+.20),c);}
 function chooseGround(r,c,i){
  const room=readRoomBounds(c.zone),minX=room?.min?.x??r.point.x-4.2,maxX=room?.max?.x??r.point.x+4.2,minZ=room?.min?.z??r.point.z-4.2,maxZ=room?.max?.z??r.point.z+4.2;
  if(maxX-minX<2.2||maxZ-minZ<2.2)return null;
  const cx=r.point.x,cz=r.point.z,rx=Math.min(r.spec.radius,(maxX-minX)*.5-.95),rz=Math.min(r.spec.radius,(maxZ-minZ)*.5-.95);
  for(let j=0;j<9;j++){
   const a=(i+j*.45)*2.39996+r.id*.38,rad=.30+((i+j*3)%7)*.095;
   const q=atFloor(new T.Vector3(cx+Math.cos(a)*rx*rad,c.position.y,cz+Math.sin(a)*rz*rad),c);
   if(q&&q.x>minX+.8&&q.x<maxX-.8&&q.z>minZ+.8&&q.z<maxZ-.8&&groundValid(q,c,r)&&!r.usedGround.some(p=>flatDistance(p,q)<2.1))return q;
  }
  return null;
 }
 function groundImpact(r,c,id,q){
  if(!groundValid(q,c,r,false)){event('ground-skip',r,{strike:id,point:q?.clone()??r.point.clone()});return false;}
  const victim=targets(c).filter(t=>flatDistance(t.position,q)<=1.25&&Math.abs(t.position.y-q.y)<.75&&clear(r.origin,chest(t),c,t)).sort((a,b)=>flatDistance(a.position,q)-flatDistance(b.position,q))[0];
  if(victim){const impact=settle(r,c,victim,chest(victim),r.origin,id);event('strike',r,{strike:id,point:q.clone(),impact:impact.point.clone(),kind:impact.kind,normal:impact.normal});if(impact.kind==='blocked')return true;}
  const point=q.clone();event('ground-strike',r,{strike:id,point:point.clone(),kind:'ground',environment:true});
  onGroundStrike({zone:r.zone,spell:'amos-storm',kind:'ground',point,groundContact:true,floor:point.y,castId:r.id,strike:id});
  return true;
 }
 function updateStorm(r,c){
  const s=r.spec;
  for(let i=0;i<s.strikes;i++){
   const markAt=s.windup+i*s.interval;
   if(r.age>=markAt&&!r.marks[i]){
    const t=targets(c).filter(x=>flatDistance(x.position,r.point)<=s.radius&&clear(r.origin,chest(x),c,x)).sort((a,b)=>(a.id===r.target?-1:0)-(b.id===r.target?-1:0)||flatDistance(a.position,r.point)-flatDistance(b.position,r.point))[0];
    const q=t?atFloor(t.position,c):chooseGround(r,c,i);
    r.marks[i]={point:q??null,target:t?.id??null,done:false};
    if(q)event('warning',r,{strike:i,point:q.clone(),radius:1.25,duration:s.warning});
   }
   const m=r.marks[i];
   if(m&&!m.done&&r.age>=markAt+s.warning){
    m.done=true;if(!m.point)continue;const t=targets(c).find(q=>q.id===m.target);
    const ok=t&&flatDistance(t.position,m.point)<=1.25&&Math.abs(t.position.y-m.point.y)<.75&&flatDistance(t.position,r.point)<=s.radius&&clear(r.origin,chest(t),c,t);
    const impact=ok?settle(r,c,t,chest(t),r.origin,i):{kind:'miss',point:m.point};
    event('strike',r,{strike:i,point:m.point.clone(),impact:impact.point.clone(),kind:impact.kind,normal:impact.normal});
    if(impact.kind==='miss')groundImpact(r,c,'miss-'+i,m.point);else if(impact.kind==='impact'&&groundValid(m.point,c,r,false))onGroundStrike({zone:r.zone,spell:s.id,kind:'ground',point:m.point.clone(),groundContact:true,floor:m.point.y,castId:r.id,strike:i});
   }
  }
  // All additional lightning is floor scenery. Space the impacts over the room,
  // use only clear ground and recheck occupants at the exact strike instant.
  for(let i=0;i<STORM_GROUND_TIMES.length;i++){
   const when=STORM_GROUND_TIMES[i],id='env-'+i;
   if(r.age>=when-s.warning&&!r.environment[i]){
    const q=chooseGround(r,c,i+3);
    r.environment[i]={point:q,done:false};
    if(q){r.usedGround.push(q.clone());event('warning',r,{strike:id,point:q.clone(),radius:1.1,duration:s.warning,environment:true});}
   }
   const m=r.environment[i];if(m&&!m.done&&r.age>=when){m.done=true;if(m.point)groundImpact(r,c,id,m.point);}
  }
  if(r.age>s.duration)finish(r);
 }
 function cancel(reason='interrupted'){
  if(pending){event('cancel',pending,{reason});stopMotion(pending.spec);pending=null;}
  for(const r of [...live.values()])finish(r,reason);
 }
 function update(dt){
  const d=clamp(Number.isFinite(dt)?dt:0,0,.12);clock+=d;const c=ctx();
  if(pending&&(!validCaster(c,pending.spec,pending.zone)||clock-pending.started>4)){event('cancel',pending,{reason:'interrupted'});stopMotion(pending.spec);pending=null;}
  for(const r of live.values()){
   if(!c||c.zone!==r.zone||!canUseSpell(c,r.spec)||c.alive===false||c.duelEnded===true){finish(r,c?.alive===false?'caster-defeated':c?.duelEnded===true?'duel-end':'zone-change');continue;}
   const prev=r.age;r.age+=d;
   if(['earth-palm','water-wave','ice-trail'].includes(r.spec.motion))updateEarth(r,c,r.progress);
   else if(r.spec.motion==='earth-quake')updateQuake(r,c,prev);
   else if(r.spec.motion==='frost-field')updateFrost(r,c,prev);
   else if(r.spec.motion==='lightning-cast')updateLightning(r,c,prev);
   else updateStorm(r,c);
  }
 }
 return {cast,update,cancel,status:()=>({pending:pending?.spec.id??null,live:[...live.values()].map(r=>({id:r.id,spell:r.spec.id,age:r.age,progress:r.progress,point:r.point.toArray()}))})};
}
