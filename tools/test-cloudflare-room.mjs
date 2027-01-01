import test from 'node:test';import assert from 'node:assert/strict';
import worker,{DuelRoom} from '../cloudflare/worker.mjs';
const roomMap=new Map();
const env={DUEL_ROOM:{idFromName:id=>id,get(id){if(!roomMap.has(id)){const items=new Map();const ctx={storage:{get:async k=>items.get(k),put:async(k,v)=>items.set(k,v),delete:async k=>items.delete(k),setAlarm:async()=>{},deleteAll:async()=>items.clear()}};roomMap.set(id,new DuelRoom(ctx,env));}return roomMap.get(id);}}};
const url='https://duels.example';
const profile=(name,classId='elemental',elementId='fire')=>({name,classId,elementId});
const post=async(path,data)=>{const r=await worker.fetch(new Request(url+'/api/'+path,{method:'POST',headers:{'Content-Type':'application/json','Origin':url},body:JSON.stringify(data)}),env);return {status:r.status,data:await r.json()};};
async function stream(token){const r=await worker.fetch(new Request(url+'/api/events?token='+token),env);assert.equal(r.status,200);const reader=r.body.getReader(),decoder=new TextDecoder();let raw='',events=[],waiters=[];void(async()=>{try{while(true){const {value,done}=await reader.read();if(done)break;raw+=decoder.decode(value,{stream:true});let i;while((i=raw.indexOf('\n\n'))>=0){const msg=raw.slice(0,i);raw=raw.slice(i+2);const kind=msg.match(/^event: (.+)$/m)?.[1],payload=msg.match(/^data: (.+)$/m)?.[1];if(!kind||!payload)continue;events.push({kind,data:JSON.parse(payload)});for(const w of waiters.splice(0))w();}}}catch{}})();return {close:()=>reader.cancel(),async wait(type,filter=()=>true){const deadline=Date.now()+4000;for(;;){const e=events.find(e=>e.kind===type&&filter(e.data));if(e)return e.data;if(Date.now()>deadline)throw Error('Missing '+type);await new Promise(resolve=>{waiters.push(resolve);setTimeout(resolve,100);});}}};}
test('worker dispatches private rooms, live inputs and terminal state',async t=>{
 t.after(async()=>{for(const r of roomMap.values())await r.alarm();});
 assert.equal((await worker.fetch(new Request(url+'/healthz'),env)).status,200);
 assert.equal((await worker.fetch(new Request(url+'/assets/%2E%2E%2F.git/config'),env)).status,404);
 const foreign=await worker.fetch(new Request(url+'/api/create',{method:'POST',headers:{Origin:'https://attacker.invalid'},body:'{}'}),env);assert.equal(foreign.status,403);
 for(const mode of ['1v1','ffa3','2v2']){
  const count=mode==='1v1'?2:mode==='ffa3'?3:4,created=await post('create',{mode,profile:profile('host')});assert.equal(created.status,201);const a=created.data;assert.equal(a.transport,'websocket');const clients=[a],events=[await stream(a.token)];
  for(let i=1;i<count;i++){const peer=await post('join',{code:a.room.code,profile:profile('mage'+i,'combat')});assert.equal(peer.status,200);assert.equal(peer.data.transport,'websocket');clients.push(peer.data);events.push(await stream(peer.data.token));}
  for(const e of events)assert.equal((await e.wait('match')).player.name,'host');
  for(const c of clients)assert.equal((await post('ready',{token:c.token})).status,200);
  for(const e of events)await e.wait('start');
  assert.equal((await post('input',{token:a.room.code+'.'+'a'.repeat(48),seq:1})).status,400);
  assert.equal((await post('input',{token:clients[1].token,seq:1,move:{x:.6,y:.8,fx:0,fz:-1},commands:[{name:'attack',target:'player'},{name:'hack'}]})).status,200);
  for(const e of events){const tick=await e.wait('tick',x=>x.inputs[1].commands.length);assert.deepEqual(tick.inputs[1].commands,[{name:'attack',value:null,target:'player'}]);}
  const state={tick:0,phase:'resolved',outcome:'victory',actors:clients.map(x=>({id:x.id}))};
  assert.equal((await post('state',{token:clients[1].token,state})).data.ok,false);
  assert.equal((await post('state',{token:a.token,state})).data.ok,true);
  for(const e of events.slice(1))assert.equal((await e.wait('state')).outcome,'victory');for(const e of events)await e.close();
 }
});
