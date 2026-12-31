import assert from 'node:assert/strict';
import {ANIMAL_AMULET_MARKS,ANIMAL_AMULET_DRAW_MARKS,animalDrawWindow,animalThrowSide} from '../src/animal-amulet-throw.mjs';
for(let i=0;i<3;i++){assert(ANIMAL_AMULET_DRAW_MARKS[i]<ANIMAL_AMULET_MARKS[i]);assert(animalDrawWindow(ANIMAL_AMULET_DRAW_MARKS[i]+.04,i).weight>.9);assert(animalDrawWindow(ANIMAL_AMULET_DRAW_MARKS[i]+.04,i).held);assert(!animalDrawWindow(ANIMAL_AMULET_MARKS[i],i).held);}
assert.deepEqual([0,1,2].map(i=>animalThrowSide(i,false)),['hand_r','hand_l','hand_r']);
assert.deepEqual([0,1,2].map(i=>animalThrowSide(i,true)),['hand_l','hand_l','hand_l']);
console.log('Animal amulet 3 separate chest extraction/throw contact windows, native bank hand/staff routing PASS');
