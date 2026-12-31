// Sword Slash Arc by vinish.dev (CC BY 4.0); original frames/alpha/color.
// Each trail is aligned to sampled real hilt-to-tip and blade sweep. Pure VFX.
export function createKhopeshSlashTrail(T,{root,loader=new T.TextureLoader()}){
 let tex=null,loading=null,clock=0;
 const active=new Map(),fading=new Set(),audit=[];
 const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
 function prepare(){return loading??=loader.loadAsync(new URL('../assets/vfx/khopesh-trail/sword-slash-arc.webp',import.meta.url).href).then(t=>{tex=t;t.colorSpace=T.SRGBColorSpace;t.generateMipmaps=false;t.minFilter=t.magFilter=T.LinearFilter;t.wrapS=t.wrapT=T.ClampToEdgeWrapping;return true;});}
 function frame(q,f){f=clamp(f,0,63);const x=f%8,y=Math.floor(f/8),u=(x+.004)/8,v=(x+.996)/8,t=1-(y+.004)/8,b=1-(y+.996)/8,uv=q.mesh.geometry.attributes.uv;uv.setXY(0,u,t);uv.setXY(1,v,t);uv.setXY(2,u,b);uv.setXY(3,v,b);uv.needsUpdate=true;q.frame=f;}
 function stop(q){if(!q)return;active.delete(q.id);fading.add(q);}
 function create(id,mark,hilt,tip,avatar){const mesh=new T.Mesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({map:tex,transparent:true,depthWrite:false,side:T.DoubleSide,opacity:.9,toneMapped:false,blending:T.NormalBlending}));mesh.frustumCulled=false;mesh.renderOrder=9;mesh.name='Khopesh · Vinish Sword Slash Arc C';root.add(mesh);const q={id,mark,mesh,age:0,frame:0,tip:tip.clone(),hilt:hilt.clone(),avatar,span:0};active.set(id,q);return q;}
 function pose(q,hilt,tip){
  const radius=tip.clone().sub(hilt),length=radius.length();if(length<.04)return;
  const x=radius.normalize(),travel=tip.clone().sub(q.tip);travel.addScaledVector(x,-travel.dot(x));if(travel.lengthSq()<.000001){travel.set(0,1,0).addScaledVector(x,-x.y);if(travel.lengthSq()<.001)travel.set(0,0,1).addScaledVector(x,-x.z);}
  const y=travel.normalize(),z=new T.Vector3().crossVectors(x,y).normalize();y.crossVectors(z,x).normalize();
  const rot=new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(x,y,z));
  if(q.span>0)q.mesh.quaternion.slerp(rot,.60);else q.mesh.quaternion.copy(rot);
  q.mesh.position.copy(hilt);q.mesh.scale.setScalar(length*3.12);q.tip.copy(tip);q.hilt.copy(hilt);q.span=length;
 }
 function step(id,{hilt,tip,cast,visible,avatar,dt}){
  if(!tex)return;const prev=active.get(id);
  if(!cast?.sword||!visible||!hilt||!tip){stop(prev);return;}
  const windows=cast.marks.map((m,i)=>({i,m,pre:Math.min(.155,i?Math.max(.065,(m-cast.marks[i-1])*.4):.155)}));
  const now=cast.age;const match=windows.find(w=>now>=w.m-w.pre&&now<=w.m+.115);
  if(!match){stop(prev);return;}
  const key=cast.clip+':'+match.i+':'+Math.round((clock-now)*20);
  // Clock quantization is not the identity: marker index and cast object are.
  let q=prev;if(!q||q.cast!==cast||q.index!==match.i){stop(prev);q=create(id,key,hilt,tip,avatar);q.cast=cast;q.index=match.i;audit.push({id,clip:cast.clip,strike:match.i,avatar,origin:hilt.toArray(),tip:tip.toArray()});if(audit.length>40)audit.shift();}
  const phase=clamp((now-(match.m-match.pre))/(match.pre+.115),0,1);
  pose(q,hilt,tip);q.age=phase*.38;frame(q,Math.floor(phase*39));q.mesh.material.opacity=.92;
 }
 function update(dt){clock+=dt;for(const q of fading){q.age+=dt;const p=clamp(q.age/.52,0,1);frame(q,Math.max(q.frame,Math.floor(p*60)));q.mesh.material.opacity=.88*(1-p);if(p>=1){q.mesh.removeFromParent();q.mesh.geometry.dispose();q.mesh.material.dispose();fading.delete(q);}}}
 function clear(){for(const q of [...active.values(),...fading]){q.mesh.removeFromParent();q.mesh.geometry.dispose();q.mesh.material.dispose();}active.clear();fading.clear();audit.length=0;}
 return {prepare,step,update,clear,inspect:()=>({active:[...active.values(),...fading].map(q=>({id:q.id,frame:q.frame,position:q.mesh.position.toArray(),bladeLength:q.span,avatar:q.avatar,opacity:q.mesh.material.opacity})),audit:[...audit]}),dispose(){clear();tex?.dispose();}};
}
