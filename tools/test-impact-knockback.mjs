import assert from 'node:assert/strict';
import {createImpactKnockback,stepImpactKnockback} from '../src/impact-knockback.mjs';
import {HA_DI} from '../src/hadi-impact.mjs';
const approx=(a,b,t=1e-6)=>Math.abs(a-b)<=t;
for(const angle of [0,.5,1.4,Math.PI,-2.4,-1.3])for(const dt of [1/120,1/30,.12]){
 const source={x:3,z:4},p={x:3+5*Math.cos(angle),y:17,z:4+5*Math.sin(angle)},start={...p};
 const s=createImpactKnockback({origin:source,position:p,ground:p.y,distance:HA_DI.push,duration:HA_DI.knockbackDuration,peak:HA_DI.knockbackPeak});
 let high=0,last=0,steps=0;
 while(!s.landed&&steps++<1000){const r=stepImpactKnockback(s,dt,p);high=Math.max(high,r.height);assert(r.traveled>=last);last=r.traveled;}
 assert(approx(p.x,start.x+2.7*Math.cos(angle)));assert(approx(p.z,start.z+2.7*Math.sin(angle)));assert(approx(p.y,17));assert(high>1.10&&high<=HA_DI.knockbackPeak);assert(s.landed);
}
for(const dt of [1/120,1/30,.12,1]){
 const p={x:0,y:0,z:0},s=createImpactKnockback({origin:{x:-1,z:0},position:p,distance:4.7,clearSegment:(_from,to)=>to.x<=.83});
 while(!s.landed)stepImpactKnockback(s,dt,p);
 assert(p.x<=.83&&p.x>.829);assert.equal(p.y,0);assert.equal(s.blocked,true);
}
const p={x:0,y:0,z:0};assert.equal(createImpactKnockback({position:p,origin:p}),null);
// Earth finisher has a visibly higher arc and still lands on the exact ground position.
const e={x:0,y:17,z:5},se=createImpactKnockback({position:e,origin:{x:0,z:0},distance:4.5,duration:.92,peak:1.55});
let apex=0;while(!se.landed){const r=stepImpactKnockback(se,1/120,e);apex=Math.max(apex,r.height);}
assert(approx(e.z,9.5)&&approx(e.y,17)&&apex>=1.54&&apex<=1.55);
console.log('24 cases pass: six directions, three frame rates, continuous world displacement, barrier sweep, exact landing, degenerate source.');
