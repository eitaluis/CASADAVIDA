// Common physical attack grammar for humanoids. Heights are world metres.
export const MAGE_BODY_HEIGHT=1.57;
export const COMBO_CONTACTS=Object.freeze([
 Object.freeze({t:.167,limb:'hand_r',avatar:'RightHand',weight:.20}),
 Object.freeze({t:.2833333333333333,limb:'calf_r',avatar:'RightLeg',weight:.30}),
 Object.freeze({t:1.133,limb:'hand_r',avatar:'RightHand',weight:.25}),
 Object.freeze({t:1.917,limb:'hand_l',avatar:'LeftHand',weight:.25})
]);
export const NINJA_CONTACTS=Object.freeze([Object.freeze({t:16/30,limb:'calf_r',weight:.38}),Object.freeze({t:35/30,limb:'hand_r',weight:.30}),Object.freeze({t:53/30,limb:'hand_l',weight:.32})]);
export const NINJA_SWORD_MARKS=Object.freeze([8/30,20/30]);
export function bodyHeight(t,fallback=MAGE_BODY_HEIGHT){
 if(Number.isFinite(t?.height)&&t.height>0)return t.height;
 const dy=(t?.chest?.y??NaN)-(t?.position?.y??NaN);
 return Number.isFinite(dy)&&dy>.035?Math.max(.18,dy*(t?.kind==='summon'?2:1.55)):fallback;
}
export function downwardMelee(attacker,target){
 if(!target||!Number.isFinite(attacker?.height)||!Number.isFinite(attacker?.position?.y)||!Number.isFinite(target?.position?.y))return false;
 // Size is measured physically (including summoned scale/transformation).
 // A small airborne enemy above its attacker's feet cannot be stomped.
 return bodyHeight(target)<attacker.height*.63&&target.position.y-attacker.position.y<Math.max(.25,attacker.height*.14)&&attacker.position.y-target.position.y<Math.max(.35,attacker.height*.16);
}
export function bodyRadius(t){
 if(Number.isFinite(t?.contactRadius))return t.contactRadius;
 return Math.max(.08,Math.min(bodyHeight(t)*.32,(t?.radius??.45)*.70));
}
// Contact of fist, knee or boot against the actual target volume; no damage
// just because the character was looking nearby or a cast selected an ID.
export function bodyContact(limb,target,attackerHeight=1.57){
 if(!limb||!target?.position)return null;
 const f=target.position,h=bodyHeight(target),r=bodyRadius(target),dx=limb.x-f.x,dz=limb.z-f.z,d=Math.hypot(dx,dz),tol=Math.max(.14,attackerHeight*.12);
 const y=Math.max(f.y+.08*h,Math.min(f.y+.95*h,limb.y));
 const p={x:f.x+(d>1e-6?dx/d*Math.min(r,d):0),y,z:f.z+(d>1e-6?dz/d*Math.min(r,d):0)};
 return Math.hypot(limb.x-p.x,limb.y-p.y,limb.z-p.z)<=tol?p:null;
}
