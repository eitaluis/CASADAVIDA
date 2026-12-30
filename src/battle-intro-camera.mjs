// One brief, original camera move from the high courtyard overview into the
// existing player shoulder framing. No battle/animation clock is advanced here.
export const BATTLE_INTRO_SECONDS=2.65;
const unit=x=>Math.max(0,Math.min(1,x));
const ease=x=>{const t=unit(x);return t*t*t*(t*(t*6-15)+10);};
export function createBattleIntroCamera(T,{center,duration=BATTLE_INTRO_SECONDS,enabled=true}={}){
 const c=new T.Vector3(...center),start=new T.Vector3(),startLook=new T.Vector3(),curveA=new T.Vector3(),curveB=new T.Vector3(),position=new T.Vector3(),look=new T.Vector3();
 let age=0,finished=!enabled;
 function advance(dt){if(!finished){age=Math.min(duration,age+Math.max(0,Number(dt)||0));if(age>=duration-1e-8){age=duration;finished=true;}}return finished;}
 function finish(){age=duration;finished=true;}
 function pose(endPosition,endLook,{portrait=false}={}){
  const progress=finished?1:unit(age/duration),k=ease(progress);
  // Both endpoints remain in the open central lane, above the arena floor.
  // The slightly diagonal establishing view reveals the colonnade depth, then
  // closes into the exact already-calculated gameplay position and look.
  start.copy(c).add(new T.Vector3(portrait?5.8:8.2,portrait?29.0:22.5,portrait?31:28.5));
  startLook.copy(c).add(new T.Vector3(-.6,2.3,-4.6));
  curveA.copy(start).add(new T.Vector3(-3.8,-6.8,-5.0));
  curveB.copy(endPosition).add(new T.Vector3(1.45,4.8,7.0));
  const q=1-k;
  position.copy(start).multiplyScalar(q*q*q).addScaledVector(curveA,3*q*q*k).addScaledVector(curveB,3*q*k*k).addScaledVector(endPosition,k*k*k);
  look.copy(startLook).lerp(endLook,k);
  return {position,look,progress,finished};
 }
 return {advance,finish,pose,get active(){return !finished;},get progress(){return finished?1:unit(age/duration);}};
}
