import assert from 'node:assert/strict';
import * as T from '../vendor/three.module.js';
import {createElementalSpecials,ELEMENTAL_SPELLS} from '../src/elemental-specials.mjs';
import {validDuelLoadout,duelPrimaryAction} from '../src/arena-hud-rules.mjs';
import {classLegal,ALL_CDV_SPELLS} from '../src/casadavida-combat-registry.mjs';
const ids=['elemental-water-wave','elemental-ice-trail','elemental-frost-field'];
const p={classId:'elemental',elementId:'water',custom:true};
assert.deepEqual(validDuelLoadout(null,[...ids,'ha-di','l-mun'].map(id=>ALL_CDV_SPELLS[id]),p),[...ids,'l-mun']);
for(const s of ids){assert(classLegal(p,ALL_CDV_SPELLS[s]));assert(!classLegal({classId:'elemental',elementId:'earth'},ALL_CDV_SPELLS[s]));}
function fixture(id,{ward=false,at=18,air=false,immune=false,los=true}={}){
 const c={id:'hero',profile:p,position:new T.Vector3(0,0,0),forward:new T.Vector3(1,0,0),zone:'arena',grounded:true,targetId:'foe'};
 const t={id:'foe',kind:'actor',zone:'arena',classId:'elemental',elementId:immune?'water':'earth',position:new T.Vector3(at,air?1.2:0,0),chest:new T.Vector3(at,air?2.24:1.04,0),alive:true};
 const events=[],balances=[],hits=[];let spent=0;
 const controller=createElementalSpecials({T,readCaster:()=>c,readTargets:()=>[t],readFloor:()=>0,readRoomBounds:()=>({min:{x:-25,z:-25},max:{x:35,z:25}}),lineClear:()=>los,canSpend:()=>true,spend:cost=>{spent+=cost;return true;},beginMotion:(s,cb)=>{assert(cb({position:s.motion==='water-wave'?new T.Vector3(.3,1,.1):new T.Vector3(.30,0,0)}));return true;},resolveContact:req=>{hits.push(req);return {kind:ward?'blocked':'impact',point:req.point,freezeDuration:ward?0:ELEMENTAL_SPELLS[id].freezeDuration??0};},previewContact:()=>ward?{point:new T.Vector3(at-.8,1,0)}:null,onEffect:(phase,e)=>events.push({phase,...e}),onBalance:e=>balances.push(e)});
 assert(controller.cast(id).ok);for(let i=0;i<720;i++)controller.update(1/60);
 return {events,balances,hits,spent,status:controller.status()};
}
for(const id of ids){
 assert(ELEMENTAL_SPELLS[id].range>=18);
 const r=fixture(id);assert.equal(r.spent,ELEMENTAL_SPELLS[id].cost);
 assert(r.hits.length===1, id+' reaches opponent from initial span');assert.equal(r.events[0].phase,'charge');assert.equal(r.events[1].phase,'release');
 assert.equal(r.status.live.length,0);assert.equal(r.hits[0].target,'foe');
 const b=fixture(id,{ward:true});assert.equal(b.hits.length,1);assert(b.events.some(q=>q.phase==='blocked'));assert(!b.events.some(q=>q.phase==='impact'));
 assert.equal(fixture(id,{air:true}).hits.length,0);
}
assert.equal(fixture(ids[1]).events.find(e=>e.phase==='impact').freezeDuration,2.3);
let fro=fixture(ids[2]);assert(fro.balances.find(e=>e.active));assert(fro.balances.find(e=>!e.active));assert.equal(fro.balances.find(e=>e.active).spell,ids[2]);assert(fro.events.find(e=>e.phase==='release').origin.distanceTo(new T.Vector3(.3,0,0))<.01);
assert.equal(fixture(ids[2],{air:true}).balances.length,0);assert.equal(fixture(ids[2],{immune:true}).balances.length,0);assert.equal(fixture(ids[2],{ward:true}).balances.length,0);assert.equal(fixture(ids[2],{immune:true}).hits.length,0);assert.equal(fixture(ids[2],{los:false}).hits.length,0);
for(const gear of [null,'staff'])assert.equal(duelPrimaryAction(gear,'water-basic').kind,'water-basic');
console.log('Water: approved loadout, 18m cast, ward, exact freeze timing, radial area immunity, airborne dodge, UI and class isolation PASS');
