import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import {createAvatarProjectedKhopesh} from './avatar-projected-khopesh.mjs';
import {createAvatarMaterialization} from './avatar-materialization.mjs?v=cdv-avatar-c-reveal-a-1';
export function createHorusAvatarMesh({THREE,root,hero,onVisualCenter=()=>{},mobile=false}){
 const loader=new GLTFLoader(), pivot=new THREE.Group(), clip={value:-1}, clock={value:0};
 const MIN_ACTIVE_HEIGHT=9.0;
 const heroBase=hero.position.clone(),visualOffset=new THREE.Vector3(),center=new THREE.Vector3();
 let bodyNodes=[],aura=null,activeNow=false,projectedWeapon=null,targetBones=new Map();
 pivot.name='Hórus · avatar monumental';pivot.visible=false;root.add(pivot);
 const revealFx=createAvatarMaterialization({THREE,pivot,mobile});
 const poses=new Map(),pairs=[],headPairs=[],z=new THREE.Vector3(),rootQ=new THREE.Quaternion(),pivotQ=new THREE.Quaternion();
 const map={Hips:'pelvis',Spine:'spine_01',Spine1:'spine_02',Spine2:'spine_03',Neck:'neck_01',Head:'head',HeadTop_End:'head_leaf'};
 const children={Hips:'Spine',Spine:'Spine1',Spine1:'Spine2',Spine2:'Neck',Neck:'Head',Head:'HeadTop_End'};
 for(const [side,s] of [['Left','l'],['Right','r']]){for(const [a,b,c] of [['Shoulder','clavicle','Arm'],['Arm','upperarm','ForeArm'],['ForeArm','lowerarm','Hand'],['Hand','hand','HandMiddle1'],['UpLeg','thigh','Leg'],['Leg','calf','Foot'],['Foot','foot','ToeBase'],['ToeBase','ball','Toe_End'],['Toe_End','ball_leaf',null]]){map[side+a]=b+'_'+s;if(c)children[side+a]=side+c;}for(const [a,b] of [['Thumb','thumb'],['Index','index'],['Middle','middle'],['Ring','ring'],['Pinky','pinky']])for(let i=1;i<=4;i++){map[side+'Hand'+a+i]=b+'_'+String(i).padStart(2,'0')+(i===4?'_leaf':'')+'_'+s;if(i<4)children[side+'Hand'+a+i]=side+'Hand'+a+(i+1);}}
 let ready=false, height=0, width=0, error=null, loading=null,feet=[],footY=null,footSurface=[];
 const footSample=new THREE.Vector3();
 hero.traverse(n=>{if(n.isBone&&!poses.has(n.name))poses.set(n.name,n);});
 function gold(head,weapon=false){
  const m=new THREE.MeshStandardMaterial({color:0xaa6730,roughness:.75,metalness:0,transparent:true,depthWrite:false,side:THREE.FrontSide,toneMapped:false});
  m.customProgramCacheKey=()=>weapon?'horus-review-weapon':head?'horus-review-head':'horus-review-body';
  m.onBeforeCompile=s=>{
   s.uniforms.revealY=clip;s.uniforms.energyTime=clock;
   s.vertexShader='varying float modelHeight; varying vec3 modelVertex;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nmodelVertex=position;').replace('#include <project_vertex>','modelHeight=(modelMatrix*vec4(transformed,1.)).y;\n#include <project_vertex>');
   s.fragmentShader='varying float modelHeight; varying vec3 modelVertex; uniform float revealY; uniform float energyTime;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
    float front=1.-smoothstep(revealY-.12,revealY+.15,modelHeight);
    if(front<.006) discard;
    float seam=1.;
    float rim=pow(1.-abs(dot(normalize(normal),normalize(vViewPosition))),1.45)*seam*(1.-.34*exp(-pow((modelVertex.y-1.10)/.115,2.)));
    float eye=${head?'exp(-pow((modelVertex.y-.229)/.049,2.)-pow((abs(modelVertex.x)-.111)/.080,2.)-pow((modelVertex.z-.103)/.125,2.))':'0.'};
    float sweep=exp(-pow((modelHeight-revealY)/.16,2.));
    float wave=pow(.5+.5*sin(modelHeight*13.-energyTime*6.5+modelVertex.x*9.+sin(modelVertex.z*21.)*1.6),10.);
    float flow=pow(.5+.5*sin(modelVertex.x*36.+modelVertex.z*18.-modelHeight*5.+energyTime*4.+sin(modelHeight*7.)*2.),16.);
    float flicker=.87+.13*sin(energyTime*8.+modelHeight*5.);
    vec3 amber=vec3(.95,.29,.007);
    vec3 hot=vec3(3.6,1.65,.27);
    vec3 whiteGold=vec3(2.8,2.1,.85);
    float detail=clamp(dot(diffuseColor.rgb,vec3(.299,.587,.114))*2.8,.38,1.);
    outgoingLight=(amber*(.70+detail*.16+wave*.46)+hot*(rim*1.8+eye*.90+sweep*.85)*flicker+whiteGold*(flow*.23+wave*.15))*${weapon?'2.4':'1.'};
    diffuseColor.a=(${weapon?'.32':'.10'}+rim*.70+eye*.28+wave*.065+flow*.045+detail*.06)*mix(.11,1.,seam)*front;
    #include <opaque_fragment>
   `);
   revealFx.decorate(s);
  };return m;
 }
 const materials=[gold(false),gold(true),gold(false,true)];
 function buildAura(sparkMap){
  const count=84,positions=new Float32Array(count*3),alphas=new Float32Array(count),sizes=new Float32Array(count),streaks=new Float32Array(count);
  const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.BufferAttribute(positions,3).setUsage(THREE.DynamicDrawUsage));geo.setAttribute('sparkAlpha',new THREE.BufferAttribute(alphas,1).setUsage(THREE.DynamicDrawUsage));geo.setAttribute('sparkSize',new THREE.BufferAttribute(sizes,1));geo.setAttribute('sparkStreak',new THREE.BufferAttribute(streaks,1));
  const mat=new THREE.ShaderMaterial({transparent:true,depthWrite:false,depthTest:true,blending:THREE.AdditiveBlending,toneMapped:false,uniforms:{time:clock,sparkMap:{value:sparkMap}},
   vertexShader:'attribute float sparkAlpha;attribute float sparkSize;attribute float sparkStreak;varying float vA;varying float vStreak;void main(){vec4 mv=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*mv;gl_PointSize=clamp(sparkSize*48./max(1.,-mv.z),1.4,22.);vA=sparkAlpha;vStreak=sparkStreak;}',
   fragmentShader:'uniform sampler2D sparkMap;varying float vA;varying float vStreak;void main(){vec2 p=gl_PointCoord-.5;float d=length(p)*2.;float halo=max(0.,1.-d);float core=exp(-d*d*20.);float a=vA*halo;vec3 c=vec3(1.,.55,.08)*halo+vec3(1.,.94,.64)*core;if(vStreak>.5){float angle=1.0+vStreak*.15;mat2 rot=mat2(cos(angle),-sin(angle),sin(angle),cos(angle));vec2 uv=rot*p+.5;float mask=texture2D(sparkMap,uv).a;float edge=smoothstep(0.,.1,uv.x)*(1.-smoothstep(.9,1.,uv.x))*smoothstep(0.,.1,uv.y)*(1.-smoothstep(.9,1.,uv.y));a=vA*mask*edge*1.4;c=vec3(1.,.77,.25)*1.45;}gl_FragColor=vec4(c,a);}'}); 
  const points=new THREE.Points(geo,mat);points.name='Avatar · aura de partículas douradas';points.frustumCulled=false;points.renderOrder=8;pivot.add(points);
  for(let i=0;i<count;i++){streaks[i]=i%4===0?1.+i%5:0.;sizes[i]=streaks[i]>0?4.2+(i%7)*.4:1.2+(i%7)*.21;}
  aura={points,geo,pos:positions,alpha:alphas,count,sparkMap};
 }
 function updateAura(reveal){
  if(!aura)return;const {geo,pos,alpha,count}=aura,t=clock.value;
  for(let i=0;i<count;i++){
   const seed=(i*.61803398875)%1,phase=(seed+t*(.12+(i%7)*.007))%1;
   const y=.04+phase*1.92;
   // Most motes hug the torso, arms, and silhouette; no persistent ground circle.
   const width=.22+.22*Math.exp(-Math.pow((y-1.24)/.48,2.))+.08*Math.sin(i*2.13);
   const angle=i*2.399963+t*(.55+(i%3)*.09);
   pos[i*3]=Math.cos(angle)*width;pos[i*3+1]=y;pos[i*3+2]=Math.sin(angle)*width*.78;
   const life=Math.sin(Math.PI*phase);
   alpha[i]=Math.max(0,life)*(.25+.5*(.5+.5*Math.sin(t*9.+i)))*(phase<reveal?1:0);
  }
  geo.attributes.position.needsUpdate=true;geo.attributes.sparkAlpha.needsUpdate=true;
 }
 function ensureReady(){
  if(ready)return Promise.resolve(true);
  if(loading)return loading;
  const request=new AbortController();
  const timer=setTimeout(()=>request.abort(),10000);
  error=null;
  const read=async name=>{
    const url=new URL('../assets/models/horus/'+name,import.meta.url);
    const response=await fetch(url,{signal:request.signal});
    if(!response.ok)throw new Error(name+': '+response.status);
    return loader.parseAsync(await response.arrayBuffer(),new URL('./',url).href);
  };
  const spriteURL=new URL('../assets/models/horus/vfx/kenney-spark-07.png',import.meta.url).href;
  loading=Promise.all([read('horus-thorus-native.glb'),new THREE.TextureLoader().loadAsync(spriteURL)]).then(([b,sparkMap])=>{
   sparkMap.generateMipmaps=false;sparkMap.minFilter=THREE.LinearFilter;sparkMap.magFilter=THREE.LinearFilter;
   const B=b.scene;
   pivot.add(B);pivot.updateWorldMatrix(true,true);
   if(!B.getObjectByName('Head'))throw Error('Rig sem osso da cabeça.');
   B.updateWorldMatrix(true,true);pivot.getWorldQuaternion(pivotQ);
   const target=targetBones;B.traverse(n=>{if(n.isBone)target.set(n.name,n);});
   // Both native heads are part of the authored model. Retarget their
   // independent neck/head rests as small local deltas from the same mage
   // gesture, preserving the original asymmetric head positions and axes.
   root.getWorldQuaternion(rootQ);const invRoot=rootQ.clone().invert(),invPivot=pivotQ.clone().invert();
   for(const [name,srcName] of [['Neck','neck_01'],['Head','head'],['Neck_thot','neck_01'],['Head_thot','head']]){
     const bone=target.get(name),src=poses.get(srcName);if(!bone||!src)continue;
     const a=invRoot.clone().multiply(src.parent.getWorldQuaternion(new THREE.Quaternion()));
     const b=invPivot.clone().multiply(bone.parent.getWorldQuaternion(new THREE.Quaternion()));
     headPairs.push({bone,src,rest:bone.quaternion.clone(),srcRest:src.quaternion.clone().invert(),basis:b.invert().multiply(a)});
   }
   feet=['LeftToe_End','RightToe_End','LeftToeBase','RightToeBase'].map(n=>target.get(n)).filter(Boolean);bodyNodes=['Hips','Spine1','Spine2'].map(n=>target.get(n)).filter(Boolean);
   // Rest-pose direction mapping between independently authored skeletons.
   // Scale/roll is preserved on the Ara mesh, but desired limb directions
   // are driven by live Tripo joint positions. This avoids A-pose/T-pose mismatch.
   B.traverse(n=>{
    if(n.isBone&&map[n.name]&&poses.has(map[n.name])&&n.name!=='Neck'&&n.name!=='Head'){
      const childName=children[n.name],child=target.get(childName)??(n.name.endsWith('ToeBase')?target.get([...target.keys()].find(k=>k.startsWith(n.name.replace('ToeBase','feetthumb1_')))):null),src=poses.get(map[n.name]),srcChild=poses.get(map[childName]);
      if(child&&srcChild){
       const a=pivot.worldToLocal(n.getWorldPosition(new THREE.Vector3())),b=pivot.worldToLocal(child.getWorldPosition(new THREE.Vector3()));
       const dir=b.sub(a);if(dir.lengthSq()>1e-7)pairs.push({bone:n,child,src,srcChild,restDir:dir.normalize(),restQuat:pivotQ.clone().invert().multiply(n.getWorldQuaternion(new THREE.Quaternion()))});
      }
    }
      if(n.isMesh){
      const native=n.material;const mat=materials[0];
      // Retain native garment/armor UV relief as detail within the golden
      // projection; the original colors never tint the spirit.
      mat.map=native.map;mat.normalMap=native.normalMap;mat.normalScale.set(.3,.3);mat.needsUpdate=true;n.material=mat;native.dispose();
      n.frustumCulled=false;n.renderOrder=5;
      // Full native Thorus is retained, complete with original heads,
      // armor, skirt, hands, feet and joints.
      if(n.isSkinnedMesh){
        n.geometry.computeBoundingBox();
        // Contact uses the actual claw surface vertices, not the old
        // humanoid toe joint. Cached once from the grafted bind geometry.
        const pos=n.geometry.attributes.position,idx=n.geometry.attributes.skinIndex,weight=n.geometry.attributes.skinWeight,ids=[],seen=new Set();
        for(let i=0;i<pos.count;i++)if(pos.getY(i)<.19){
          // Seam/material duplicate vertices with the same deformation are
          // equivalent for height; cache one per exact bind position/skin.
          const key=[pos.getX(i),pos.getY(i),pos.getZ(i),idx.getX(i),idx.getY(i),idx.getZ(i),idx.getW(i),weight.getX(i),weight.getY(i),weight.getZ(i),weight.getW(i)].join(',');
          if(!seen.has(key)){seen.add(key);ids.push(i);}
        }
        if(ids.length)footSurface.push({mesh:n,ids});
      }
    }});

   if(pairs.length<20)throw Error('Mapeamento de avatar insuficiente: '+pairs.length);
   // Only body and head are sampled; the conditional projected khopesh is created after binding.
   const revealMeshes=[];B.traverse(n=>{if(n.isMesh)revealMeshes.push(n);});
   revealFx.bind(revealMeshes,sparkMap);buildAura(sparkMap);
   projectedWeapon=createAvatarProjectedKhopesh(THREE,{pivot,resolveBone:n=>target.get(n),material:materials[2],gripProfile:'humanoid'});
   return projectedWeapon.ensureReady().then(()=>{ready=true;return true;});
  }).catch(e=>{
   request.abort();pairs.length=0;headPairs.length=0;pivot.clear();error=e.message;console.warn('Hórus:',error);
   return false;
  }).finally(()=>{clearTimeout(timer);loading=null;});
  return loading;
 }
 function resetVisual(){
   if(activeNow||visualOffset.lengthSq()>1e-8){hero.position.copy(heroBase);hero.updateWorldMatrix(true,true);visualOffset.set(0,0,0);root.userData.cdvAvatarCenter=null;root.userData.cdvAvatarVisualOffset=null;onVisualCenter({active:false,center:null,offset:visualOffset.clone()});}
   activeNow=false;
 }
 return {ensureReady,get ready(){return ready},get center(){return activeNow?center.clone():null;},get visualOffset(){return visualOffset.clone();},get weaponTip(){return projectedWeapon?.getTip()??null},get weaponHilt(){return projectedWeapon?.getHilt()??null},get weaponReady(){return !!projectedWeapon?.ready},
 worldSocket(name,offset=null){const bone=targetBones.get(name);return bone?(offset?bone.localToWorld(offset.clone()):bone.getWorldPosition(new THREE.Vector3())):null;},
 get diagnostic(){return {ready,error,height,width,matched:pairs.length,headMatched:headPairs.length,sourceBones:poses.size,footY,footContactVertices:footSurface.reduce((n,f)=>n+f.ids.length,0),active:activeNow,visualOffset:visualOffset.toArray(),center:activeNow?center.toArray():null,auraMotes:aura?.count??0,materialization:revealFx.status(),visualVisible:pivot.visible,weaponReady:!!projectedWeapon?.ready,weaponVisible:!!projectedWeapon?.visible,weaponTip:projectedWeapon?.getTip()?.toArray()??null,weaponHilt:projectedWeapon?.getHilt()?.toArray()??null}},update({active,size,reveal,dt=1/60,weapon='none',immediate=false}){
   if(!ready)return;
   clock.value+=Math.max(0,Math.min(.1,dt));
   height=Math.max(MIN_ACTIVE_HEIGHT,Number(size)||MIN_ACTIVE_HEIGHT);width=height*.48;
   if(immediate){revealFx.reset();pivot.visible=false;projectedWeapon?.update(false);if(aura)aura.points.visible=false;resetVisual();return;}
   const visualProgress=revealFx.update({active,requested:THREE.MathUtils.clamp(Number(reveal)||0,0,1),height,floor:root.getWorldPosition(z).y,dt});
   pivot.visible=active||visualProgress>.001;
   if(!active){projectedWeapon?.update(false);resetVisual();clip.value=z.y+height*visualProgress;if(aura)aura.points.visible=false;revealFx.paint();return;}
   activeNow=true;
   // Do not shift the actor's physics root. Reset just the visual mesh before
   // evaluating its pose, so the projection remains stable and drift-free.
   hero.position.copy(heroBase);hero.updateWorldMatrix(true,true);
   pivot.scale.setScalar(height/2.02);pivot.position.y=0;
   root.updateWorldMatrix(true,true);root.getWorldQuaternion(rootQ);pivot.getWorldQuaternion(pivotQ);
   const inverseRoot=rootQ.clone().invert(),inversePivot=pivotQ.clone().invert();
   for(const p of pairs){
    const a=p.src.getWorldPosition(new THREE.Vector3()),b=p.srcChild.getWorldPosition(new THREE.Vector3());
    const direction=b.sub(a).applyQuaternion(inverseRoot);if(direction.lengthSq()<1e-8)continue;direction.normalize();
    const desired=new THREE.Quaternion().setFromUnitVectors(p.restDir,direction).multiply(p.restQuat);
    const parentLocal=inversePivot.clone().multiply(p.bone.parent.getWorldQuaternion(new THREE.Quaternion()));
    p.bone.quaternion.copy(parentLocal.invert().multiply(desired));
    p.bone.updateWorldMatrix(true,false);
   }
   for(const h of headPairs){
      const delta=h.src.quaternion.clone().multiply(h.srcRest);
      const angle=2*Math.acos(THREE.MathUtils.clamp(Math.abs(delta.w),0,1));
      if(angle>.36)delta.slerp(new THREE.Quaternion(),1-.36/angle);
      h.bone.quaternion.copy(h.basis.clone().multiply(delta).multiply(h.basis.clone().invert()).multiply(h.rest));
      h.bone.updateWorldMatrix(true,false);
   }
   root.getWorldPosition(z);
   if(footSurface.length){
      // SkinnedMesh.updateMatrixWorld refreshes bindMatrixInverse after scale
      // and pose changes; updateWorldMatrix alone does not in Three r165.
      pivot.updateMatrixWorld(true);
      let minY=Infinity;
      for(const f of footSurface)for(const i of f.ids){f.mesh.getVertexPosition(i,footSample);footSample.applyMatrix4(f.mesh.matrixWorld);minY=Math.min(minY,footSample.y);}
      if(Number.isFinite(minY)){pivot.position.y=-(minY-z.y)+.025;pivot.updateMatrixWorld(true);footY=minY+pivot.position.y-z.y;}
   }else if(feet.length){const minY=Math.min(...feet.map(b=>b.getWorldPosition(new THREE.Vector3()).y));pivot.position.y=-(minY-z.y)+.012*pivot.scale.y;pivot.updateWorldMatrix(true,true);footY=Math.min(...feet.map(b=>b.getWorldPosition(new THREE.Vector3()).y))-z.y;}
   const r=visualProgress;
   clip.value=z.y+height*r;revealFx.paint();if(aura)aura.points.visible=r>=.98;if(r>=.98)updateAura(r);projectedWeapon?.update(weapon==='khopesh');
   // Compute anatomical torso centers on both models in the shared world.
   // The caster floats visually in the guardian's core while its collider
   // stays at actor.group; spell sockets follow the moved visual skeleton.
   if(bodyNodes.length===3){
    center.set(0,0,0).addScaledVector(bodyNodes[0].getWorldPosition(new THREE.Vector3()),.08).addScaledVector(bodyNodes[1].getWorldPosition(new THREE.Vector3()),.45).addScaledVector(bodyNodes[2].getWorldPosition(new THREE.Vector3()),.47);
    // The energetic thorax has a slightly forward and higher interior
    // centroid than the joint chain; center there rather than on the spine.
    center.add(new THREE.Vector3(0,.13,.07).applyQuaternion(rootQ));
    const hips=poses.get('pelvis'),spine=poses.get('spine_03');
    if(hips&&spine){
      const heroCenter=hips.getWorldPosition(new THREE.Vector3()).lerp(spine.getWorldPosition(new THREE.Vector3()),.58);
      const a=root.worldToLocal(center.clone()),b=root.worldToLocal(heroCenter);
      visualOffset.copy(a.sub(b)).multiplyScalar(THREE.MathUtils.smoothstep(r,.24,.94));
      // Don't lift the body beyond the still forming reveal edge.
      visualOffset.y=Math.min(visualOffset.y,Math.max(0,height*r-1.55));
      hero.position.copy(heroBase).add(visualOffset);hero.updateWorldMatrix(true,true);
      root.userData.cdvAvatarCenter=center.clone();root.userData.cdvAvatarVisualOffset=visualOffset.clone();
      onVisualCenter({active:true,center:center.clone(),offset:visualOffset.clone()});
    }
   }
 },dispose(){resetVisual();revealFx.dispose();projectedWeapon?.dispose();root.remove(pivot);pivot.traverse(n=>{if(n.isMesh||n.isPoints){n.geometry?.dispose();if(materials.includes(n.material))return;n.material?.dispose();}});materials[0].map?.dispose();materials[0].normalMap?.dispose();materials.forEach(m=>m.dispose());aura?.sparkMap?.dispose();}};
}
const hallLevels=[16.875,20.625,24.375];
export function horusCeiling(zone,x,y,z,platforms=[]){
 let solid=Infinity;
 if(zone!=='dock'){
  for(const p of platforms){
   const top=Number(p.height);
   if(top>y+1.12&&x>=p.minX-.60&&x<=p.maxX+.60&&z>=p.minZ-.60&&z<=p.maxZ+.60)
     solid=Math.min(solid,top-.57);
  }
 }
 const roof=roomCap(zone,x,y,z);
 return Math.min(roof,solid);
}
function roomCap(zone,x,y,z){
 if(zone==='bedroom')return 20.625+4.12;
 if(zone==='library')return -6.65;
 if(zone==='hall'){
   const alcove=Math.abs(x)>14.27&&Math.abs(x)<18.05&&[-7,0,7].some(row=>Math.abs(z-row)<2.34);
   if(!alcove)return 28.07;
   const floor=[...hallLevels].reverse().find(f=>f<=y+.45);
   return floor===undefined?16.305:Math.min(28.07,floor+3.39);
 }
 if(zone==='training'){
  if(x> -15.55)return 16.875+3.36;
  return 16.875+3.5+Math.sqrt(Math.max(0,9.70**2-(x+25.35)**2));
 }
 return Infinity;
}
// Parametric segment versus inflated solid; don’t cast recursive render rays per frame.
export function limitHorusCamera(focus,to,zone,zones,colliders,platforms=[],baseY=zones[zone]?.base??focus.y){
 const delta=[to.x-focus.x,to.y-focus.y,to.z-focus.z], a=[focus.x,focus.y,focus.z];
 let limit=1;
 const clamp=v=>Math.max(0,Math.min(1,v));
 const box=zones[zone]?.bounds;
 if(zone!=='dock'&&box){
  for(const [axis,min,max] of [[0,box[0]+.22,box[1]-.22],[2,box[2]+.22,box[3]-.22]]){
   if(delta[axis]>1e-6)limit=Math.min(limit,clamp((max-a[axis])/delta[axis]));
   if(delta[axis]<-1e-6)limit=Math.min(limit,clamp((min-a[axis])/delta[axis]));
  }
 }
 for(const c of colliders){
  const min=[c.minX-.14,c.minY-.13,c.minZ-.14],max=[c.maxX+.14,c.maxY+.13,c.maxZ+.14];
  if(a.every((x,i)=>x>min[i]&&x<max[i])) continue; // focus can fall in climbable/open actor volumes
  let enter=0,exit=limit;
  for(let i=0;i<3&&exit>=enter;i++){
   if(Math.abs(delta[i])<1e-7){if(a[i]<min[i]||a[i]>max[i])exit=-1;continue;}
   const l=(min[i]-a[i])/delta[i],r=(max[i]-a[i])/delta[i];
   enter=Math.max(enter,Math.min(l,r));exit=Math.min(exit,Math.max(l,r));
  }
  if(exit>=enter&&exit>=0)limit=Math.min(limit,Math.max(0,enter-.012));
 }
 for(let i=1;i<=14;i++){
  const t=i*limit/14, x=a[0]+t*delta[0], y=a[1]+t*delta[1], z=a[2]+t*delta[2];
  if(y>horusCeiling(zone,x,baseY,z,platforms)-.24){
    limit=t-limit/14;break;
  }
 }
 to.set(a[0]+delta[0]*limit,a[1]+delta[1]*limit,a[2]+delta[2]*limit);
 return limit;
}
