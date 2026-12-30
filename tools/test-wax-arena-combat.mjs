import assert from 'node:assert/strict';
import {createGuardianCombat} from '../src/wax-guardian-combat.mjs';
const pt=(x,y,z)=>({x,y,z});
function simulate({distance=18,blocks=0,duel=true,zone='first-nome',moving=false,wall=false}={}){
 const owner=pt(0,0,0),ctx={zone,duel,available:true,position:owner,grounded:true};
 const enemy={id:'rival',position:pt(0,0,distance),crown:pt(0,1.65,distance),health:100,forward:pt(0,0,-1)};
 let attempts=0,hits=0,first=null,latched=null,latchChecks=0;
 const clear=(a,b)=>!wall||!((a.z<7&&b.z>7)||(a.z>7&&b.z<7));
 const guard=createGuardianCombat({floor:()=>0,clear,targets:()=>[enemy],hit:(target,source,pose)=>{
  assert.equal(target.id,'rival');assert.ok(pose.attached);assert.ok(Math.hypot(source.x-enemy.crown.x,source.y-enemy.crown.y,source.z-enemy.crown.z)<.26);
  if(++attempts<=blocks)return null;hits++;return {remaining:100-hits};
 },clips:{enter:.7,strike:.75,land:.35}});
 let step={position:pt(0,0,1)};
 for(let i=0;i<1930;i++){
  if(moving){enemy.position.x=Math.sin(i/60*.9)*3;enemy.crown.x=enemy.position.x;}
  step=guard.step(1/60,ctx,step.position);
  if(step.expire)break;
  if(step.attached){latchChecks++;assert.ok(Math.hypot(step.position.x-enemy.crown.x,step.position.y-enemy.crown.y,step.position.z-enemy.crown.z)<.26);latched??=i/60;}
  if(hits&&!first)first=i/60;
 }
 return {first,hits,attempts,latched,latchChecks,status:guard.status()};
}
for(const d of [18,22,40]){
 const r=simulate({distance:d,moving:d===22,blocks:d===18?4:0});
 assert.equal(r.hits,3);assert.ok(r.first<15);assert.ok(r.latchChecks>30);
 if(d===18)assert.equal(r.attempts,7);
}
assert.equal(simulate({duel:false,zone:'training'}).hits,0,'Training remains leashed');
assert.equal(simulate({wall:true}).hits,0,'No hits through solid obstruction');
console.log('PASS: arena pursuit, moving head latch, 3 contacts, shield absorption retries, training leash and physical obstruction.');
