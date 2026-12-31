// Combat specialization: preserve the fitted Carter stride and giant Walk
// animation; scale their playback in proportion to actual horizontal travel.
export const COMBAT_MAGE_RUN_MULTIPLIER=1.28;
export const AVATAR_WALK_SPEED=2.80,AVATAR_WALK_CYCLE_PACE=4.65;
export const AVATAR_ATTACK_RATE=.90;
export function humanCycleCap(classId){return classId==='combat'?COMBAT_MAGE_RUN_MULTIPLIER:1;}
export function groundedMageSpeed(classId,avatar,humanSpeed){
 return avatar?AVATAR_WALK_SPEED:humanSpeed*humanCycleCap(classId);
}
export function groundedStrideRate(classId,avatar,speed,humanStridePace){
 const clamp=(v,min,max)=>Math.max(min,Math.min(max,v));
 return avatar?clamp(speed/AVATAR_WALK_CYCLE_PACE,.10,.73):clamp(speed/humanStridePace,.20,humanCycleCap(classId));
}
