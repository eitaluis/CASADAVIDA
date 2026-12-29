// Temporary displaced stone and branching fissures from actual lightning ground
// contacts only. One pool per arena, three instanced draws, no collider mutation.
const sat=v=>Math.max(0,Math.min(1,v)),rand=i=>{const v=Math.sin(i*127.1+311.7)*43758.5453;return v-Math.floor(v);};
export function createStormGroundFractures(T,{parent,mobile=false}){
 const sites=[],limit=mobile?12:22,stonesPer=mobile?6:10,branches=mobile?8:12,root=new T.Group();root.name='Tempestade · fraturas';parent.add(root);
 const make=(geo,mat,n)=>{const m=new T.InstancedMesh(geo,mat,n);m.count=0;m.visible=false;m.frustumCulled=false;m.instanceMatrix.setUsage(T.DynamicDrawUsage);root.add(m);return m;};
 const slab=make(new T.DodecahedronGeometry(1,0),new T.MeshStandardMaterial({color:0x9b876c,roughness:.94,flatShading:true}),limit*stonesPer);
 const cracks=make(new T.BoxGeometry(1,1,1),new T.MeshBasicMaterial({color:0x342e32,transparent:true,opacity:.84,depthWrite:false,toneMapped:false}),limit*branches);
 const scorches=make(new T.CircleGeometry(1,22),new T.MeshBasicMaterial({color:0x382f32,transparent:true,opacity:.43,depthWrite:false,toneMapped:false}),limit);
 const sparks=make(new T.IcosahedronGeometry(1,0),new T.MeshBasicMaterial({color:0xbde2ff,transparent:true,opacity:.9,blending:T.AdditiveBlending,depthWrite:false,toneMapped:false}),limit*3);
 const dummy=new T.Object3D();let serial=0;
 function impact(point){const old=sites.find(r=>r.point.distanceToSquared(point)<.45*.45);if(old){old.age=0;return;}if(sites.length>=limit)sites.shift();sites.push({point:point.clone(),age:0,seed:++serial*37});}
 function update(dt){
  let n=0,c=0,f=0,b=0;for(let i=sites.length-1;i>=0;i--){const r=sites[i];r.age+=dt;if(r.age>12){sites.splice(i,1);continue;}const t=r.age,scale=sat(t/.13)*(1-sat((t-8.5)/3.5)),p=r.point,seed=r.seed;
   dummy.position.copy(p);dummy.position.y+=.012;dummy.rotation.set(-Math.PI/2,0,seed);dummy.scale.set(1.05*scale,.79*scale,1);dummy.updateMatrix();scorches.setMatrixAt(f++,dummy.matrix);
   for(let j=0;j<branches;j++){const th=Math.floor(j/2)*Math.PI*2/(branches/2),outer=j%2,r0=outer?.64:.13,len=(outer?.64:.62)*(.75+rand(seed+j)*.5)*scale,a=th+(outer?(rand(seed+j+19)-.5)*.62:0);
    dummy.position.set(p.x+Math.sin(a)*(r0+len*.5)*scale,p.y+.023,p.z+Math.cos(a)*(r0+len*.5)*scale);dummy.rotation.set(0,a,0);dummy.scale.set((outer?.035:.06)*scale,.016,len);dummy.updateMatrix();cracks.setMatrixAt(c++,dummy.matrix);}
   for(let j=0;j<stonesPer;j++){const th=j*2.39996+seed,rad=(.46+rand(seed+j)*.68)*scale,hop=Math.max(0,Math.sin(Math.PI*sat(t/.64)))*(.35+rand(seed+j+55)*.8),height=(.095+rand(seed+j+20)*.18)*scale;
    dummy.position.set(p.x+Math.cos(th)*(rad+hop*.35),p.y+height*.44+hop,p.z+Math.sin(th)*(rad+hop*.35));dummy.rotation.set(.15+rand(seed+j)*.50,th,-.10+rand(seed+j+11)*.24);dummy.scale.set((.17+.21*rand(seed+j))*scale,height,(.15+.25*rand(seed+j+5))*scale);dummy.updateMatrix();slab.setMatrixAt(n++,dummy.matrix);}
   if(t<.30)for(let j=0;j<3;j++){const th=j*2.4+seed,rad=.2+t*4;dummy.position.set(p.x+Math.cos(th)*rad,p.y+.25+t*2.9,p.z+Math.sin(th)*rad);dummy.rotation.set(0,th,0);dummy.scale.setScalar(.08*(1-t/.30));dummy.updateMatrix();sparks.setMatrixAt(b++,dummy.matrix);}
  }
  for(const [mesh,k] of [[slab,n],[cracks,c],[scorches,f],[sparks,b]]){mesh.count=k;mesh.visible=k>0;mesh.instanceMatrix.needsUpdate=true;}
 }
 function clear(){sites.length=0;update(0);}
 return {impact,update,clear,status:()=>({sites:sites.length,stones:slab.count,cracks:cracks.count,points:sites.map(x=>x.point.toArray())})};
}
