// Copy the already rendered, tone-mapped GPU framebuffer once and draw only
// active localized shields on a dedicated layer. No readPixels, no scene
// recursion, no second arena pass, no HUD/DOM capture, no global distortion.
export const WARD_LAYER=7;
export function createWardRefractionPass(T,renderer,{variant='A',reduced=()=>false,scene=null}={}){
 const roots=new Set(),size=new T.Vector2(),origin=new T.Vector2(0,0);
 // One preallocated emitter for all wards. Remains attached, including when
 // intensity is zero, to keep light counts/programs stable during combat.
 const glow=new T.PointLight(0xf5fbff,0,4.2,2);
 glow.name='N’DAH · luz branca localizada';glow.castShadow=false;scene?.add(glow);
 const center=new T.Vector3(),outward=new T.Vector3(),rot=new T.Quaternion();
 function updateGlow(visible){
  let strongest=null,strength=0;
  for(const x of visible)for(const p of x.pool){
   if(!p.mesh.visible||p.glow===false)continue;
   const age=p.u.age.value,life=p.u.life.value;
   const s=p.u.held?.value>0?p.u.held.value*.38:Math.min(1,age/.075)*Math.pow(Math.max(0,1-age/life),2)*(p.u.releaseGain?.value??1);
   if(s>strength){strongest=p;strength=s;}
  }
  glow.intensity=0;
  if(strongest&&!reduced()){
   strongest.mesh.getWorldPosition(center);strongest.mesh.getWorldQuaternion(rot);
   outward.set(0,0,1).applyQuaternion(rot);
   glow.position.copy(center).addScaledVector(outward,.17);
   glow.intensity=3.5*strength;
  }
 }
 let texture=null,variantName=variant,frames=0,copies=0,active=0,enabled=false;
 // WebGL framebuffer stores output sRGB; shader does the single explicit decode.
 function ensure(){
  renderer.getDrawingBufferSize(size);const w=Math.max(1,Math.floor(size.x)),h=Math.max(1,Math.floor(size.y));
  if(texture?.image.width===w&&texture?.image.height===h)return texture;
  texture?.dispose();texture=new T.FramebufferTexture(w,h);texture.minFilter=texture.magFilter=T.LinearFilter;texture.generateMipmaps=false;texture.colorSpace=T.NoColorSpace;
  renderer.initTexture?.(texture);return texture;
 }
 function add(root,pool){for(const p of pool)p.mesh.layers.set(WARD_LAYER);const entry={root,pool};roots.add(entry);return ()=>roots.delete(entry);}
 function render(scene,camera){
  const mask=camera.layers.mask,background=scene.background,auto=renderer.autoClear;
  camera.layers.disable(WARD_LAYER);
  try{
   const visible=[...roots].filter(x=>x.root.visible);updateGlow(visible);
   renderer.render(scene,camera);frames++;
   active=visible.reduce((n,x)=>n+x.pool.filter(p=>p.mesh.visible).length,0);enabled=visible.some(x=>x.pool.some(p=>p.mesh.visible&&p.needsRefraction?.()!==false))&&!reduced()&&typeof renderer.copyFramebufferToTexture==='function';
   if(!active)return;
   if(enabled){const target=ensure();renderer.copyFramebufferToTexture(target,origin);copies++;}
   const amount=variantName==='B'?12:6;
   for(const x of visible)for(const p of x.pool){p.u.refractionReady.value=enabled&&p.needsRefraction?.()!==false?1:0;p.u.refractionScene.value=texture;p.u.refractionSize.value.copy(size);p.u.refractionPixels.value=amount;}
   // Keep original depth buffer so pillars and mages still occlude the patch.
   camera.layers.set(WARD_LAYER);scene.background=null;renderer.autoClear=false;renderer.shadowMap.needsUpdate=false;
   renderer.render(scene,camera);
  }finally{camera.layers.mask=mask;scene.background=background;renderer.autoClear=auto;renderer.shadowMap.needsUpdate=false;}
 }
 // Portal view retains the contact ripple, but avoids a second framebuffer
 // copy. Main view still renders its full selected refraction unchanged.
 function renderPortal(scene,camera){
  const mask=camera.layers.mask,background=scene.background,auto=renderer.autoClear;
  const patches=[...roots].filter(x=>x.root.visible).flatMap(x=>x.pool.filter(p=>p.mesh.visible));
  const ready=patches.map(p=>p.u.refractionReady.value);
  camera.layers.disable(WARD_LAYER);
  try{
   renderer.render(scene,camera);
   if(!patches.length)return;
   for(const p of patches)p.u.refractionReady.value=0;
   camera.layers.set(WARD_LAYER);scene.background=null;renderer.autoClear=false;renderer.render(scene,camera);
  }finally{for(let i=0;i<patches.length;i++)patches[i].u.refractionReady.value=ready[i];camera.layers.mask=mask;scene.background=background;renderer.autoClear=auto;}
 }
 return {add,render,renderPortal,prepare(){if(!reduced())ensure();},setVariant(v){if(v==='A'||v==='B')variantName=v;},inspect:()=>({variant:variantName,active,copies,frames,enabled,size:size.toArray(),layer:WARD_LAYER,glow:glow.intensity}),dispose(){texture?.dispose();glow.removeFromParent();roots.clear();}};
}
