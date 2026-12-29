// Original composite of existing CC0 FirePrisonRaise (KayKit H derivative) and
// native ThrowStaff; no Rapa source redistributed. The L-like high pose is
// sustained while the ball grows; O-like overhand release is a separate gesture.
export const SOLAR_RELEASE=3.28,SOLAR_DURATION=3.96,SOLAR_GLYPH_FORM=.90;
const sm=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x);};
export function buildSolarCometClip(T,raise,throwClip){
 const shots=new Map(throwClip.tracks.map(t=>[t.name,t]));
 const tracks=raise.tracks.map(track=>{
  const donor=shots.get(track.name),ri=track.createInterpolant(),di=donor?.createInterpolant(),times=[],vals=[],size=track.getValueSize(),quat=track.name.endsWith('.quaternion'),marker=.367/1.18;
  const peak=Array.from(ri.evaluate(.90));const n=Math.ceil(SOLAR_DURATION*60);
  for(let i=0;i<=n;i++){
   const t=SOLAR_DURATION*i/n;times.push(t);let v;
   if(t<.90)v=Array.from(ri.evaluate(t));
   else if(t<2.76){const breathe=.90-.045*(.5+.5*Math.sin((t-.90)*4.3));v=Array.from(ri.evaluate(breathe));}
   else if(di){
    const local=Math.max(0,(t-2.95)/(SOLAR_RELEASE-2.95)*marker),a=Array.from(di.evaluate(Math.min(throwClip.duration,local)));
    const w=sm((t-2.76)/.30);
    v=quat?new T.Quaternion().fromArray(peak).slerp(new T.Quaternion().fromArray(a),w).toArray():Array.from({length:size},(_,k)=>peak[k]+(a[k]-peak[k])*w);
   }else v=peak.slice();
   vals.push(...v);
  }
  const C=track.constructor;return new C(track.name,times,vals);
 });
 return new T.AnimationClip('SolarCometCast',SOLAR_DURATION,tracks);
}
