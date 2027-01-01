import {duelSlots,normalizeMode,rosterFromProfiles,validMode} from '../arena/duel-formats.mjs';
export {MatchQueue} from './match-queue.mjs';
// Cloudflare free Worker + SQLite-backed Durable Object per private room.
// The public GitHub Pages release is the single game asset source.
import {profileAvailable} from '../arena/class-availability.mjs';
const ORIGIN='https://eitaluis.github.io/CASADAVIDA';
const ALPHABET='ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const CODE=/^[A-HJ-NP-Z2-9]{8}$/;
const TOKEN=/^([A-HJ-NP-Z2-9]{8})\.([a-f0-9]{48})$/;

const COMMANDS=new Set(['attack','ward','cast','equip','jump','object','interact','loadout']);
const IDLE_MOVE={x:0,y:0,fx:0,fz:-1};
const ENCODER=new TextEncoder();
const bytes=n=>crypto.getRandomValues(new Uint8Array(n));
const newCode=()=>Array.from(bytes(8),n=>ALPHABET[n%ALPHABET.length]).join('');
const hex=n=>Array.from(bytes(n),x=>x.toString(16).padStart(2,'0')).join('');
function send(data,status=200){return Response.json(data,{status,headers:{'Cache-Control':'no-store','X-Content-Type-Options':'nosniff'}});}
async function body(req){const length=Number(req.headers.get('Content-Length')||0);if(length>16000)throw Error('Pedido muito grande');let raw='',n=0;const decoder=new TextDecoder();for await(const chunk of req.body??[]){n+=chunk.byteLength;if(n>16000)throw Error('Pedido muito grande');raw+=decoder.decode(chunk,{stream:true});}return JSON.parse(raw+decoder.decode()||'{}');}
function cleanProfile(p){if(!profileAvailable(p))throw Error('Escolha uma classe válida');return {name:String(p.name||'Mago').trim().slice(0,28)||'Mago',classId:p.classId,elementId:p.classId==='elemental'?p.elementId:'fire'};}
function move(v){const finite=n=>typeof n==='number'&&Number.isFinite(n);if(!v||!['x','y','fx','fz'].every(k=>finite(v[k])))return null;const n=Math.hypot(v.x,v.y)||1,d=Math.hypot(v.fx,v.fz)||1;return {x:v.x/Math.max(n,1),y:v.y/Math.max(n,1),fx:v.fx/d,fz:v.fz/d};}
function command(c){if(!c||!COMMANDS.has(c.name))return null;const v=c.value;if(c.name==='loadout'){if(!Array.isArray(v)||v.length!==4||v.some(x=>x!==null&&(typeof x!=='string'||x.length>64)))return null;}else if(v!=null&&(typeof v!=='string'||v.length>80))return null;return {name:c.name,value:v??null,target:typeof c.target==='string'&&c.target.length<=100?c.target:null};}
function validPath(p){return (/^\/(arena|src|assets|vendor|icons|multiplayer)\//.test(p)||['/index.html','/favicon.ico','/manifest.webmanifest'].includes(p))&&!p.split('/').some(x=>x.startsWith('.'))&&!p.includes('\\')&&!p.includes('\0');}
async function staticFile(req,u,env){let p=decodeURIComponent(u.pathname);if(p==='/')p='/index.html';if(p==='/multiplayer/')p='/multiplayer/index.html';if(!validPath(p))return new Response('Não encontrado',{status:404});if(env.ASSETS)return env.ASSETS.fetch(new Request(new URL(p+u.search,u.origin),req));const headers=new Headers();for(const name of ['Accept','Range','If-None-Match','If-Modified-Since'])if(req.headers.has(name))headers.set(name,req.headers.get(name));const upstream=new URL(ORIGIN+p);upstream.search=u.search;if(p.endsWith('.html')||p.startsWith('/multiplayer/'))upstream.searchParams.set('cdv_transport','ws1');const response=await fetch(upstream,{method:req.method,headers,redirect:'manual'});if(response.status>=300&&response.status<400&&response.status!==304)return new Response('Asset indisponível',{status:404});const h=new Headers(response.headers);h.delete('Set-Cookie');h.set('X-Content-Type-Options','nosniff');if(p.endsWith('.html')||p.startsWith('/multiplayer/'))h.set('Cache-Control','no-cache');return new Response(response.body,{status:response.status,headers:h});}
export default {async fetch(req,env){try{
 const u=new URL(req.url);const path=decodeURIComponent(u.pathname);
 if(path==='/healthz')return send({ok:true,backend:'cloudflare-durable-room',matchmaking:!!env.MATCH_QUEUE});
 if(path==='/multiplayer')return new Response(null,{status:302,headers:{Location:'/multiplayer/'}});
 if(path.startsWith('/api/')){
  if((path==='/api/events'||path==='/api/socket')&&req.method==='GET'){
   if(path==='/api/socket'&&(req.headers.get('Upgrade')?.toLowerCase()!=='websocket'||req.headers.get('Origin')!==u.origin))return send({error:'Origem ou protocolo inválido'},403);
   const token=u.searchParams.get('token')||'';const code=token.match(TOKEN)?.[1];if(!code)throw Error('Sessão expirada');
   return env.DUEL_ROOM.get(env.DUEL_ROOM.idFromName(code)).fetch(req);
  }
  if(req.method!=='POST')return send({error:'Método inválido'},405);
  // Same-origin only; no browser or website may silently join a room as a user.
  if(req.headers.has('Origin')&&req.headers.get('Origin')!==u.origin)return send({error:'Origem inválida'},403);
  const b=await body(req);let code;
  if(path.startsWith('/api/matchmake/')){if(!validMode(b.mode)||!env.MATCH_QUEUE)return send({error:'Fila indisponível'},503);return env.MATCH_QUEUE.get(env.MATCH_QUEUE.idFromName(b.mode)).fetch(new Request(req.url,{method:'POST',body:JSON.stringify(b)}));}
  if(path==='/api/create'){code=newCode();b.code=code;}
  else if(path==='/api/join'){code=String(b.code||'').toUpperCase().trim();b.code=code;}
  else code=String(b.token||'').match(TOKEN)?.[1];
  if(!code||!CODE.test(code))throw Error('Código inválido ou sessão expirada');
  return env.DUEL_ROOM.get(env.DUEL_ROOM.idFromName(code)).fetch(new Request(req.url,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(b)}));
 }
 if(req.method==='GET'||req.method==='HEAD')return staticFile(req,u,env);
 return send({error:'Não encontrado'},404);
}catch(e){return send({error:String(e.message||'Erro').slice(0,160)},400);}}};
export class DuelRoom {
 constructor(ctx,env){this.ctx=ctx;this.env=env;this.r=null;this.timer=null;this.ping=null;this.restorePromise=null;}
 async restore(){if(this.r)return;if(!this.restorePromise)this.restorePromise=(async()=>{const p=await this.ctx.storage.get('reservation');if(!p||Date.now()-p.created>240000||this.r)return;this.r={code:p.code,key:p.key,mode:p.mode,capacity:p.members.length,members:[],status:'waiting',created:p.created,tick:0};for(const m of p.members){const c=this.join(m.profile);c.token=m.token;}})();await this.restorePromise;}
 view(){const r=this.r;return {code:r.code,mode:r.mode,count:r.members.length,capacity:r.capacity,status:r.status,members:r.members.map(c=>({id:c.id,name:c.profile.name,classId:c.profile.classId,elementId:c.profile.elementId,ready:c.ready,connected:!!(c.stream||c.socket)}))};}
 roster(){const r=this.r,p=r.members.map(c=>c.profile);return rosterFromProfiles(r.mode,p);}
 emit(c,type,data){if(c.socket){try{c.socket.send(JSON.stringify({type,data}));}catch{this.dropSocket(c,c.socket);}return;}if(!c.stream)return;try{if(c.stream.desiredSize<=0){c.stream.error(Error('Fluxo lento'));this.drop(c,c.stream);return;}c.stream.enqueue(ENCODER.encode('event: '+type+'\ndata: '+JSON.stringify(data)+'\n\n'));}catch{this.drop(c,c.stream);}}
 broadcast(type,data){for(const c of this.r.members)this.emit(c,type,data);}
 lobby(){this.broadcast('room',this.view());}
 drop(c,stream){if(c.stream!==stream)return;c.stream=null;c.lastSeen=Date.now();}
 dropSocket(c,socket){if(c.socket!==socket)return;c.socket=null;c.lastSeen=Date.now();}
 join(profile){const r=this.r;if(!r||r.status!=='waiting'||r.members.length>=r.capacity)throw Error('Sala indisponível ou cheia.');const c={id:duelSlots(r.mode)[r.members.length],profile:cleanProfile(profile),token:r.code+'.'+hex(24),ready:false,stream:null,socket:null,lastSeen:Date.now(),lastInput:0,move:{...IDLE_MOVE},commands:[],lastSeq:0,requests:[],lastState:0};r.members.push(c);if(r.members.length===r.capacity){r.status='loading';this.broadcast('match',this.roster());}this.lobby();return c;}
 auth(token){const c=this.r?.members.find(x=>x.token===token);if(!c||this.r.status==='closed')throw Error('Sessão expirada');return c;}
 schedule(ms){this.ctx.storage.setAlarm(Date.now()+ms).catch(()=>{});}
 stop(reason){const r=this.r;if(!r||['closed','resolved'].includes(r.status))return;r.status='closed';this.ctx.storage.delete('reservation').catch(()=>{});r.closedAt=Date.now();this.broadcast('end',{reason});clearInterval(this.timer);this.timer=null;this.schedule(5000);}
 start(){const r=this.r;if(r.status!=='loading'||!r.members.every(c=>c.ready&&(c.stream||c.socket)))return;r.status='playing';this.ctx.storage.delete('reservation').catch(()=>{});r.last=Date.now();this.broadcast('start',{tick:0});this.schedule(200000);
 this.timer=setInterval(()=>{if(r!==this.r||r.status!=='playing')return;const now=Date.now();if(r.members.some(c=>!c.stream&&!c.socket&&now-c.lastSeen>10000)){this.stop('Um jogador se desconectou. O duelo foi encerrado.');return;}if(now-r.last>190000){this.stop('Tempo limite do duelo.');return;}r.tick++;this.broadcast('tick',{tick:r.tick,inputs:r.members.map(c=>({id:c.id,move:now-c.lastInput<2200?c.move:IDLE_MOVE,commands:c.commands.splice(0,8)}))});},50);
 }
 connect(c){if(c.socket){try{c.socket.close(1000,'Stream replaced');}catch{}c.socket=null;}if(c.stream)try{c.stream.close();}catch{}let opened;const body=new ReadableStream({start:controller=>{opened=controller;c.stream=controller;c.lastSeen=Date.now();controller.enqueue(ENCODER.encode(': online\n\n'));},cancel:()=>{this.drop(c,opened);}}, {highWaterMark:131072,size:chunk=>chunk.byteLength});
 this.emit(c,'room',this.view());if(this.r.status==='loading')this.emit(c,'match',this.roster());if(this.r.status==='playing')this.emit(c,'end',{reason:'A partida já começou; volte à sala e crie outra.'});this.lobby();this.start();return new Response(body,{headers:{'Content-Type':'text/event-stream','Cache-Control':'no-cache, no-transform','X-Accel-Buffering':'no'}});
 }
 connectSocket(c){const pair=new WebSocketPair(),client=pair[0],socket=pair[1];
  if(c.stream){try{c.stream.close();}catch{}c.stream=null;}if(c.socket){try{c.socket.close(1000,'Socket replaced');}catch{}}
  c.socket=socket;c.lastSeen=Date.now();socket.accept();
  socket.addEventListener('message',event=>{try{if(c.socket!==socket||typeof event.data!=='string'||event.data.length>16000)return;const b=JSON.parse(event.data);const out=this.action(c,b.type,b,Date.now());if(out.status>=400)this.emit(c,'rejected',{type:b.type});}catch{}});
  socket.addEventListener('close',()=>this.dropSocket(c,socket));socket.addEventListener('error',()=>this.dropSocket(c,socket));
  this.emit(c,'room',this.view());if(this.r.status==='loading')this.emit(c,'match',this.roster());if(this.r.status==='playing')this.emit(c,'end',{reason:'A partida já começou; volte à sala e crie outra.'});this.lobby();this.start();
  return new Response(null,{status:101,webSocket:client});
 }
 action(c,type,b,now){const r=this.r;const ok=(data={ok:true},status=200)=>({status,data});
  if(type==='ready'){if(r.status!=='loading')return ok({error:'Sala não está carregando'},400);c.ready=true;this.lobby();this.start();return ok();}
  if(type==='input'){if(r.status==='resolved')return ok();if(r.status!=='playing')return ok({error:'Duelo não começou'},400);c.requests=c.requests.filter(x=>now-x<1000);if(c.requests.length>45)return ok({error:'Muitos comandos'},429);c.requests.push(now);if(!Number.isInteger(b.seq)||b.seq<=c.lastSeq)return ok();c.lastSeq=b.seq;c.lastInput=now;c.move=move(b.move)??c.move;for(const raw of Array.isArray(b.commands)?b.commands.slice(0,8):[]){const q=command(raw);if(q&&c.commands.length<24)c.commands.push(q);}return ok();}
  if(type==='state'){if(c.id!=='player'||r.status!=='playing'||now-c.lastState<100)return ok({ok:false});const s=b.state;if(!s||!Number.isInteger(s.tick)||s.tick>r.tick||!Array.isArray(s.actors)||s.actors.length!==r.members.length)return ok({error:'Estado inválido'},400);if(s.tick<r.tick-140&&!['victory','defeat','draw'].includes(s.outcome))return ok({ok:false});c.lastState=now;for(const peer of r.members)if(peer!==c)this.emit(peer,'state',s);if(s.phase==='resolved'&&['victory','defeat','draw'].includes(s.outcome)){r.status='resolved';r.closedAt=now;clearInterval(this.timer);this.timer=null;this.emit(c,'complete',{});this.schedule(60000);}return ok();}
  if(type==='leave'){this.stop('O duelo foi encerrado por um participante.');return ok();}
  return ok({error:'Não encontrado'},404);
 }
 async alarm(){clearInterval(this.timer);clearInterval(this.ping);if(this.r){if(!['closed','resolved'].includes(this.r.status))this.broadcast('end',{reason:'A sala expirou.'});for(const c of this.r.members){try{c.stream?.close();c.socket?.close(1000,'Sala encerrada');}catch{}}}this.r=null;this.timer=this.ping=null;await this.ctx.storage.deleteAll();}
 async fetch(req){try{const u=new URL(req.url),path=u.pathname;
 await this.restore();
 if(path==='/api/socket'&&req.method==='GET')return this.connectSocket(this.auth(u.searchParams.get('token')));
 if(path==='/api/events'&&req.method==='GET')return this.connect(this.auth(u.searchParams.get('token')));
 if(req.method!=='POST')return send({error:'Método inválido'},405);
 const b=await body(req),now=Date.now();
 if(path==='/__queue_allocate'){
  if(u.hostname!=='queue.internal'||!CODE.test(b.code)||!validMode(b.mode)||!/^[a-f0-9]{48}$/.test(b.key)||!Array.isArray(b.profiles)||b.profiles.length!==duelSlots(b.mode).length)throw Error('Reserva inválida');
  if(this.r){if(this.r.key!==b.key)return send({error:'Reserva em conflito'},409);return send({sessions:this.r.members.map(c=>({id:c.id,token:c.token}))});}
  const profiles=b.profiles.map(cleanProfile);this.r={code:b.code,key:b.key,mode:b.mode,capacity:profiles.length,members:[],status:'waiting',created:now,tick:0};for(const profile of profiles)this.join(profile);await this.ctx.storage.put('reservation',{key:b.key,code:b.code,mode:b.mode,members:this.r.members.map(c=>({id:c.id,token:c.token,profile:c.profile})),created:now});this.schedule(240000);return send({sessions:this.r.members.map(c=>({id:c.id,token:c.token}))});
 }
 if(path==='/api/create'){
  if(this.r)return send({error:'Código ocupado; tente de novo.'},409);
  if(!CODE.test(b.code))throw Error('Código inválido');
  const profile=cleanProfile(b.profile);this.r={code:b.code,mode:normalizeMode(b.mode),capacity:duelSlots(b.mode).length,members:[],status:'waiting',created:now,tick:0};
  const c=this.join(profile);this.schedule(900000);this.ping=setInterval(()=>{if(this.r)this.broadcast('ping',{});},5000);return send({room:this.view(),token:c.token,id:c.id,transport:'websocket'},201);
 }
 if(path==='/api/join'){if(this.r?.code!==b.code)throw Error('Código de sala não encontrado');const c=this.join(b.profile);return send({room:this.view(),token:c.token,id:c.id,transport:'websocket'});}
 const c=this.auth(b.token),result=this.action(c,path.slice(5),b,now);return send(result.data,result.status);
 }catch(e){return send({error:String(e.message||'Erro').slice(0,160)},400);}}
}
