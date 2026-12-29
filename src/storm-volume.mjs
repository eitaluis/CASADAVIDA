// True bounded 3D density, not a billboard. A single back-face proxy raymarches
// a turbulent oblate cloud bank, using fixed spatial noise and optical depth.
// Mobile uses 16 steps, desktop 24; no multi-layer sprites/volume allocations.
export function createStormVolume(T,{parent,mobile=false}){
 const geom=new T.BoxGeometry(2,2,2);
 const uniforms={cameraLocal:{value:new T.Vector3()},phase:{value:0},opening:{value:0},flash:{value:0},seed:{value:0}};
 const mat=new T.ShaderMaterial({uniforms,side:T.BackSide,depthWrite:false,transparent:true,toneMapped:false,vertexShader:`
 varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}
 `,fragmentShader:`
 varying vec3 p;uniform vec3 cameraLocal;uniform float phase,opening,flash,seed;
 float hash(vec3 x){return fract(sin(dot(x,vec3(127.1,311.7,74.7))+seed*3.77)*43758.5453);}
 float noise(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);
 return mix(mix(mix(hash(i),hash(i+vec3(1,0,0)),f.x),mix(hash(i+vec3(0,1,0)),hash(i+vec3(1,1,0)),f.x),f.y),mix(mix(hash(i+vec3(0,0,1)),hash(i+vec3(1,0,1)),f.x),mix(hash(i+vec3(0,1,1)),hash(i+vec3(1,1,1)),f.x),f.y),f.z);}
 float density(vec3 v){
  float r=length(v.xz),th=phase*.27+(.4-r)*1.10,c=cos(th),s=sin(th);
  vec3 q=vec3(c*v.x-s*v.z,v.y,s*v.x+c*v.z);
  // Distinct 3D cloud lobes. Rotating layer geometry is implicitly sampled,
  // including when viewed from below, from the side or from above.
  float d=1.-length((q-vec3(0.,.13,0.))*vec3(2.1,1.22,2.1));
  for(int i=0;i<8;i++){
   float k=float(i),a=k*.785398,rad=.57+.05*sin(k*2.13),y=-.08+.24*sin(k*2.63);
   vec3 center=vec3(cos(a)*rad,y,sin(a)*rad);vec3 scale=vec3(2.6+.35*sin(k*4.2),1.45+.36*cos(k*3.2),2.6+.35*cos(k*3.8));
   d=max(d,1.-length((q-center)*scale));
  }
  vec3 w=q*vec3(5.8,4.,5.8)+vec3(0,phase*.04,0);
  float n=noise(w)*.69+noise(w*2.17+9.)*.31;
  float shape=smoothstep(-.13,.28,d+(n-.49)*.57);
  return shape*opening*(.64+.36*n);
 }
 void main(){
  vec3 ro=cameraLocal,rd=normalize(p-ro);vec3 invD=1./(rd+sign(rd)*.0001+vec3(.000001));
  vec3 a=(-1.-ro)*invD,b=(1.-ro)*invD,vmin=min(a,b),vmax=max(a,b);
  float enter=max(0.,max(vmin.x,max(vmin.y,vmin.z))),exit=min(vmax.x,min(vmax.y,vmax.z));
  if(exit<=enter)discard;
  float stepLen=(exit-enter)/float(${mobile?16:24});float acc=0.;vec3 col=vec3(0.);
  for(int j=0;j<${mobile?16:24};j++){
   vec3 q=ro+rd*(enter+(float(j)+.5)*stepLen);
   float den=density(q);if(den<.015)continue;
   float top=smoothstep(-.9,.75,q.y),detail=noise(q*vec3(8.,5.,8.)+vec3(phase*.06,0,0));float shade=clamp(.06+.62*top+.29*detail+1.25*(den-density(q+vec3(-.075,.19,.055))),.02,1.);
   vec3 dark=vec3(.027,.043,.075),lit=vec3(.37,.44,.56);vec3 rgb=mix(dark,lit,shade);
   rgb=mix(rgb,vec3(.64,.73,.94),flash*.38);
   float opacity=1.-exp(-den*stepLen*3.85);col+=(1.-acc)*rgb*opacity;acc+=(1.-acc)*opacity;
   if(acc>.985)break;
  }
  if(acc<.01)discard;gl_FragColor=vec4(col/max(acc,.001),acc*.55);
  #include <colorspace_fragment>
 }`});
 const m=new T.Mesh(geom,mat);m.visible=false;m.frustumCulled=false;m.renderOrder=4;m.name='Tempestade · volume 3D';parent.add(m);
 // Mesh puffs use true displaced 3D geometry and a soft rim shader. This
 // gives the dense bank a readable billowed silhouette, while raymarched
 // optical density joins the lobes and softens gaps behind it.
 const puffGeo=new T.SphereGeometry(1,mobile?18:26,mobile?14:20),attr=puffGeo.attributes.position;
 for(let i=0;i<attr.count;i++){const x=attr.getX(i),y=attr.getY(i),z=attr.getZ(i),f=1+.037*Math.sin(x*6.7+y*4.6+z*3.8)*Math.sin(z*5.2-y*2.3)+.015*Math.sin(x*9.1-z*7.3)*Math.cos(y*7.1);attr.setXYZ(i,x*f,y*f,z*f);}
 puffGeo.computeVertexNormals();
 const puffMat=new T.ShaderMaterial({uniforms,transparent:true,depthWrite:false,side:T.FrontSide,toneMapped:false,vertexShader:`
 varying vec3 p;varying vec3 vN;varying vec3 vView;varying float y;void main(){
 p=position;vec4 w=instanceMatrix*vec4(position,1.);vec4 mv=modelViewMatrix*w;
 vN=normalize(normalMatrix*normalize(mat3(instanceMatrix)*normal));vView=-mv.xyz;y=normalize(mat3(instanceMatrix)*normal).y;gl_Position=projectionMatrix*mv;}
 `,fragmentShader:`
 varying vec3 p;varying vec3 vN;varying vec3 vView;varying float y;uniform float opening,flash,phase;
 void main(){float rim=max(0.,dot(normalize(vN),normalize(vView)));float light=clamp(.20+.49*(y*.5+.5)+.055*sin(p.x*6.+p.z*4.)*cos(p.y*7.-p.z*8.)+.027*sin(p.x*16.+p.y*5.+p.z*11.),.03,1.);
 vec3 color=mix(vec3(.052,.08,.137),vec3(.40,.49,.59),light);color=mix(color,vec3(.65,.77,.96),flash*.28);
 float opacity=opening*smoothstep(.0,.76,rim)*.77;gl_FragColor=vec4(color,opacity);
 #include <colorspace_fragment>
 }`});
 const count=mobile?20:30,puffs=new T.InstancedMesh(puffGeo,puffMat,count);puffs.count=0;puffs.frustumCulled=false;puffs.renderOrder=5;puffs.visible=false;puffs.instanceMatrix.setUsage(T.DynamicDrawUsage);puffs.name='Tempestade · cúmulos esculpidos';parent.add(puffs);
 const dummy=new T.Object3D(),cam=new T.Vector3(),worldCam=new T.Vector3(),order=Array.from({length:count},(_,i)=>({i,angle:0,p:new T.Vector3(),d:0}));
 function paint({center,radius,height,age,opening,flash,camera,id}){
  m.visible=opening>.003;m.position.copy(center);m.position.y+=height*.72;m.scale.set(radius*(.35+.65*opening),height*.35*(.50+.5*opening),radius*(.35+.65*opening));m.updateWorldMatrix(true,false);
  if(camera)worldCam.copy(camera.getWorldPosition(cam));else worldCam.set(center.x,center.y+2,center.z+9);
  cam.copy(worldCam);m.worldToLocal(cam);uniforms.cameraLocal.value.copy(cam);uniforms.phase.value=age;uniforms.opening.value=opening;uniforms.flash.value=flash;uniforms.seed.value=id%100;
  for(const o of order){const i=o.i,angle=i*2.39996+age*.31,ring=i<4?.12:.39+.36*((i*7)%11)/10,bob=Math.sin(i*3.11+age*.52)*.30,rad=radius*ring*opening;o.p.set(center.x+Math.cos(angle)*rad,center.y+height*(.70+.065*Math.sin(i*4.3))+bob,center.z+Math.sin(angle)*rad);o.angle=angle;o.d=o.p.distanceToSquared(worldCam);}
  order.sort((a,b)=>b.d-a.d);
  for(const [j,o] of order.entries()){const {i,angle,p}=o;dummy.position.copy(p);dummy.rotation.set(.10*Math.sin(i),angle*.35,.12*Math.cos(i));const rad=radius*(.185+.075*Math.sin(i*4.39))*opening;dummy.scale.set(rad,height*(.20+.060*Math.sin(i*3.4+.9))*opening,rad*(.86+.20*Math.sin(i*8.1)));dummy.updateMatrix();puffs.setMatrixAt(j,dummy.matrix);}
  puffs.count=count;puffs.visible=m.visible;puffs.instanceMatrix.needsUpdate=true;
 }
 return {mesh:m,puffs,paint,hide(){m.visible=false;puffs.visible=false;},dispose(){geom.dispose();mat.dispose();puffGeo.dispose();puffMat.dispose();m.removeFromParent();puffs.removeFromParent();}};
}
