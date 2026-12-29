import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
// Conservative, engine-local static visibility foundation for Casa da Vida.
// Never receives dynamic actors, combat effects, collision authority or DOM.
// Occlusion is only against explicitly supplied opaque convex boxes, not a
// world AABB guessed from arbitrary geometry. Fail open on uncertain cases.
const EPS=1e-8;
function corners(box){const out=[];for(const x of [box.min.x,box.max.x])for(const y of [box.min.y,box.max.y])for(const z of [box.min.z,box.max.z])out.push([x,y,z]);return out;}
const intersects=(a,b)=>a.min.x<=b.max.x&&a.max.x>=b.min.x&&a.min.y<=b.max.y&&a.max.y>=b.min.y&&a.min.z<=b.max.z&&a.max.z>=b.min.z;
// t is normalized to the segment from eye to object corner. A fully
// contained occluding box must be entered and left strictly before p.
export function segmentBlockedByBox(eye,p,box){
 let lo=0,hi=1;for(let i=0;i<3;i++){
  const axis=['x','y','z'][i],a=eye[axis],delta=p[i]-a,min=box.min[axis],max=box.max[axis];
  if(Math.abs(delta)<EPS){if(a<min||a>max)return false;continue;}
  let t0=(min-a)/delta,t1=(max-a)/delta;if(t0>t1)[t0,t1]=[t1,t0];
  lo=Math.max(lo,t0);hi=Math.min(hi,t1);if(hi<=lo)return false;
 }
 return lo>1e-5&&hi<1-1e-5;
}
export function fullyOccluded(eye,box,occluders,pointList=corners(box)){
 for(const o of occluders){
  if(o.containsPoint(eye)||intersects(o,box))continue;
  if(pointList.every(p=>segmentBlockedByBox(eye,p,o)))return true;
 }
 return false;
}
export function extrapolateShadowBounds(T,box,direction,minFloor){
 // Directional light only; full downward volume encloses potential shadow
 // hits on elevated geometry and floor beneath the caster. We do not infer
 // point/spot or near-horizontal shadows. Keep on failure.
 if(!direction||![direction.x,direction.y,direction.z,minFloor].every(Number.isFinite)||direction.y>-.12)return null;
 const out=box.clone();for(const p of corners(box)){
  const t=Math.max(0,(minFloor-p[1])/direction.y);
  out.expandByPoint(new T.Vector3(p[0]+direction.x*t,p[1]+direction.y*t,p[2]+direction.z*t));
 }
 return out.expandByScalar(.15);
}
// LOD thresholds use distance to near side of conservative historical bounds.
// Projected sagitta delta keeps radial silhouette changes subpixel on the
// common reference viewport, irrespective of device's devicePixelRatio.
export function radialLodLevel({distance,current=0,radius=1,fov=60,levels=[20,12,8],thresholds=[42,75],referenceHeight=900,errorLimit=.8,hysteresis=6}){
 if(!Number.isFinite(distance)||distance<=0||!Number.isFinite(radius))return 0;
 const budget=level=>level===0||radius*Math.abs(Math.cos(Math.PI/levels[0])-Math.cos(Math.PI/levels[level]))*referenceHeight/(2*Math.tan(fov*Math.PI/360)*distance)<=errorLimit;
 let next= Math.max(0,Math.min(levels.length-1,current));
 while(next>0&&(distance<thresholds[next-1]-hysteresis||!budget(next)))next--;
 while(next+1<levels.length&&distance>thresholds[next]+hysteresis&&budget(next+1))next++;
 return next;
}
export function createStaticArenaVisibility(T,{root,occluders=[],exclude=[],lodSpecs=new Map(),geometries=new Set(),floorY=0,cellSize=18}={}){
 root.updateMatrixWorld(true);
 const skip=new Set(exclude),boundsByMesh=new Map(),original=[...root.children].filter(o=>o.isMesh&&!skip.has(o));
 const eligible=[];let sourceMeshes=original.length,batchedInstances=0,batchedDrawsSaved=0;
 const vector=new T.Vector3();
 // Static meshes are direct children of root by the arena builder. World
 // bounds are calculated before batching and never reconstructed per frame.
 function boundsFor(m){if(boundsByMesh.has(m))return boundsByMesh.get(m);let b;if(m.isInstancedMesh){m.computeBoundingBox();b=m.boundingBox.clone().applyMatrix4(m.matrixWorld);}else{if(!m.geometry.boundingBox)m.geometry.computeBoundingBox();b=m.geometry.boundingBox.clone().applyMatrix4(m.matrixWorld);}boundsByMesh.set(m,b);return b;}
 function keyFor(m,b){
  const size=b.getSize(vector),p=b.getCenter(new T.Vector3());
  if(size.x>cellSize*1.3||size.z>cellSize*1.3||m.userData.visibilityOccluder)return 'single:'+m.id;
  return Math.floor(p.x/cellSize)+':'+Math.floor(p.z/cellSize);
 }
 const bucket=new Map();for(const m of original){if(m.visible===false||Array.isArray(m.material)||m.material.transparent||m.isSkinnedMesh)continue;const b=boundsFor(m),key=keyFor(m,b);if(!bucket.has(key))bucket.set(key,[]);bucket.get(key).push(m);}
 const clusters=[];
 for(const [key,meshes] of bucket){
  const b=new T.Box3(),group=new T.Group();group.name='Arena cluster '+key;group.userData.arenaCluster=true;root.add(group);
  const batches=new Map(),owned=[],hasOccluder=meshes.some(m=>m.userData.visibilityOccluder);
  for(const m of meshes){
   b.union(boundsFor(m));const spec=lodSpecs.get(m);const id=m.geometry.uuid+'|'+m.material.uuid+'|'+m.castShadow+'|'+m.receiveShadow+'|'+(spec?.key??'');
   if(!m.isInstancedMesh&&!m.userData.visibilityOccluder){if(!batches.has(id))batches.set(id,[]);batches.get(id).push(m);}else owned.push(m);
  }
  for(const list of batches.values()){
   if(list.length<2){owned.push(...list);continue;}
   const initial=list[0],batch=new T.InstancedMesh(initial.geometry,initial.material,list.length);
   batch.name=initial.name+' (instâncias '+list.length+')';batch.castShadow=initial.castShadow;batch.receiveShadow=initial.receiveShadow;batch.frustumCulled=true;
   for(let i=0;i<list.length;i++){list[i].updateMatrix();batch.setMatrixAt(i,list[i].matrix);root.remove(list[i]);}
   batch.computeBoundingBox();batch.computeBoundingSphere();
   // By construction key is the original geometry + identical radial spec.
   // All batch instances may share a LOD safely with the most conservative
   // (closest/largest) projected radius across the whole batch.
   const spec=lodSpecs.get(initial);if(spec){lodSpecs.set(batch,{...spec,radius:Math.max(...list.map(m=>lodSpecs.get(m).radius))});}
   owned.push(batch);batchedInstances+=list.length;batchedDrawsSaved+=list.length-1;
  }
  // Collapse remaining static decorations with the same exact material
  // and shadow flags. Keep active radial LODs and explicit occluders separate.
  // World-space bounds, collisions, and original transforms are unchanged.
  const staticByMat=new Map();
  for(const m of owned){if(m.isInstancedMesh||m.userData.visibilityOccluder||lodSpecs.has(m)||m.isSkinnedMesh)continue;
   const geometry=m.geometry;
   // BufferGeometryUtils requires matching index presence and attribute layouts.
   // Separate otherwise incompatible geometry before combining, rather than
   // triggering a warning and falling back for a whole group.
   const attributes=Object.keys(geometry.attributes).sort().map(n=>{const a=geometry.attributes[n];return [n,a.itemSize,a.normalized,a.array?.constructor?.name,a.isInterleavedBufferAttribute??false].join(':');}).join(',');
   if(Object.keys(geometry.morphAttributes).length)continue;
   const key=[m.material.uuid,m.castShadow,m.receiveShadow,Boolean(geometry.index),attributes,geometry.morphTargetsRelative].join('|');if(!staticByMat.has(key))staticByMat.set(key,[]);staticByMat.get(key).push(m);}
  for(const list of staticByMat.values()){
   if(list.length<2)continue;
   const first=list[0],copies=list.map(m=>{m.updateMatrix();return m.geometry.clone().applyMatrix4(m.matrix);});
   let merged=null;try{merged=mergeGeometries(copies,false);}catch{}finally{copies.forEach(g=>g.dispose());}
   if(!merged)continue;
   merged.computeBoundingBox();merged.computeBoundingSphere();geometries.add(merged);
   const mesh=new T.Mesh(merged,first.material);mesh.name='Arena decoration batch';mesh.castShadow=first.castShadow;mesh.receiveShadow=first.receiveShadow;
   for(const m of list){root.remove(m);const index=owned.indexOf(m);if(index>=0)owned.splice(index,1);}owned.push(mesh);
   batchedDrawsSaved+=list.length-1;batchedInstances+=list.length;
  }
  for(const m of owned){group.add(m);m.frustumCulled=true;const spec=lodSpecs.get(m);if(spec){const bb=m.isInstancedMesh?(m.boundingBox??m.computeBoundingBox()??m.boundingBox)?.clone():boundsFor(m).clone();if(m.isInstancedMesh&&bb)bb.applyMatrix4(root.matrixWorld);eligible.push({mesh:m,spec,box:bb??b.clone(),level:0});}}
  group.updateMatrixWorld(true);b.expandByScalar(.12);
  clusters.push({group,bounds:b,points:corners(b),hasOccluder,casts:owned.some(m=>m.castShadow),shadowBounds:null,shadowPoints:null,objects:owned.length});
 }
 const occluderBoxes=occluders.map(o=>o.clone().expandByScalar(-.10)).filter(b=>!b.isEmpty());
 const frustum=new T.Frustum(),projection=new T.Matrix4(),eye=new T.Vector3(),forward=new T.Vector3();
 const occluderPoints=occluderBoxes.map(corners);let lastDirection=null,shadowSafe=false,lastStats={};
 function syncShadows(direction){const signature=direction?[direction.x,direction.y,direction.z].join(','):'unknown';if(signature===lastDirection)return;lastDirection=signature;shadowSafe=Boolean(direction&&direction.y<=-.12);
  for(const c of clusters){c.shadowBounds=c.casts&&shadowSafe?extrapolateShadowBounds(T,c.bounds,direction,floorY-2):null;c.shadowPoints=c.shadowBounds?corners(c.shadowBounds):null;}
 }
 function update(camera,{lightDirection=null,extraDynamicLights=false,enableFrustum=true,enableOcclusion=true,enableLOD=true}={}){
  camera.updateMatrixWorld(true);camera.getWorldPosition(eye);camera.getWorldDirection(forward);projection.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse);frustum.setFromProjectionMatrix(projection);
  syncShadows(extraDynamicLights?null:lightDirection);
  // A solid box crossing the camera near plane may render clipped. It
  // cannot safely hide anything; require all 8 corners beyond near.
  const validOccluders=occluderBoxes.filter((box,i)=>occluderPoints[i].every(p=>
   (p[0]-eye.x)*forward.x+(p[1]-eye.y)*forward.y+(p[2]-eye.z)*forward.z>camera.near+.10
  ));
  let frustumHidden=0,occlusionHidden=0,shadowKept=0,visibleMeshes=0;
  for(const c of clusters){
   let reason='';const visibleFrustum=frustum.intersectsBox(c.bounds);
   if(enableFrustum&&!visibleFrustum)reason='frustum';
   else if(enableOcclusion&&visibleFrustum&&!c.hasOccluder&&fullyOccluded(eye,c.bounds,validOccluders,c.points))reason='occlusion';
   if(reason&&c.casts){
    // Shadow could be on visible geometry, or direction may be unknown.
    // Such clusters remain in scene; Three.js still does per-mesh frustum.
    if(!c.shadowBounds||(frustum.intersectsBox(c.shadowBounds)&&!fullyOccluded(eye,c.shadowBounds,validOccluders,c.shadowPoints))){reason='';shadowKept++;}
   }
   c.group.visible=!reason;
   if(reason==='frustum')frustumHidden++;else if(reason==='occlusion')occlusionHidden++;else visibleMeshes+=c.objects;
  }
  const lodCounts=[0,0,0];let lodSwitches=0;
  for(const e of eligible){
   const distance=e.box.distanceToPoint(eye);
   const next=enableLOD?radialLodLevel({distance,current:e.level,radius:e.spec.radius,fov:camera.fov,levels:e.spec.segments,thresholds:e.spec.thresholds}):0;
   if(next!==e.level){e.level=next;e.mesh.geometry=e.spec.variants[next];if(e.mesh.isInstancedMesh){e.mesh.computeBoundingBox();e.mesh.computeBoundingSphere();}lodSwitches++;}
   lodCounts[next]++;
  }
  lastStats={sourceMeshes,renderMeshes:clusters.reduce((sum,c)=>sum+c.objects,0),clusters:clusters.length,frustumHidden,occlusionHidden,shadowKept,visibleMeshes,lodCounts,lodSwitches,batchedInstances,batchedDrawsSaved,occluders:occluderBoxes.length,validOccluders:validOccluders.length};
  return {...lastStats};
 }
 function showAll(){for(const c of clusters)c.group.visible=true;for(const e of eligible){e.level=0;e.mesh.geometry=e.spec.variants[0];if(e.mesh.isInstancedMesh){e.mesh.computeBoundingBox();e.mesh.computeBoundingSphere();}}}
 return {update,showAll,get stats(){return {...lastStats};},clusters,eligible};
}
