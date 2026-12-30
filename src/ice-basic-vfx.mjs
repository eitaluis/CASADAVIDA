// Ice projectiles: original faceted 3D ice, world-space trail drawn from
// combat's actual per-frame positions. Existing licensed particle textures
// (Kenney Particle Pack CC0) and Vinish shard atlas handle mist and contact.
// No damage or collision authority is held here.
export function createIceBasicVfx(T,{root,mobile,textures,renderer,camera,enabled}){
 const noop=()=>{},pool=[],active=new Map();if(!enabled)return {launch:noop,move:noop,resolve:noop,update:noop,clear:noop,dispose:noop,prepareGpu:async()=>true,inspect:()=>({active:[]})};
 const group=new T.Group();group.name='Projéteis de gelo · corpo e rastro 3D';root.add(group);
 const coreG=new T.OctahedronGeometry(1,0),coreM=new T.MeshStandardMaterial({color:0xb0e4f9,roughness:.19,metalness:.18,emissive:0x2f81bc,emissiveIntensity:.54,flatShading:true});
 const chipM=new T.MeshStandardMaterial({color:0xd3f6ff,roughness:.26,metalness:.06,emissive:0x87d7ee,emissiveIntensity:.42,flatShading:true});
 const axis=new T.Vector3(0,0,1),up=new T.Vector3(0,1,0),xaxis=new T.Vector3(1,0,0);
 const count=mobile?8:12,max=16;
 function make(){
  const g=new T.Group();g.visible=false;group.add(g);
  const core=new T.Mesh(coreG,coreM);core.scale.set(.18,.18,.45);g.add(core);
  for(let i=0;i<3;i++){const a=i*2.0944,c=new T.Mesh(coreG,chipM);c.scale.set(.070,.06,.26);c.position.set(Math.sin(a)*.13,Math.cos(a)*.13,-.12);c.rotation.z=a;g.add(c);}
  const glow=new T.Sprite(new T.SpriteMaterial({map:textures.glow,color:0x8be4ff,opacity:.65,transparent:true,depthWrite:false,blending:T.AdditiveBlending}));glow.scale.setScalar(.62);g.add(glow);
  // A camera-facing ribbon along recorded world positions, and little cold
  // vapor sprites that fade where they were emitted (not camera-locked).
  const vertices=new Float32Array(count*6),colors=new Float32Array(count*8),uv=new Float32Array(count*4),indices=[];
  for(let i=0;i<count;i++){uv.set([0,i/(count-1),1,i/(count-1)],i*4);if(i<count-1)indices.push(i*2,i*2+1,i*2+2,i*2+1,i*2+3,i*2+2);}
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.BufferAttribute(vertices,3).setUsage(T.DynamicDrawUsage));geo.setAttribute('color',new T.BufferAttribute(colors,4).setUsage(T.DynamicDrawUsage));geo.setAttribute('uv',new T.BufferAttribute(uv,2));geo.setIndex(indices);
  const mat=new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,vertexShader:'attribute vec4 color;varying vec4 c;varying vec2 t;void main(){t=uv;c=color;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec4 c;varying vec2 t;void main(){float b=pow(max(0.,sin(t.x*3.14159265)),2.);gl_FragColor=vec4(c.rgb,c.a*b);}'});const ribbon=new T.Mesh(geo,mat);group.add(ribbon);ribbon.frustumCulled=false;ribbon.visible=false;
  const mist=[];for(let i=0;i<3;i++){const sprite=new T.Sprite(new T.SpriteMaterial({map:textures.smoke,color:0x94d6ea,opacity:0,transparent:true,depthWrite:false}));group.add(sprite);sprite.visible=false;mist.push(sprite);}
  return {g,core,glow,ribbon,geo,mat,vertices,colors,mist,id:null,hist:[],pos:new T.Vector3(),dir:axis.clone(),age:0,fade:0,phase:'idle'};
 }
 for(let i=0;i<max;i++)pool.push(make());
 const tangent=new T.Vector3(),eye=new T.Vector3(),side=new T.Vector3(),q=new T.Vector3(),cam=new T.Vector3();
 function draw(r){
  camera?.getWorldPosition(cam);const h=r.hist;if(!h.length)return;
  for(let i=0;i<count;i++){const t=i/(count-1),j=Math.min(i,h.length-1),pt=h[j],prev=h[Math.min(j+1,h.length-1)],next=h[Math.max(j-1,0)];tangent.copy(next).sub(prev);if(tangent.lengthSq()<.00001)tangent.copy(r.dir);eye.copy(cam).sub(pt);side.crossVectors(tangent,eye);if(side.lengthSq()<.00001)side.crossVectors(tangent,up);if(side.lengthSq()<.00001)side.copy(xaxis);side.normalize().multiplyScalar(.14*(1-t)*(.65+.35*Math.sin(t*7.6+r.age*9)**2));
    for(let k=0;k<2;k++){q.copy(pt).addScaledVector(side,k?1:-1);r.vertices.set(q.toArray(),i*6+k*3);r.colors.set([.24+.63*(1-t),.73+.21*(1-t),1,Math.max(0,(1-t)*.86*(r.phase==='flight'?1:r.fade/.25))],i*8+k*4);}
  }r.geo.attributes.position.needsUpdate=true;r.geo.attributes.color.needsUpdate=true;
  for(let k=0;k<r.mist.length;k++){const m=r.mist[k],j=Math.min(h.length-1,2+k*2);m.position.copy(h[j]);m.scale.setScalar(.25+.20*k);m.material.opacity=(.36-.08*k)*(r.phase==='flight'?1:r.fade/.25);m.visible=j>0;}
 }
 function clearOne(r){active.delete(r.id);r.id=null;r.g.visible=false;r.ribbon.visible=false;for(const m of r.mist)m.visible=false;r.hist.length=0;}
 return {launch(id,p,dir){let r=pool.find(o=>o.id==null);if(!r){r=pool[0];clearOne(r);}r.id=id;r.phase='flight';r.age=0;r.fade=0;r.pos.copy(p);r.dir.copy(dir).normalize();r.g.position.copy(p);r.g.quaternion.setFromUnitVectors(axis,r.dir);r.g.visible=true;r.ribbon.visible=true;r.hist=[p.clone()];active.set(id,r);draw(r);},
 move(id,p,dir,age){const r=active.get(id);if(!r)return;r.age=age;r.dir.copy(dir).normalize();r.g.position.copy(p);r.g.quaternion.setFromUnitVectors(axis,r.dir);r.g.rotateZ(age*4.2);if(p.distanceToSquared(r.hist[0])>.014){r.hist.unshift(p.clone());if(r.hist.length>count)r.hist.pop();}r.pos.copy(p);draw(r);},
 resolve(id,kind,p){const r=active.get(id);if(!r)return;r.phase=kind;r.g.visible=false;r.fade=.25;draw(r);},
 update(dt){for(const r of active.values())if(r.phase!=='flight'){r.fade=Math.max(0,r.fade-dt);if(!r.fade)clearOne(r);else draw(r);}},
 clear(){for(const r of pool)if(r.id!=null)clearOne(r);},
 async prepareGpu(){if(!renderer)return true;const stage=new T.Scene(),g=pool[0].g.clone(),r=pool[0].ribbon.clone();g.visible=r.visible=true;g.traverse(n=>{n.frustumCulled=false;});r.frustumCulled=false;stage.add(g,r);renderer.initTexture?.(textures.glow);renderer.initTexture?.(textures.smoke);try{if(renderer.compileAsync)await renderer.compileAsync(stage,camera);else renderer.compile?.(stage,camera);}finally{stage.clear();}return true;},
 inspect:()=>({source:'Original 3D facets + CC0 Kenney and CC BY Vinish particles',active:[...active.values()].map(r=>({id:r.id,phase:r.phase,point:r.pos.toArray(),trail:r.hist.length}))}),
 dispose(){for(const r of pool){r.glow.material.dispose();for(const m of r.mist)m.material.dispose();r.geo.dispose();r.mat.dispose();}coreG.dispose();coreM.dispose();chipM.dispose();active.clear();group.removeFromParent();}};
}
