// Selected CC0 rim-alpha (MinusZero, Simple Energy Shield); original curved-surface
// concentric water waves. No scene sampling or distortion on dome/cylinder.
// Same lightweight shield-only rendering pass as directional contact shield.
export const WARD_AREA_SPELLS=new Set(['fire-comet','fire-prison','alyssa-quake','amos-storm','elemental-frost-field']);
export const isWardAreaSpell=id=>WARD_AREA_SPELLS.has(id);
export function circleRippleEnvelope(clock,phase=0){
 const period=5.5,width=.88,age=((clock+phase)%period+period)%period;
 return age<width?Math.sin(Math.PI*age/width)**2:0;
}
// The selected CC0 Simple Energy Shield rim is preserved exactly. Water
// waves are rendered ON the dome / cylinder surface, never sampling or
// distorting the scene. Finite-width concentric crests and their soft wake
// expand down from the dome's crown; the circle emits rings only from actual boundary contacts.
export const WARD_CYLINDER_HEIGHT=22;
export function cylinderOpacityAt(height){
 const h=Math.max(0,height),v=h/WARD_CYLINDER_HEIGHT,t=Math.max(0,Math.min(1,(v-.60)/.40));
 return Math.exp(-h/4.2)*(1-t*t*(3-2*t));
}
const vs=`varying vec2 vUv;varying vec3 vNormal;varying vec3 vEye;varying vec3 vLocal;
 void main(){vUv=uv;vLocal=position;vec4 p=modelViewMatrix*vec4(position,1.);vNormal=normalize(normalMatrix*normal);vEye=-p.xyz;gl_Position=projectionMatrix*p;}`;
const fs=`varying vec2 vUv;varying vec3 vNormal;varying vec3 vEye;varying vec3 vLocal;
 uniform float age,amount,mode,life,style,rippleAge,rippleRadius,contactAge,contactAmount;
 uniform vec2 contactUv;
 uniform vec3 impactDirection;
 // Smooth finite-width expanding crests on a curved surface. Three rings
 // diverge from the same origin, each slightly weaker and later.
 float crest(float distance,float time,float delay,float speed,float strength){
  float t=time-delay;if(t<0.)return 0.;
  float radius=t*speed;
  float w=(mode>.5?.050:.076)+(mode>.5?.012:.023)*sqrt(max(radius,0.));
  float d=abs(distance-radius);
  return exp(-d*d/(w*w))*smoothstep(0.,.045,t)*exp(-t*(mode>.5?1.5:1.05))*strength;
 }
 vec2 waves(float distance,float time,float speed){
  float c=crest(distance,time,0.,speed,1.)+crest(distance,time,.115,speed,.66)+crest(distance,time,.25,speed,.36);
  float halo=crest(distance,time-.037,0.,speed,.57)+crest(distance,time-.037,.115,speed,.39);
  return vec2(clamp(c,0.,1.),clamp(halo,0.,1.));
 }
 float cylinderDistance(vec2 uv,vec2 center){
  float angular=abs(uv.x-center.x);angular=min(angular,1.-angular);
  return length(vec2(angular*6.2831853*rippleRadius,(uv.y-center.y)*22.));
 }
 void main(){
 if(max(amount,contactAmount)<.002)discard;
 vec3 n=normalize(vNormal),view=normalize(vEye);
 float ndotv=mode>.5?abs(dot(n,view)):clamp(dot(n,view),0.,1.);
 float h=mode>.5?vUv.y*22.:0.;
 float profile=mode>.5?exp(-h/4.2)*(1.-smoothstep(.60,1.,vUv.y)):1.;
 if(profile*max(amount,contactAmount)<.001)discard;
 // Source A exact rim exponent/alpha and HDR emission. Keep a transparent
 // center between ripples: the wave is a surface mark, not a lens.
 vec3 sourceRGB=linearToOutputTexel(vec4(vec3(.86,.93,1.)+vec3(.82,.94,1.)*5.,1.)).rgb;
 float rim_light=pow(1.-ndotv,3.);
 float rimAlpha=rim_light/3.14159265359*amount*profile;
 vec2 wave;
 if(mode>.5){
  // Periodic shimmer alone is a plain luminous curtain, not a pretend
  // impact. Water rings are driven solely by actual boundary contacts below.
  wave=vec2(0.);
  // White glass curtain strengthens near the floor and fades continuously
  // into the sky. No top geometry, no top highlight or hard terminating band.
  rimAlpha=(.16+.26*rim_light+.09*exp(-h*.85))*amount*profile;
  sourceRGB=linearToOutputTexel(vec4(vec3(1.45,1.65,1.85),1.)).rgb;
 }else{
  float distance=acos(clamp(dot(normalize(vLocal),normalize(impactDirection)),-1.,1.))*1.45;
  wave=waves(distance,rippleAge,5.8);
 }
 // White thin crest and blue-gray soft trough, no fake moving texture or
 // reframed backdrop. Emission is premultiplied so the original rim retains
 // its bright edge on the light limestone environment.
 // Real contact on the ring boundary propagates from its world hit
 // location, even between periodic wall shimmers. No global wall flash.
 vec2 weighted=wave*amount;
 if(mode>.5&&contactAmount>.002)weighted=max(weighted,waves(cylinderDistance(vUv,contactUv),contactAge,6.8)*contactAmount);
 float waveAlpha=clamp((weighted.x*.78+weighted.y*.19)*profile,0.,.84);
 vec3 waveRGB=linearToOutputTexel(vec4(mix(vec3(.30,.58,.70),vec3(2.4,3.,3.5),smoothstep(.10,.72,weighted.x)),1.)).rgb;
 float combined=rimAlpha+waveAlpha*(1.-rimAlpha);
 gl_FragColor=vec4(sourceRGB*rimAlpha+waveRGB*waveAlpha*(1.-rimAlpha),combined);
 }`;
