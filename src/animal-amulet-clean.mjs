/* Approved D (Ship Ember Trail) + G (Hit Spark) + H (Magic Sparkle Burst).
 * Original source atlas pixels, motion/timing and alpha, recolored gold only.
 * Trail follows authoritative world-space path; G/H only occur at physical contact. */
const N=18,C=5,R=5,S=192,clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
export function createAnimalAmuletClean(T,{group,camera}){
 const loader=new T.TextureLoader(),live=new Set(),contacts=new Set(),audit=[];
 let trailTex,hitTex,sparkTex,ready;
 const base=new URL('../assets/vfx/animal-amulet-clean/',import.meta.url);
 function tex(name){return loader.loadAsync(new URL(name,base).href).then(t=>{t.colorSpace=T.SRGBColorSpace;t.generateMipmaps=false;t.minFilter=T.LinearFilter;t.magFilter=T.LinearFilter;t.wrapS=t.wrapT=T.ClampToEdgeWrapping;return t;});}
 function prepare(){return ready??=Promise.all([tex('ship-ember-trail-gold.webp'),tex('hit-spark-gold.webp'),tex('magic-sparkle-burst-gold.webp')]).then(([a,b,c])=>{trailTex=a;hitTex=b;sparkTex=c;});}
 function launch(p){const history=[p.clone()],g=new T.BufferGeometry(),pos=new Float32Array((N+1)*6),uv=new Float32Array((N+1)*4),ix=[];
  for(let i=0;i<N;i++)ix.push(i*2,i*2+1,i*2+2,i*2+1,i*2+3,i*2+2);
  g.setAttribute('position',new T.BufferAttribute(pos,3).setUsage(T.DynamicDrawUsage));g.setAttribute('uv',new T.BufferAttribute(uv,2).setUsage(T.DynamicDrawUsage));g.setIndex(ix);
  const m=new T.MeshBasicMaterial({map:trailTex,transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.NormalBlending,toneMapped:false,color:0xffffff});
  const mesh=new T.Mesh(g,m);mesh.frustumCulled=false;mesh.visible=false;mesh.name='OpenVFX · Ship Ember Trail (gold, physical trajectory)';group.add(mesh);const q={history,g,mesh,m,frame:0,length:0};live.add(q);return q;}
 function move(q,p,age){
  if(!q||!trailTex)return;const recent=q.history[0];if(recent.distanceToSquared(p)>.0000001)q.history.unshift(p.clone());else return;
  if(q.history.length>42)q.history.pop();
  const h=q.history,cum=[0];for(let i=1;i<h.length;i++)cum[i]=cum[i-1]+h[i].distanceTo(h[i-1]);
  const length=Math.min(3.15,cum[cum.length-1]);q.length=length;q.mesh.visible=length>.04;
  const frame=Math.floor(age*24)%24,fx=frame%C,fy=Math.floor(frame/C);q.frame=frame;
  const pA=q.g.attributes.position,pU=q.g.attributes.uv,view=new T.Vector3(),tan=new T.Vector3(),side=new T.Vector3(),point=new T.Vector3();
  for(let j=0,k=1;j<=N;j++){
   const u=j/N,d=length*(1-u);k=1;while(k<h.length-1&&cum[k]<d)k++;
   point.copy(h[k-1]).lerp(h[k],(d-cum[k-1])/Math.max(.000001,cum[k]-cum[k-1]));
   tan.copy(h[k-1]).sub(h[k]).normalize();view.copy(camera.position).sub(point).normalize();side.crossVectors(tan,view).normalize();
   const half=.42*(.58+.42*u);
   for(let b=0;b<2;b++){const z=b?1:-1;const v=point.clone().addScaledVector(side,z*half);pA.setXYZ(j*2+b,v.x,v.y,v.z);const U=(fx*S+18+u*151)/(S*C),V=1-(fy*S+42+b*94)/(S*R);pU.setXY(j*2+b,U,V);}
  }
  pA.needsUpdate=true;pU.needsUpdate=true;
 }
 function clean(q){if(!q)return;q.mesh.removeFromParent();q.g.dispose();q.m.dispose();live.delete(q);}
 const specs=[{asset:'hit-spark',cols:4,rows:3,n:12,fps:24,size:2.5,delay:0},{asset:'magic-sparkle-burst',cols:8,rows:8,n:64,fps:30,size:2.8,delay:.07}];
 function applyFrame(q,f){const {cols,rows}=q.spec,x=f%cols,y=Math.floor(f/cols),uv=q.mesh.geometry.attributes.uv;const a=(x+.004)/cols,b=(x+.996)/cols,t=1-(y+.004)/rows,h=1-(y+.996)/rows;uv.setXY(0,a,t);uv.setXY(1,b,t);uv.setXY(2,a,h);uv.setXY(3,b,h);uv.needsUpdate=true;q.frame=f;}
 function impact(p,kind){if(!['impact','blocked'].includes(kind)||!hitTex||!sparkTex)return;for(const spec of specs){
  const g=new T.PlaneGeometry(1,1),m=new T.MeshBasicMaterial({map:spec.asset==='hit-spark'?hitTex:sparkTex,transparent:true,depthWrite:false,blending:T.NormalBlending,toneMapped:false,side:T.DoubleSide});
  const mesh=new T.Mesh(g,m);mesh.position.copy(p);mesh.scale.setScalar(spec.size);mesh.quaternion.copy(camera.quaternion);mesh.name=spec.asset+' · gold contact';mesh.visible=!spec.delay;mesh.renderOrder=6;group.add(mesh);
  const q={spec,mesh,age:0,kind,frame:0};applyFrame(q,0);contacts.add(q);
 }audit.push({kind,position:p.toArray(),assets:specs.map(s=>s.asset)});if(audit.length>36)audit.shift();}
 function removeContact(q){q.mesh.removeFromParent();q.mesh.geometry.dispose();q.mesh.material.dispose();contacts.delete(q);}
 function update(dt){for(const q of contacts){q.age+=dt;const t=q.age-q.spec.delay;if(t<0)continue;const f=Math.floor(t*q.spec.fps);if(f>=q.spec.n){removeContact(q);continue;}q.mesh.visible=true;q.mesh.quaternion.copy(camera.quaternion);applyFrame(q,f);}}
 function clear(){for(const q of [...live])clean(q);for(const q of [...contacts])removeContact(q);audit.length=0;}
 return {prepare,launch,move,clean,impact,update,clear,inspect:()=>({contacts:[...contacts].map(q=>({asset:q.spec.asset,kind:q.kind,position:q.mesh.position.toArray(),age:q.age,frame:q.frame})),trails:[...live].map(q=>({asset:'ship-ember-trail',length:q.length,frame:q.frame,visible:q.mesh.visible})),audit:audit.slice()}),dispose(){clear();trailTex?.dispose();hitTex?.dispose();sparkTex?.dispose();}};
}
