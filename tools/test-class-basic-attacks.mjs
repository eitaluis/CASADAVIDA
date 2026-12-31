import assert from 'node:assert/strict';
import {duelPrimaryAction} from '../src/arena-hud-rules.mjs';
import {AIR_GUST_MARKS,AIR_STAFF_MARKS,AIR_GUST_HANDS} from '../src/air-basic-attack.mjs';
for(const equipment of [null,'staff']){
 for(const id of ['fire-basic','necro-basic','air-basic','water-basic','sau-basic','animal-basic'])assert.equal(duelPrimaryAction(equipment,id).kind,id);
}
assert.deepEqual(AIR_GUST_HANDS,['hand_r','hand_l','hand_r']);
assert.equal(AIR_GUST_MARKS.length,3);assert.equal(AIR_STAFF_MARKS.length,3);
assert.equal(duelPrimaryAction(null,null).kind,'fist');assert.equal(duelPrimaryAction('staff',null).kind,'pulse');
console.log('Class ranged basic UI + 3 animation contacts, unchanged physical fallback PASS');
