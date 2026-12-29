import assert from 'node:assert/strict';
import {ENABLED_CLASSES,ENABLED_ELEMENTS,profileAvailable,randomRoster} from '../arena/class-availability.mjs';
import {normalizeVisualMatch} from '../arena/cdv-match.mjs';
import {createPlayerSave,listCustomPlayers,storeCustomPlayer,activeCustomPlayer,classAllowsSpell} from '../src/custom-player-save.mjs';
assert.deepEqual(ENABLED_CLASSES,['elemental','necromancy']);
assert.deepEqual(ENABLED_ELEMENTS,['fire','earth','air']);
const unavailable=[{classId:'elemental',elementId:'water'},{classId:'combat'},{classId:'divine-words'}];
const allowed=[...ENABLED_ELEMENTS.map(elementId=>({classId:'elemental',elementId})),{classId:'necromancy'}];
for(const p of unavailable){assert(!profileAvailable(p));assert.equal(normalizeVisualMatch({player:p}),null);}
const storage=new Map(),adapter={getItem:k=>storage.get(k),setItem:(k,v)=>storage.set(k,v)};
for(const [i,p] of [...allowed,...unavailable].entries()){
 const save=createPlayerSave({...p,name:'Saved mage '+i},{id:'mage-saved-00'+i});
 assert(save);assert(storeCustomPlayer(save,adapter));
}
const snapshot=JSON.stringify([...storage.entries()]);
assert.equal(listCustomPlayers(adapter).length,7);
assert.equal(activeCustomPlayer(adapter).classId,'divine-words');
for(const p of allowed)for(const mode of ['1v1','2v2']){
 for(let i=0;i<200;i++){
  const roster=randomRoster();assert.equal(roster.length,4);assert(roster.every(profileAvailable));assert.equal(new Set(roster.map(x=>x.name)).size,4);
  const match=normalizeVisualMatch({mode,player:p,ally:unavailable[0],rivals:[unavailable[1],unavailable[2]]});
  assert.equal(match.mode,mode);assert([match.player,match.ally,...match.rivals].every(profileAvailable));
 }
}
assert(profileAvailable(normalizeVisualMatch(null).player));
assert.equal(JSON.stringify([...storage.entries()]),snapshot);
assert(classAllowsSpell({custom:true,classId:'combat'},'horus-avatar')); // still preserved
assert(classAllowsSpell({custom:true,classId:'elemental',elementId:'water'},'elemental-ice-trail'));
assert(classAllowsSpell({custom:true,classId:'divine-words'},'hi-nehm'));
console.log('Availability: 1600 roster draws, fallback validation, seven preserved profiles, paused spell definitions PASS');
