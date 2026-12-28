// Brief contact dust using existing Kenney CC0 smoke sprite. One instanced
// billboard draw call for all participants only while particles are alive.
// No dust is emitted by the airborne second impulse.
export async function createJumpGroundDust(T,{scene,mobile=false}){
 const texture=await new T.TextureLoader().loadAsync(new URL('../assets/vfx/divine/smoke.webp',import.meta.url).href);
 texture.colorSpace=T.SRGBColorSpace;texture.generateMipmaps=false;texture.minFilter=T.LinearFilter;
 const countPer=mobile?3:5,capacity=countPer*8;
 const geo=new T.PlaneGeometry(1,1);
 const opacity=new T.InstancedBufferAttribute(new Float32Array(capacity),1).setUsage(T.DynamicDrawUsage);
 geo.setAttribute('puffOpacity',opacity);
 const mat=new T.ShaderMaterial({
  uniforms:{map:{value:texture},dustColor:{value:new T.Color(0xb9a992)}},
  vertexShader:`attribute float puffOpacity;varying vec2 vUv;varying float vOpacity;
    void main(){vUv=uv;vOpacity=puffOpacity;gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.0);}`,
  fragmentShader:`uniform sampler2D map;uniform vec3 dustColor;varying vec2 vUv;varying float vOpacity;
    void main(){vec4 s=texture2D(map,vUv);float a=pow(s.a,.75)*vOpacity;
    if(a<.005)discard;gl_FragColor=vec4(dustColor,a);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
    }`,
  transparent:true,depthWrite:false,depthTest:true,side:T.FrontSide
 });
 const mesh=new T.InstancedMesh(geo,mat,capacity);
 mesh.name='Jump contact · sandstone dust';mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);mesh.frustumCulled=false;mesh.castShadow=false;mesh.receiveShadow=false;mesh.visible=false;mesh.count=0;mesh.renderOrder=2;scene.add(mesh);
 const slots=Array.from({length:capacity},()=>({active:false,age:0,life:0,x:0,z:0,y:0,dx:0,dz:0,spin:0,scale:0,alpha:0}));
 const o=new T.Object3D(),axis=new T.Vector3(0,0,1),q=new T.Quaternion();
 let emitCount=0,takeoffs=0,landings=0,serial=0;
 function emit(world,kind){
  if(!world||!Number.isFinite(world.x)||!Number.isFinite(world.y)||!Number.isFinite(world.z))return;
  if(kind==='takeoff')takeoffs++;else if(kind==='landing')landings++;else return;
  emitCount++;const impact=kind==='landing';
  for(let i=0;i<countPer;i++){
   let p=slots.find(x=>!x.active);if(!p)p=slots.reduce((a,b)=>a.age/a.life>b.age/b.life?a:b);
   const seed=++serial,angle=i*Math.PI*2/countPer+seed*.21,offset=.12+(i%2)*.055;
   const speed=(impact?.97:.78)*(.82+(i%3)*.12);
   Object.assign(p,{active:true,age:0,life:(impact?.40:.33)+(i%3)*.025,
    x:world.x+Math.cos(angle)*offset,z:world.z+Math.sin(angle)*offset,y:world.y,
    dx:Math.cos(angle)*speed,dz:Math.sin(angle)*speed,spin:seed*2.39996,
    scale:(impact?.42:.34)+(i%2)*.075,alpha:impact?.54:.48});
  }
 }
 function update(dt,camera){
  let n=0;for(const p of slots){if(!p.active)continue;p.age+=Math.max(0,dt);if(p.age>=p.life){p.active=false;continue;}
   const f=p.age/p.life,ease=1-(1-f)**2.5,stretch=p.scale*(.68+1.10*ease);
   // Sink the billboard center against the arena floor. Natural short expansion
   // and outward movement, no sustained smoke cloud or vertical column.
   o.position.set(p.x+p.dx*ease*.40,p.y+.035+stretch*.30,p.z+p.dz*ease*.40);
   o.quaternion.copy(camera.quaternion).multiply(q.setFromAxisAngle(axis,p.spin+.35*f));
   o.scale.set(stretch,stretch*.64,1);o.updateMatrix();
   mesh.setMatrixAt(n,o.matrix);
   opacity.setX(n++,p.alpha*Math.min(1,f/.12)*(1-f)**1.35);
  }
  mesh.count=n;mesh.visible=n>0;
  if(n){mesh.instanceMatrix.needsUpdate=true;opacity.needsUpdate=true;}
 }
 function clear(){for(const p of slots)p.active=false;mesh.visible=false;mesh.count=0;}
 return {emit,update,clear,dispose(){clear();mesh.removeFromParent();geo.dispose();mat.dispose();texture.dispose();},
  inspect:()=>({emitCount,takeoffs,landings,active:mesh.count,capacity,drawCalls:mesh.visible?1:0})};
}
