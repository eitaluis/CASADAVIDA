import assert from 'node:assert/strict';
import {createGuardianCombat} from '../src/wax-guardian-combat.mjs';
const pt=(x,y,z)=>({x,y,z}),dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y,a.z-b.z);
function simulate({distance=18,blocks=0,duel=true,zone='first-nome',moving=false,wall=false}={}){
 const owner=pt(0,0,0),ctx={zone,duel,available:true,position:owner,grounded:true};
 const enemy={id:'rival',position:pt(0,0,distance),crown:pt(0,1.65,distance),health:100,forward:pt(0,0,-1)};
 let attempts=0,hits=0,first=null,latched=null,latchChecks=0,previous=null,routeTicks=0,underLegs=false;const sites=[];
 const clear=(a,b)=>!wall||!((a.z<7&&b.z>7)||(a.z>7&&b.z<7));
 const guard=createGuardianCombat({floor:()=>0,clear,targets:()=>[enemy],hit:(target,source,pose)=>{
  assert.equal(target.id,'rival');assert.ok(pose.attached);
  assert.ok(dist(source,pose.anchor)<.29);assert.ok(dist(pose.over,pose.anchor)<.2);
  if(++attempts<=blocks)return null;hits++;sites.push(pose.site);return {remaining:100-hits};
 },clips:{enter:.7,strike:.75,land:.35}});
 let step={position:pt(0,0,1)};
 for(let i=0;i<1930;i++){
  if(moving){enemy.position.x=Math.sin(i/60*.9)*3;enemy.crown.x=enemy.position.x;}
  step=guard.step(1/60,ctx,step.position);
  if(step.expire)break;
  if(step.attached){latchChecks++;assert.ok(dist(step.position,enemy.position)<2);latched??=i/60;
    if(step.phase==='traverse'){routeTicks++;if(step.position.y<.55)underLegs=true;}
    if(previous?.attached)assert.ok(dist(step.position,previous.position)<.16,`continuous route: ${dist(step.position,previous.position)}`);
  }
  previous=step;
  if(hits&&!first)first=i/60;
 }
 return {first,hits,attempts,latched,latchChecks,routeTicks,underLegs,sites,status:guard.status()};
}
for(const d of [18,22,40]){
 const r=simulate({distance:d,moving:d===22,blocks:d===18?4:0});
 console.log(d,r);
 assert.equal(r.hits,6);assert.ok(r.first<15);assert.ok(r.latchChecks>30);assert.ok(r.routeTicks>100);assert.ok(r.underLegs);assert.deepEqual(r.sites,['head','head','back','back','belly','belly']);
 if(d===18)assert.equal(r.attempts,10);
}
assert.equal(simulate({duel:false,zone:'training'}).hits,0,'Training remains leashed');
assert.equal(simulate({distance:3,duel:false,zone:'training'}).hits,3,'Training original three-head-strike behavior');
assert.equal(simulate({wall:true}).hits,0,'No hits through solid obstruction');
console.log('PASS: arena pursuit, moving multi-site latch, 6 smaller contacts, shoulder-to-back-to-under-legs route, shield absorption retries, training leash and obstruction.');
