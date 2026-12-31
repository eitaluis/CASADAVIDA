// Immediate personal N’DAH: one activation charge + measured simulation-time
// sustain, no automatic regeneration while held. Lease is refreshed by ordered
// multiplayer input and expires safely if the remote controller disappears.
export const WARD_HOLD=Object.freeze({activation:8,drainPerSecond:12,cooldown:.30,regenDelay:1.25,heartbeat:.28,lease:1.25,npcCost:18,npcDuration:.82,npcCooldown:1.30,fade:.10});
export function beginWardHold(a,now,{networked=false}={}){
 if(a.wardIntent)return false;
 a.wardIntent=true;
 if(a.energy<WARD_HOLD.activation)return false;
 a.energy-=WARD_HOLD.activation;a.wardHolding=true;a.wardStart=now;
 a.wardLeaseUntil=networked?now+WARD_HOLD.lease:0;
 a.wardUntil=now+WARD_HOLD.lease;a.regenAfter=now+WARD_HOLD.regenDelay;return true;
}
export function renewWardHold(a,now,{networked=false}={}){
 if(!a.wardHolding)return false;
 if(networked)a.wardLeaseUntil=now+WARD_HOLD.lease;
 a.wardUntil=now+WARD_HOLD.lease;return true;
}
export function releaseWardHold(a,now,{clearIntent=true}={}){
 const held=!!a.wardHolding;
 a.wardHolding=false;a.wardUntil=0;a.wardLeaseUntil=0;
 if(clearIntent)a.wardIntent=false;
 if(held){a.wardCooldownUntil=now+WARD_HOLD.cooldown;a.regenAfter=Math.max(a.regenAfter,now+WARD_HOLD.regenDelay);}
 return held;
}
export function stepWardHold(a,now,dt,{networked=false,eligible=true}={}){
 if(!a.wardHolding)return false;
 if(!eligible||networked&&now>=a.wardLeaseUntil){releaseWardHold(a,now,{clearIntent:networked&&now>=a.wardLeaseUntil});return false;}
 const drain=WARD_HOLD.drainPerSecond*Math.max(0,dt);
 if(a.energy<=drain){a.energy=0;releaseWardHold(a,now,{clearIntent:false});return false;}
 a.energy-=drain;a.regenAfter=now+WARD_HOLD.regenDelay;a.wardUntil=now+WARD_HOLD.lease;return true;
}
