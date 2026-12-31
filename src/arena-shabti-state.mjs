import {COMBO_CONTACTS,downwardMelee,bodyHeight,bodyRadius,bodyContact} from './melee-scale.mjs';
// Original arena object authority. Neutral scenery targets do not count as
// duelists and never resolve the round. A host supplies ordinary damage/ward rules.
export const SHABTI_AWAKEN_ID='animate-shabti';
export const SHABTI_RULES=Object.freeze({hp:72,cost:0,range:2.15,cooldown:5,awakeSeconds:1.16,descendSeconds:2.25,rubbleSeconds:18,rubbleFadeSeconds:2,rebuildSeconds:2,maxPerCaster:1,walkSpeed:1.15,reach:2.20,jabDamage:12,kickDamage:15,highDamage:32,highReach:1.42});
export const SHABTI_HEIGHT=4.78;
export const AIR_PUNCH_CONTACTS=Object.freeze([{t:.205,limb:"hand_l",weight:.28125},{t:1.086,limb:"hand_r",weight:.34375},{t:1.996,limb:"hand_l",weight:.375}].map(Object.freeze));
export const SHABTI_PEDESTAL=Object.freeze({height:.84,width:1.04,depth:1.02,stepHeight:.38,stepDepth:.48,stepCenter:.68,exitDistance:2.65});
const Y=16.875;
// Outside the starting circles and central lane; no permanent obstacle in court.
export const ARENA_SHABTI_POSITIONS=Object.freeze([
 [-45.2,Y,-22],[-6.9,Y,-22],[-45.2,Y,22],[-6.9,Y,22]
].map(Object.freeze));
const finite=p=>p&&[p.x,p.y,p.z].every(Number.isFinite);
const cp=p=>({x:p.x,y:p.y,z:p.z});
const point=a=>Array.isArray(a)?{x:a[0],y:a[1],z:a[2]}:cp(a);
const gap=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const smooth=u=>{u=clamp(u,0,1);return u*u*(3-2*u)};
const platformTop=p=>({...p,y:p.y+SHABTI_PEDESTAL.height});
function pedestalBounds(s){
 const P=SHABTI_PEDESTAL,dir=s.direction;
 return [{minX:s.home.x-P.depth/2,maxX:s.home.x+P.depth/2,minY:s.home.y,maxY:s.home.y+P.height,minZ:s.home.z-P.width/2,maxZ:s.home.z+P.width/2},
 {minX:s.home.x+dir*P.stepCenter-P.stepDepth/2,maxX:s.home.x+dir*P.stepCenter+P.stepDepth/2,minY:s.home.y,maxY:s.home.y+P.stepHeight,minZ:s.home.z-P.width/2,maxZ:s.home.z+P.width/2}];
}
function descendPoint(s,u){
 const P=SHABTI_PEDESTAL, travel=P.exitDistance*u;
 // Two physical treads: step off high platform, plant on lower shelf then
 // step onto court. Continuous positions with a short eased downward arc.
 let h=P.height;
 if(travel>.48)h=P.height+(P.stepHeight-P.height)*smooth((travel-.48)/.56);
 if(travel>1.18)h=P.stepHeight*(1-smooth((travel-1.18)/.62));
 return{x:s.home.x+s.direction*travel,y:s.home.y+h,z:s.home.z};
}
export const isDivineShabtiCaster=profile=>profile?.classId==='divine-words'||profile?.classId==='divine';
export function canAwakenShabti(profile){
 return Boolean(isDivineShabtiCaster(profile)||profile?.classId==='elemental'&&profile?.elementId==='earth');
}
export function createArenaShabtiState({positions=ARENA_SHABTI_POSITIONS,readActors=()=>[],readTargets=readActors,lineClear=()=>true,resolveContact=null,canWalk=()=>true,damageActor=()=>false,sampleStrike=()=>null,groundImpact=()=>{},onEvent=()=>{}}={}){
 const records=positions.map((p,i)=>({id:'shabti-'+(i+1),home:point(p),position:platformTop(point(p)),direction:i%2?-1:1,onPedestal:true,yaw:i%2?-Math.PI*.5:Math.PI*.5,hp:SHABTI_RULES.hp,state:'stone',team:null,owner:null,age:0,attack:null,hitAge:Infinity,hitKind:null,attacks:0,peaceUntil:0,version:0,seen:new Set()}));
 let elapsed=0,serial=0;
 const byId=id=>records.find(s=>s.id===id),actorById=id=>readActors().find(a=>a.id===id);
 const usable=a=>a&&a.alive!==false&&!a.dead&&(a.health??a.hp??1)>0&&finite(a.position)&&a.team!=null;
 const active=s=>['stone','awakening','descending','ally'].includes(s.state)&&s.hp>0;
 const chest=s=>({...s.position,y:s.position.y+SHABTI_HEIGHT*.55});
 const brief=s=>({id:s.id,kind:'shabti',zone:'first-nome',position:cp(s.position),home:cp(s.home),onPedestal:s.onPedestal,platform:pedestalBounds(s),chest:chest(s),yaw:s.yaw,health:s.hp,maxHealth:SHABTI_RULES.hp,radius:.92,height:SHABTI_HEIGHT,alive:active(s),dead:!active(s),team:s.team,owner:s.owner,state:s.state,age:s.age,hitAge:s.hitAge,hitKind:s.hitKind,version:s.version,peaceRemaining:Math.max(0,s.peaceUntil-elapsed),attack:s.attack?{...s.attack}:null,moving:!!s.moving});
 const emit=(type,s,extra={})=>onEvent({type,shabti:brief(s),...extra});
 const targets=()=>records.filter(active).map(brief);
 function contactPoint(id,caster){
  const s=byId(id),a=typeof caster==='string'?actorById(caster):caster;if(!s||!a||!finite(a.position))return null;
  // Reachable lower shin surface. The lore glyph itself illuminates higher on
  // the torso, not an impossible hand contact at the giant's chest.
  const dx=a.position.x-s.position.x,dz=a.position.z-s.position.z,r=Math.hypot(dx,dz)||1;
  if(resolveContact)return resolveContact(s,a);
  return {x:s.position.x+dx/r*.35,y:a.position.y+1.201,z:s.position.z+dz/r*.35};
 }
 function canSelect(id,caster){
  const s=byId(id),a=typeof caster==='string'?actorById(caster):caster;
  return Boolean(s?.state==='stone'&&s.hp>0&&usable(a)&&canAwakenShabti(a.profile??a)
   &&(isDivineShabtiCaster(a.profile??a)||records.filter(r=>r.owner===a.id&&active(r)&&r.state!=='stone').length<SHABTI_RULES.maxPerCaster));
 }
 function canAwaken(id,caster){
  const s=byId(id),a=typeof caster==='string'?actorById(caster):caster;
  return Boolean(canSelect(id,a)&&gap(a.position,s.position)<=SHABTI_RULES.range&&Math.abs(a.position.y-s.home.y)<=1.0&&(()=>{const p=contactPoint(id,a);return finite(p)&&lineClear({...a.position,y:a.position.y+1.20},p,a,s);})());
 }
 function awaken(id,caster,{hand}={}){
  const s=byId(id),a=typeof caster==='string'?actorById(caster):caster,target=contactPoint(id,a);
  if(!canAwaken(id,a)||!finite(hand)||!target||Math.hypot(hand.x-target.x,hand.y-target.y,hand.z-target.z)>.18)return false;
  // The caller supplies actual native animation hand socket at its marker.
  // Proximity alone never activates the construct.
  if(Math.hypot(hand.x-a.position.x,hand.y-(a.position.y+1.20),hand.z-a.position.z)>1.24)return false;
  // Divine Words animates ALL remaining neutral statues with a single verified touch.
  const selected=isDivineShabtiCaster(a.profile??a)?records.filter(r=>canSelect(r.id,a)): [s];
  for(const r of selected){r.owner=a.id;r.team=a.team;r.state='awakening';r.age=0;r.attack=null;r.moving=false;emit('awakening',r,{source:a.id});}
  return selected.length>0;
 }
 function hit(id,{source,damage,kind='magic',castId}={}){
  const s=byId(id),a=typeof source==='string'?actorById(source):source;
  if(!s||!active(s)||!usable(a)||!Number.isFinite(damage)||damage<=0)return {ok:false,damage:0};
  if(s.team!=null&&s.team===a.team)return {ok:false,damage:0};
  const key=castId==null?null:String(a.id)+':'+String(castId);
  if(key&&s.seen.has(key))return {ok:false,damage:0};
  if(key){s.seen.add(key);if(s.seen.size>64)s.seen.delete(s.seen.values().next().value);}
  const lost=Math.min(s.hp,damage);s.hp-=lost;s.hitAge=0;s.hitKind=kind;
  if(s.hp===0){s.state='rubble';s.version++;s.age=0;s.attack=null;s.moving=false;emit('destroyed',s,{source:a.id,kind,damage:lost});}
  else {if(s.state==='ally')s.attack=null;emit('hit',s,{source:a.id,kind,damage:lost});}
  return {ok:true,damage:lost,health:s.hp,destroyed:s.hp===0};
 }
 function pacify(id,duration){const s=byId(id);if(!s||s.state!=='ally'||s.hp<=0||!Number.isFinite(duration))return false;s.peaceUntil=elapsed+Math.max(0,duration);s.attack=null;emit('pacified',s);return true;}
 function remainsTargets(){return records.filter(s=>s.state==='rubble'&&s.hp===0&&s.age>=.7&&s.age<SHABTI_RULES.rubbleSeconds).map(s=>({id:s.id,version:s.version,position:cp(s.position),chest:{x:s.position.x,y:s.position.y+.60,z:s.position.z}}));}
 function repair(id,version,caster){const s=byId(id),a=typeof caster==='string'?actorById(caster):caster;if(!s||s.state!=='rubble'||s.hp!==0||s.age<.7||s.age>=SHABTI_RULES.rubbleSeconds||s.version!==version||!usable(a)||!isDivineShabtiCaster(a.profile??a)||gap(a.position,s.position)>4.5||!lineClear({...a.position,y:a.position.y+1.2},{...s.position,y:s.position.y+.8}))return false;s.state='reassembling';s.version++;s.age=0;s.attack=null;s.owner=a.id;s.team=a.team;s.peaceUntil=0;s.moving=false;s.repairY=s.position.y;emit('reassembling',s,{source:a.id});return true;}
  function update(dt){
  const d=clamp(Number.isFinite(dt)?dt:0,0,.1);elapsed+=d;const actors=readActors().filter(usable);
  for(const s of records){
   s.age+=d;s.hitAge+=d;s.moving=false;
   if(s.state==='rubble'&&s.age>=SHABTI_RULES.rubbleSeconds){s.state='expired';s.age=0;s.owner=null;s.team=null;emit('expired',s);continue;}
   if(s.state==='reassembling'){const dest=s.onPedestal&&Math.abs(s.repairY-s.home.y-SHABTI_PEDESTAL.height)<.03?s.home.y+SHABTI_PEDESTAL.height:s.home.y;s.position.y=s.repairY+(dest-s.repairY)*smooth(s.age/SHABTI_RULES.rebuildSeconds);if(s.age>=SHABTI_RULES.rebuildSeconds){s.position.y=dest;s.onPedestal=dest>s.home.y+.03;s.hp=SHABTI_RULES.hp;s.state=actors.some(a=>a.id===s.owner)?'awakening':'stone';if(s.state==='stone'){s.owner=null;s.team=null;}s.age=0;s.hitAge=Infinity;s.attack=null;s.seen.clear();emit('repaired',s);}continue;}
   if(s.state==='awakening'){
    if(!actors.some(a=>a.id===s.owner)){s.state='stone';s.owner=null;s.team=null;s.age=0;emit('dormant',s);continue;}
    if(s.age>=SHABTI_RULES.awakeSeconds){s.state=s.onPedestal?'descending':'ally';s.age=0;emit(s.onPedestal?'descending':'awakened',s);}continue;
   }
   if(s.state==='descending'){
    const u=clamp(s.age/SHABTI_RULES.descendSeconds,0,1);
    s.position=descendPoint(s,u);s.moving=true;
    if(u>=1){s.onPedestal=false;s.age=0;s.moving=false;
     if(actors.some(a=>a.id===s.owner)){s.state='ally';emit('awakened',s);}
     else{s.state='stone';s.owner=null;s.team=null;emit('dormant',s);}
    }continue;
   }
   if(s.state!=='ally')continue;
   // If its summoner falls, the construct goes dormant rather than scoring a
   // victory or remaining an orphaned attacker. Only the parent resolves rounds.
   const owner=actors.find(a=>a.id===s.owner);
   if(!owner){s.state='stone';s.owner=null;s.team=null;s.attack=null;s.age=0;emit('dormant',s);continue;}
   if(s.hitAge<.32)continue;
   const targetsNow=[...readTargets().filter(usable),...records.filter(r=>r!==s&&r.state==='ally'&&active(r)).map(brief)];
   const enemies=targetsNow.filter(a=>a.team!==s.team&&!a.hidden).sort((a,b)=>gap(a.position,s.position)-gap(b.position,s.position));
   const target=enemies[0];
   if(s.attack){
    const a=s.attack,before=a.age;a.age+=d;
    if(a.reboundAt!=null){a.reboundTime=Math.max(0,a.reboundPose-Math.max(0,a.age-a.reboundAt-.14)*1.25);if(a.reboundTime<=0)s.attack=null;continue;}

    const current=targetsNow.find(p=>p.id===a.target&&p.team!==s.team&&!p.hidden);
    const downward=a.style==='ground-stomp'||a.style==='ground-punch';
    if(a.style==='combo'){
      while(a.next<COMBO_CONTACTS.length&&a.age>=COMBO_CONTACTS[a.next].t*a.timeScale){
        const index=a.next++,mark=COMBO_CONTACTS[index];a.limb=mark.limb;
        const limb=sampleStrike(s,a,mark.t*a.timeScale);if(limb&&mark.limb==='calf_r'){limb.x+=Math.sin(s.yaw)*.065*SHABTI_HEIGHT/1.57;limb.z+=Math.cos(s.yaw)*.065*SHABTI_HEIGHT/1.57;}const p=current&&bodyContact(limb,current,SHABTI_HEIGHT);
        if(p&&lineClear(limb,p,s,current)){const result=damageActor({actor:s.id,owner:s.owner,target:current.id,damage:a.damage*mark.weight,kind:'shabti-combo',point:p,origin:limb,spell:SHABTI_AWAKEN_ID,castId:a.id+':'+index});emit('strike',s,{target:current.id,result});}
        else emit('miss',s,{target:a.target});
      }
      if(a.age>=a.end)s.attack=null;
      continue;
    }

    if(downward&&current&&!a.struck&&a.age<=a.contact+.10&&(current.ward||current.circleProtected)&&downwardMelee({height:SHABTI_HEIGHT,position:s.position},current)){
      const prev=a.previousLimb??sampleStrike(s,a,before),now=sampleStrike(s,a,a.age);a.previousLimb=now;
      const ceiling=current.position.y+(a.style==='ground-stomp'?1.96:2.25);
      if(prev&&now&&prev.y>ceiling&&now.y<=ceiling&&gap(now,current.position)<=1.50){
       let lo=before,hi=a.age;for(let i=0;i<7;i++){const mid=(lo+hi)/2,p=sampleStrike(s,a,mid);if(p?.y>ceiling)lo=mid;else hi=mid;}
       const q=sampleStrike(s,a,lo);
       if(q&&lineClear(q,current.chest??current.position,s,current)){
        const res=damageActor({actor:s.id,owner:s.owner,target:current.id,damage:a.damage,kind:'shabti-'+a.style,point:q,origin:q,downward:true,contactSurface:{x:q.x,y:q.y-(a.style==='ground-stomp'?.18:.23),z:q.z},spell:SHABTI_AWAKEN_ID,castId:a.id});
        if(res?.blocked){a.struck=true;a.reboundAt=a.age;a.reboundPose=lo;a.reboundTime=lo;emit('strike',s,{target:current.id,result:res});continue;}
       }
      }
    }
    if(a.style==='high-strike'){
     while(a.next<AIR_PUNCH_CONTACTS.length&&a.age>=AIR_PUNCH_CONTACTS[a.next].t*a.timeScale){
      const i=a.next++,mark=AIR_PUNCH_CONTACTS[i];a.limb=mark.limb;a.struck=true;
      const limb=sampleStrike(s,a,mark.t*a.timeScale),p=current&&bodyContact(limb,current,SHABTI_HEIGHT);
      if(p&&gap(current.position,s.position)<=SHABTI_RULES.highReach+.20&&lineClear(limb,p,s,current)){
       const result=damageActor({actor:s.id,owner:s.owner,target:current.id,damage:a.damage*mark.weight,kind:'shabti-high-strike',point:p,origin:limb,spell:SHABTI_AWAKEN_ID,castId:a.id+':'+i});emit('strike',s,{target:current.id,result});
      }else emit('miss',s,{target:a.target});
     }
     if(a.age>=a.end)s.attack=null;continue;
    }
    if(!a.struck&&before<a.contact&&a.age>=a.contact){
     a.struck=true;
     const limb=downward?sampleStrike(s,a,a.contact):null,p=limb?{x:limb.x,y:s.home.y+.03,z:limb.z}:null;
     if(downward&&p)groundImpact({actor:s.id,point:p,style:a.style});
     const inRange=downward?!!limb&&current&&downwardMelee({height:SHABTI_HEIGHT,position:s.position},current)&&gap(current.position,limb)<=1.25+bodyRadius(current)&&Math.abs(current.position.y-s.home.y)<.90:current&&gap(current.position,s.position)<=SHABTI_RULES.reach+.20;
     if(current&&inRange&&lineClear(limb??chest(s),current.position,s,current)){
      const result=damageActor({actor:s.id,owner:s.owner,target:current.id,damage:a.damage,kind:'shabti-'+a.style,point:cp(current.chest??current.position),origin:limb??chest(s),downward,pushOrigin:cp(s.position),push:downward?1.60:0,spell:SHABTI_AWAKEN_ID,castId:a.id});
      emit('strike',s,{target:current.id,result});
     }else emit('miss',s,{target:a.target});
    }
    if(a.age>=a.end)s.attack=null;
    continue;
   }
   if(!target)continue;
   const dx=target.position.x-s.position.x,dz=target.position.z-s.position.z,dist=Math.hypot(dx,dz);
   if(dist>.001)s.yaw=Math.atan2(dx,dz);
   const dy=target.position.y-s.position.y,high=dy>=3.25&&dy<=SHABTI_HEIGHT-.80&&bodyHeight(target)<SHABTI_HEIGHT*.85;
   const downward=!high&&downwardMelee({height:SHABTI_HEIGHT,position:s.position},target),desired=high?SHABTI_RULES.highReach:downward?1.40:SHABTI_RULES.reach;
   if(elapsed>=s.peaceUntil&&dist<=desired&&(high||dy>=1.35&&dy<3.25||Math.abs(dy)<1.35)&&lineClear(chest(s),target.position,s,target)){
    const first=s.attacks++%2===0,style=high?'high-strike':downward?(first?'ground-punch':'ground-stomp'):'combo',timeScale=style==='high-strike'?1.45:style==='ground-punch'?1.10:style==='ground-stomp'?1.40:1.85,contact=(style==='high-strike'?.205:style==='ground-punch'?.7894736842105263:style==='ground-stomp'?1.3333333333333333:COMBO_CONTACTS[0].t)*timeScale,end=(style==='high-strike'?2.57:style==='ground-punch'?1.25:style==='ground-stomp'?2.5:2.2666666667)*timeScale;
    if(downward)s.yaw+=style==='ground-punch'?.27:.31;
    s.attack={id:s.id+'-strike-'+(++serial),style,target:target.id,age:0,contact,end,timeScale,damage:style==='high-strike'?SHABTI_RULES.highDamage:style==='combo'?28:style==='ground-punch'?SHABTI_RULES.jabDamage:SHABTI_RULES.kickDamage,struck:false,next:0,limb:style==='high-strike'?'hand_l':'hand_r'};emit('windup',s,{target:target.id});continue;
   }
   if(dist>.001){
    const travel=Math.min(Math.max(0,dist-desired*.82),d*SHABTI_RULES.walkSpeed);
    for(const side of [0,1,-1,2,-2,3,-3,4,-4,5,-5]){
     const angle=s.yaw+side*.48,next={x:s.position.x+Math.sin(angle)*travel,y:s.position.y,z:s.position.z+Math.cos(angle)*travel};
     if(!canWalk(next,.68)||records.some(r=>pedestalBounds(r).some(b=>next.x+.64>b.minX&&next.x-.64<b.maxX&&next.z+.64>b.minZ&&next.z-.64<b.maxZ))||records.some(r=>r!==s&&active(r)&&gap(next,r.position)<1.6))continue;
     s.position=next;s.moving=travel>.001;break;
    }
   }
  }
 }
 function reset(){
  for(const s of records){Object.assign(s,{position:platformTop(s.home),onPedestal:true,yaw:records.indexOf(s)%2?-Math.PI*.5:Math.PI*.5,hp:SHABTI_RULES.hp,state:'stone',team:null,owner:null,age:0,hitAge:Infinity,hitKind:null,attack:null,moving:false,attacks:0,peaceUntil:0,version:s.version+1});s.seen.clear();}elapsed=0;serial=0;onEvent({type:'reset'});
 }
 return {targets,pacify,remainsTargets,repair,canSelect,canAwaken,contactPoint,awaken,hit,update,reset,pedestals:()=>records.flatMap(pedestalBounds),snapshot:()=>records.map(brief),elapsed:()=>elapsed};
}
