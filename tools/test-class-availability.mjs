import assert from 'node:assert/strict';
import {ENABLED_CLASSES,ENABLED_ELEMENTS,profileAvailable,randomRoster} from '../arena/class-availability.mjs';
import {normalizeVisualMatch} from '../arena/cdv-match.mjs';
import {createPlayerSave,listCustomPlayers,storeCustomPlayer,activeCustomPlayer,classAllowsSpell} from '../src/custom-player-save.mjs';
assert.deepEqual(ENABLED_CLASSES,['combat','elemental','divine-words','necromancy','amulet-maker','animal-charmer']);
assert.deepEqual(ENABLED_ELEMENTS,['fire','earth','water','air']);
const unavailable=[{classId:'unknown'}];
const allowed=[...ENABLED_ELEMENTS.map(elementId=>({classId:'elemental',elementId})),{classId:'necromancy'},{classId:'amulet-maker'},{classId:'animal-charmer'},{classId:'divine-words'},{classId:'combat'}];
for(const p of unavailable){assert(!profileAvailable(p));assert.equal(normalizeVisualMatch({player:p}),null);}
const storage=new Map(),adapter={getItem:k=>storage.get(k),setItem:(k,v)=>storage.set(k,v)};
for(const [i,p] of allowed.entries()){
 const save=createPlayerSave({...p,name:'Saved mage '+i},{id:'mage-saved-00'+i});
 assert(save);assert(storeCustomPlayer(save,adapter));
}
const snapshot=JSON.stringify([...storage.entries()]);
assert.equal(listCustomPlayers(adapter).length,9);
assert.equal(activeCustomPlayer(adapter).classId,'combat');
for(const p of allowed)for(const mode of ['1v1','2v2','ffa3']){
 for(let i=0;i<200;i++){
  const roster=randomRoster();assert.equal(roster.length,11);assert(roster.every(profileAvailable));assert.equal(new Set(roster.map(x=>x.name)).size,11);
  const match=normalizeVisualMatch({mode,player:p,ally:unavailable[0],rivals:[unavailable[0],unavailable[0]]});
  assert.equal(match.mode,mode);assert([match.player,...(match.ally?[match.ally]:[]),...match.rivals].every(profileAvailable));
 }
}
assert(profileAvailable(normalizeVisualMatch(null).player));
assert.equal(JSON.stringify([...storage.entries()]),snapshot);
assert(classAllowsSpell({custom:true,classId:'combat'},'horus-avatar')); // still preserved
assert(classAllowsSpell({custom:true,classId:'elemental',elementId:'water'},'elemental-ice-trail'));
assert(classAllowsSpell({custom:true,classId:'divine-words'},'hi-nehm'));
assert(classAllowsSpell({custom:true,classId:'amulet-maker'},'sau-chains'));assert(!classAllowsSpell({custom:true,classId:'necromancy'},'sau-chains'));
assert(classAllowsSpell({custom:true,classId:'animal-charmer'},'animal-cobra'));assert(!classAllowsSpell({custom:true,classId:'amulet-maker'},'animal-cobra'));
console.log('Availability: all classes unlocked and unknown profiles rejected PASS');
