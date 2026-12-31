// Sau (amulet-maker): original gameplay adaptations. World timing is supplied
// by the duel authority; VFX and movement constraints never decide damage.
export const SAU_CLASS='amulet-maker';
export const SAU_BASIC=Object.freeze({id:'sau-basic',damage:3.4,cost:3,range:23,speed:24});
export const SAU_SPELLS=Object.freeze({
 'sau-containment':Object.freeze({id:'sau-containment',name:'SELO DE CONTENÇÃO',desc:'Inscreve uma armadilha no chão · prende quem se aproxima',classId:SAU_CLASS,kind:'sau-trap',theme:'gold',cost:23,cooldown:11,range:7,radius:1.35,arm:.85,lifetime:12,duration:2.6,damage:7}),
 'sau-reflection':Object.freeze({id:'sau-reflection',name:'AMULETO DE REFLEXÃO',desc:'Amuleto dourado absorve e devolve o próximo projétil · 7 s',classId:SAU_CLASS,kind:'sau-reflect',theme:'gold',cost:25,cooldown:14,duration:7}),
 'sau-chains':Object.freeze({id:'sau-chains',name:'CORRENTES DE PTAH',desc:'Elos de energia prendem o rival por 3 s',classId:SAU_CLASS,kind:'sau-chains',theme:'gold',cost:32,cooldown:12,range:13,duration:3,damage:14})
});
const trapSpec=SAU_SPELLS['sau-containment'],reflectSpec=SAU_SPELLS['sau-reflection'],chainSpec=SAU_SPELLS['sau-chains'];
const copy=p=>({x:p.x,y:p.y,z:p.z}),flat=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
function segmentDistance(a,b,c){
 if(!a)return flat(b,c);const x=b.x-a.x,z=b.z-a.z,n=x*x+z*z;if(n<.000001)return flat(b,c);
 const u=Math.max(0,Math.min(1,((c.x-a.x)*x+(c.z-a.z)*z)/n));return Math.hypot(a.x+x*u-c.x,a.z+z*u-c.z);
}
// Never use screen-facing markers for geometry or hostile target selection.
export function planSauTrap({feet,direction,target,clear,range=5.5}){
 const len=Math.hypot(direction.x,direction.z);if(len<.001)return null;
 const d=Math.max(.95,Math.min(range,target?flat(feet,target)*.58:2.7)),n={x:direction.x/len,z:direction.z/len};
 for(const distance of [d,d*.74,d*.46,.90]){const p={x:feet.x+n.x*distance,y:feet.y,z:feet.z+n.z*distance};if(clear(p,trapSpec.radius))return p;}
 return null;
}
export function createSauAuthority({readActors,event=()=>{},trapContact=()=>false}){
 const traps=new Map(),reflections=new Map(),chains=new Map(),previous=new Map();let serial=0;
 const emit=(phase,record,extra={})=>event(phase,{...record,...extra});
 function plant(owner,team,p,clock){const old=traps.get(owner);if(old)emit('trap-end',old);const r={id:'trap-'+(++serial),owner,team,point:copy(p),start:clock,armAt:clock+trapSpec.arm,until:clock+trapSpec.lifetime,radius:trapSpec.radius,state:'forming'};traps.set(owner,r);emit('trap-create',r);return r;}
 function reflect(owner,clock){if(reflections.has(owner))return false;const r={id:'reflect-'+(++serial),owner,start:clock,until:clock+reflectSpec.duration};reflections.set(owner,r);emit('reflect-create',r);return true;}
 function activeReflection(owner,clock){const r=reflections.get(owner);return r&&clock<r.until?r:null;}
 function consume(owner,clock,{kind,spell,origin,point,reflected=false}={}){
  const r=activeReflection(owner,clock);if(!r||kind!=='projectile'||reflected||spell==='sau-reflected-bolt')return null;
  reflections.delete(owner);emit('reflect-impact',r,{point:copy(point),origin:copy(origin),clock});return r;
 }
 function bind(owner,target,point,clock){const id='chains-'+(++serial),prior=chains.get(target);if(prior)emit('chains-end',prior);const r={id,owner,target,point:copy(point),start:clock,until:clock+chainSpec.duration};chains.set(target,r);emit('chains-create',r);return r;}
 function update(clock){
  const actors=readActors(),map=new Map(actors.map(a=>[a.id,a]));
  for(const [id,r] of traps){
   const source=map.get(r.owner);if(!source?.alive||clock>=r.until){traps.delete(id);emit('trap-end',r);continue;}
   if(clock<r.armAt)continue;if(r.state==='forming'){r.state='armed';emit('trap-arm',r);}
   for(const a of actors){if(!a.alive||a.team===r.team||!a.grounded||a.hidden||Math.abs(a.position.y-r.point.y)>.24||segmentDistance(previous.get(a.id),a.position,r.point)>r.radius)continue;
    traps.delete(id);const bound=trapContact(r,a,clock);emit('trap-impact',r,{target:a.id,bound,clock});break;
   }
  }
  for(const [id,r] of reflections)if(clock>=r.until||!map.get(id)?.alive){reflections.delete(id);emit('reflect-end',r);}
  for(const [id,r] of chains)if(clock>=r.until||!map.get(id)?.alive){chains.delete(id);emit('chains-end',r);}
  for(const a of actors)previous.set(a.id,copy(a.position));
 }
 function clear(){for(const r of traps.values())emit('trap-end',r);for(const r of reflections.values())emit('reflect-end',r);for(const r of chains.values())emit('chains-end',r);traps.clear();reflections.clear();chains.clear();previous.clear();}
 return {plant,reflect,activeReflection,consume,bind,update,clear,status:()=>({traps:[...traps.values()].map(r=>({...r})),reflections:[...reflections.values()].map(r=>({...r})),chains:[...chains.values()].map(r=>({...r}))})};
}
