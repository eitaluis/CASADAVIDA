import test from 'node:test';import assert from 'node:assert/strict';
import worker,{DuelRoom,MatchQueue} from '../cloudflare/worker.mjs';
import {duelSlots,duelTeam,resultFor} from '../arena/duel-formats.mjs';
import {duelStages,DUEL_RING_RADIUS} from '../src/duel-stage-layout.mjs';
import {normalizeVisualMatch,participantsFor} from '../arena/cdv-match.mjs';
const items=new Map(),rooms=new Map(),queues=new Map(),env={};
function storage(id){if(!items.has(id))items.set(id,new Map());const map=items.get(id);return {get:async k=>structuredClone(map.get(k)),put:async(k,v)=>map.set(k,structuredClone(v)),delete:async k=>map.delete(k),deleteAll:async()=>map.clear(),setAlarm:async()=>{},deleteAlarm:async()=>{}};}
function namespace(map,Kind,prefix){return {idFromName:id=>id,get(id){if(!map.has(id))map.set(id,new Kind({storage:storage(prefix+id)},env));return map.get(id);}};}
env.DUEL_ROOM=namespace(rooms,DuelRoom,'r:');env.MATCH_QUEUE=namespace(queues,MatchQueue,'q:');
const url='https://game.example';
const ticket=i=>i.toString(16).padStart(48,'0');
const p=i=>({name:'Mage '+i,classId:'elemental',elementId:'earth'});
async function send(path,body){const r=await worker.fetch(new Request(url+'/api/'+path,{method:'POST',headers:{Origin:url},body:JSON.stringify(body)}),env);return [r.status,await r.json()];}
const queue=(action,i,mode)=>send('matchmake/'+action,{mode,ticket:ticket(i),profile:p(i)});
test('FIFO modes, cancel, simultaneous FFA reservation, private sessions, restore and terminal winner',async t=>{
 t.after(async()=>{for(const r of rooms.values())await r.alarm();});
 let r=await queue('join',1,'ffa3');assert.equal(r[1].count,1);
 assert.equal((await queue('join',2,'2v2'))[1].count,1);
 assert.equal((await queue('cancel',1,'ffa3'))[1].status,'cancelled');
 assert.equal((await queue('join',1,'ffa3'))[1].status,'expired');
 await Promise.all([queue('join',3,'ffa3'),queue('join',4,'ffa3'),queue('join',5,'ffa3')]);
 queues.delete('ffa3');
 const results=await Promise.all([3,4,5].map(i=>queue('status',i,'ffa3')));
 assert(results.every(r=>r[1].status==='matched'));
 const matches=results.map(r=>r[1]),code=matches[0].session.room;
 assert(matches.every(x=>x.session.room===code));assert.equal(new Set(matches.map(x=>x.session.token)).size,3);
 assert.deepEqual(new Set(matches.map(x=>x.session.id)),new Set(duelSlots('ffa3')));
 for(const m of matches){const x=normalizeVisualMatch(m.match);assert(x);const parts=participantsFor(x);assert.equal(parts.player.length,1);assert.equal(parts.rivals.length,2);assert(!parts.rivals.some(y=>duelTeam(x.mode,y.id)===duelTeam(x.mode,m.session.id)));}
 assert.equal((await queue('status',2,'2v2'))[1].count,1);
 assert.equal((await queue('status',6,'ffa3'))[1].status,'expired');
 rooms.delete(code);
 const connections=await Promise.all(matches.map(m=>worker.fetch(new Request(url+'/api/events?token='+m.session.token),env)));
 assert(connections.every(r=>r.status===200));const readers=connections.map(r=>r.body.getReader());
 for(const m of matches)assert.equal((await send('ready',{token:m.session.token}))[0],200);
 const room=rooms.get(code);assert.equal(room.r.status,'playing');assert.equal(room.r.members.length,3);
 for(const m of matches){for(const other of matches.filter(x=>x!==m)){const seq=room.r.members.find(x=>x.id===m.session.id).lastSeq+1;assert.equal((await send('input',{token:m.session.token,seq,move:{x:0,y:0,fx:0,fz:-1},commands:[{name:'attack',target:other.session.id}]}))[0],200);}}
 for(const c of room.r.members)assert.equal(new Set(c.commands.map(q=>q.target)).size,2);
 const host=matches.find(m=>m.session.id==='player'),winner=matches.find(m=>m.session.id==='rival2');
 const state={tick:room.r.tick,phase:'resolved',outcome:'defeat',winner:winner.session.id,actors:matches.map(m=>({id:m.session.id,health:m===winner?100:0}))};
 assert.equal((await send('state',{token:host.session.token,state}))[1].ok,true);assert.equal(room.r.status,'resolved');
 for(const r of readers)await r.cancel();
 const stages=duelStages('ffa3');assert.equal(stages.length,3);for(const a of stages)for(const b of stages)if(a!==b)assert(Math.hypot(a.center.x-b.center.x,a.center.z-b.center.z)>2*DUEL_RING_RADIUS);
 assert.equal(resultFor([{team:'player',health:0},{team:'rival1',health:20},{team:'rival2',health:30}],'player'),null);
 assert.deepEqual(resultFor([{team:'player',health:0},{team:'rival1',health:0},{team:'rival2',health:30}],'rival2'),{winner:'rival2',outcome:'victory'});
 assert.equal(resultFor([{team:'player',health:20},{team:'rival1',health:20},{team:'rival2',health:0}],'player',true).outcome,'draw');
});
