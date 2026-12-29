import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as T from '../vendor/three.module.js';
import {createDrainHover,DRAIN_HOVER_APEX} from '../src/mage-drain-hover.mjs';
const model=new T.Group(),group=new T.Group();group.add(model);
const names=['pelvis','spine_01','upperarm_l','hand_r',...['thigh','calf','foot','ball'].flatMap(n=>['l','r'].map(s=>n+'_'+s))];
for(const name of names){const n=new T.Bone();n.name=name;model.add(n);}
const native=T.AnimationClip.parse(JSON.parse(fs.readFileSync(new URL('../assets/animations/cdv-air-hover-loop.json',import.meta.url))));
const clip=T.AnimationClip.parse(JSON.parse(fs.readFileSync(new URL('../assets/animations/cdv-drain-hover-legs.json',import.meta.url))));
assert.equal(clip.tracks.length,8);
for(const t of clip.tracks){const original=native.tracks.find(x=>x.name===t.name);assert.deepEqual(t.times,original.times);assert.deepEqual(t.values,original.values);}
const actor={model,group,current:'DrainCast',idleClip:'Idle',jumpState:{grounded:true,remaining:2,height:0}};
const v=createDrainHover(T,actor,clip);
const before=names.map(n=>model.getObjectByName(n).quaternion.toArray());
for(let i=0;i<45;i++){v.restore();v.step(.02,true);v.apply();}
assert.ok(v.inspect().mix>0.99999);assert.ok(v.lift>2.48&&v.lift<2.52);
for(let i=0;i<4;i++)assert.deepEqual(model.getObjectByName(names[i]).quaternion.toArray(),before[i]);
assert.notDeepEqual(model.getObjectByName('thigh_l').quaternion.toArray(),before[4]);
assert.deepEqual(group.position.toArray(),[0,0,0]);assert.deepEqual(actor.jumpState,{grounded:true,remaining:2,height:0});
actor.current='Hit';v.restore();v.step(.02,false);v.apply();assert.deepEqual(model.getObjectByName('thigh_l').quaternion.toArray(),before[4]);assert.ok(v.lift>0);
for(let i=0;i<45;i++){v.restore();v.step(.02,false);v.apply();}
assert.equal(v.lift,0);assert.equal(v.inspect().mix,0);
const reduced=createDrainHover(T,actor,clip,{reduced:true});for(let i=0;i<40;i++)reduced.step(.02,true);assert.equal(reduced.lift,DRAIN_HOVER_APEX);
console.log('Native legs, untouched pelvis/torso/arms and ground authority, smooth ascent/descent, hit interruption and reduced motion passed.');
