import {test} from 'node:test';
import assert from 'node:assert/strict';
import {groundedMageSpeed,groundedStrideRate,AVATAR_ATTACK_RATE,NINJA_MELEE_RATE,combatMotionTuning} from '../src/combat-mage-pace.mjs';
test('combat run moves 72% faster with proportionate cyclic cadence',()=>{
 const speed=groundedMageSpeed('combat',false,5.6);
 assert.ok(Math.abs(speed-9.632)<1e-8);
 assert.equal(groundedStrideRate('combat',false,speed,5.6),1.72);
 assert.equal(groundedStrideRate('combat',false,speed/2,5.6),.86);
});
test('giant keeps native walk, scaled to its faster actual travel',()=>{
 const speed=groundedMageSpeed('combat',true,5.6);
 assert.equal(speed,3.4);
 assert.ok(Math.abs(groundedStrideRate('combat',true,speed,5.6)-3.4/4.65)<1e-8);
 assert.ok(groundedStrideRate('combat',true,speed,5.6)<.80);
 assert.ok(AVATAR_ATTACK_RATE>.90&&AVATAR_ATTACK_RATE<1);
 assert.equal(NINJA_MELEE_RATE,1.10);
});
test('combat responds to acceleration, braking and heading quicker',()=>{
 const a=combatMotionTuning('combat'),b=combatMotionTuning('elemental');
 assert.ok(a.acceleration>b.acceleration&&a.braking>b.braking&&a.turn.maxTurn>8.5);
 assert.ok(a.cycleResponse>b.cycleResponse);
});
test('other ground classes preserve current speeds and stride ranges',()=>{
 for(const id of ['elemental','necromancy','divine-words','animal-charmer','amulet-maker']){
  assert.equal(groundedMageSpeed(id,false,5.6),5.6);
  assert.equal(groundedStrideRate(id,false,10,5.6),1);
  assert.deepEqual(combatMotionTuning(id),{acceleration:13,braking:18,steerResponse:20,cycleResponse:10,turn:undefined,turnDelta:1});
 }
});
