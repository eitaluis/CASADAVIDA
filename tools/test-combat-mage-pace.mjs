import {test} from 'node:test';
import assert from 'node:assert/strict';
import {groundedMageSpeed,groundedStrideRate,AVATAR_ATTACK_RATE,combatMotionTuning} from '../src/combat-mage-pace.mjs';
test('combat run moves 28% faster with proportionate cyclic cadence',()=>{
 const speed=groundedMageSpeed('combat',false,5.6);
 assert.ok(Math.abs(speed-7.168)<1e-8);
 assert.equal(groundedStrideRate('combat',false,speed,5.6),1.28);
 assert.equal(groundedStrideRate('combat',false,speed/2,5.6),.64);
});
test('giant keeps native walk, scaled to its faster actual travel',()=>{
 const speed=groundedMageSpeed('combat',true,5.6);
 assert.equal(speed,3.4);
 assert.ok(Math.abs(groundedStrideRate('combat',true,speed,5.6)-3.4/4.65)<1e-8);
 assert.ok(groundedStrideRate('combat',true,speed,5.6)<.80);
 assert.ok(AVATAR_ATTACK_RATE>.90&&AVATAR_ATTACK_RATE<1);
});
test('only avatar gets the V2 acceleration, braking and turn response',()=>{
 const a=combatMotionTuning('combat',true),b=combatMotionTuning('elemental',true);
 assert.ok(a.acceleration>b.acceleration&&a.braking>b.braking&&a.turn.maxTurn>8.5);
 assert.ok(a.cycleResponse>b.cycleResponse);
 assert.deepEqual(combatMotionTuning('combat'),combatMotionTuning('elemental'));
});
test('other ground classes preserve current speeds and stride ranges',()=>{
 for(const id of ['elemental','necromancy','divine-words','animal-charmer','amulet-maker']){
  assert.equal(groundedMageSpeed(id,false,5.6),5.6);
  assert.equal(groundedStrideRate(id,false,10,5.6),1);
  assert.deepEqual(combatMotionTuning(id),{acceleration:13,braking:18,steerResponse:20,cycleResponse:10,turn:undefined,turnDelta:1});
 }
});
