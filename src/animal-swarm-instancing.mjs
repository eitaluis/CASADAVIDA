// Actual Darter Dragonfly native wingbeat, baked into six pose samples and
// rendered with InstancedMesh: no per-insect skeleton update or extra textures.
// Runtime flock positions are scene-space; camera/HUD are never overlaid.
export function bakeDragonflyWingPhases(T,gltf,cloneRig,{phases=6}={}){
 const rig=cloneRig(gltf.scene),mixer=new T.AnimationMixer(rig),clip=gltf.animations.find(c=>/06_Flight_RealSpeed/.test(c.name))??gltf.animations[0];
 if(!clip)throw Error('Native dragonfly wing movement missing');
 const action=mixer.clipAction(clip);action.play();rig.updateMatrixWorld(true);
 const box=new T.Box3().setFromObject(rig),center=box.getCenter(new T.Vector3()),size=box.getSize(new T.Vector3()),max=Math.max(size.x,size.z,size.y);
 const mesh=[];rig.traverse(n=>{if(n.isMesh)mesh.push(n);});
 const p=new T.Vector3(),q=new T.Vector3(),out=[],trans=new T.Matrix4().makeRotationY(-Math.PI/2);
 for(let f=0;f<phases;f++){
  mixer.setTime((f+.22)*clip.duration/phases);rig.updateMatrixWorld(true);
  const one=[];
  for(const m of mesh){
   m.skeleton?.update();const geo=m.geometry.clone(),old=geo.getAttribute('position'),verts=new Float32Array(old.count*3);
   for(let i=0;i<old.count;i++){m.getVertexPosition(i,p);q.copy(p).applyMatrix4(m.matrixWorld).sub(center).multiplyScalar(1/max).applyMatrix4(trans);verts.set(q.toArray(),3*i);}
   geo.setAttribute('position',new T.BufferAttribute(verts,3));geo.deleteAttribute('skinIndex');geo.deleteAttribute('skinWeight');geo.deleteAttribute('tangent');geo.computeVertexNormals();geo.computeBoundingSphere();
   const material=m.material;one.push({geo,material});
  }
  out.push(one);
 }
 mixer.stopAllAction();return {phases:out,period:Math.max(1/38,Math.min(clip.duration,.12)),dispose(){for(const f of out)for(const x of f)x.geo.dispose();}};
}
export const SWARM_DESKTOP_COUNT=252,SWARM_MOBILE_COUNT=168,SWARM_INGRESS_SECONDS=1.65;
const smooth01=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x);};
export function dragonflyCorners(bounds,ground=0){
 const pad=3.8;
 return [[bounds.min.x-pad,bounds.min.z-pad],[bounds.max.x+pad,bounds.min.z-pad],[bounds.max.x+pad,bounds.max.z+pad],[bounds.min.x-pad,bounds.max.z+pad]].map(([x,z])=>({x,y:ground+5.2,z}));
}
export function createDragonflyFlock(T,baked,parent,{mobile=false,camera,bounds={min:{x:-48.05,z:-26},max:{x:-4.05,z:26}},ground=16.875}={}){
 const cap=mobile?SWARM_MOBILE_COUNT:SWARM_DESKTOP_COUNT,phaseCount=baked.phases.length,group=new T.Group();group.name='Four-corner dragonfly convergence · instanced native wingbeats';parent.add(group);
 const batch=baked.phases.map(f=>f.map(({geo,material})=>{const n=new T.InstancedMesh(geo,material,cap);n.count=0;n.frustumCulled=false;n.instanceMatrix.setUsage(T.DynamicDrawUsage);group.add(n);return n;}));
 const obj=new T.Object3D(),temp=new T.Vector3(),cam=new T.Vector3(),arrival=new T.Vector3(),begin=new T.Vector3(),control=new T.Vector3(),velocity=new T.Vector3(),frustum=new T.Frustum(),vp=new T.Matrix4(),sphere=new T.Sphere(new T.Vector3(),.55),counts=new Uint16Array(phaseCount);
 const corners=dragonflyCorners(bounds,ground),cornerCounts=[0,0,0,0];
 let nVisible=0,nActive=0,nCulled=0,nIngress=0,disposed=false,lastHeight=[0,0],lastBounds=null;
 function update(e,rise=1,retire=1){if(disposed)return;counts.fill(0);cornerCounts.fill(0);nVisible=nActive=nCulled=nIngress=0;camera?.getWorldPosition(cam);
  if(camera){camera.updateMatrixWorld();frustum.setFromProjectionMatrix(vp.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse));}
  const distance=e.position.distanceTo(cam),count=distance>31?Math.ceil(cap*.67):cap,age=e.age;
  let lo=Infinity,hi=-Infinity,minX=Infinity,maxX=-Infinity,minZ=Infinity,maxZ=-Infinity;
  for(let i=0;i<count;i++){
   const corner=i%4,seed=Math.floor(i/4),origin=corners[corner],delay=.02+(seed%13)*.025,period=SWARM_INGRESS_SECONDS+((seed*7%11)-5)*.045;
   const ingress=smooth01((age-delay)/period),orbit=e.phase==='orbit'?4.65:2.65,speed=orbit*(.72+(seed%10)*.065)*(i%2===0?1:-1),angle=age*speed+i*2.399963;
   if(age<delay)continue;
   const rr=.72+1.30*((seed*7%29)/28)+.42*Math.sin(i*1.27+age*4.2);
   const alt=.45+1.08*Math.sin(age*3.7+i*1.8)+.38*Math.sin(age*7.8+i);
   arrival.copy(e.position).add(temp.set(Math.sin(angle)*rr,alt,Math.cos(angle)*rr));
   if(ingress<1){
    nIngress++;cornerCounts[corner]++;const lane=((seed*11%23)/22-.5)*3.4;
    begin.set(origin.x+lane,origin.y+(seed%7)*.35,origin.z-lane*.70);
    // Bow each stream upward and inward on a distinct curved trajectory.
    control.copy(begin).lerp(arrival,.43);control.y+=1.8+(seed%6)*.28;control.x+=(corner===0||corner===3?1:-1)*1.1;control.z+=(corner<2?1:-1)*1.3;
    const u=ingress,v=1-u;obj.position.copy(begin).multiplyScalar(v*v).addScaledVector(control,2*u*v).addScaledVector(arrival,u*u);
    velocity.copy(control).sub(begin).multiplyScalar(2*v).addScaledVector(temp.copy(arrival).sub(control),2*u);
    obj.rotation.set(-.10+velocity.y/Math.max(5,velocity.length())*.35,Math.atan2(velocity.x,velocity.z),.30*Math.sin(age*6+i));
   }else{obj.position.copy(arrival);obj.rotation.set(.13*Math.sin(age*5.1+i),angle+(i%2===0?Math.PI/2:-Math.PI/2),.44*Math.sin(angle+i));}
   const size=(.18+.21*((seed*11%19)/18))*retire*Math.min(1,.45+age*5);obj.scale.setScalar(size);nActive++;
   lo=Math.min(lo,obj.position.y);hi=Math.max(hi,obj.position.y);minX=Math.min(minX,obj.position.x);maxX=Math.max(maxX,obj.position.x);minZ=Math.min(minZ,obj.position.z);maxZ=Math.max(maxZ,obj.position.z);
   // Instance culling is independent from gameplay; no invisible skeletons or per-insect draws.
   sphere.center.copy(obj.position);sphere.radius=Math.max(.40,size);
   if(camera&&!frustum.intersectsSphere(sphere)){nCulled++;continue;}
   obj.updateMatrix();const phase=Math.floor((age/(baked.period||.04)*phaseCount+i*1.71)%phaseCount),j=counts[phase]++;
   for(const b of batch[phase])b.setMatrixAt(j,obj.matrix);nVisible++;
  }
  for(let f=0;f<phaseCount;f++)for(const b of batch[f]){b.count=counts[f];b.instanceMatrix.needsUpdate=true;}
  lastHeight=[lo,hi];lastBounds={minX,maxX,minZ,maxZ};
 }
 return {group,cap,update,inspect:()=>({visible:nVisible,active:nActive,culled:nCulled,capacity:cap,instanced:true,drawBatches:batch.flat().length,minY:lastHeight[0],maxY:lastHeight[1],ingress:nIngress,cornerCounts:cornerCounts.slice(),corners,lastBounds}),dispose(){if(disposed)return;disposed=true;group.removeFromParent();for(const b of batch.flat())b.dispose?.();}};
}
