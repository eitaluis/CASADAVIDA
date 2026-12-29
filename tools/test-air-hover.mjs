import assert from 'node:assert/strict';
import {AIR_HOVER_SECONDS,AIR_FLIGHT_SPEED,AIR_FLIGHT_HEIGHT,isAir,hovering,beginAirHover,advanceAirHover} from '../src/air-hover.mjs';
const actor={meta:{classId:'elemental',elementId:'air'},jumpState:{height:.93,remaining:1,grounded:false}};
assert(isAir(actor));assert(!isAir({meta:{classId:'combat'}}));assert(!isAir({meta:{classId:'elemental',elementId:'water'}}));
beginAirHover(actor.jumpState);assert.equal(actor.jumpState.flipPlan,null);assert.equal(actor.jumpState.remaining,0);
const j=actor.jumpState;let previous=j.height;
while(j.hover.phase==='lift'){advanceAirHover(j,1/60);assert(j.height>=previous);previous=j.height;}
assert(hovering(actor));assert.equal(j.hover.remaining,AIR_HOVER_SECONDS);
const peak=j.height;assert.equal(peak,AIR_FLIGHT_HEIGHT);assert(Math.abs(AIR_FLIGHT_HEIGHT-3.56)<1e-8);assert.equal(AIR_FLIGHT_SPEED,10.5);for(let i=0;i<2698;i++){advanceAirHover(j,1/60);assert(Math.abs(j.height-peak)<.061);}
assert(hovering(actor));while(j.hover.phase==='hover')advanceAirHover(j,1/60);
while(j.hover){const h=j.height;advanceAirHover(j,1/60);assert(j.height<=h+.00001);}
assert.equal(j.height,0);assert.equal(j.remaining,2);assert.equal(j.grounded,true);console.log('Passed: Air affinity exclusivity, rising arc, 45-second hold, monotonic soft descent and reset');
