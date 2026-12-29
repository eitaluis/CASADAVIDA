// A single animation timebase across animation track times and authority
// markers. Do not scale physical time, projectile flight, HP, cooldowns,
// persistent fields, contact windows, locomotion cycles or channel duration.
export const MAGE_ACTION_RATE=1.18;
const actions=new Set([
 'Cast_Enter','Cast','Cast_Exit','GroundCast','SummonCast','AvatarCharge',
 'AttackMelee','AttackMeleeAlt','AttackCombo','AttackStaff','AttackSword',
 'AvatarGroundFist','AvatarGroundSword','ThrowStaff','Ward','Hit','Defeat'
]);
// Deliberately excluded: Idle/BattleIdle/SpellReady/StaffReady, all locomotion
// and jump clips (including the approved .52s DoubleJumpFlip), StormCast if
// introduced as deliberately timed, and DrainCast spanning the eight-tick channel.
export const mageActionRate=(name)=>actions.has(name)?MAGE_ACTION_RATE:1;
export function retimeActionSeconds(name,seconds){return Number.isFinite(seconds)?seconds/mageActionRate(name):seconds;}
export function retimeActionClip(clip){
 const rate=mageActionRate(clip.name);
 if(rate===1)return clip;
 const out=clip.clone();
 for(const track of out.tracks)track.scale(1/rate);
 out.duration=clip.duration/rate;
 return out;
}
