import {test} from 'node:test';
import assert from 'node:assert/strict';
import {groundedMageSpeed,groundedStrideRate,AVATAR_ATTACK_RATE} from '../src/combat-mage-pace.mjs';
test('combat run moves 28% faster with proportionate cyclic cadence',()=>{
 const speed=groundedMageSpeed('combat',false,5.6);
 assert.equal(speed/5.6,1.28);
 assert.equal(groundedStrideRate('combat',false,speed,5.6),1.28);
 assert.equal(groundedStrideRate('combat',false,speed/2,5.6),.64);
});
test('giant keeps slower native walk, scaled to its faster actual travel',()=>{
 const speed=groundedMageSpeed('combat',true,5.6);
 assert.equal(speed,2.8);
 assert.ok(Math.abs(groundedStrideRate('combat',true,speed,5.6)-2.8/4.65)<1e-8);
 assert.ok(groundedStrideRate('combat',true,speed,5.6)<.65);
 assert.ok(AVATAR_ATTACK_RATE>.74&&AVATAR_ATTACK_RATE<1);
});
test('other ground classes preserve current speeds and stride ranges',()=>{
 for(const id of ['elemental','necromancy','divine-words','animal-charmer','amulet-maker']){
  assert.equal(groundedMageSpeed(id,false,5.6),5.6);
  assert.equal(groundedStrideRate(id,false,10,5.6),1);
 }
});