function shell(T,{parent,pass,cylinder=false,radius=1.45,style='A'}){
 const root=new T.Group();root.name=cylinder?'Círculo · ondulação eventual':'N’DAH · proteção em cúpula';root.visible=false;parent.add(root);
 const geo=cylinder?new T.CylinderGeometry(radius,radius,WARD_CYLINDER_HEIGHT,96,24,true):new T.SphereGeometry(1,40,24,0,Math.PI*2,0,Math.PI/2);
 const u={contactAge:{value:0},contactAmount:{value:0},contactUv:{value:new T.Vector2()},rippleAge:{value:0},rippleRadius:{value:radius},impactDirection:{value:new T.Vector3(0,1,0)},age:{value:0},life:{value:1.05},amount:{value:0},mode:{value:cylinder?1:0},style:{value:style==='A'?0:1},refractionScene:{value:null},refractionSize:{value:new T.Vector2(1,1)},refractionPixels:{value:12},refractionReady:{value:0}};
 // Back faces culled to avoid double refraction in the exact same pixel.
 const mat=new T.ShaderMaterial({vertexShader:vs,fragmentShader:fs,uniforms:u,side:cylinder?T.DoubleSide:T.FrontSide,transparent:true,premultipliedAlpha:true,depthWrite:false,toneMapped:false});
 mat.forceSinglePass=true;const mesh=new T.Mesh(geo,mat);mesh.renderOrder=cylinder?3:7;root.add(mesh);
 const remove=pass?.add(root,[{mesh,u,glow:!cylinder,needsRefraction:()=>false}]);
 let last=-Infinity,clock=0,hold=0,rippleAt=-Infinity,serial=0;
 function show(strength,age,pos,scaleX=1,scaleY=1){u.amount.value=strength;u.age.value=age;root.visible=mesh.visible=strength>.005;if(pos)root.position.copy(pos);mesh.scale.set(scaleX,scaleY,scaleX);}
 return {mesh:root,setStyle(s){if(s==='A'||s==='B')u.style.value=s==='A'?0:1;},async prepareGpu(renderer,camera){const stage=new T.Scene(),warm=new T.Mesh(geo,mat);stage.add(warm);try{if(renderer.compileAsync)await renderer.compileAsync(stage,camera);else renderer.compile?.(stage,camera);return true;}finally{stage.remove(warm);}},
  impact(t,until,direction=null){
   const fresh=last===-Infinity||t-hold>.14;
   if(fresh)last=t;
   hold=t;
   if(fresh||direction){rippleAt=t;serial++;/* Always start from the crown, never an incoming side. The hit normal remains authoritative for body recoil and impact particles outside this visual. */u.impactDirection.value.set(0,1,0);}
  },
  step({t,position,avatarHeight=0,avatarWidth=0,active=false}){clock=t;if(!Number.isFinite(last)){show(0,0);return;}const age=t-last;
   // Once an area attack calls impact(), show the real dome for the held ward,
   // then let it release in a tenth of a second with no residual protection.
   if(active)hold=t;const strength=active?Math.max(.70,Math.min(1,age/.055)):Math.max(0,1-(t-hold)/.10);
   if(!active&&strength<=.005){last=-Infinity;rippleAt=-Infinity;hold=0;show(0,0);return;}
   u.rippleAge.value=Math.max(0,t-rippleAt);const pos=position?.clone();if(pos)pos.y+=.02;
   show(strength,Math.max(0,age),pos,avatarHeight>0?Math.max(1.45,avatarWidth*.68):1.45,avatarHeight>0?avatarHeight*1.13:2.34);
  },
  circle({t,center,hits,phase=0,reduced=false,contact=null,contactAge=null}){
   const p=new T.Vector3(center.x,center.y+WARD_CYLINDER_HEIGHT*.5,center.z);
   u.rippleAge.value=((t+phase)%5.5+5.5)%5.5;
   u.contactAmount.value=0;
   if(contact&&Number.isFinite(contactAge)&&contactAge>=0&&contactAge<.96&&!reduced){
    const uAngle=(Math.atan2(contact.x-center.x,contact.z-center.z)/(Math.PI*2)+1)%1;
    u.contactUv.value.set(uAngle,Math.max(.008,Math.min(.96,(contact.y-center.y)/WARD_CYLINDER_HEIGHT)));u.contactAge.value=contactAge;
    u.contactAmount.value=.92*Math.min(1,contactAge/.055)*Math.max(0,1-Math.max(0,contactAge-.52)/.44);
   }
   show(hits>0&&!reduced?circleRippleEnvelope(t,phase)*.90:0,t,p);
   if(u.contactAmount.value>.005)root.visible=mesh.visible=true;
  },
  isVisible:()=>root.visible,hide(){last=-Infinity;rippleAt=-Infinity;hold=0;u.contactAmount.value=0;show(0,0);},inspect:()=>({visible:root.visible,amount:u.amount.value,style:u.style.value===0?'A':'B',height:cylinder?WARD_CYLINDER_HEIGHT:mesh.scale.y,rippleAge:u.rippleAge.value,rippleDirection:u.impactDirection.value.toArray(),contactAmount:u.contactAmount.value,contactUv:u.contactUv.value.toArray(),contactAge:u.contactAge.value,serial,age:u.age.value,last,hold,position:root.position.toArray(),scale:mesh.scale.toArray()}),
  dispose(){remove?.();root.removeFromParent();geo.dispose();mat.dispose();}
 };
}
export const createAreaWard=(T,args)=>shell(T,args);
export const createCircleRippleWard=(T,args)=>shell(T,{...args,cylinder:true});
