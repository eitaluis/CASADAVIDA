// One transparent instanced screen draw, before HTML HUD. No framebuffer copy,
// no global blur, no offscreen render. Streaks converge toward the actual
// conjurer's projection and remain in the outer frame.
export function createDrainPeripheralWind(T,renderer,{mobile=false,reduced=()=>false}={}){
 const scene=new T.Scene(),camera=new T.OrthographicCamera(-1,1,1,-1,0,1);
 const count=mobile?8:12,geometry=new T.PlaneGeometry(1,1),alpha=new T.InstancedBufferAttribute(new Float32Array(count),1).setUsage(T.DynamicDrawUsage);
 geometry.setAttribute('windOpacity',alpha);
 const mat=new T.ShaderMaterial({transparent:true,depthTest:false,depthWrite:false,toneMapped:false,
 vertexShader:`attribute float windOpacity;varying vec2 vUv;varying float vAlpha;
 void main(){vUv=uv;vAlpha=windOpacity;gl_Position=instanceMatrix*vec4(position,1.);}`,
 fragmentShader:`varying vec2 vUv;varying float vAlpha;
 void main(){float u=vUv.x,v=vUv.y-.5;float core=exp(-v*v*29.);float halo=exp(-v*v*8.);
 float ends=pow(sin(u*3.14159265),1.3);float head=smoothstep(.05,.68,u);
 float a=vAlpha*ends*(core*.66+halo*.24)*(.38+.62*head);
 gl_FragColor=vec4(.81,.76,1.,a);
 #include <colorspace_fragment>
 }`});
 const mesh=new T.InstancedMesh(geometry,mat,count);mesh.frustumCulled=false;mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);scene.add(mesh);
 const m=new T.Matrix4(),projected=new T.Vector3(),target=new T.Vector2();let smooth=0,time=0,draws=0,state={active:false,weight:0,streaks:0,target:null};
 // Corners first, then staggered edges; both directions remain symmetrical.
 const anchors=[[-1.17,.98],[1.17,.98],[-1.17,-.98],[1.17,-.98],[-.58,1.15],[.58,-1.15],[-.58,-1.15],[.58,1.15],[-1.18,.35],[1.18,-.35],[-1.18,-.35],[1.18,.35]];
 function update(dt,weight,point,viewCamera,{suppressed=false}={}){
  if(reduced()||suppressed){smooth=0;mesh.visible=false;state={active:false,weight:0,streaks:0,target:null};return;}
  const w=point&&viewCamera?Math.max(0,Math.min(1,weight)):0;
  smooth+=(w-smooth)*(1-Math.exp(-Math.max(0,dt)*9));if(w===0&&smooth<.005)smooth=0;
  if(point&&viewCamera){projected.copy(point).project(viewCamera);if(projected.z>-1&&projected.z<1){target.set(T.MathUtils.clamp(projected.x,-.8,.8),T.MathUtils.clamp(projected.y,-.8,.8));}}
  if(smooth<=.004){mesh.visible=false;state={active:false,weight:0,streaks:0,target:null};return;}
  time+=Math.max(0,dt);const aspect=Math.max(.5,viewCamera?.aspect??1);
  for(let i=0;i<count;i++){
   const [sx,sy]=anchors[i],phase=(time*(1.10+(i%3)*.08)+i*.173)%1;
   // Path terminates at the outer third. The bright front and soft motion
   // blur tail flow inward; the spell/actors at screen center stay legible.
   const progress=.04+.40*phase,x=sx+(target.x-sx)*progress,y=sy+(target.y-sy)*progress;
   let dx=(target.x-sx)*aspect,dy=target.y-sy,len=Math.hypot(dx,dy)||1;dx/=len;dy/=len;
   const width=(.32+(i%4)*.08)*(1-.31*phase),height=.044+(i%3)*.013;
   m.set(dx*width/aspect,-dy*height/aspect,0,x,dy*width,dx*height,0,y,0,0,1,0,0,0,0,1);mesh.setMatrixAt(i,m);
   alpha.setX(i,smooth*Math.sin(phase*Math.PI)*(.68+(i%3)*.11));
  }
  mesh.instanceMatrix.needsUpdate=true;alpha.needsUpdate=true;mesh.visible=true;state={active:true,weight:smooth,streaks:count,target:target.toArray()};
 }
 function render(){if(!mesh.visible||smooth<=.004)return;const auto=renderer.autoClear;try{renderer.autoClear=false;renderer.render(scene,camera);draws++;}finally{renderer.autoClear=auto;}}
 mesh.visible=false;
 return {update,render,inspect:()=>({...state,draws}),dispose(){geometry.dispose();mat.dispose();}};
}
