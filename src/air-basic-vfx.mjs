// Original volumetric gust sheets textured with existing CC0 Kenney smoke
// density. Each release is ONE broad airy packet of three wispy lobes, not a
// glowing ball or flat sprite. Pool of 16 supports four simultaneous mages.
export function createAirBasicVfx(T,{root,texture,mobile,enabled,renderer,camera}){
 const pool=[],active=new Map(),segments=mobile?18:26;
 if(!enabled)return {launch(){},move(){},resolve(){},update(){},clear(){},dispose(){},inspect:()=>({active:0}),prepareGpu:async()=>true};
 const vertex='varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}';
 const fragment=`uniform sampler2D tex;uniform float opacity,phase,seed;varying vec2 vUv;
 void main(){float end=pow(max(0.,sin(vUv.x*3.14159265)),.65),edge=pow(max(0.,1.-abs(vUv.y*2.-1.)),1.8);
 float n=texture2D(tex,vec2(fract(vUv.x*.88+seed-phase*.5),vUv.y*.83+.085)).a;
 float a=end*edge*opacity*(.24+.76*n);gl_FragColor=vec4(.83,.94,1.,a);
 #include <colorspace_fragment>
 }`;
 const forward=new T.Vector3(0,0,1);
 function make(){
  const g=new T.Group();g.visible=false;root.add(g);const sheets=[];
  for(let j=0;j<3;j++){
   const geom=new T.BufferGeometry(),p=new Float32Array(segments*6),uv=new Float32Array(segments*4),indices=[];
   for(let k=0;k<segments;k++){const u=k/(segments-1);uv.set([u,0,u,1],k*4);if(k<segments-1)indices.push(k*2,k*2+1,k*2+2,k*2+1,k*2+3,k*2+2);}
   geom.setAttribute('position',new T.BufferAttribute(p,3).setUsage(T.DynamicDrawUsage));geom.setAttribute('uv',new T.BufferAttribute(uv,2));geom.setIndex(indices);
   const mat=new T.ShaderMaterial({uniforms:{tex:{value:texture},opacity:{value:0},phase:{value:0},seed:{value:.19+j*.31}},vertexShader:vertex,fragmentShader:fragment,transparent:true,depthWrite:false,side:T.DoubleSide});
   const m=new T.Mesh(geom,mat);m.frustumCulled=false;g.add(m);sheets.push({geom,mat,p});
  }return {g,sheets,id:null,age:0,fade:0,dir:forward.clone()};
 }
 for(let i=0;i<16;i++)pool.push(make());
 function draw(r,age,fade=1){
  const expand=Math.min(1,age*3.4),width=.32+1.05*expand;
  for(let j=0;j<r.sheets.length;j++){const {p,geom,mat}=r.sheets[j];
   for(let k=0;k<segments;k++){const u=k/(segments-1),theta=(u-.5)*2.30,angle=theta+(j-1)*.42,side=Math.sin(angle)*width,baseY=(j-1)*.23+Math.sin(u*Math.PI*2+j)*.16;
    const z=Math.cos(theta)*.42*width-.44-j*.42,half=(.19+.16*expand)*Math.sin(u*Math.PI);
    for(let v=0;v<2;v++){const d=k*6+v*3;p[d]=side;p[d+1]=baseY+(v?half:-half);p[d+2]=z;}
   }geom.attributes.position.needsUpdate=true;mat.uniforms.phase.value=age;mat.uniforms.opacity.value=Math.min(1,age*15)*fade*(j===1?.87:.64);
  }
 }
 function clearOne(r){active.delete(r.id);r.id=null;r.g.visible=false;}
 async function prepareGpu(){
  if(!renderer)return true;
  renderer.initTexture?.(texture);
  const stage=new T.Scene(),sample=pool[0].g.clone();sample.visible=true;for(const child of sample.children)child.frustumCulled=false;stage.add(sample);
  try{if(renderer.compileAsync)await renderer.compileAsync(stage,camera);else renderer.compile?.(stage,camera);}finally{stage.remove(sample);}return true;
 }
 return {prepareGpu,launch(id,point,dir){let r=pool.find(x=>x.id==null);if(!r){r=pool[0];clearOne(r);}r.id=id;r.fade=0;r.age=0;r.dir.copy(dir).normalize();r.g.position.copy(point);r.g.quaternion.setFromUnitVectors(forward,r.dir);r.g.visible=true;active.set(id,r);draw(r,.04);},move(id,point,dir,age){const r=active.get(id);if(!r)return;r.age=age;r.g.position.copy(point);r.dir.copy(dir);r.g.quaternion.setFromUnitVectors(forward,r.dir);draw(r,age);},resolve(id,kind,point){const r=active.get(id);if(!r)return;r.fade=.22;r.g.position.copy(point);},update(dt){for(const r of active.values())if(r.fade>0){r.fade=Math.max(0,r.fade-dt);r.g.position.addScaledVector(r.dir,dt*.5);draw(r,r.age+dt,Math.min(1,r.fade/.22));if(r.fade<=0)clearOne(r);}},clear(){for(const r of pool)if(r.id!=null)clearOne(r);},dispose(){for(const r of pool){r.g.removeFromParent();for(const s of r.sheets){s.geom.dispose();s.mat.dispose();}}active.clear();},inspect(){return {active:active.size,packets:[...active.values()].map(r=>({id:r.id,position:r.g.position.toArray(),fade:r.fade}))};}};
}
