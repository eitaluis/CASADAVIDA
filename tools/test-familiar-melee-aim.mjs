import assert from 'node:assert/strict';
import * as T from '../vendor/three.module.js';
import {isStaffFamiliar,familiarMeleeReach,nearestFamiliarZone,createFamiliarMeleeAim} from '../src/familiar-melee-aim.mjs';
import {LEOPARD_REACTIONS} from '../src/leopard-reaction-clips.mjs';
const root=new T.Group(),model=new T.Group();root.add(model);
const bone=(name,parent,p)=>{const b=new T.Bone();b.name=name;b.position.set(...p);parent.add(b);return b;};
const s1=bone('spine_01',model,[0,.93,0]),s2=bone('spine_02',s1,[0,.12,0]),s3=bone('spine_03',s2,[0,.12,0]);
const upper=bone('upperarm_r',s3,[.14,.05,0]),lower=bone('lowerarm_r',upper,[.15,0,.15]),hand=bone('hand_r',lower,[0,0,.26]);
const thigh=bone('thigh_r',model,[.10,.74,0]),calf=bone('calf_r',thigh,[0,-.31,.08]),foot=bone('foot_r',calf,[0,-.29,.12]);root.updateMatrixWorld(true);
const target={familiarForm:'leopard',id:'cat',chest:new T.Vector3(0,.63,.55),contactRadius:.28},init=upper.quaternion.clone();
const pose=createFamiliarMeleeAim(T,{group:root,model},{target:()=>target,marks:[.17,.29],contacts:[{limb:'hand_r'},{limb:'calf_r'}]});
assert(isStaffFamiliar(target));assert(familiarMeleeReach(target,root.position));
pose.apply(.17);assert(pose.inspect().gap<.30);assert(pose.inspect().limb==='hand_r');pose.restore();assert(upper.quaternion.angleTo(init)<1e-5);
pose.apply(.29);assert.equal(pose.inspect().limb,'foot_r');pose.restore();
target.familiarForm='giant-kite';target.chest.set(.1,1.50,.55);pose.apply(.17);assert(pose.inspect().gap<.23);pose.restore();
target.chest.y=4;target.contactZones=[{id:'body',point:target.chest,radius:.30},{id:'talon',point:new T.Vector3(.1,1.45,.52),radius:.16}];assert(familiarMeleeReach(target,root.position));assert.equal(nearestFamiliarZone(target,new T.Vector3(0,1.3,.5)).id,'talon');pose.apply(.17);assert.equal(pose.inspect().zone,'talon');assert(pose.inspect().gap<.25);pose.restore();delete target.contactZones;
assert(!familiarMeleeReach(target,root.position));pose.apply(.17);assert(pose.inspect()===null||pose.inspect().target==='cat');
assert.deepEqual(LEOPARD_REACTIONS.map(c=>c.name),['hit','death']);for(const clip of LEOPARD_REACTIONS){const c=T.AnimationClip.parse(clip);assert(c.validate());assert(c.tracks.length>=30);}
console.log('Familiar source clips validate; native limb timing, downward/upward aim, restore and unreachable altitude pass');
