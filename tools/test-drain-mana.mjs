import assert from 'node:assert/strict';
import * as T from '../vendor/three.module.js';
import {createNecromancyAuthority,NECROMANCY} from '../src/necromancy-authority.mjs';
const id='necromancy-life-drain';
function fixture({mana=100,hp=100,blockAt=-1,dodgeAt=-1,interruptAt=-1,casterHP=80,casterMana=100,range=3,moveAt=-1,obstructAt=-1}={}){
 let ticks=0,clock=0,blocked=false,silenced=0;const events=[];
 const a={id:'a',team:'ally',profile:{classId:'necromancy'},health:casterHP,energy:casterMana,feet:new T.Vector3(0,0,0)};
 const b={id:'b',team:'rival',profile:{classId:'elemental'},health:hp,energy:mana,feet:new T.Vector3(range,0,0)};
 const get=id=>id==='a'?a:b;
 const authority=createNecromancyAuthority({T,readActor:get,targets:()=>[b],spend:(id,v)=>{a.energy-=v;return true},beginMotion:()=>true,lineClear:()=>obstructAt<0||clock<obstructAt*.02,
  hit:({damage})=>{if(ticks++===blockAt){blocked=true;return {damage:0,blocked:true}}b.health-=damage;return {damage,kind:'impact'}},
  heal:(id,v)=>{let actual=Math.min(140-a.health,v);a.health+=actual;return actual},
  transferEnergy:({amount,ratio,cap})=>{let drained=Math.min(b.energy,amount),restored=Math.min(100-a.energy,drained*ratio,cap);b.energy-=drained;a.energy+=restored;return {drained,restored}},
  completeDrain:({duration})=>{let drained=b.energy,restored=100-a.energy;b.energy=0;a.energy=100;silenced=duration;return {drained,restored,silenced:true}},bind:()=>true,onEffect:(ph,d)=>events.push({ph,...d})});
 const accepted=authority.cast('a',id,'b');if(!accepted)return {a,b,accepted};
 for(let i=0;i<200;i++){clock+=.02;if(i===dodgeAt)b.airborne=true;if(i===interruptAt)a.health-=4;if(i===moveAt)b.feet.x=3.51;authority.update(.02);}
 return {a,b,events,silenced,blocked,finish:events.find(x=>x.ph==='finish')};
}
let r=fixture();assert.equal(r.b.health,92);assert.equal(r.b.energy,0);assert.equal(r.a.energy,100);assert.equal(r.a.health,83);assert.equal(r.silenced,3);assert.equal(r.finish.manaDrained,100);assert.equal(r.finish.manaRestored,30);assert.equal(r.finish.ticks,8);
r=fixture({mana:0});assert.equal(r.b.health,92);assert.equal(r.b.energy,0);assert.equal(r.a.energy,100);assert.equal(r.silenced,3);
r=fixture({mana:10,casterHP:139.5});assert.equal(r.b.energy,0);assert.equal(r.a.energy,100);assert.equal(r.a.health,140);assert.equal(r.finish.healing,.5);
r=fixture({blockAt:0});assert.equal(r.b.energy,100);assert.equal(r.a.energy,70);assert.equal(r.silenced,0);assert.equal(r.finish.ticks,0);
r=fixture({blockAt:3});assert.equal(r.b.energy,62.5);assert.equal(r.a.energy,81.25);assert.equal(r.silenced,0);assert.equal(r.finish.ticks,3);
r=fixture({blockAt:7});assert.equal(r.b.energy,12.5);assert.equal(r.a.energy,96.25);assert.equal(r.silenced,0);assert.equal(r.finish.ticks,7);
r=fixture({dodgeAt:40});assert.equal(r.silenced,0);assert.equal(r.finish.reason,'dodged');
r=fixture({interruptAt:40});assert.equal(r.silenced,0);assert.equal(r.finish.reason,'hit-interrupt');
r=fixture({mana:0,blockAt:7});assert.equal(r.a.energy,70);assert.equal(r.silenced,0);
assert.equal(fixture({range:3.51}).accepted,false);assert.equal(fixture({obstructAt:0}).accepted,false);
r=fixture({moveAt:40});assert.equal(r.finish.reason,'interrupted');assert.equal(r.silenced,0);
r=fixture({obstructAt:40});assert.equal(r.finish.reason,'interrupted');assert.equal(r.silenced,0);
console.log('Drain mana: full/empty/partial MP, exact capped healing, shield block, dodge, range/LOS interruption and silence only on completion passed.');
