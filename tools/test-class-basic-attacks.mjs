import assert from 'node:assert/strict';
import {classBasicId} from '../src/class-basic-routing.mjs';
import {SAU_BASIC} from '../src/sau-authority.mjs';
import {duelPrimaryAction} from '../src/arena-hud-rules.mjs';
import {AIR_GUST_MARKS,AIR_STAFF_MARKS,AIR_GUST_HANDS} from '../src/air-basic-attack.mjs';
for(const equipment of [null,'staff']){
 for(const id of ['fire-basic','necro-basic','air-basic','water-basic','sau-basic','earth-basic','divine-basic'])assert.equal(duelPrimaryAction(equipment,id).kind,id);
}
assert.deepEqual(AIR_GUST_HANDS,['hand_r','hand_l','hand_r']);
assert.equal(AIR_GUST_MARKS.length,3);assert.equal(AIR_STAFF_MARKS.length,3);
assert.equal(duelPrimaryAction(null,null).kind,'fist');assert.equal(duelPrimaryAction('staff',null).kind,'staff');
console.log('Class ranged basic UI + 3 animation contacts, unchanged physical fallback PASS');

for(const gear of [null,'staff']){for(const elementId of ['fire','earth','air','water'])assert.equal(classBasicId({classId:'elemental',elementId},gear),elementId+'-basic');for(const classId of ['animal-charmer','combat'])assert.equal(classBasicId({classId},gear),null);assert.equal(classBasicId({classId:'amulet-maker'},gear),'sau-basic');assert.equal(classBasicId({classId:'necromancy'},gear),'necro-basic');assert.equal(classBasicId({classId:'divine-words'},gear),'divine-basic');}
assert.equal(SAU_BASIC.speed,21);assert.equal(classBasicId({classId:'elemental',elementId:'earth'},'staff',{silenced:true}),null);assert.equal(classBasicId({classId:'elemental',elementId:'earth'},'khopesh'),null);assert.equal(classBasicId({classId:'amulet-maker'},null,{avatar:true}),null);
