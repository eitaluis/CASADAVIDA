// Original curved-contact surface shader; approved B only.
// vinish.dev "Parry Deflect Flash" (CC BY 4.0). See licenses/ward-contact-impact.txt.
import {frontWardContactUV} from './ward-front-hex.mjs';
const WIDTH=1.61,HEIGHT=1.54,RADIUS=.91,MAX_HITS=4;
const spec=Object.freeze({file:'vinish-parry-flash.png',cols:8,rows:8,frames:64,play:.90,life:.91,tint:0xa7e9ff});
const cache=new WeakMap();
function loadTexture(T){
 let e=cache.get(T);if(e){e.refs++;return e;}
 const tex=new T.Texture();e={tex,refs:1,loaded:false,gpuWarm:false,ready:null,warm:null};
 e.ready=new T.TextureLoader().loadAsync(new URL('../assets/vfx/ward-impact/'+spec.file,import.meta.url).href).then(src=>{
  tex.image=src.image;tex.colorSpace=T.SRGBColorSpace;tex.generateMipmaps=false;tex.minFilter=T.LinearFilter;tex.magFilter=T.LinearFilter;tex.needsUpdate=true;src.dispose();e.loaded=true;return true;
 }).catch(()=>false);cache.set(T,e);return e;
}
function releaseTexture(T){const e=cache.get(T);if(e&&--e.refs<=0){e.ready.finally(()=>e.tex.dispose());cache.delete(T);}}
const vs=`
varying vec2 vUv;
varying vec3 vNormal;
varying vec3 vEye;
void main(){
 vUv=uv;vec4 view=modelViewMatrix*vec4(position,1.);
 vNormal=normalize(normalMatrix*normal);vEye=-view.xyz;
 gl_Position=projectionMatrix*view;
}`;
const fs=`
varying vec2 vUv;varying vec3 vNormal;varying vec3 vEye;
uniform vec2 contact;uniform vec3 tint;uniform float age;uniform float life;
uniform float frame;uniform vec2 grid;uniform float atlasReady;uniform sampler2D atlas;
uniform sampler2D refractionScene;uniform vec2 refractionSize;uniform float refractionPixels;uniform float refractionReady;
vec3 linearFromScreen(vec3 x){return mix(x/12.92,pow((x+.055)/1.055,vec3(2.4)),step(vec3(.04045),x));}
void main(){
 vec2 p=(vUv-.5)*2.;vec2 q=p-contact;float r=length(q);float disc=length(p);
 if(disc>1.0||age>=life)discard;
 // An expansion front radiates from the true contact. The disc remains
 // completely invisible away from this finite, temporary patch.
 float build=smoothstep(0.,.24,age);
 float maxR=.78;
 float radius=.07+maxR*build;
 float time=clamp(age/life,0.,1.);
 float fade=1.-smoothstep(.35,1.,time);
 float shape=(1.-smoothstep(radius-.07,radius+.065,r))*(1.-smoothstep(.91,1.,disc));
 float wave=(1.-smoothstep(.015,.08,abs(r-radius*.84)))*fade;
 float hot=exp(-r*r*84.)*(1.-smoothstep(.04,.22,age));
 vec3 c=tint;float a=0.;
 float fresnel=pow(1.-abs(dot(normalize(vNormal),normalize(vEye))),2.);
 // Approved B: smooth folded glass-energy surface with no permanent pattern.
 float phase=age*5.5-r*13.;float streak=pow(.5+.5*sin(phase),16.)*fade;
 a=(.07+.12*fresnel+.19*streak+wave*.27+hot*.29)*fade;
 c=mix(tint,vec3(.98,1.,1.),clamp(streak+wave+hot,0.,1.));
 // Official flipbook contribution sampled in contact-local coordinates,
 // wrapped over the curved patch instead of displaying a flat full bubble.
 vec2 local=q/1.7+.5;

 float inside=step(0.,local.x)*step(local.x,1.)*step(0.,local.y)*step(local.y,1.);
 vec2 atlasUV=(vec2(mod(frame,grid.x),grid.y-1.-floor(frame/grid.x))+clamp(local,.005,.995))/grid;
 vec4 fx=texture2D(atlas,atlasUV);
 float luma=max(fx.r,max(fx.g,fx.b));
 float fxStrength=fx.a*luma*inside*fade*atlasReady;
 c=mix(c,mix(tint,vec3(1.,.98,.91),clamp(luma*.85+hot,0.,1.)),clamp(fxStrength*2.0,0.,1.));
 a=max(a,fxStrength*.95);
 // A bright white magical edge with a soft luminous halo around it. Keep
 // the center mostly transparent, and do not replace the refraction with
 // an opaque disc. The thin leading edge extends a little beyond the lens.
 float radialEdge=abs(r-radius);
 float whiteRim=exp(-radialEdge*radialEdge/0.00047)*fade*build;
 float halo=exp(-radialEdge*radialEdge/.0115)*fade*build;
 float luminousRipple=pow(.5+.5*sin(r*24.-age*18.),22.)*fade;
 float outer=(1.-smoothstep(.88,1.,disc));
 float emission=(whiteRim*.79+halo*.28+shape*luminousRipple*.25+hot*.24)*outer;
 float glass=clamp(max(a*shape*fade,emission),0.,.89);
 c=mix(c,vec3(1.,1.,1.),clamp(emission*2.6+wave*.25,0.,1.));
 // Coherent local ripples bend only the rendered scene inside this expanding
 // patch. White luminous rim and contact atlas remain local.
 float lens=shape*fade*smoothstep(0.,.065,age)*refractionReady;
 vec2 radial=q/max(.045,r),normalXY=normalize(vNormal).xy;
 float ripple=sin(r*30.-age*23.)*.58+sin(r*17.-age*13.)*.30+.12;
 float fold=sin((p.x+p.y)*11.+age*5.)*.16;
 vec2 offset=(radial*ripple+normalXY*.25+vec2(fold,-fold))*refractionPixels*(.65+.35*fresnel)*lens;
 offset*=min(refractionSize.x,refractionSize.y)/540.;
 vec2 suv=gl_FragCoord.xy/max(refractionSize,vec2(1.));
 vec2 uv=clamp(suv+offset/max(refractionSize,vec2(1.)),vec2(.001),vec2(.999));
 vec3 sampleColor=linearFromScreen(texture2D(refractionScene,uv).rgb);
 float refractAlpha=lens*.88,combined=glass+refractAlpha*(1.-glass);
 vec3 finalColor=(c*glass+sampleColor*refractAlpha*(1.-glass))/max(.001,combined);
 gl_FragColor=vec4(finalColor,clamp(combined,0.,.96));
 #include <colorspace_fragment>
}`;
function geometry(T,circleRadius=null,spherical=false){
 const geo=new T.PlaneGeometry(WIDTH,HEIGHT,30,30),p=geo.attributes.position;
 for(let i=0;i<p.count;i++){const x=p.getX(i)/(WIDTH*.5),y=p.getY(i)/(HEIGHT*.5);p.setZ(i,circleRadius?Math.sqrt(Math.max(.001,circleRadius*circleRadius-p.getX(i)*p.getX(i)-(spherical?p.getY(i)*p.getY(i):0)))-circleRadius+.018:RADIUS+.075-.22*x*x-.084*y*y);}
 p.needsUpdate=true;geo.computeVertexNormals();geo.computeBoundingSphere();return geo;
}
export function createLocalizedContactWard({THREE:T,parent,halfAngle,worldSpace=false,circleRadius=null,maxHits=MAX_HITS,scale=1,spherical=false,pass=null,refraction=true}){
 const resource=loadTexture(T);
 const root=new T.Group();root.name=worldSpace?'Círculos · onda de vidro localizada':'N’DAH · onda de vidro localizada';root.visible=false;parent.add(root);
 const geo=geometry(T,worldSpace?circleRadius:null,spherical),pool=[];
 for(let i=0;i<Math.max(1,Math.min(8,maxHits));i++){
  const u={atlas:{value:resource.tex},tint:{value:new T.Color(spec.tint)},contact:{value:new T.Vector2()},age:{value:spec.life},life:{value:spec.life},frame:{value:0},grid:{value:new T.Vector2(spec.cols,spec.rows)},atlasReady:{value:0},refractionScene:{value:null},refractionSize:{value:new T.Vector2(1,1)},refractionPixels:{value:6},refractionReady:{value:0}};
  const mat=new T.ShaderMaterial({vertexShader:vs,fragmentShader:fs,uniforms:u,transparent:true,depthWrite:false,side:T.DoubleSide,toneMapped:false});
  const mesh=new T.Mesh(geo,mat);mesh.name='N’DAH contact '+i;mesh.visible=false;mesh.renderOrder=8+i;mesh.scale.setScalar(scale);root.add(mesh);pool.push({mesh,u,time:-Infinity,follow:null,offset:new T.Vector3()});
 }
 const unregister=pass?.add(root,pool);if(!refraction)for(const p of pool)p.needsRefraction=()=>false;
 let t=0,serial=0;resource.ready.then(ok=>{for(const p of pool)p.u.atlasReady.value=ok?1:0;});
 function paint(){
  let alive=0;for(const p of pool){const age=t-p.time;p.mesh.visible=age>=0&&age<spec.life;if(p.mesh.visible){alive++;if(p.follow){const at=p.follow();if(at)p.mesh.position.copy(at).add(p.offset);}p.u.age.value=age;p.u.frame.value=Math.min(spec.frames-1,Math.floor(age/spec.play*spec.frames));}}
  root.visible=alive>0;
 }
 return {mesh:root,ready:resource.ready,async prepareGpu(renderer,camera){
   if(!renderer||!camera)return false;
   if(resource.warm)return resource.warm;
   resource.warm=(async()=>{if(!await resource.ready)return false;renderer.initTexture?.(resource.tex);
    const stage=new T.Scene(),mesh=new T.Mesh(geo,pool[0].mesh.material);stage.add(mesh);
    try{if(renderer.compileAsync)await renderer.compileAsync(stage,camera);else renderer.compile?.(stage,camera);resource.gpuWarm=true;return true;}finally{stage.remove(mesh);}
   })().catch(()=>false);return resource.warm;
  },impact(angle,height=0,clock=t){
   if(worldSpace)return false;t=Math.max(t,clock);const p=pool.reduce((a,b)=>a.time<b.time?a:b);p.time=t;serial++;p.u.contact.value.set(...frontWardContactUV(angle,height,halfAngle,1));paint();
  },impactWorld({point,normal,clock=t,scale:hitScale=1,follow=null}={}){
   if(!worldSpace||!point||!normal||!Number.isFinite(clock))return false;
   t=Math.max(t,clock);const p=pool.reduce((a,b)=>a.time<b.time?a:b);p.time=t;serial++;p.u.contact.value.set(0,0);
   p.mesh.position.copy(point);p.mesh.scale.setScalar(scale*hitScale);p.follow=follow;p.offset.copy(point).sub(follow?.()??point);p.mesh.quaternion.setFromUnitVectors(new T.Vector3(0,0,1),normal.clone().normalize());paint();return true;
  },step({yaw,position,dt=0,clock}={}){if(Number.isFinite(clock))t=clock;else t+=Math.max(0,Math.min(dt,.12));if(!worldSpace){if(position){root.position.copy(position);root.position.y+=1.12;}if(Number.isFinite(yaw))root.rotation.y=yaw;}paint();},
  // No persistent visualization on cast. Only real blocked contacts call impact().
  hide(){for(const p of pool)p.time=-Infinity;root.visible=false;paint();},
  dispose(){unregister?.();root.removeFromParent();geo.dispose();for(const p of pool)p.mesh.material.dispose();releaseTexture(T);},
  inspect(){return {style:'glass',worldSpace,atlasLoaded:resource.loaded,gpuWarm:resource.gpuWarm,contacts:serial,visible:root.visible,patches:pool.filter(p=>p.mesh.visible).map(p=>({age:t-p.time,contact:p.u.contact.value.toArray(),frame:p.u.frame.value,position:p.mesh.getWorldPosition(new T.Vector3()).toArray(),yaw:p.mesh.rotation.y,normal:new T.Vector3(0,0,1).applyQuaternion(p.mesh.getWorldQuaternion(new T.Quaternion())).toArray(),scale:p.mesh.scale.x,refraction:p.u.refractionReady.value}))}}
 };
}
