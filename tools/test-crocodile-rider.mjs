import assert from 'node:assert/strict';
import * as T from '../vendor/three.module.js';
import {createAnimalCharmerAuthority,ANIMAL_CLASS,ANIMAL_SPELLS} from '../src/animal-charmer-authority.mjs';
import {CROC_RIDE} from '../src/crocodile-rider.mjs';
const v=(x=0,y=0,z=0)=>new T.Vector3(x,y,z);
const a={id:'player',profile:{classId:ANIMAL_CLASS},position:v(),forward:v(0,0,1),alive:true,grounded:true,falling:false};
const t={id:'rival',alive:true,position:v(0,0,15),chest:v(0,1,15)};
let hits=0,blocked=false,stand=true;
const ctl=createAnimalCharmerAuthority({T,readActor:id=>id==='player'?a:t,readTargets:()=>[t],canStand:()=>stand,lineClear:()=>true,hit:req=>{hits++;assert.equal(req.damage,ANIMAL_SPELLS['animal-crocodile'].damage);return {kind:blocked?'blocked':'impact',point:req.point};}});
const step=s=>{for(let i=0;i<Math.round(s*60);i++)ctl.update(1/60);};
assert(ctl.summon('player','animal-crocodile','rival'));step(1.2);
let r=ctl.ownCroc('player');assert.equal(r.phase,'boardable');assert.equal(r.health,42);
assert.equal(ctl.board('player'),null); // no boarding from floor
const seat=ctl.seat(r);a.position.copy(seat).setY(CROC_RIDE.seatSurface);a.grounded=false;a.falling=false;
assert.equal(ctl.board('player'),null); // ascent cannot board
a.falling=true;a.gear='staff';assert.equal(ctl.board('player'),null);a.gear=null;
a.position.x+=1.5;assert.equal(ctl.board('player'),null);a.position.x-=1.5;
assert(ctl.board('player'));assert(ctl.mounted('player'));assert.equal(r.phase,'ridden-idle');
const before=r.position.clone();for(let i=0;i<60;i++){ctl.ride('player',v(0,0,1),1/60);ctl.update(1/60);}assert(r.position.distanceTo(before)>3);
stand=false;const stop=r.position.clone();ctl.ride('player',v(0,0,1),1/60);assert(r.position.equals(stop));stand=true;
t.position.copy(r.position).add(v(0,0,2.5));t.chest.copy(t.position).add(v(0,1,0));
assert(ctl.bite('player','rival'));step(.75);assert.equal(r.hits,1);assert.equal(hits,1);assert.equal(ctl.bite('player','rival'),false);
step(1.75);blocked=true;assert(ctl.bite('player','rival'));step(.75);assert.equal(r.attempts,2);assert.equal(r.hits,1);assert.equal(hits,2);
step(1.75);assert.equal(ctl.bite('player','rival'),false);assert(ctl.unmount('player'));assert.equal(ctl.mounted('player'),null);assert.equal(ctl.board('player'),null);
step(1);assert(!ctl.ownCroc('player'));
assert(ctl.summon('player','animal-crocodile','rival'));step(1.2);r=ctl.ownCroc('player');a.position.copy(ctl.seat(r)).setY(CROC_RIDE.seatSurface);assert(ctl.board('player'));ctl.targetsOf('player')[0].receiveHit({damage:42});assert.equal(ctl.mounted('player'),null);
console.log('Croc rider: descending own back, free hands, no ground teleport; movement and obstacle; two authentic timed bites; dismount/remount block; HP depletion PASS');
