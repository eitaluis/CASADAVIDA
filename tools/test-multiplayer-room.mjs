import test from 'node:test';import assert from 'node:assert/strict';import {server} from '../server/multiplayer.mjs';
const profile=(name,classId='elemental',elementId='fire')=>({name,classId,elementId});
test('private rooms, exact 2 / 4 profiles, input events and host state',async(t)=>{
 await new Promise(ok=>server.listen(0,'127.0.0.1',ok));const url='http://127.0.0.1:'+server.address().port,streams=[];
 t.after(()=>{for(const s of streams)s.abort();server.closeAllConnections();server.close();});
 const post=async(path,data)=>{const r=await fetch(url+'/api/'+path,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)});return {status:r.status,data:await r.json()};};
 async function stream(token){const c=new AbortController();streams.push(c);const r=await fetch(url+'/api/events?token='+token,{signal:c.signal});assert.equal(r.status,200);const reader=r.body.getReader(),decoder=new TextDecoder();let raw='',events=[],waiters=[];void(async()=>{try{while(true){const {value,done}=await reader.read();if(done)break;raw+=decoder.decode(value,{stream:true});let i;while((i=raw.indexOf('\n\n'))>=0){const text=raw.slice(0,i);raw=raw.slice(i+2);const kind=text.match(/^event: (.+)$/m)?.[1],payload=text.match(/^data: (.+)$/m)?.[1];if(!kind||!payload)continue;const e={kind,data:JSON.parse(payload)};events.push(e);for(const w of waiters.splice(0))w();}}}catch{}})();return {async wait(type,filter=()=>true){const deadline=Date.now()+4000;for(;;){const e=events.find(e=>e.kind===type&&filter(e.data));if(e)return e.data;if(Date.now()>deadline)throw Error('Missing '+type);await new Promise(resolve=>{waiters.push(resolve);setTimeout(resolve,150).unref();});}}};}
 for(const mode of ['1v1','ffa3','2v2']){
  const cap=mode==='1v1'?2:mode==='ffa3'?3:4;
  const created=await post('create',{profile:profile('host'),mode});assert.equal(created.status,201);const a=created.data;assert.equal(a.room.code.length,8);const clients=[a],events=[await stream(a.token)];
  for(let i=1;i<cap;i++){const joined=await post('join',{code:a.room.code,profile:profile('peer'+i,'combat')});assert.equal(joined.status,200);clients.push(joined.data);events.push(await stream(joined.data.token));}
  for(const es of events){const roster=await es.wait('match');assert.equal(roster.player.name,'host');assert.equal(roster.rivals[0].name,'peer1');assert.equal(roster.ally?.name,cap===4?'peer2':undefined);}
  assert.equal((await post('join',{code:a.room.code,profile:profile('other')})).status,400);
  for(const c of clients){assert.equal((await post('ready',{token:c.token})).status,200);}
  for(const es of events)await es.wait('start');
  const input=await post('input',{token:clients[1].token,seq:1,move:{x:.6,y:.8,fx:0,fz:-1},commands:[{name:'attack',target:'player'},{name:'damage',value:'999'}]});assert.equal(input.status,200);
  for(const es of events){const tick=await es.wait('tick',t=>t.inputs.some(i=>i.commands.length));assert.equal(tick.inputs[1].id,'rival1');assert.deepEqual(tick.inputs[1].commands,[{name:'attack',value:null,target:'player'}]);assert.equal(tick.inputs[1].move.y,.8);}
  assert.equal((await post('input',{token:'bad',seq:1})).status,400);
  const state={tick:0,actors:clients.map(c=>({id:c.id})),phase:'active'};assert.equal((await post('state',{token:clients[1].token,state})).data.ok,false);
  assert.equal((await post('state',{token:clients[0].token,state})).data.ok,true);assert.equal((await events[1].wait('state')).phase,'active');
  if(cap===2){await new Promise(resolve=>setTimeout(resolve,110));assert.equal((await post('state',{token:a.token,state:{...state,phase:'resolved',outcome:'victory'}})).data.ok,true);await events[1].wait('state',s=>s.phase==='resolved');assert.equal((await post('input',{token:clients[1].token,seq:2})).data.ok,true);}else{await post('leave',{token:a.token});for(const es of events)await es.wait('end');}
 }
 console.log('1v1 and 2v2 private code rooms, ordered live inputs, host-only state PASS');
});
