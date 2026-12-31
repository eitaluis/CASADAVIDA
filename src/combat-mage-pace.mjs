// Combat specialization: preserve the fitted Carter stride and giant Walk.
// Actual travel, cycle speed, acceleration and turning share class-local tuning.
export const COMBAT_MAGE_RUN_MULTIPLIER=1.72;
export const AVATAR_WALK_SPEED=3.40,AVATAR_WALK_CYCLE_PACE=4.65;
export const AVATAR_ATTACK_RATE=.95;
export const NINJA_MELEE_RATE=1.10;
export const COMBAT_TURN=Object.freeze({maxTurn:12.5,response:30,gain:18});
export const COMBAT_STEER_RESPONSE=28;
export function humanCycleCap(classId){return classId==='combat'?COMBAT_MAGE_RUN_MULTIPLIER:1;}
export function groundedMageSpeed(classId,avatar,humanSpeed){
 return avatar?AVATAR_WALK_SPEED:humanSpeed*humanCycleCap(classId);
}
export function groundedStrideRate(classId,avatar,speed,humanStridePace){
 const clamp=(v,min,max)=>Math.max(min,Math.min(max,v));
 return avatar?clamp(speed/AVATAR_WALK_CYCLE_PACE,.10,.86):clamp(speed/humanStridePace,.20,humanCycleCap(classId));
}
const regular=Object.freeze({acceleration:13,braking:18,steerResponse:20,cycleResponse:10,turn:undefined,turnDelta:1});
const ninja=Object.freeze({acceleration:20,braking:27,steerResponse:COMBAT_STEER_RESPONSE,cycleResponse:14,turn:COMBAT_TURN,turnDelta:1});
const regularGiant=Object.freeze({...regular,acceleration:7,braking:10,turnDelta:.64});
const combatGiant=Object.freeze({...ninja,acceleration:9,braking:14,turnDelta:.79});
export function combatMotionTuning(classId,avatar=false){
 return classId==='combat'?(avatar?combatGiant:ninja):(avatar?regularGiant:regular);
}
