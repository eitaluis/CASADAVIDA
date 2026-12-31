// Seconds in the actual exported retargeted native clips. Wrist trajectory
// peaks are animation markers, not a claim that a weapon collider struck.
// Authority must confirm range/target/contact at these phases.
import {COMBO_CONTACTS,NINJA_CONTACTS,NINJA_SWORD_MARKS} from './melee-scale.mjs';
import {retimeActionSeconds} from "./mage-action-timing.mjs";
export const MAGE_MOTION_MARKERS=Object.freeze({
  Cast_Enter:Object.freeze({ready:.60,touch:.4667}),
  Cast:Object.freeze({release:.10}),
  Cast_Exit:Object.freeze({recover:.50}),
  AttackNinjaUnarmed:Object.freeze({strikes:Object.freeze(NINJA_CONTACTS.map(c=>c.t))}),
  AttackNinjaSword:Object.freeze({strikes:NINJA_SWORD_MARKS}),
  AttackCombo:Object.freeze({strikes:Object.freeze(COMBO_CONTACTS.map(c=>c.t))}),
  AttackMelee:Object.freeze({strikes:Object.freeze([.233])}),
  AttackMeleeAlt:Object.freeze({strikes:Object.freeze([.267])}),
  AttackStaff:Object.freeze({strikes:Object.freeze([.633,1.10])}),
  AttackSword:Object.freeze({strikes:Object.freeze([.267,.700,1.233,1.533])}),
  ThrowStaff:Object.freeze({release:.367}),
  GroundCast:Object.freeze({release:.7333333333333333,contact:.7333333333333333,bone:'hand_r',palmOffset:Object.freeze([0,.055,0]),measuredPalmHeight:.085}),
  AvatarCharge:Object.freeze({release:1.10}),
  AvatarGroundFist:Object.freeze({strikes:Object.freeze([.7894736842105263])}),
  AvatarGroundStomp:Object.freeze({strikes:Object.freeze([1.3333333333333333])}),
  AvatarGroundSword:Object.freeze({strikes:Object.freeze([1.0333333333333334])}),
  DrainCast:Object.freeze({ready:.95,release:.95,duration:2.8})
});
const TIME_KEYS=new Set(['ready','release','recover','strikes','contact','duration','touch']);
export function motionMarker(clip,name){
 const value=MAGE_MOTION_MARKERS[clip]?.[name]??null;
 if(!TIME_KEYS.has(name)||value==null)return value;
 return Array.isArray(value)?Object.freeze(value.map(t=>retimeActionSeconds(clip,t))):retimeActionSeconds(clip,value);
}
