// Lightweight private Avatar materialization visual. Only appearance, no combat
// authority/rig changes. Adapted vertical masking/border/wave principle from
// Guillermo Angel, VerticalDissolve (MIT, 2018), and Fresnel falloff principle
// from Anderson Mancini FakeGlowMaterial (MIT, 2024). Full notices in licenses/.
// Original Three GLSL + local CC0 Kenney spark texture; no Unity sample assets.
export const AVATAR_REVEAL_SECONDS=1.55;
export const AVATAR_DISSOLVE_SECONDS=1.25;
export function createAvatarMaterialization({THREE:T,pivot,mobile=false}){
 const progress={value:0},avHeight={value:7.6},avRevealWorld={value:0},now={value:0};
 const count=mobile?28:44,maxSamples=mobile?160:240;
 const pos=new Float32Array(count*3),alpha=new Float32Array(count),sizes=new Float32Array(count);
 const sample=[],eligible=[],world=new T.Vector3(),local=new T.Vector3(),inverse=new T.Matrix4(),scale={value:1};
 const hash=i=>((Math.sin(i*127.13+19.8)*43758.5453)%1+1)%1;
 let points=null,pGeo=null,pMat=null,last=0,breaking=false,disposed=false;
 function decorate(shader){
  const before=shader.fragmentShader;
  shader.uniforms.avatarProgress=progress;shader.uniforms.avatarHeight=avHeight;shader.uniforms.avatarFrontY=avRevealWorld;shader.uniforms.avatarFxTime=now;
  const pre=`
  uniform float avatarProgress,avatarHeight,avatarFrontY,avatarFxTime;
  float avHash(vec3 p){return fract(sin(dot(p,vec3(127.1,311.7,74.7)))*43758.5453);}
  float avNoise(vec3 p){
   vec3 i=floor(p),f=fract(p),u=f*f*(3.-2.*f);
   return mix(mix(mix(avHash(i),avHash(i+vec3(1,0,0)),u.x),mix(avHash(i+vec3(0,1,0)),avHash(i+vec3(1,1,0)),u.x),u.y),
   mix(mix(avHash(i+vec3(0,0,1)),avHash(i+vec3(1,0,1)),u.x),mix(avHash(i+vec3(0,1,1)),avHash(i+vec3(1,1,1)),u.x),u.y),u.z);
  }
  // Noise-driven vertical mask and two irregular wave directions, as in the
  // VerticalDissolve reference; normalized for skinned world-space bodies.
  float avDelta(vec3 p,float y){
   float t=avatarFxTime;
   float n=avNoise(p*vec3(15.,15.,15.)+vec3(0.,t*.45,t*.17));
   float wave=(n-.5)*.043+(sin(p.x*26.+n*3.+t*4.)+sin(p.z*23.-n*2.-t*3.))*.007;
   return (avatarFrontY-y)/max(avatarHeight,.1)+wave;
  }
  float avEdge(float d){return 1.-smoothstep(.008,.051,abs(d));}
  `;
  shader.fragmentShader=pre+before.replace('float front=1.-smoothstep(revealY-.12,revealY+.15,modelHeight);',`
    float avD=avDelta(modelVertex,modelHeight);
    float avTransition=smoothstep(.0,.055,avatarProgress)*(1.-smoothstep(.94,1.,avatarProgress));
    float front=avatarProgress>=.999?1.:smoothstep(-.013,.016,avD)*smoothstep(.0,.03,avatarProgress);
    float avBorder=avEdge(avD)*avTransition;
  `).replace('float sweep=exp(-pow((modelHeight-revealY)/.16,2.));','float sweep=avBorder*.55;')
  .replace('#include <opaque_fragment>',`
    // Fresnel falloff plus emissive border; the brightest strip is narrow,
    // so transparency and anatomy stay readable rather than whitewashing.
    float avFacing=abs(dot(normalize(normal),normalize(vViewPosition)));
    float avRim=pow(max(0.,1.-avFacing),2.4);
    float avShimmer=.70+.30*avNoise(modelVertex*38.+vec3(avatarFxTime*2.5,0.,0.));
    float avCore=1.-smoothstep(.003,.013,abs(avD));
    vec3 avHot=vec3(1.65,.56,.038),avWhite=vec3(1.8,1.50,.76);
    outgoingLight=mix(outgoingLight,avHot*(.9+.30*avShimmer),avBorder*.88);
    outgoingLight+=avWhite*avCore*avTransition*(.42+.32*avRim);
    diffuseColor.a=max(diffuseColor.a,front*avBorder*(.82+.14*avRim));
    #include <opaque_fragment>
  `);
  if(shader.fragmentShader===pre+before||!shader.fragmentShader.includes('float avD=avDelta'))throw Error('Avatar reveal adapter expects the existing gold front marker');
 }
 function bind(meshes,sparkMap){
  if(points)return;
  const filtered=meshes.filter(m=>m.isMesh&&m.geometry?.attributes.position?.count);
  const total=filtered.reduce((n,m)=>n+m.geometry.attributes.position.count,0);
  for(const m of filtered){
   const len=m.geometry.attributes.position.count,n=Math.max(10,Math.round(maxSamples*len/Math.max(1,total)));
   for(let i=0;i<n;i++){const index=Math.min(len-1,Math.floor((i+.28+hash(i)*.44)*len/n));sample.push({m,index,p:new T.Vector3(),distance:0});}
  }
  pGeo=new T.BufferGeometry();pGeo.setAttribute('position',new T.BufferAttribute(pos,3).setUsage(T.DynamicDrawUsage));pGeo.setAttribute('vAlpha',new T.BufferAttribute(alpha,1).setUsage(T.DynamicDrawUsage));pGeo.setAttribute('vSize',new T.BufferAttribute(sizes,1));
  for(let i=0;i<count;i++)sizes[i]=.035+hash(i+771)*.06;
  pMat=new T.ShaderMaterial({transparent:true,depthTest:true,depthWrite:false,blending:T.AdditiveBlending,toneMapped:false,
   uniforms:{sparkMap:{value:sparkMap},scale},
   vertexShader:`attribute float vAlpha,vSize; uniform float scale; varying float a;void main(){vec4 mv=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*mv;gl_PointSize=clamp(vSize*scale*210./max(1.,-mv.z),1.8,10.);a=vAlpha;}`,
   fragmentShader:`uniform sampler2D sparkMap;varying float a;void main(){vec2 uv=gl_PointCoord;float tex=texture2D(sparkMap,uv).a;float r=length(uv-.5)*2.;float soft=pow(max(0.,1.-r),1.5);float inner=exp(-r*r*20.);gl_FragColor=vec4(vec3(1.7,.78,.09)*soft+vec3(1.8,1.5,.78)*inner,a*max(tex*.87,soft*.58));}`
  });
  points=new T.Points(pGeo,pMat);points.frustumCulled=false;points.visible=false;points.renderOrder=12;points.name='Avatar · partículas na frente de dissolução (Kenney CC0)';pivot.add(points);

 }
 function update({active,requested=1,height=7.6,floor=0,dt=1/60}){
  if(disposed)return 0;
  dt=Math.max(0,Math.min(.10,Number(dt)||0));now.value+=dt;
  const target=active?Math.min(1,Math.max(0,Number(requested)||0)):0;
  const speed=1/(active?AVATAR_REVEAL_SECONDS:AVATAR_DISSOLVE_SECONDS);
  const p=progress.value;progress.value=target>p?Math.min(target,p+speed*dt):Math.max(target,p-speed*dt);
  avHeight.value=Math.max(.1,height);avRevealWorld.value=floor+height*progress.value;breaking=!active&&progress.value>0;
  last=progress.value;return last;
 }
 function paint(){
  if(!points||disposed)return;
  const p=progress.value,t=now.value;
  const alive=p>.006&&p<.996;if(!alive){points.visible=false;eligible.length=0;return;}
  pivot.updateWorldMatrix(true,true);inverse.copy(pivot.matrixWorld).invert();scale.value=pivot.matrixWorld.getMaxScaleOnAxis();
  eligible.length=0;const band=avHeight.value*.088;
  // Evaluate a small cached set of actual deformed surface vertices, never a
  // full per-frame mesh scan. Positions are in shared pivot-local coordinates.
  for(const s of sample){
   s.m.getVertexPosition(s.index,world);world.applyMatrix4(s.m.matrixWorld);
   const dy=Math.abs(world.y-avRevealWorld.value);
   if(dy<=band){s.p.copy(world).applyMatrix4(inverse);s.distance=dy;eligible.push(s);}
  }
  if(!eligible.length){points.visible=false;return;}
  points.visible=true;
  const transition=Math.min(1,p*12,(1-p)*12);
  for(let i=0;i<count;i++){
   const s=eligible[(i*17+Math.floor(t*.85))%eligible.length],ph=(hash(i+200)+t*(.95+hash(i)*.72))%1;
   const r=Math.hypot(s.p.x,s.p.z),angle=r>.02?Math.atan2(s.p.z,s.p.x):i*2.399;
   const a=angle+ph*.65+(hash(i+199)-.5)*1.3,rise=breaking?(.06+.17*ph):ph*.10;
   const dist=.02+ph*.20;
   pos[i*3]=s.p.x+Math.cos(a)*dist;pos[i*3+1]=s.p.y+rise-.04;pos[i*3+2]=s.p.z+Math.sin(a)*dist;
   alpha[i]=transition*Math.sin(Math.PI*ph)*(.50+.50*hash(i+13))*.85;
  }
  pGeo.attributes.position.needsUpdate=pGeo.attributes.vAlpha.needsUpdate=true;

 }
 function reset(){progress.value=0;breaking=false;last=0;eligible.length=0;if(points)points.visible=false;}
 function dispose(){if(disposed)return;reset();disposed=true;points?.removeFromParent();pGeo?.dispose();pMat?.dispose();sample.length=eligible.length=0;}
 return {decorate,bind,update,paint,reset,dispose,get progress(){return progress.value;},status:()=>({progress:progress.value,breaking,samples:sample.length,frontCandidates:eligible.length,particles:points?.visible?count:0,filaments:0})};
}
