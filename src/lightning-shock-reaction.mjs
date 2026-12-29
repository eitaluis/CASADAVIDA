// Visual-only electric recoil: native CC0 Hit upper-body quaternion deltas
// resampled into two short contractions. No new lock, stun, movement or damage.
export const SHOCK_SECONDS=.72;
export function buildLightningShockClip(T,hit){
 if(!hit)return null;const times=[0,.08,.16,.26,.36,.46,.57,SHOCK_SECONDS],weights=[0,.36,.18,.42,1.55,.32,1.25,0],tracks=[];
 for(const tr of hit.tracks){if(!tr.name.endsWith('.quaternion')||!/(?:spine_0[123]|neck_01|head|clavicle_[lr]|upperarm_[lr]|lowerarm_[lr]|hand_[lr])\.quaternion$/.test(tr.name))continue;
  const it=tr.createInterpolant(),base=new T.Quaternion().fromArray(it.evaluate(0)).normalize(),sample=new T.Quaternion(),candidate=new T.Quaternion();let maxAngle=-1;for(const t of tr.times){candidate.fromArray(it.evaluate(t)).normalize();const angle=base.angleTo(candidate);if(angle>maxAngle){maxAngle=angle;sample.copy(candidate);}}const delta=base.clone().invert().multiply(sample).normalize();if(delta.w<0)delta.set(-delta.x,-delta.y,-delta.z,-delta.w);
  const v=[];for(const w of weights)v.push(...new T.Quaternion().slerp(delta,w).toArray());tracks.push(new T.QuaternionKeyframeTrack(tr.name,times,v));
 }
 return new T.AnimationClip('LightningShockVisual',SHOCK_SECONDS,tracks,T.AdditiveAnimationBlendMode);
}
export function createLightningShockReaction(T,actor,clip,{reduced=false}={}){
 const flash={value:0},materials=new Map();
 for(const mesh of [actor.high,actor.low]){const map=old=>{if(!materials.has(old)){const m=old.clone(),original=old.onBeforeCompile;
    m.onBeforeCompile=(sh,renderer)=>{original?.call(m,sh,renderer);sh.uniforms.cdvNegativeShock=flash;sh.fragmentShader='uniform float cdvNegativeShock;\n'+sh.fragmentShader;sh.fragmentShader=sh.fragmentShader.replace('#include <colorspace_fragment>','#include <colorspace_fragment>\n gl_FragColor.rgb = mix(gl_FragColor.rgb, vec3(1.0) - gl_FragColor.rgb, cdvNegativeShock);');};m.customProgramCacheKey=()=> 'cdv-local-lightning-invert-1';materials.set(old,m);}return materials.get(old);};mesh.material=Array.isArray(mesh.material)?mesh.material.map(map):map(mesh.material);}
 let age=0,duration=0,active=false,starts=0;
 // Local negative pulses only, never full-screen flashes; no faster than 2.5 Hz.
 return {play(seconds=3){age=0;duration=Math.max(.1,seconds);active=true;starts++;},step(dt){if(!active)return;age=Math.min(duration,age+Math.max(0,dt));flash.value=reduced?0:.35*Math.sin(age*Math.PI*2*1.35)**2;if(age>=duration){active=false;flash.value=0;}},clear(){active=false;age=duration;flash.value=0;},inspect:()=>({active,age,duration,negative:flash.value,starts,additive:false})};
}
