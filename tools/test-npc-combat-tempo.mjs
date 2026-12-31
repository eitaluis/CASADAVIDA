import assert from 'node:assert/strict';
import {npcRecovery,npcEquipDelay,npcRetry,npcOpening,npcDodgeRecovery,npcStopDistance,npcWardFlight} from '../src/npc-combat-tempo.mjs';
for(let i=0;i<6;i++){
 const lane=i%3;
 assert(npcRecovery(i)<(.96+lane*.22)*.76&&npcRecovery(i)>(.96+lane*.22)*.65);
 assert(npcEquipDelay(i)<.30+lane*.08);
 assert(npcRetry(i)<.2+lane*.04);
 assert(npcOpening(i)<.98+i*.25);
 assert(npcDodgeRecovery(i)<7.2+lane*.5);
}
assert(npcStopDistance(.88,3,true)<.88);
assert(npcStopDistance(2,3,true)<2);
assert(npcStopDistance(20,15,true)<20);
assert(npcWardFlight({id:4,duration:1,age:.5,spell:'a-max',s:{damage:24}},1));
assert(!npcWardFlight({id:5,duration:1,age:.5,spell:'a-max',s:{damage:24}},1));
assert(!npcWardFlight({id:4,duration:1,age:.9,spell:'a-max',s:{damage:24}},1));
assert(!npcWardFlight({id:4,duration:2,age:.5,spell:'a-max',s:{damage:24}},1));
assert(!npcWardFlight({id:4,duration:1,age:.5,spell:'water-basic',s:{damage:3.6}},1));
assert(npcWardFlight({id:9,duration:1.15,age:.5,spell:'ha-di'},1));
console.log('NPC recovery, native readiness, stagger, approach and finite timed defense PASS');
