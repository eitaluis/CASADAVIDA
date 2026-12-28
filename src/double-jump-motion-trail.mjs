// Original, tightly bounded temporal motion blur for the second jump.
// No effect composer, new geometry, textures or fullscreen shader passes.
// Each afterimage reuses LOD1's mesh and a tiny frozen bone palette; never
// evaluates another animation mixer and never affects hitboxes or transforms.
export function createDoubleJumpMotionTrail(T,{scene,source,mobile=false,enabled=true}){
 const budget=mobile?1:2,lifetime=mobile?.090:.105,interval=mobile?.052:.036;
 const maps=Array.isArray(source.material)?source.material: [source.material];
 const materialBase=maps[0];
 const slots=Array.from({length:budget},()=>{
  const bones=source.skeleton.bones.map(()=>{const b=new T.Bone();b.matrixAutoUpdate=false;return b;});
  const skeleton=new T.Skeleton(bones,source.skeleton.boneInverses);
  const material=new T.MeshBasicMaterial({name:'Second jump · temporal blur',map:materialBase?.map??null,color:0xc0c8cb,transparent:true,opacity:0,depthWrite:false,depthTest:true,side:T.FrontSide});
  const mesh=new T.SkinnedMesh(source.geometry,material);
  mesh.name='Second jump · previous silhouette';
  mesh.matrixAutoUpdate=false;mesh.bindMode='attached';mesh.bind(skeleton,source.bindMatrix);
  mesh.castShadow=false;mesh.receiveShadow=false;mesh.frustumCulled=false;mesh.visible=false;mesh.renderOrder=1;
  scene.add(mesh);
  return {mesh,material,bones,age:Infinity};
 });
 let since=interval,cursor=0,captures=0;
 function hide(slot){slot.mesh.visible=false;slot.age=Infinity;slot.material.opacity=0;}
 function clear(){for(const slot of slots)hide(slot);since=interval;cursor=0;}
 function sample(slot){
  source.updateWorldMatrix(true,true);
  slot.mesh.matrix.copy(source.matrixWorld);
  slot.mesh.updateMatrixWorld(true);
  for(let i=0;i<slot.bones.length;i++)slot.bones[i].matrixWorld.copy(source.skeleton.bones[i].matrixWorld);
  slot.age=0;captures++;
 }
 function update(dt,{active=false}={}){
  if(!active||!enabled){clear();return;}
  if(dt<=0)return;
  since+=dt;
  for(const slot of slots){slot.age+=dt;if(slot.age>=lifetime)hide(slot);}
  if(since>=interval){
   since%=interval;sample(slots[cursor]);cursor=(cursor+1)%budget;
  }
  for(const slot of slots){
   if(!Number.isFinite(slot.age)||slot.age>=lifetime){hide(slot);continue;}
   // New silhouette is occluded by the opaque current body; only slight soft
   // temporal separation remains as it rotates away, then fades rapidly.
   slot.material.opacity=(mobile?.095:.12)*(1-slot.age/lifetime)**1.25;
   slot.mesh.visible=slot.material.opacity>.009;
  }
 }
 return {update,clear,dispose(){clear();for(const slot of slots){slot.mesh.removeFromParent();slot.material.dispose();slot.mesh.skeleton.dispose();}},inspect:()=>({budget,captures,visible:slots.filter(s=>s.mesh.visible).length,opacity:slots.map(s=>s.material.opacity),triangles:source.geometry.index?.count/3??source.geometry.attributes.position.count/3})};
}
