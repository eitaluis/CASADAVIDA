/* Actual CC-licensed OpenVFX Light Ribbon pixels on the physical projectile
 * history, gold recolor approved for the physical amulet. Impact uses existing standard feedback. */
const N=18,S=160,H=32,C=6,R=6,clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
export function createAnimalAmuletClean(T,{group,camera}){
 const loader=new T.TextureLoader(),live=new Set();
 let trailTex,ready;
 const base=new URL('../assets/vfx/animal-amulet-clean/',import.meta.url);
 function tex(name){return loader.loadAsync(new URL(name,base).href).then(t=>{t.colorSpace=T.SRGBColorSpace;t.generateMipmaps=false;t.minFilter=T.LinearFilter;t.magFilter=T.LinearFilter;t.wrapS=t.wrapT=T.ClampToEdgeWrapping;return t;});}
 function prepare(){return ready??=tex('light-ribbon-gold.webp').then(a=>{trailTex=a;});}
 function launch(p){const history=[p.clone()],g=new T.BufferGeometry(),pos=new Float32Array((N+1)*6),uv=new Float32Array((N+1)*4),ix=[];
  for(let i=0;i<N;i++)ix.push(i*2,i*2+1,i*2+2,i*2+1,i*2+3,i*2+2);
  g.setAttribute('position',new T.BufferAttribute(pos,3).setUsage(T.DynamicDrawUsage));g.setAttribute('uv',new T.BufferAttribute(uv,2).setUsage(T.DynamicDrawUsage));g.setIndex(ix);
  const m=new T.MeshBasicMaterial({map:trailTex,transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.NormalBlending,toneMapped:false,color:0xffffff});
  const mesh=new T.Mesh(g,m);mesh.frustumCulled=false;mesh.visible=false;mesh.name='OpenVFX · Light Ribbon (physical trajectory)';group.add(mesh);const q={history,g,mesh,m,frame:0,length:0};live.add(q);return q;}
 function move(q,p,age){
  if(!q||!trailTex)return;const recent=q.history[0];if(recent.distanceToSquared(p)>.0000001)q.history.unshift(p.clone());else return;
  if(q.history.length>42)q.history.pop();
  const h=q.history,cum=[0];for(let i=1;i<h.length;i++)cum[i]=cum[i-1]+h[i].distanceTo(h[i-1]);
  const length=Math.min(3.15,cum[cum.length-1]);q.length=length;q.mesh.visible=length>.04;
  const frame=clamp(Math.floor(age*24),0,31),fx=frame%C,fy=Math.floor(frame/C);q.frame=frame;
  const pA=q.g.attributes.position,pU=q.g.attributes.uv,view=new T.Vector3(),tan=new T.Vector3(),side=new T.Vector3(),point=new T.Vector3();
  for(let j=0,k=1;j<=N;j++){
   const u=j/N,d=length*(1-u);
   k=1;while(k<h.length-1&&cum[k]<d)k++;
   point.copy(h[k-1]).lerp(h[k],(d-cum[k-1])/Math.max(.000001,cum[k]-cum[k-1]));
   tan.copy(h[k-1]).sub(h[k]).normalize();view.copy(camera.position).sub(point).normalize();side.crossVectors(tan,view).normalize();
   const half=.155*(.30+.70*u); // source alpha feathers naturally; no luminous orb
   for(let b=0;b<2;b++){const z=b?1:-1;const v=point.clone().addScaledVector(side,z*half);pA.setXYZ(j*2+b,v.x,v.y,v.z);const U=(fx*S+1+u*(S-2))/(S*C),V=1-(fy*H+1+b*(H-2))/(H*R);pU.setXY(j*2+b,U,V);}
  }
  pA.needsUpdate=true;pU.needsUpdate=true;
 }
 function clean(q){if(!q)return;q.mesh.removeFromParent();q.g.dispose();q.m.dispose();live.delete(q);}
 function clear(){for(const q of [...live])clean(q);}
 return {prepare,launch,move,clean,impact:()=>{},update:()=>{},clear,inspect:()=>({contacts:[],trails:[...live].map(q=>({length:q.length,frame:q.frame,visible:q.mesh.visible})),audit:[]}),dispose(){clear();trailTex?.dispose();}};
}
