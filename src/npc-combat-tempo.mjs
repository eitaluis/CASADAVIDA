// NPC decisions only; human clips, stamina, damage, cooldown and motion are unchanged.
export const NPC_TEMPO=Object.freeze({opening:.72,initialStagger:.18,recovery:.68,recoveryStagger:.154,equip:.22,equipStagger:.055,retry:.14,retryStagger:.028,dodge:5.15,dodgeStagger:.36,defenseManaReserve:30,defenseFrequency:4});
const lane=i=>Math.abs(i|0)%3;
export const npcRecovery=index=>NPC_TEMPO.recovery+lane(index)*NPC_TEMPO.recoveryStagger;
export const npcEquipDelay=index=>NPC_TEMPO.equip+lane(index)*NPC_TEMPO.equipStagger;
export const npcRetry=index=>NPC_TEMPO.retry+lane(index)*NPC_TEMPO.retryStagger;
export const npcDodgeRecovery=index=>NPC_TEMPO.dodge+lane(index)*NPC_TEMPO.dodgeStagger;
export const npcOpening=index=>NPC_TEMPO.opening+Math.max(0,index)*NPC_TEMPO.initialStagger;
// Stay inside actual strike range even for a hand-to-hand reach below .9m.
// Side-step routing remains normal approach/colliders; no position jumps.
export function npcStopDistance(range,gap,lineOfSight){return Math.max(.69,Math.min(range*.82,range-.18,lineOfSight?Infinity:gap*.65));}
// Only react to an observable in-flight threat with enough windup for real Ward.
// Deterministic finite selection, no frame-based random rolls or infinite block.
export function npcWardFlight(f,index){const t=f.duration-f.age;return t>=.32&&t<=.83&&(f.spell==='ha-di'||(f.s?.damage??0)>=10&&(Math.abs(Number(f.id)||0)+index)%NPC_TEMPO.defenseFrequency===1);}
