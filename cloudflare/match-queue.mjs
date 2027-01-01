import {duelSlots,validMode,rosterFromProfiles} from '../arena/duel-formats.mjs';
import {profileAvailable} from '../arena/class-availability.mjs';
const WAIT=22000,MATCHED=240000,CAP=96;
const randomHex=n=>Array.from(crypto.getRandomValues(new Uint8Array(n)),v=>v.toString(16).padStart(2,'0')).join('');
const roomCode=()=>Array.from(crypto.getRandomValues(new Uint8Array(8)),v=>'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[v%32]).join('');
const json=(data,status=200)=>Response.json(data,{status,headers:{'Cache-Control':'no-store'}});
export class MatchQueue {
 constructor(ctx,env){this.ctx=ctx;this.env=env;this.serial=Promise.resolve();}
 fetch(req){const result=this.serial.then(()=>this.handle(req));this.serial=result.catch(()=>{});return result;}
 alarm(){const result=this.serial.then(async()=>{const state=await this.ctx.storage.get('queue');if(state){this.prune(state,Date.now());await this.persist(state);}});this.serial=result.catch(()=>{});return result;}
 prune(state,now){state.wait=state.wait.filter(x=>x.expires>now);for(const [k,v] of Object.entries(state.results))if(v.expires<=now)delete state.results[k];}
 async persist(state){await this.ctx.storage.put('queue',state);const expiry=[...state.wait,...Object.values(state.results)].map(x=>x.expires);if(expiry.length)await this.ctx.storage.setAlarm(Math.min(...expiry));else await this.ctx.storage.deleteAlarm();}
 async handle(req){try{
  const b=await req.json(),action=new URL(req.url).pathname.split('/').at(-1),now=Date.now();
  if(!validMode(b.mode)||!['join','status','cancel'].includes(action)||!/^[a-f0-9]{48}$/.test(b.ticket))return json({error:'Pedido inválido'},400);
  const s=await this.ctx.storage.get('queue')??{wait:[],results:{},pending:null};this.prune(s,now);
  if(s.pending)await this.allocate(s);
  const ticket=b.ticket;let result=s.results[ticket],entry=s.wait.find(x=>x.ticket===ticket);
  if(action==='cancel'){s.wait=s.wait.filter(x=>x.ticket!==ticket);if(result?.match){await this.env.DUEL_ROOM.get(this.env.DUEL_ROOM.idFromName(result.match.multiplayer.room)).fetch(new Request('https://queue.internal/api/leave',{method:'POST',body:JSON.stringify({token:result.session.token})})).catch(()=>{});}s.results[ticket]={cancelled:true,expires:now+WAIT};await this.persist(s);return json({status:'cancelled'});}
  if(result){if(result.cancelled)return json({status:'expired'});return json({status:'matched',match:result.match,session:result.session});}
  if(action==='join'&&!entry){if(!profileAvailable(b.profile))return json({error:'Classe inválida'},400);if(s.wait.length+Object.keys(s.results).length>=CAP)return json({error:'Fila ocupada, tente novamente'},429);entry={ticket,profile:{name:String(b.profile.name||'Mago').trim().slice(0,28)||'Mago',classId:b.profile.classId,elementId:b.profile.classId==='elemental'?b.profile.elementId:'fire'},expires:now+WAIT};s.wait.push(entry);}
  if(!entry)return json({status:'expired'});
  entry.expires=now+WAIT;
  const count=duelSlots(b.mode).length;
  if(s.wait.length>=count){const entries=s.wait.splice(0,count);for(let i=entries.length-1;i>0;i--){const j=crypto.getRandomValues(new Uint32Array(1))[0]%(i+1);[entries[i],entries[j]]=[entries[j],entries[i]];}s.pending={mode:b.mode,code:roomCode(),key:randomHex(24),entries};await this.persist(s);await this.allocate(s);result=s.results[ticket];}
  await this.persist(s);
  if(result)return json({status:'matched',match:result.match,session:result.session});
  return json({status:'waiting',count:s.wait.length,capacity:count});
 }catch{return json({error:'Fila temporariamente indisponível. Tente novamente.'},503);}}
 async allocate(s){const p=s.pending;if(!p)return;const profiles=p.entries.map(e=>e.profile);
  const res=await this.env.DUEL_ROOM.get(this.env.DUEL_ROOM.idFromName(p.code)).fetch(new Request('https://queue.internal/__queue_allocate',{method:'POST',body:JSON.stringify({code:p.code,key:p.key,mode:p.mode,profiles})}));if(res.status===409){p.code=roomCode();await this.persist(s);throw Error('Nova tentativa');}if(!res.ok)throw Error('Falha na reserva');
  const r=await res.json(),match=rosterFromProfiles(p.mode,profiles);p.entries.forEach((e,i)=>{const session=r.sessions[i];s.results[e.ticket]={expires:Date.now()+MATCHED,session:{...session,room:p.code,transport:'websocket'},match:{...match,multiplayer:{localId:session.id,room:p.code}}};});s.pending=null;await this.persist(s);
 }
}
