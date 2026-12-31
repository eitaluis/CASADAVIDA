import assert from 'node:assert/strict';
import {WARD_HOLD,beginWardHold,stepWardHold,renewWardHold,releaseWardHold} from '../src/ward-hold.mjs';
const a={energy:100,wardIntent:false,wardHolding:false,wardUntil:0,regenAfter:0};
assert(beginWardHold(a,0));assert.equal(a.energy,92);assert(a.wardHolding&&a.wardUntil>0);
let t=0;for(let i=0;i<180;i++){t+=1/60;assert(stepWardHold(a,t,1/60));}
assert(Math.abs(a.energy-56)<1e-7);assert(a.regenAfter>t);assert(releaseWardHold(a,t));assert(!a.wardHolding&&a.wardUntil===0&&!a.wardIntent);assert.equal(a.wardCooldownUntil,t+.30);
assert(beginWardHold(a,t));a.energy=.1;stepWardHold(a,t+.1,.1);assert(!a.wardHolding&&a.wardUntil===0&&a.energy===0&&a.wardIntent);assert(!beginWardHold(a,t+.2));releaseWardHold(a,t+.2);
const b={energy:100,regenAfter:0};assert(beginWardHold(b,0,{networked:true}));assert(renewWardHold(b,.25,{networked:true}));assert.equal(b.wardLeaseUntil,.25+WARD_HOLD.lease);
assert(stepWardHold(b,1,.1,{networked:true}));assert(!stepWardHold(b,1.51,.1,{networked:true}));assert(!b.wardHolding&&b.wardUntil===0&&!b.wardIntent);
console.log('N’DAH instant authority, time-based sustain, release, depletion and network lease PASS');
