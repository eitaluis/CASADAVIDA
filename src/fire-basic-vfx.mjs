// Approved C: original OpenVFX Fire Flame (Zlib), oriented along flight, and authentic ParticleFX
// Fire Hit contact. Never reuse A'MAX's projectile size, light, camera or damage.
import {PARTICLEFX_AMAX_ATLASES,pfxAmaxCell} from './amax-unity-vfx.mjs';
const ROOT=new URL('../assets/vfx/divine/',import.meta.url);
export function createFireBasicVfx(T,{root,renderer,camera,loader,textures,enabled}){
 if(!enabled)return {launch(){},move(){},resolve(){},charge(){},clearCharge(){},update(){},clear(){},dispose(){},prepareGpu:async()=>true,inspect:()=>({active:[]})};
 const info={flight:{file:'../openvfx/fire.flame.png',frames:24,width:960,height:960,w:192,h:192,cols:5},impact:PARTICLEFX_AMAX_ATLASES.impact};
 const maps={},loads=[];
 for(const [k,a] of Object.entries(info))loads.push(new Promise(resolve=>{maps[k]=loader.load(new URL(a.file,ROOT).href,()=>resolve(true),undefined,()=>resolve(false));maps[k].colorSpace=T.SRGBColorSpace;maps[k].generateMipmaps=false;maps[k].magFilter=maps[k].minFilter=T.LinearFilter;}));
 const g=new T.Group();g.name='OpenVFX flame streak · basic';root.add(g);
 const geo=new T.PlaneGeometry(1,1);
 const pool=[],active=new Map(),charges=new Map(),zAxis=new T.Vector3(0,0,1),inv=new T.Quaternion(),scratch=new T.Vector3(),flightPoint=new T.Vector3();
 function makeBook(kind){return new T.Mesh(geo,new T.ShaderMaterial({uniforms:{atlas:{value:maps[kind]},cell:{value:new T.Vector4(0,0,1,1)},opacity:{value:0}},vertexShader:'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`uniform sampler2D atlas;uniform vec4 cell;uniform float opacity;varying vec2 vUv;void main(){vec4 c=texture2D(atlas,cell.xy+vUv*cell.zw);float density=c.a;gl_FragColor=vec4(c.rgb,density*opacity);#include <colorspace_fragment>
 }`.replace(';#include',';\n#include'),transparent:true,depthWrite:false,side:T.DoubleSide,toneMapped:false,blending:T.NormalBlending}));}
 function make(){const flight=makeBook('flight'),impact=makeBook('impact');flight.visible=impact.visible=false;g.add(flight,impact);return {id:null,flight,impact,age:0,point:new T.Vector3(),dir:new T.Vector3(),phase:null};}
 for(let i=0;i<16;i++)pool.push(make());
 const powerMat=new T.SpriteMaterial({map:textures.glow,color:0xff9b39,transparent:true,opacity:0,depthWrite:false,blending:T.AdditiveBlending});
 function cell(k,frame){const a=info[k];if(k==='flight'){const n=Math.floor(frame%a.frames),x=n%a.cols,y=Math.floor(n/a.cols);return{x:(x*a.w+.5)/a.width,y:1-((y+1)*a.h-.5)/a.height,w:(a.w-1)/a.width,h:(a.h-1)/a.height};}return pfxAmaxCell(frame,a);}
 function paint(mesh,k,frame,p,w,h,opacity){const c=cell(k,frame);mesh.material.uniforms.cell.value.set(c.x,c.y,c.w,c.h);mesh.material.uniforms.opacity.value=opacity;mesh.position.copy(p);mesh.scale.set(w,h,1);mesh.quaternion.copy(camera.quaternion);mesh.visible=true;}
 function clearOne(r){active.delete(r.id);r.id=null;r.flight.visible=r.impact.visible=false;}
 function drawFlight(r){const u=r.age,dir=r.dir,project=scratch.copy(dir).applyQuaternion(inv.copy(camera.quaternion).invert()),angle=Math.atan2(project.y,project.x),frame=Math.floor(u*30)%info.flight.frames;
  const width=.69,height=1.18;
  // Native upright flames have the luminous base below their tail. Rotate it so
  // the front of the projectile leads and the tongues trail behind.
  const p=flightPoint.copy(r.point).addScaledVector(dir,-.31);paint(r.flight,'flight',frame,p,width,height,1);if(Math.hypot(project.x,project.y)>.03)r.flight.rotateZ(angle+Math.PI/2);
 }
 function clearCharge(id){const c=charges.get(id);if(c){c.sprite.visible=false;c.sprite.removeFromParent();c.sprite.material.dispose();charges.delete(id);}}
 return {charge(id,readPoint,u){let c=charges.get(id);if(!c){const sprite=new T.Sprite(powerMat.clone());g.add(sprite);c={sprite,readPoint};charges.set(id,c);}c.readPoint=readPoint;c.u=u;const p=readPoint();if(!p)return;c.sprite.position.copy(p);c.sprite.scale.setScalar(.12+.40*u);c.sprite.material.opacity=.90*u;c.sprite.visible=true;},clearCharge,
 launch(id,p,dir){let r=pool.find(x=>x.id==null);if(!r){r=pool[0];clearOne(r);}r.id=id;r.phase='flight';r.age=0;r.point.copy(p);r.dir.copy(dir);active.set(id,r);drawFlight(r);},
 move(id,p,d,age){const r=active.get(id);if(r){r.point.copy(p);r.dir.copy(d);r.age=age;drawFlight(r);}},
 resolve(id,kind,p,normal){const r=active.get(id);if(!r)return;r.phase=kind;r.age=0;r.point.copy(p);r.normal=normal?.clone();r.flight.visible=false;if(kind==='miss')clearOne(r);},
 update(dt){for(const c of charges.values()){const p=c.readPoint();if(p)c.sprite.position.copy(p);}
  for(const r of active.values())if(r.phase!=='flight'){r.age+=dt;if(r.age>=.9){clearOne(r);continue;}paint(r.impact,'impact',Math.floor(r.age*30),r.point,1.10,1.12,1);if(r.phase==='blocked'&&r.normal){r.impact.position.addScaledVector(r.normal,.06);r.impact.quaternion.setFromUnitVectors(zAxis,r.normal);}}},
 clear(){for(const r of pool)if(r.id!=null)clearOne(r);for(const id of [...charges.keys()])clearCharge(id);},
 async prepareGpu(){const ok=(await Promise.all(loads)).every(Boolean);if(!ok||!renderer)return ok;for(const t of Object.values(maps))renderer.initTexture?.(t);const stage=new T.Scene();for(const mesh of [pool[0].flight,pool[0].impact]){const clone=mesh.clone();clone.visible=true;clone.frustumCulled=false;stage.add(clone);}try{if(renderer.compileAsync)await renderer.compileAsync(stage,camera);else renderer.compile?.(stage,camera);}finally{stage.clear();}return true;},
 dispose(){for(const r of pool){r.flight.material.dispose();r.impact.material.dispose();}for(const id of [...charges.keys()])clearCharge(id);powerMat.dispose();geo.dispose();for(const t of Object.values(maps))t.dispose();g.removeFromParent();},
 inspect:()=>({source:'OpenVFX Fire Flame Zlib',active:[...active.values()].map(r=>({id:r.id,phase:r.phase,point:r.point.toArray()})),charges:charges.size})};
}
