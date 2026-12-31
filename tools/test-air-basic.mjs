import assert from 'node:assert/strict';
import {AIR_BASIC,AIR_GUST_MARKS,AIR_STAFF_MARKS,gustDisplacement} from '../src/air-basic-attack.mjs';
import {duelPrimaryAction} from '../src/arena-hud-rules.mjs';
assert.equal(AIR_GUST_MARKS.length,3);assert.equal(AIR_STAFF_MARKS.length,3);
assert(3*AIR_BASIC.damage*.65>=4&&3*AIR_BASIC.damage*.65<=6);
for(const dt of [.0167,.033,.12]){let total=0;for(let t=0;t<1;t+=dt){const d=gustDisplacement(t,dt);assert(d>=0&&d<=1);total+=d;}assert(Math.abs(total-1)<1e-9);}
assert.equal(duelPrimaryAction(null,'air-basic').kind,'air-basic');
assert.equal(duelPrimaryAction('staff','air-basic').kind,'air-basic');
assert.equal(duelPrimaryAction('staff',null).kind,'staff');
assert.equal(duelPrimaryAction(null,null).kind,'fist');
console.log('Air basic: three contacts, low damage, framerate-independent smooth displacement and equipment HUD PASS');
