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
export function createDragonflyFlock(T,baked,parent,{mobile=false,camera}={}){
 const cap=mobile?54:84,phaseCount=baked.phases.length,group=new T.Group();group.name='Native wing poses · instanced airborne swarm';parent.add(group);
 const batch=baked.phases.map(f=>f.map(({geo,material})=>{const n=new T.InstancedMesh(geo,material,cap);n.count=0;n.frustumCulled=false;n.instanceMatrix.setUsage(T.DynamicDrawUsage);group.add(n);return n;}));
 const obj=new T.Object3D(),temp=new T.Vector3(),dist=new T.Vector3(),cam=new T.Vector3(),counts=new Uint16Array(phaseCount);
 let nVisible=0,disposed=false,lastHeight=[0,0];
 function update(e,rise=1,retire=1){if(disposed)return;counts.fill(0);nVisible=0;camera?.getWorldPosition(cam);
  const distance=e.position.distanceTo(cam),count=distance>31?Math.ceil(cap*.67):cap,age=e.age;
  let lo=Infinity,hi=-Infinity;
  for(let i=0;i<count;i++){
   const orbit=e.phase==='orbit'?4.65:2.65,speed=orbit*(.74+(i%8)*.083)*(i%2===0?1:-1),angle=age*speed+i*2.399963;
   const rr=(.63+.62*((i*7%17)/16)+.28*Math.sin(i*1.27+age*4.2))*rise;
   const alt=(.26+.67*Math.sin(age*3.7+i*1.8)+.25*Math.sin(age*7.8+i))*rise-(1-rise)*.42;
   obj.position.copy(e.position).add(temp.set(Math.sin(angle)*rr,alt,Math.cos(angle)*rr));
   obj.rotation.set(.13*Math.sin(age*5.1+i),angle+(i%2===0?Math.PI/2:-Math.PI/2),.44*Math.sin(angle+i));
   const size=(.18+.22*((i*11%19)/18))*retire;obj.scale.setScalar(size);obj.updateMatrix();
   const phase=Math.floor((age/(baked.period||.04)*phaseCount+i*1.71)%phaseCount),j=counts[phase]++;
   for(const b of batch[phase])b.setMatrixAt(j,obj.matrix);nVisible++;lo=Math.min(lo,obj.position.y);hi=Math.max(hi,obj.position.y);
  }
  for(let f=0;f<phaseCount;f++)for(const b of batch[f]){b.count=counts[f];b.instanceMatrix.needsUpdate=true;}
  lastHeight=[lo,hi];
 }
 return {group,cap,update,inspect:()=>({visible:nVisible,capacity:cap,instanced:true,drawBatches:batch.flat().length,minY:lastHeight[0],maxY:lastHeight[1]}),dispose(){if(disposed)return;disposed=true;group.removeFromParent();for(const b of batch.flat())b.dispose?.();}};
}
