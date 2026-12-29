import assert from 'node:assert/strict';
import * as T from '../vendor/three.module.js';
import {createNecromancyAuthority} from '../src/necromancy-authority.mjs';
import {ghostSlashLocal,ghostBladeWorld,closestBladePoint} from '../src/shadow-clone-slash.mjs';
const start=ghostSlashLocal(0),mid=ghostSlashLocal(.5),end=ghostSlashLocal(1);
assert(start.grip.x>.34&&start.axis.x>.99&&start.axis.y===0);
assert(Math.abs(mid.grip.x)<1e-8&&mid.axis.z>.999);
assert(end.grip.x<-.34&&end.axis.x<-.99&&end.axis.y===0);
function run({moving=false,shield=false,inaccessible=false,dt=1/60}={}){
 const a={id:'a',team:'a',position:new T.Vector3(0,0,-5),health:100,energy:100,profile:{classId:'necromancy'}},b={id:'b',team:'b',position:new T.Vector3(0,0,0),health:100,energy:100,profile:{classId:'combat'}},actors={a,b};
 let strikes=[],poses=[],clock=0,prior={},finish=null;
 const q=createNecromancyAuthority({T,readActor:id=>actors[id],targets:()=>[b],spend:()=>true,beginMotion:()=>true,heal:()=>true,bind:()=>true,lineClear:()=>!inaccessible||clock<.5,canStand:()=>true,hit:req=>{strikes.push({clock,req});if(shield)return {damage:0,blocked:true};b.health-=req.damage;return {damage:req.damage};},onEffect:(phase,e)=>{if(phase==='clone-pose'){const p=e.pose,old=prior[e.index];if(old)assert(p.feet.distanceTo(old.feet)<=13*dt+.02);prior[e.index]=p;poses.push({clock,i:e.index,p});}if(phase==='impact'){const blade={grip:e.bladeGrip,tip:e.bladeTip},target=b.position.clone().add(new T.Vector3(0,1.34,0));assert(closestBladePoint(T,blade,target).distanceTo(target)<=.521);}if(phase==='finish')finish=e.reason;}});
 assert(q.cast('a','necromancy-shadow-clones','b'));
 for(let i=0;i<Math.ceil(5/dt);i++){clock+=dt;if(moving&&clock>.6&&clock<2.4)b.position.z=Math.min(6,(clock-.6)*4.6);q.update(dt);}
 assert(finish);assert(q.inspect().active.length===0);
 if(inaccessible){assert.equal(strikes.length,0);return;}
 assert.equal(strikes.length,2);assert.equal(b.health,shield?100:92);
 for(let i=0;i<2;i++){const pp=poses.filter(x=>x.i===i);assert(Math.abs(pp[0].p.start.x)===4);assert(pp.some(x=>x.p.status==='seek'&&x.p.phase===0));assert(pp.some(x=>x.p.status==='through'&&x.p.struck));assert(pp.some(x=>x.p.status==='fade'));assert(pp.at(-1).p.opacity===0);}
}
for(const dt of [1/60,1/30,.12]){run({dt});run({dt,moving:true});run({dt,shield:true});run({dt,inaccessible:true});}
console.log('12 pursuit cases pass: two moving/stationary targets, ward, obstruction, continuous paths, one actual slash each.');
