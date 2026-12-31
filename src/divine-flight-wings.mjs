import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {clone as cloneSkeleton} from 'three/addons/utils/SkeletonUtils.js';
import {LIFT,LAND} from './air-hover.mjs?v=cdv-unified-20261231-77';
export const DIVINE_WING_SPAN=9.45;
export const isDivineFlight=a=>a?.meta?.classId==='divine-words';
const isWing=name=>/^(Wing_|Prim\d|Sec\d|Ter\d)/.test(name);
function isolate(model){
 const all=[];model.traverse(n=>{if(n.isSkinnedMesh)all.push(n)});
 for(const mesh of all){const g=mesh.geometry.clone(),idx=g.index,si=g.getAttribute('skinIndex'),sw=g.getAttribute('skinWeight');if(!si||!sw){mesh.visible=false;continue;}
 const ids=new Set(mesh.skeleton.bones.flatMap((b,i)=>isWing(b.name)?[i]:[])),score=i=>['getX','getY','getZ','getW'].reduce((n,k)=>n+(ids.has(si[k](i))?sw[k](i):0),0),indices=[];
 for(let i=0;i<(idx?.count??g.attributes.position.count);i+=3){const a=idx?idx.getX(i):i,b=idx?idx.getX(i+1):i+1,c=idx?idx.getX(i+2):i+2;if((score(a)+score(b)+score(c))/3>=.52)indices.push(a,b,c);}
 if(indices.length<3){mesh.visible=false;continue;}g.setIndex(indices);g.clearGroups();mesh.geometry=g;mesh.frustumCulled=false;}
 return all.filter(n=>n.visible);
}
function spectral(T){
 const m=new T.MeshStandardMaterial({color:0xffffff,emissive:0xffffff,emissiveIntensity:1,roughness:.7,metalness:0,transparent:true,depthWrite:false,side:T.DoubleSide,forceSinglePass:true});
 const timing={value:0},opening={value:0};m.userData={timing,opening};
 m.onBeforeCompile=s=>{s.uniforms.auroraTime=timing;s.uniforms.auroraOpening=opening;s.vertexShader='varying vec3 vBind;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n vBind=position;');
 s.fragmentShader='varying vec3 vBind;uniform float auroraTime,auroraOpening;\n'+s.fragmentShader.replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
 vec3 gold=vec3(1.,.64,.055),emerald=vec3(.025,.87,.30),teal=vec3(.012,.90,.78),blue=vec3(.025,.40,1.);
 float u=abs(vBind.x)/1.07, wave=.5+.5*sin(auroraTime*1.8-u*5.4+vBind.y*3.7);
 float stream=clamp(u*.92+vBind.y*.09+.045*sin(auroraTime*1.3+vBind.y*5.),0.,1.);
 vec3 c=mix(gold,emerald,smoothstep(.16,.44,stream));c=mix(c,teal,smoothstep(.42,.72,stream));c=mix(c,blue,smoothstep(.73,.99,stream)*.8);
 float fresnel=pow(1.-abs(dot(normalize(normal),normalize(vViewPosition))),2.5),filaments=pow(.5+.5*sin(u*44.+vBind.y*26.-auroraTime*1.9),8.);
 vec3 rim=mix(c,vec3(1.,.94,.62),.53);diffuseColor.rgb=c*.12;
 totalEmissiveRadiance=c*1.05*(.65+.35*wave+.21*filaments)+rim*1.95*fresnel;
 diffuseColor.a=(.49+.33*fresnel+.09*filaments)*(.82+.18*wave)*auroraOpening;
 `);};m.customProgramCacheKey=()=> 'aurora-eagle-v1';return m;
}
export async function loadDivineWings(T){
 const bird=await new GLTFLoader().loadAsync(new URL('../assets/models/divine-flight/vinish-golden-eagle-native.glb',import.meta.url).href),source=bird.scene;source.updateWorldMatrix(true,true);
 const meshes=isolate(source),left=source.getObjectByName('Wing_Arm_L'),right=source.getObjectByName('Wing_Arm_R'),pivot=left.getWorldPosition(new T.Vector3()).lerp(right.getWorldPosition(new T.Vector3()),.5),box=new T.Box3(),p=new T.Vector3();
 for(const m of meshes){m.updateWorldMatrix(true,true);m.skeleton.update();for(const i of new Set(m.geometry.index.array)){m.getVertexPosition(i,p);p.applyMatrix4(m.matrixWorld);box.expandByPoint(p);}}
 const scale=DIVINE_WING_SPAN/(box.max.x-box.min.x);source.position.sub(pivot);
 const c=bird.animations.find(c=>c.name==='Fly');if(!c)throw Error('Missing divine wing Fly');
 return {source,scale,fly:new T.AnimationClip(c.name,c.duration,c.tracks.filter(t=>isWing(t.name.split('.')[0])).map(t=>t.clone()))};
}
export function createDivineWings(T,actor,data,{reduced=false}={}){
 const {group,model,verticalSurface}=actor,visual=new T.Group(),source=cloneSkeleton(data.source),mat=spectral(T);visual.name='Divine flight · Aurora G';visual.visible=false;group.add(visual);visual.add(source);
 const meshes=[];source.traverse(n=>{if(n.isSkinnedMesh&&n.visible){n.material=mat;n.castShadow=false;n.receiveShadow=false;n.renderOrder=5;n.frustumCulled=false;meshes.push(n);}});
 const mixer=new T.AnimationMixer(source),fly=mixer.clipAction(data.fly).play(),chest=model.getObjectByName('spine_03'),back=new T.Vector3(),q=new T.Quaternion(),groupQ=new T.Quaternion(),offset=new T.Vector3();
 let opening=0,blend=0;const wings=[source.getObjectByName('Wing_Arm_L'),source.getObjectByName('Wing_Arm_R')];
 function sync(){if(!visual.visible)return;group.updateWorldMatrix(true,true);chest.getWorldPosition(back);verticalSurface.getWorldQuaternion(q);back.add(offset.set(0,.025,-.20).applyQuaternion(q));visual.position.copy(group.worldToLocal(back));group.getWorldQuaternion(groupQ).invert();visual.quaternion.copy(groupQ.multiply(q));visual.rotateX(-.22*(1-blend)-.48*blend);visual.updateWorldMatrix(true,true);for(const m of meshes)m.skeleton.update();}
 function step(h,visible,flightWeight){visual.visible=!!h&&visible;if(!visual.visible){opening=0;return;}const ease=u=>T.MathUtils.smoothstep(u,0,1);opening=h.phase==='lift'?ease(h.age/LIFT):h.phase==='landing'?1-ease(h.age/(LAND*.82)):1;blend=flightWeight??0;visual.scale.set(data.scale*(.22+.78*opening),data.scale*(.48+.52*opening),data.scale*(.48+.52*opening));mat.userData.opening.value=opening;mat.userData.timing.value=h.elapsed;fly.time=h.elapsed*(reduced?.85:1.05)%data.fly.duration;fly.setEffectiveWeight(1);mixer.update(0);sync();}
 // Visibility is observer-local. A concealed mage's wings share the veil.
 function setVeil(weight,sight){if(!visual.visible)return;mat.userData.opening.value=opening*(1-weight*(sight?.52:1));}
 return {step,sync,setVeil,inspect:()=>({visible:visual.visible,opening,blend,span:DIVINE_WING_SPAN,wingTime:fly.time,flapWeight:fly.getEffectiveWeight(),wingRotations:wings.map(w=>w.quaternion.toArray()),triangles:meshes.reduce((n,m)=>n+m.geometry.index.count/3,0)})};
}
