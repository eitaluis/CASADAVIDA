// A fitted palm and five independently skinned fingers for the Tripo mage.
// Legacy mesh digits had zero finger weights; removing only their rigid
// distal triangles preserves the approved torso, skin atlas, cuff and rig.
export const GRIP_PALM=Object.freeze([0,.072,-.041]);
export const WAX_FIST=Object.freeze([0,.078,-.045]);
export const WAX_RADIUS=.032;
const HADI_GESTURE_STYLE='B';
const HAND_GEOMETRIES=new Map();let skinMaterial=null;
const DIGITS=[
 {name:'index',x:-.026,y:.062,z:.002,l:[.034,.029,.026],r:.0094},
 {name:'middle',x:-.009,y:.067,z:.001,l:[.036,.031,.028],r:.0102},
 {name:'ring',x:.010,y:.065,z:.001,l:[.034,.029,.026],r:.0097},
 {name:'pinky',x:.027,y:.057,z:.001,l:[.030,.024,.022],r:.0085},
 {name:'thumb',x:-.026,y:.031,z:.006,l:[.026,.023,.020],r:.012}
];
function handBoneIndex(mesh,side){return mesh.skeleton.bones.findIndex(x=>x.name==='hand_'+side);}
export function removeRigidHandTriangles(T,model){
 model.updateWorldMatrix(true,true);
 model.traverse(mesh=>{
  if(!mesh.isSkinnedMesh)return;const g=mesh.geometry.clone(),ids=g.getAttribute('skinIndex'),w=g.getAttribute('skinWeight'),p=g.getAttribute('position'),idx=g.getIndex();if(!idx)return;
  const cutAt=-.020,mask=new Int8Array(p.count),dist={},v=new T.Vector3();
  for(const [side,marker] of [['r',1],['l',-1]]){
   const hand=handBoneIndex(mesh,side),inv=mesh.skeleton.boneInverses[hand],dv=new Float64Array(p.count);dist[marker]=dv;
   for(let i=0;i<p.count;i++){
    const weight=(ids.getX(i)===hand?w.getX(i):0)+(ids.getY(i)===hand?w.getY(i):0)+(ids.getZ(i)===hand?w.getZ(i):0)+(ids.getW(i)===hand?w.getW(i):0);
    v.fromBufferAttribute(p,i).applyMatrix4(mesh.bindMatrix).applyMatrix4(inv);dv[i]=v.y-cutAt;
    if(weight>.10&&v.y>cutAt&&v.y<.25&&Math.abs(v.x)<.115&&Math.abs(v.z)<.12)mask[i]=marker;
   }
  }
  // Clip the actual original sleeve triangles at a clean plane. The old
  // distal hand was one rigid lump. Preserve the upstream triangles, UVs
  // and skin weights, interpolating only at the narrow wrist seam.
  const attrs=Object.fromEntries(Object.entries(g.attributes).map(([n,a])=>[n,Array.from(a.array)])),keep=[],edges=new Map(),lines={1:[],[-1]:[]};
  function vertex(u,v,t){
   const id=attrs.position.length/3;
   for(const name of ['position','normal','uv']){
    const a=g.getAttribute(name);for(let k=0;k<a.itemSize;k++)attrs[name].push(a.array[u*a.itemSize+k]*(1-t)+a.array[v*a.itemSize+k]*t);
   }
   const ws=new Map();for(const [i,f] of [[u,1-t],[v,t]])for(let k=0;k<4;k++){const j=ids.array[i*4+k];ws.set(j,(ws.get(j)??0)+w.array[i*4+k]*f);}
   const list=[...ws].sort((a,b)=>b[1]-a[1]).slice(0,4),total=list.reduce((s,x)=>s+x[1],0)||1;
   for(let k=0;k<4;k++){attrs.skinIndex.push(list[k]?.[0]??0);attrs.skinWeight.push((list[k]?.[1]??0)/total);}return id;
  }
  function intersection(u,v,side){
   const k=side+':'+Math.min(u,v)+':'+Math.max(u,v);if(edges.has(k))return edges.get(k);
   const d1=dist[side][u],d2=dist[side][v],t=Math.max(0,Math.min(1,d1/(d1-d2)||.5)),id=vertex(u,v,t);edges.set(k,id);return id;
  }
  for(let i=0;i<idx.count;i+=3){
   const tri=[idx.getX(i),idx.getX(i+1),idx.getX(i+2)],side=tri.map(i=>mask[i]).find(Boolean);
   if(!side){keep.push(...tri);continue;}
   const polygon=[],line=[];
   for(let k=0;k<3;k++){
    const a=tri[k],b=tri[(k+1)%3],A=mask[a]!==side,B=mask[b]!==side;
    if(A)polygon.push(a);if(A!==B){const v=intersection(a,b,side);polygon.push(v);line.push(v);}
   }
   for(let k=1;k+1<polygon.length;k++)keep.push(polygon[0],polygon[k],polygon[k+1]);
   if(line.length===2)lines[side].push(line);
  }
  // The cloth lining uses the source's actual cap boundary and source
  // weights. It is planar and remains behind the slender skin wrist.
  for(const [side,marker] of [['r',1],['l',-1]]){
   const hand=handBoneIndex(mesh,side),bind=mesh.bindMatrixInverse.clone().multiply(mesh.skeleton.boneInverses[hand].clone().invert()),center=new T.Vector3(0,cutAt-.012,0).applyMatrix4(bind),norm=new T.Vector3(0,1,0).transformDirection(bind);
   const append=(source=null)=>{
    const id=attrs.position.length/3;
    if(source==null){attrs.position.push(...center.toArray());attrs.skinIndex.push(hand,0,0,0);attrs.skinWeight.push(1,0,0,0);}
    else{attrs.position.push(...attrs.position.slice(source*3,source*3+3));attrs.skinIndex.push(...attrs.skinIndex.slice(source*4,source*4+4));attrs.skinWeight.push(...attrs.skinWeight.slice(source*4,source*4+4));}
    attrs.normal.push(...norm.toArray());attrs.uv.push(.96084255,.6917935);return id;
   };
   const c=append(),dups=new Map(),dup=i=>{if(!dups.has(i))dups.set(i,append(i));return dups.get(i);};
   for(const [u,v] of lines[marker]){
    const A=new T.Vector3().fromArray(attrs.position,u*3).sub(center),B=new T.Vector3().fromArray(attrs.position,v*3).sub(center),U=dup(u),V=dup(v);
    if(A.cross(B).dot(norm)>0)keep.push(c,U,V);else keep.push(c,V,U);
   }
  }
  for(const [name,arr] of Object.entries(attrs)){const a=g.getAttribute(name);g.setAttribute(name,new T.BufferAttribute(new a.array.constructor(arr),a.itemSize,a.normalized));}
  g.setIndex(keep);mesh.geometry=g;
 });
}
export function createArticulatedHands(T,actor){
 const material=skinMaterial??=new T.MeshStandardMaterial({name:'Fitted mage skin',color:new T.Color().setRGB(169/255,116/255,82/255,T.SRGBColorSpace),roughness:.82,metalness:0});
 const rig={};
 for(const side of ['r','l']){
  const sign=side==='r'?1:-1,wrist=actor.model.getObjectByName('hand_'+side),positions=[],normals=[],joints=[],weights=[],indices=[],bones=[],fingers=[];
  if(!wrist)continue;
  const root=new T.Bone();root.name='FittedPalm_'+side;bones.push(root);
  const add=(p,n,id,w1=1,id2=0)=>{positions.push(...p);normals.push(...n);joints.push(id,id2,0,0);weights.push(w1,1-w1,0,0);return positions.length/3-1;};
  // Smooth oval palm, wider across knuckles, tapering into the original wrist.
  const sections=[[-.035,.018,.019],[-.018,.021,.021],[.003,.022,.022],[.021,.029,.020],[.043,.034,.020],[.062,.035,.017],[.071,.029,.013],[.074,.019,.010]];
  const N=16;
  let prev=[];
  for(const [y,rx,rz] of sections){const row=[];for(let k=0;k<N;k++){const a=k/N*Math.PI*2,x=Math.cos(a),z=Math.sin(a);row.push(add([x*rx,y,z*rz],[x,0,z],0));}if(prev.length)for(let i=0;i<N;i++){const j=(i+1)%N;indices.push(prev[i],row[i],row[j],prev[i],row[j],prev[j]);}prev=row;}
  for(const d of DIGITS){
   // Neutral finger joint chain. All new skin vertices now have true bone
   // weights; the model is no longer one rigid sculpted hand.
   const x=d.x*sign,bs=[],ids=[],rest=[];
   for(let k=0;k<3;k++){const b=new T.Bone();b.name='Fitted_'+d.name+'_'+k+'_'+side;b.position.set(k===0?x:0,k===0?d.y:d.l[k-1],k===0?-d.z:0);(k===0?root:bs[k-1]).add(b);ids.push(bones.length);bones.push(b);bs.push(b);rest.push(b.quaternion.clone());}
   const len=d.l.reduce((s,v)=>s+v,0),ends=[0,d.l[0],d.l[0]+d.l[1],len];
   const radii=d.name==='thumb'?[1.03,1,.86,.72]:[1.04,1,.84,.72];
   let old=[];
   // Several support rings per joint; adjacent skin influences avoid visible
   // mechanical seams when the fingers bend substantially.
   const samples=[0,.008,d.l[0]-.005,d.l[0]+.004,ends[2]-.005,ends[2]+.004,len-.009,len-.004,len-.001,len];
   for(let ri=0;ri<samples.length;ri++){
    const y=samples[ri],k=y<ends[1]?0:y<ends[2]?1:2;
    const blend=k<2?Math.max(0,Math.min(.5,(y-(ends[k+1]-.007))/.014)):0;
    const prevBlend=k>0?Math.max(0,Math.min(.5,((ends[k]+.007)-y)/.014)):0;
    const secondary=blend>0?k+1:k>0?k-1:0,weight=1-Math.max(blend,prevBlend);
    const r=d.r*(ri===samples.length-1?.09:ri===samples.length-2?.31:ri===samples.length-3?.72:ri===samples.length-4?.91:radii[k]);const row=[];
    for(let i=0;i<N;i++){const a=i/N*Math.PI*2,c=Math.cos(a),s=Math.sin(a);row.push(add([x+c*r,d.y+y,d.z+s*r],[c,ri===samples.length-1?.9:0,s],ids[k],weight,ids[secondary]));}
    if(old.length)for(let i=0;i<N;i++){const j=(i+1)%N;indices.push(old[i],row[i],row[j],old[i],row[j],old[j]);}old=row;
    if(ri===samples.length-1){const cap=add([x,d.y+y+.001,d.z],[0,1,0],ids[2]);for(let i=0;i<N;i++)indices.push(row[i],cap,row[(i+1)%N]);}

   }
   fingers.push({...d,x,bs,ids});
  }
  // Chirality: in the original rig the radial/thumb side of the right
  // wrist is -X (left is +X). The palmar surface must therefore be -Z.
  // Reflect the fitted mesh and its bind joints, retaining face winding.
  // No negative runtime scale, and no swapping left/right labels.
  for(let i=2;i<positions.length;i+=3){positions[i]*=-1;normals[i]*=-1;}
  for(let i=0;i<indices.length;i+=3){const n=indices[i+1];indices[i+1]=indices[i+2];indices[i+2]=n;}
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(positions,3));geo.setAttribute('normal',new T.Float32BufferAttribute(normals,3));geo.setAttribute('skinIndex',new T.Uint16BufferAttribute(joints,4));geo.setAttribute('skinWeight',new T.Float32BufferAttribute(weights,4));geo.setIndex(indices);geo.computeVertexNormals();geo.computeBoundingSphere();
  const shared=HAND_GEOMETRIES.get(side);if(!shared)HAND_GEOMETRIES.set(side,geo);else geo.dispose();
  const mesh=new T.SkinnedMesh(shared??geo,material);mesh.name='FittedHand_'+side;mesh.add(root);mesh.bind(new T.Skeleton(bones));wrist.add(mesh);mesh.frustumCulled=false;mesh.castShadow=true;mesh.receiveShadow=true;
  rig[side]={mesh,wrist,root,fingers,sign,mode:null,level:-1};
 }
 const X=new T.Vector3(1,0,0),Y=new T.Vector3(0,1,0),Z=new T.Vector3(0,0,1);
 const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z);
 function pose(r,mode,level=1,dt=0){
  const changed=r.mode!==mode||Math.abs(r.level-level)>=.0002;
  if(changed){
  const previous=r.fingers.flatMap(f=>f.bs.map(b=>b.quaternion.clone()));
  r.mode=mode;r.level=level;
  const hadi=mode==='hadi',wax=mode==='wax_lump',hold=mode==='staff'||mode==='khopesh'||mode==='chalk',grip=mode==='chalk'?.012:mode==='khopesh'?.016:.0236;
  for(const f of r.fingers){
   let angles=f.name==='thumb'?(hold?[.35,.94,.82]:wax?[.28,.45,.40]:[.08,.13,.08]):hold?[.53,1.03,1.11]:wax?[.10,.38,.52]:hadi?(f.name==='index'||f.name==='middle'?(HADI_GESTURE_STYLE==='A'?[.06,.04,.025]:[.11,.07,.03]):[1.04,1.34,1.16]):mode==='fist'?[1.00,1.22,1.02]:mode==='open'?[.04,.05,.04]:[.19,.30,.27];
   if((hold||wax)&&f.name!=='thumb'){
    // Intersect each phalanx length with a safe circle around real handle.
    // A chord may lie inside the circle, so include skin thickness + sagitta.
    const gy=wax?WAX_FIST[1]:GRIP_PALM[1],gz=wax?-WAX_FIST[2]:-GRIP_PALM[2],R=wax?Math.sqrt(Math.max(.017**2,WAX_RADIUS**2-f.x*f.x))+f.r+.002:grip+f.r+.002;
    let y=f.y,z=f.z,absolute=0;
    angles=f.l.map((l,i)=>{
     const dy=y-gy,dz=z-gz,d=Math.hypot(dy,dz),a=Math.atan2(dz,dy),rr=R-(i===2?.002:0);
     const t=a+Math.acos(Math.max(-1,Math.min(1,(d*d+rr*rr-l*l)/(2*d*rr))));
     const ny=gy+rr*Math.cos(t),nz=gz+rr*Math.sin(t),dir=Math.atan2(nz-z,ny-y),bend=dir-absolute;
     y=ny;z=nz;absolute=dir;return bend;
    });
   }
   for(let i=0;i<3;i++)f.bs[i].quaternion.setFromAxisAngle(X,angles[i]*level);
   if(f.name==='thumb'){
    // Three joint targets on the outside of the handle, opposite the curled
    // fingers. Compute the thumb trajectory in palm space, then convert each
    // target segment to its real local rotation.
    const d=hadi?(HADI_GESTURE_STYLE==='A'?[[-.045,.046,.013],[-.060,.064,.017],[-.069,.083,.019]]:[[-.044,.043,.018],[-.061,.057,.029],[-.068,.073,.039]]):hold?(mode==='khopesh'?[[-.040,.045,.021],[-.049,.043,.043],[-.032,.053,.063]]:[[-.043,.041,.025],[-.051,.037,.047],[-.035,.051,.068]]):wax?[[-.041,.048,.025],[-.045,.060,.048],[-.024,.076,.072]]:[[-.042,.050,.014],[-.046,.072,.021],[-.049,.090,.022]];
    const p=V(f.x,f.y,f.z),parentQ=new T.Quaternion();
    for(let i=0;i<3;i++){
     const q=V(d[i][0]*r.sign,d[i][1],d[i][2]).sub(p).normalize(),worldQ=new T.Quaternion().setFromUnitVectors(Y,q);
     f.bs[i].quaternion.copy(parentQ.clone().invert().multiply(worldQ));parentQ.copy(worldQ);p.addScaledVector(q,f.l[i]);
    }
   }else {
    const spread=hadi&&(f.name==='index'||f.name==='middle')?(f.name==='index'?.028:-.020):(f.x*r.sign/.028)*(.06+(mode==='open'?.09:0));
    f.bs[0].quaternion.premultiply(new T.Quaternion().setFromAxisAngle(Z,-r.sign*spread));
   }
  }
  const nodes=r.fingers.flatMap(f=>f.bs);
  // Convert the solved design-space flexion through the same reflection as
  // the actual skin/bind geometry: S*R*S for S=diag(1,1,-1).
  // Thumb now opposes the four fingers on the anatomically correct side.
  r.target=nodes.map(b=>new T.Quaternion(-b.quaternion.x,-b.quaternion.y,b.quaternion.z,b.quaternion.w).normalize());
  nodes.forEach((b,i)=>b.quaternion.copy(previous[i]));
  }
  const blend=dt===Infinity?1:1-Math.exp(-24*Math.max(0,dt));
  if(blend>0&&r.target)r.fingers.flatMap(f=>f.bs).forEach((b,i)=>b.quaternion.slerp(r.target[i],blend).normalize());
  r.mesh.updateMatrixWorld(true);
 }
 function set(right='relaxed',left='relaxed',dt=0){if(rig.r)pose(rig.r,right,1,dt);if(rig.l)pose(rig.l,left,1,dt);}
 function gripPosition(mode){return mode==='wax_lump'?V(...WAX_FIST):V(...GRIP_PALM);}
 function audit(prop,mode){
  const r=rig.r;if(!r||!prop)return null;const c=prop.getWorldPosition(V()),axis=V(0,1,0).applyQuaternion(prop.getWorldQuaternion(new T.Quaternion())).normalize(),radius=mode==='staff'?.0236:mode==='khopesh'?.016:WAX_RADIUS;
  let min=Infinity,max=0,near=0,inside=0,total=0;
  const p=V(),q=V();r.mesh.updateWorldMatrix(true,true);r.mesh.skeleton.update();
  for(const f of r.fingers)for(let i=0;i<r.mesh.geometry.attributes.position.count;i++){
   if(r.mesh.geometry.attributes.skinIndex.getX(i)!==f.ids[2])continue;
   r.mesh.getVertexPosition(i,p).applyMatrix4(r.mesh.matrixWorld);q.copy(p).sub(c);if(mode!=='wax_lump')q.addScaledVector(axis,-q.dot(axis));const d=q.length();min=Math.min(min,d);max=Math.max(max,d);inside+=d<radius-.006?1:0;near+=Math.abs(d-radius)<.015?1:0;total++;
  }
  return {mode,radius,min,max,inside,near,total,joints:r.mesh.skeleton.bones.length};
 }
 set('relaxed','relaxed',Infinity);return {set,gripPosition,audit,rig};
}
