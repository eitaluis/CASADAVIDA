// MIT Ozmos solar surface, MIT Pyrolux heat/noise puff adapted to Three.js,
// zlib OpenVFX Meteor Strike (impact frames only) and Overhead charge solar graph.
// Original CasaDaVida physical flight, camera and crater. No paid sources.
import {sunVertexShader,sunFragmentShader,coronaVertexShader,coronaFragmentShader} from './solar-ozmos-shader.mjs';
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),sm=x=>{x=clamp(x,0,1);return x*x*(3-2*x);};
export const SOLAR_RADIUS=4.2;
export const SOLAR_CRATER_RADIUS=6.6;
export function createSolarCometVfx({T,scene,camera,renderer,mobile=false,enabled=true,loader=new T.TextureLoader()}){
 const root=new T.Group();root.name='Esfera Solar · cenografia real';scene.add(root);
 const pool=[],active=new Map(),cap=4,holes=Array.from({length:4},()=>new T.Vector4(0,0,0,0)),v=new T.Vector3(),up=new T.Vector3(0,1,0),tmp=new T.Object3D(),skyward=new T.Vector3(0,6.85,0);
 const sphereGeo=new T.SphereGeometry(1,mobile?32:48,mobile?20:32),plane=new T.PlaneGeometry(1,1),sparkGeo=new T.IcosahedronGeometry(.055,0),rockGeo=new T.DodecahedronGeometry(.3,0);
 let ready=false,gpuWarm=false;const atlases={};
 const lights=Array.from({length:enabled?(mobile?2:4):0},()=>{const l=new T.PointLight(0xff7b25,0,38,2);root.add(l);return l;});
 const files={flame:'unity-flame03-hollow-cc0.webp',explosion:'../solar/unity-explosion02hd-cc0.webp'};
 const loaded=enabled?Promise.all(Object.entries(files).map(([k,file])=>new Promise(res=>{const t=loader.load(new URL('../assets/vfx/divine/'+file,import.meta.url).href,()=>res(true),undefined,()=>res(false));t.colorSpace=T.SRGBColorSpace;t.generateMipmaps=false;t.minFilter=t.magFilter=T.LinearFilter;atlases[k]=t;}))).then(x=>x.every(Boolean)):Promise.resolve(true);
 const qt=new T.Quaternion(),spinAxis=new T.Vector3(.24,.96,.16).normalize(),zAxis=new T.Vector3(0,0,1);
 // Carve the visible tile and structural surfaces with a single stable shader.
 const materials=[];
 if(enabled){const floor=scene.getObjectByName('Pavimento estrutural de arenito');let main=scene;while(main.parent)main=main.parent;
  const structure=main.getObjectByName('Pavimento estrutural de arenito');
  if(structure){structure.material=structure.material.clone();materials.push(structure.material);}
  main.traverse(o=>{if(/^Pavimento instanciado /.test(o.name)&&!materials.includes(o.material))materials.push(o.material);});
  for(const m of materials){const old=m.onBeforeCompile;m.onBeforeCompile=(sh,r)=>{old?.(sh,r);sh.uniforms.solarHoles={value:holes};
    sh.vertexShader='varying vec3 vSolarWorld;\n'+sh.vertexShader.replace('#include <worldpos_vertex>',`#include <worldpos_vertex>
      vec4 solarWorld=vec4(transformed,1.0);
      #ifdef USE_INSTANCING
      solarWorld=instanceMatrix*solarWorld;
      #endif
      vSolarWorld=(modelMatrix*solarWorld).xyz;`);
    sh.fragmentShader='varying vec3 vSolarWorld;uniform vec4 solarHoles[4];\n'+sh.fragmentShader.replace('#include <clipping_planes_fragment>',`#include <clipping_planes_fragment>
      for(int i=0;i<4;i++){vec4 h=solarHoles[i];vec2 d=vSolarWorld.xz-h.xz;float ang=atan(d.y,d.x);float r=h.w*(1.+.07*sin(ang*9.)+.045*sin(ang*15.+1.));
       if(h.w>.01 && abs(vSolarWorld.y-h.y)<.85 && length(d)<r)discard;}`);
   };m.customProgramCacheKey=()=> 'cdv-solar-crater-1';m.needsUpdate=true;}
 }
 const solarFrag=sunFragmentShader.replace('uniform float uTime;','uniform float uTime; uniform float uBodyOpacity;').replace('i < 6','i < 3').replace('vec3 pos = vPosition * 2.0','vec3 pos = vPosition * 3.8').replace('uTime * 0.15','uTime * 0.95').replace('vec3(0.8, 0.2, 0.0)','vec3(0.72, 0.055, 0.002)').replace('vec3(1.0, 0.6, 0.1)','vec3(1.0, 0.34, 0.025)').replace('vec3(1.0, 0.95, 0.7)','vec3(1.0, 0.87, 0.35)').replace('smoothstep(-0.4, 0.0, combined)','smoothstep(-0.28, 0.08, combined)').replace('smoothstep(0.0, 0.3, combined)','smoothstep(-0.03, 0.24, combined)').replace('gl_FragColor = vec4(color * brightness, 1.0);','gl_FragColor = vec4(color * brightness * 1.3, uBodyOpacity);\n#include <colorspace_fragment>');
 const uvVert='varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}';
 // Object-local temporal convolution of the real solar shader. During the
 // sub-second fall we render the same rotating body to a small alpha target,
 // then integrate twelve staggered samples along its screen-space velocity.
 // No scene/HUD post-process and no sharp duplicate globes.
 const smearScene=new T.Scene(),smearCamera=new T.OrthographicCamera(-1.08,1.08,1.08,-1.08,.1,10);
 smearCamera.position.set(0,0,4);smearCamera.lookAt(0,0,0);
 const smearMesh=new T.Mesh(sphereGeo,new T.ShaderMaterial({vertexShader:sunVertexShader,fragmentShader:solarFrag,uniforms:{uTime:{value:0},uBodyOpacity:{value:1}},toneMapped:false}));smearScene.add(smearMesh);
 const blurFrag=`varying vec2 vUv;uniform sampler2D body;uniform float strength;
 void main(){vec2 p=(vUv-.5)*vec2(1.16,1.88)+vec2(.5,.33);vec4 acc=vec4(0.);float sum=0.;
 for(int i=0;i<12;i++){float t=float(i)/11.;float w=.34+sin(t*3.14159)*.66;vec2 q=p+vec2(0.,(t*.55-.085)*strength);
 vec4 c=texture2D(body,clamp(q,0.,1.));c.a*=step(0.,q.x)*step(q.x,1.)*step(0.,q.y)*step(q.y,1.);acc+=vec4(c.rgb*c.a,c.a)*w;sum+=w;}
 acc/=sum;
 // Keep the leading half dense and recognizable with a second short,
 // directional exposure; blend both as premultiplied energy.
 vec4 core=vec4(0.);
 for(int j=0;j<5;j++){vec2 q=p+vec2(0.,(float(j)/4.*.15-.045)*strength);vec4 c=texture2D(body,clamp(q,0.,1.));c.a*=step(0.,q.x)*step(q.x,1.)*step(0.,q.y)*step(q.y,1.);core+=vec4(c.rgb*c.a,c.a)*.20;}
 float a=clamp(max(core.a*1.15,acc.a*1.70),0.,1.);
 vec3 rgb=(core.rgb*1.15+acc.rgb*.75)/max(.001,core.a*1.15+acc.a*.75);
 gl_FragColor=vec4(rgb*1.04,a);
 #include <colorspace_fragment>
 }`;
 const oldClear=new T.Color(),oldRect=new T.Vector4(),oldScissor=new T.Vector4(),localCameraQ=new T.Quaternion();
 function renderBodySmear(r){if(!renderer)return;const prev=renderer.getRenderTarget(),alpha=renderer.getClearAlpha(),auto=renderer.autoClear,scissorTest=renderer.getScissorTest();renderer.getClearColor(oldClear);renderer.getViewport(oldRect);renderer.getScissor(oldScissor);
  smearMesh.quaternion.copy(localCameraQ.copy(camera.quaternion).invert().multiply(r.sun.quaternion));smearMesh.material.uniforms.uTime.value=r.sun.material.uniforms.uTime.value;
  try{renderer.setRenderTarget(r.smearTarget);renderer.setScissorTest(false);renderer.setClearColor(0,0);renderer.autoClear=true;renderer.clear(true,true,true);renderer.render(smearScene,smearCamera);}
  finally{renderer.setRenderTarget(prev);renderer.setViewport(oldRect);renderer.setScissor(oldScissor);renderer.setScissorTest(scissorTest);renderer.setClearColor(oldClear,alpha);renderer.autoClear=auto;}
 }
 // The complete original Unity Labs atlases (CC0), preserving alpha.
 const nativeVert='varying vec2 vUv;varying float worldY;void main(){vUv=uv;worldY=(modelMatrix*vec4(position,1.)).y;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}';
 const nativeFrag=`varying vec2 vUv;varying float worldY;uniform sampler2D sheet;uniform float frame,alpha,cols,rows,frames,hollow,ground,trailFade;
 void main(){float f=clamp(frame,0.,frames-1.),k=floor(f),n=min(k+1.,frames-1.);vec2 p=vUv*.985+.0075;
 vec2 uv=(vec2(mod(k,cols),rows-1.-floor(k/cols))+p)/vec2(cols,rows);
 vec2 uv2=(vec2(mod(n,cols),rows-1.-floor(n/cols))+p)/vec2(cols,rows);
 vec4 aa=texture2D(sheet,uv),bb=texture2D(sheet,uv2),c=mix(aa,bb,fract(f));float a=c.a;
 if(hollow>.5){a=max(c.r,max(c.g,c.b));c.rgb/=max(a,.003);}
 else{c.rgb=mix(aa.rgb*aa.a,bb.rgb*bb.a,fract(f))/max(a,.003);}
 a*=smoothstep(ground,ground+1.0,worldY);
 if(ground>-100.){float edges=smoothstep(.01,.11,vUv.x)*(1.-smoothstep(.89,.99,vUv.x))*smoothstep(.0,.12,vUv.y)*(1.-smoothstep(hollow>.5?.70:.86,.99,vUv.y));a*=edges;}
 if(trailFade>.5){a*=smoothstep(.01,.26,vUv.x)*(1.-smoothstep(.74,.99,vUv.x))*smoothstep(.0,.24,vUv.y)*(1.-smoothstep(.70,.99,vUv.y));}
 gl_FragColor=vec4(c.rgb,a*alpha);
 #include <colorspace_fragment>
 }`;
 // Adapt Pyrolux puff density, heat ramp and erosion for WebGL GLSL.
 const puffFrag=`varying vec2 vUv;uniform float age,seed,alpha;
 float hash(vec3 p){return fract(sin(dot(p,vec3(127.1,311.7,74.7)))*43758.5453);}
 float noise(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(hash(i),hash(i+vec3(1,0,0)),f.x),mix(hash(i+vec3(0,1,0)),hash(i+vec3(1,1,0)),f.x),f.y),mix(mix(hash(i+vec3(0,0,1)),hash(i+vec3(1,0,1)),f.x),mix(hash(i+vec3(0,1,1)),hash(i+vec3(1,1,1)),f.x),f.y),f.z);}
 float fbm(vec3 p){float sum=0.,amp=.5;for(int i=0;i<3;i++){sum+=noise(p)*amp;p=p*2.07+vec3(17.1,5.3,11.7);amp*=.5;}return sum/.875;}
 vec3 ramp(float h){vec3 c=mix(vec3(.3,.02,0),vec3(.85,.16,.02),smoothstep(0.,.3,h));c=mix(c,vec3(1.,.5,.08),smoothstep(.25,.65,h));return mix(c,vec3(1.,.92,.55),smoothstep(.65,1.,h));}
 void main(){vec2 q=vUv*2.-1.;vec3 nc=vec3(q*2.2+seed,seed+age*.8);vec2 warp=vec2(noise(nc*.9),noise(nc*.9+7.3))-.5;vec2 qw=q+warp*.60;float n=fbm(nc+vec3(warp*1.5,0));float d=length(qw);float base=smoothstep(0.,.46,clamp(1.-d,0.,1.));float dens=smoothstep(.22+.3*age,.77+.3*age,base*(.25+n*1.25));
 float heat=clamp(1.2-age*.85,0.,1.);float hp=heat*(.35+.75*dens)*(.7+.5*n);vec3 burn=ramp(hp)*1.08;vec3 smoke=vec3(.18,.12,.09)*(.65+.7*n);vec3 c=mix(smoke,burn,smoothstep(.12,.75,heat));gl_FragColor=vec4(c,dens*alpha*(1.-smoothstep(.84,1.1,age)));\n#include <colorspace_fragment>\n}`;
 function material(fragment,uniforms,blending=T.NormalBlending){return new T.ShaderMaterial({vertexShader:uvVert,fragmentShader:fragment,uniforms,transparent:true,depthWrite:false,side:T.DoubleSide,blending,toneMapped:false});}
 function nativeMaterial(id){const flame=id==='flame';return new T.ShaderMaterial({vertexShader:nativeVert,fragmentShader:nativeFrag,uniforms:{sheet:{value:atlases[id]},frame:{value:0},alpha:{value:0},cols:{value:flame?16:5},rows:{value:flame?4:5},frames:{value:flame?64:25},hollow:{value:flame?1:0},ground:{value:-1000},trailFade:{value:0}},transparent:true,depthWrite:false,side:T.DoubleSide,blending:flame?T.AdditiveBlending:T.NormalBlending,toneMapped:false});}
 function bowlGeometry(){
  const pos=[],col=[],idx=[],N=64,R=10;
  for(let j=0;j<=R;j++){const f=j/R;for(let i=0;i<=N;i++){const a=i/N*2*Math.PI,rand=1+.07*Math.sin(a*9)+.045*Math.sin(a*15+1),r=f*rand,y=-.70*(1-f*f)+.045*Math.sin(a*16+j*.96)*f;pos.push(Math.cos(a)*r,y,Math.sin(a)*r);const c=new T.Color(0x3b231b).lerp(new T.Color(0xa27a50),Math.pow(f,2.4));c.multiplyScalar(.86+.14*Math.sin(i*3.7+j*5.3));col.push(c.r,c.g,c.b);}}
  for(let j=0;j<R;j++)for(let i=0;i<N;i++){const a=j*(N+1)+i,b=a+N+1;idx.push(a,b,a+1,b,b+1,a+1);}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('color',new T.Float32BufferAttribute(col,3));g.setIndex(idx);g.computeVertexNormals();return g;
 }
 const bowlGeo=bowlGeometry(),bowlMat=new T.MeshStandardMaterial({vertexColors:true,roughness:1,side:T.DoubleSide}),rockMat=new T.MeshStandardMaterial({color:0xa27a52,roughness:1}),sparkMat=new T.MeshBasicMaterial({color:0xffb342,transparent:true,opacity:.95,depthWrite:false,blending:T.AdditiveBlending,toneMapped:false});
 function make(){
  const group=new T.Group();root.add(group);group.visible=false;
  const sun=new T.Mesh(sphereGeo,new T.ShaderMaterial({vertexShader:sunVertexShader,fragmentShader:solarFrag,uniforms:{uTime:{value:0},uBodyOpacity:{value:1}},transparent:true,depthWrite:true,toneMapped:false}));group.add(sun);
  const corona=new T.Mesh(sphereGeo,new T.ShaderMaterial({vertexShader:coronaVertexShader,fragmentShader:coronaFragmentShader,uniforms:{uTime:{value:0}},transparent:true,depthWrite:false,blending:T.AdditiveBlending,side:T.FrontSide,toneMapped:false}));group.add(corona);
  const smearTarget=new T.WebGLRenderTarget(mobile?192:320,mobile?192:320,{depthBuffer:true,stencilBuffer:false,format:T.RGBAFormat,minFilter:T.LinearFilter,magFilter:T.LinearFilter});
  const ghost=new T.Mesh(plane,material(blurFrag,{body:{value:smearTarget.texture},strength:{value:1}}));ghost.renderOrder=71;group.add(ghost);const ghosts=[ghost],trails=[];
  const flareCount=mobile?14:22,flares=Array.from({length:flareCount},(_,i)=>{let m=new T.Mesh(plane,nativeMaterial('flame'));m.renderOrder=72+i*.001;group.add(m);return m;});
  // Real Explosion02 frames, multiple pooled lobes across a very broad
  // ground blast; mobile uses five rather than seven, same world extent.
  const blast=Array.from({length:mobile?5:7},(_,i)=>{const m=new T.Mesh(plane,nativeMaterial('explosion'));m.renderOrder=66+i*.001;group.add(m);return m;});
  const puffCount=mobile?3:5,puffs=Array.from({length:puffCount},(_,i)=>{let m=new T.Mesh(plane,material(puffFrag,{age:{value:0},seed:{value:i*4.19},alpha:{value:0}}));group.add(m);return m;});
  const sparks=new T.InstancedMesh(sparkGeo,sparkMat,mobile?48:84),rocks=new T.InstancedMesh(rockGeo,rockMat,mobile?24:42);for(const m of [sparks,rocks]){m.frustumCulled=false;m.instanceMatrix.setUsage(T.DynamicDrawUsage);group.add(m);}
  const bowl=new T.Mesh(bowlGeo,bowlMat);bowl.receiveShadow=true;group.add(bowl);const light={position:new T.Vector3(),intensity:0};
  const r={group,sun,corona,ghost,ghosts,trails,smearTarget,flares,blast,puffs,sparks,rocks,bowl,light,slot:pool.length,age:0,center:new T.Vector3(),origin:new T.Vector3(),target:new T.Vector3()};pool.push(r);return r;
 }
 function hide(r){for(const m of [r.sun,r.corona,...r.ghosts,...r.trails,r.sparks,r.rocks,r.bowl,...r.flares,...r.blast,...r.puffs])m.visible=false;r.light.intensity=0;holes[r.slot].w=0;r.blastSpan=0;}
 function free(r){hide(r);active.delete(r.id);r.group.visible=false;r.id=null;}
 function event(phase,e){
  if(!enabled||e.spell!=='fire-comet')return;
  if(phase==='charge'){const r=pool.find(x=>!x.id);if(!r)return;r.id=e.id;r.actor=e.actor;r.group.visible=true;r.stage='charge';r.age=0;r.origin.copy(e.origin).add(skyward);r.center.copy(r.origin);r.target.copy(e.point);active.set(r.id,r);return;}
  const r=active.get(e.id);if(!r)return;
  if(phase==='cancel'||phase==='end'){free(r);return;}
  if(phase==='release'){r.stage='flight';r.age=0;r.origin.copy(e.origin);r.target.copy(e.point);r.flight=e.flight??.92;return;}
  if(phase==='impact'){r.stage='impact';r.age=0;r.target.copy(e.point);r.craterDuration=e.duration??20;r.rocksSettled=false;return;}
 }
 function put(r,count,fn){r.sparks.visible=count>0;r.sparks.count=count;for(let i=0;i<count;i++){const [p,size,stretch]=fn(i,count);tmp.position.copy(p);tmp.scale.set(size,size*(stretch||1),size);tmp.rotation.set(0,0,0);tmp.updateMatrix();r.sparks.setMatrixAt(i,tmp.matrix);}r.sparks.instanceMatrix.needsUpdate=true;}
 const bill=(m,p,w,h,age,alpha)=>{m.visible=alpha>.005;m.position.copy(p);m.scale.set(w,h,1);if(camera)m.quaternion.copy(camera.quaternion);if(m.material.uniforms.age)m.material.uniforms.age.value=age;m.material.uniforms.alpha.value=alpha;};
 function globe(r,rad,t,stretch=1,direction=null){
  r.sun.visible=rad>.025;r.sun.position.copy(r.center);r.sun.scale.set(rad,rad*stretch,rad);r.sun.material.uniforms.uTime.value=t;r.sun.material.uniforms.uBodyOpacity.value=1;r.sun.material.depthWrite=true;r.sun.quaternion.identity();if(direction)r.sun.quaternion.setFromUnitVectors(up,direction);r.sun.quaternion.multiply(qt.setFromAxisAngle(direction?up:spinAxis,t*1.12));r.surfaceSpin=t*1.12;
  r.corona.visible=r.sun.visible;r.corona.position.copy(r.center);r.corona.scale.copy(r.sun.scale).multiplyScalar(1.10);r.corona.quaternion.copy(r.sun.quaternion);r.corona.material.uniforms.uTime.value=t;
  const cq=camera?.quaternion??new T.Quaternion();
  // Native Flame03 tongues erupt out of the circumference and rotate
  // with the turbulent orb. Different phase offsets avoid a static corona.
  for(let i=0;i<r.flares.length;i++){
   const a=i/r.flares.length*6.283+t*1.12,p=new T.Vector3(Math.cos(a)*rad*.96,Math.sin(a)*rad*.96,.10*rad).applyQuaternion(cq).add(r.center);
   const m=r.flares[i];bill(m,p,rad*.62,rad*1.12,0,.90*sm(rad/.5));m.quaternion.multiply(qt.setFromAxisAngle(zAxis,a-Math.PI/2+.19*Math.sin(t*5+i)));m.material.uniforms.ground.value=-1000;
   m.material.uniforms.frame.value=(t*28+i*9.8)%64;
  }
  r.light.position.copy(r.center).y-=rad*.44;r.light.intensity=rad*rad*5.6;
 }
 function charge(r){const t=r.age,f=sm((t-.90)/2.18),rad=SOLAR_RADIUS*f;r.center.copy(r.origin);globe(r,rad,t);
  // Overhead solar variant from OpenVFX: rotating motes / six streams
  // converging toward the fixed sphere center; no growing object anchored to hand.
  const count=r.sparks.instanceMatrix.count;
  put(r,t>.83?count:0,(i,n)=>{const q=(i/n+t*.72)%1,theta=i%6*Math.PI/3+q*6.0+t*2.1,rr=(1-q)*(5.7+Math.sin(i*3.1)*1.5)+Math.max(.1,rad)*q,p=r.center.clone().add(new T.Vector3(Math.cos(theta)*rr,-(1-q)*5.5+Math.sin(i*2.3+t)*.65,Math.sin(theta)*rr));return [p,(.16+.56*q)*sm((t-.83)/.24),3.4];});
 }
 function flight(r){let q=clamp(r.age/r.flight,0,1),f=Math.pow(q,1.35),target=r.target.clone().add(new T.Vector3(0,SOLAR_RADIUS*.90,0));r.center.copy(r.origin).lerp(target,f);r.center.y+=Math.sin(q*Math.PI)*.70;const direction=target.clone().sub(r.origin).normalize();globe(r,SOLAR_RADIUS,r.age+3.3,1+.12*Math.sin(q*Math.PI),direction);
  const streak=sm(q/.10)*(1-sm((q-.985)/.015));
  // Velocity projection, with the natural vertical descent retained even
  // when looking nearly straight along the travel axis.
  const cameraUp=new T.Vector3(0,1,0).applyQuaternion(camera.quaternion),cameraRight=new T.Vector3(1,0,0).applyQuaternion(camera.quaternion);
  const sx=direction.dot(cameraRight),sy=direction.dot(cameraUp),angle=Math.atan2(sy,sx)-Math.PI/2;
  const screenDir=cameraRight.multiplyScalar(sx).addScaledVector(cameraUp,sy).normalize();
  if(screenDir.lengthSq()<.01)screenDir.set(0,-1,0);
  r.ghost.visible=streak>.01;r.ghost.position.copy(r.center).addScaledVector(screenDir,-1.53);r.ghost.quaternion.copy(camera.quaternion).multiply(qt.setFromAxisAngle(zAxis,angle));
  const diameter=SOLAR_RADIUS*2.08;r.ghost.scale.set(diameter*1.16,diameter*1.88,1);
  r.ghost.material.uniforms.strength.value=.80+.20*streak;
  if(r.ghost.visible){renderBodySmear(r);r.sun.material.uniforms.uBodyOpacity.value=.43;r.sun.material.depthWrite=false;r.corona.visible=false;}
  put(r,mobile?22:38,(i,n)=>{const a=i*2.399,q=i/n,p=r.center.clone().addScaledVector(direction,-SOLAR_RADIUS*(.65+.46*q)).add(new T.Vector3(Math.sin(a)*.9,Math.cos(a*2)*.7,Math.cos(a)*.9));return [p,Math.max(0,1-q),1.5];});
 }
 function impact(r){const t=r.age,fade=1-sm((t-(r.craterDuration-1.1))/1.1),grow=sm(t/.32),rad=SOLAR_CRATER_RADIUS*grow*fade,p=r.target;
  holes[r.slot].set(p.x,p.y,p.z,rad);r.bowl.visible=rad>.04;r.bowl.position.copy(p).y+=.012;r.bowl.scale.set(rad,1.48*fade,rad);r.light.position.copy(p).y+=1.4;r.light.intensity=220*Math.exp(-t*5.8)+32*Math.exp(-t*2);
  r.rocks.visible=rad>.05;if(!r.rocksSettled||fade<.999){r.rocks.count=r.rocks.instanceMatrix.count;for(let i=0;i<r.rocks.count;i++){const a=i*2.399,rr=(.94+.38*(i%9)/9)*rad,fly=Math.min(1,t/.85),factor=.32+.68*fly;tmp.position.set(p.x+Math.cos(a)*rr*factor,p.y+.16+Math.sin(fly*Math.PI)*(1.8+(i%5)*.25),p.z+Math.sin(a)*rr*factor);tmp.rotation.set(a+fly*2,a*3,a*.6);tmp.scale.setScalar((.44+(i%7)*.14)*grow*fade);tmp.updateMatrix();r.rocks.setMatrixAt(i,tmp.matrix);}r.rocks.instanceMatrix.needsUpdate=true;if(t>=.9&&fade>=.999)r.rocksSettled=true;}
  // Once the blast is over, only static bowl/rim instances and shader aperture remain.
  if(t>2.1)return;
  // The earlier blast's flames used a ~5.3m radial spread. The new
  // authentic CC0 Explosion02 sequence spans ~15m radially (≈3x VISUAL).
  // Gameplay radius stays 4.2m; the wider visual crater does not add damage.
  const sweep=1-Math.exp(-t*7.6),visualRadius=15.0*sweep,blastFade=1-sm((t-.80)/.75);
  r.blastSpan=blastFade>.005?visualRadius*2:0;
  for(let i=0;i<r.blast.length;i++){
   const a=i*2.399,lag=i*.024,local=Math.max(0,t-lag),rr=i===0?0:visualRadius*(.56+.24*(i%3)/2),pos=p.clone().add(new T.Vector3(Math.cos(a)*rr,2.1+3.8*sm(local/.50)*(i===0?1:.62),Math.sin(a)*rr));
   const m=r.blast[i],size=(i===0?23.0:17.5)*(.80+.20*sm(local/.32));bill(m,pos,size,size*.82,0,local<1.8?blastFade:0);m.material.uniforms.frame.value=Math.min(24,local*17.2);m.material.uniforms.ground.value=p.y;
  }
  // Low ring of actual flames races outward with the shockfront; it is
  // visual only, not a damaging secondary wall. Different sprite phases.
  for(let i=0;i<r.flares.length;i++){
    const a=i/r.flares.length*6.283+t*.17,rr=visualRadius*(.87+.055*Math.sin(i*8.2)),pos=p.clone().add(new T.Vector3(Math.cos(a)*rr,1.25+.65*Math.sin(Math.min(1,t)*Math.PI),Math.sin(a)*rr)),m=r.flares[i];
    bill(m,pos,5.5,5.0,0,sm(t/.16)*(1-sm((t-.48)/.76))*.92);m.material.uniforms.frame.value=(t*30+i*7.2)%64;m.material.uniforms.ground.value=p.y;
  }
  // A few original pyro embers at the center only, behind authentic blast.
  for(let i=0;i<r.puffs.length;i++){const a=i*2.399,rr=sweep*3.0,pos=p.clone().add(new T.Vector3(Math.cos(a)*rr,1.6+2.6*sm(t/.5),Math.sin(a)*rr));bill(r.puffs[i],pos,4.0,4.2,Math.min(1.1,t*.78),.38*(1-sm((t-.74)/.55)));}

  put(r,t<1.6?(mobile?42:72):0,(i,n)=>{const a=i*2.399,rr=(1-Math.exp(-t*4))*14.8*(.4+.6*i/n),puff=p.clone().add(new T.Vector3(Math.cos(a)*rr,Math.max(.1,t*5-t*t*3)*(1+.45*Math.sin(i*4)),Math.sin(a)*rr));return [puff,(1-sm(t/1.6))*(.5+i/n),2.0];});
 }
 function update(dt,zone){for(const r of [...active.values()]){r.age+=clamp(dt||0,0,.12);hide(r);if(zone!=='first-nome'){free(r);continue;}if(r.stage==='charge')charge(r);else if(r.stage==='flight')flight(r);else impact(r);}const brightest=[...active.values()].filter(r=>r.light.intensity>.001).sort((a,b)=>b.light.intensity-a.light.intensity);for(let i=0;i<lights.length;i++){const l=lights[i],r=brightest[i];l.intensity=r?.light.intensity??0;if(r)l.position.copy(r.light.position);}}
 async function prepareGpu(){if(!enabled)return true;if(!await loaded)return false;while(pool.length<cap)make();ready=true;for(const tex of Object.values(atlases))renderer?.initTexture?.(tex);const r=pool[0],stage=new T.Scene();stage.add(r.group);r.group.visible=true;r.group.traverse(o=>o.visible=true);try{await renderer?.compileAsync?.(stage,camera);await renderer?.compileAsync?.(smearScene,smearCamera);gpuWarm=true;}finally{root.add(r.group);free(r);}return true;}
 function exposure(){let w=0;for(const r of active.values())w=Math.max(w,r.stage==='charge'?sm((r.age-.9)/2):r.stage==='flight'?1:Math.exp(-r.age*2.9));return w;}
 function framing(player){const list=[...active.values()].filter(r=>r.stage==='charge'&&r.origin.distanceTo(player)<33);if(!list.length)return null;const r=list.sort((a,b)=>a.origin.distanceTo(player)-b.origin.distanceTo(player))[0];return {point:r.origin.clone(),caster:r.origin.clone().sub(skyward),weight:sm((r.age-.35)/.95),radius:SOLAR_RADIUS*sm((r.age-.90)/2.18)};}
 function fallShake(player){let n=0;for(const r of active.values())if(r.stage==='flight'){const q=clamp(r.age/r.flight,0,1),near=clamp(1-r.center.distanceTo(player)/42,.16,1);n=Math.max(n,(.33+.67*q)*near); }return n;}
 function impactPulse(player){let n=0;for(const r of active.values())if(r.stage==='impact')n=Math.max(n,Math.exp(-r.age*9)*clamp(1-r.target.distanceTo(player)/38,0,1));return n;}
 function clear(){for(const r of [...active.values()])free(r);for(const l of lights)l.intensity=0;}
 function dispose(){clear();for(const r of pool)r.smearTarget.dispose();smearMesh.material.dispose();root.removeFromParent();root.traverse(o=>{if(o.isMesh&&!o.isInstancedMesh)o.material?.dispose();});for(const g of [sphereGeo,plane,sparkGeo,rockGeo,bowlGeo])g.dispose();for(const tex of Object.values(atlases))tex.dispose();bowlMat.dispose();rockMat.dispose();sparkMat.dispose();}
 return {event,update,prepareGpu,clear,dispose,exposure,framing,fallShake,impactPulse,status:()=>({ready,gpuWarm,explosionSource:'Unity Labs Explosion02HD + Flame03-hollow CC0',active:[...active.values()].map(r=>({id:r.id,actor:r.actor,stage:r.stage,age:r.age,center:r.center.toArray(),origin:r.origin.toArray(),radius:(r.sun.visible||r.ghost.visible)?r.sun.scale.x:0,crater:holes[r.slot].w,light:r.light.intensity,particles:r.sparks.visible?r.sparks.count:0,blur:r.ghost.visible,blurLayers:r.ghost.visible?17:0,surfaceSpin:r.surfaceSpin??0,flames:r.flares.filter(f=>f.visible).length,blastSpan:r.blastSpan??0,blastLayers:r.blast.filter(f=>f.visible).length,blastFrame:r.blast[0].material.uniforms.frame.value})),exposure:exposure()})};
}
