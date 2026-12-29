// Transparent convergent vapor using the approved AirHover Kenney CC0 smoke
// density map. These ribbons are isolated, inward-moving gusts, not a vortex
// or a rigid beam. Geometry and flow are original Casa da Vida.
export function createDrainSuction(T,group,tex,{mobile=false,reduced=()=>false}={}){
 const count=mobile?5:8,segments=22,pos=new Float32Array(count*segments*2*3),uv=new Float32Array(count*segments*2*2),opacity=new Float32Array(count*segments*2),indices=[];
 for(let i=0;i<count;i++)for(let k=0;k<segments;k++){
  const v=(i*segments+k)*2,u=k/(segments-1);uv.set([u,0,u,1],v*2);
  if(k<segments-1)indices.push(v,v+1,v+2,v+1,v+3,v+2);
 }
 const geometry=new T.BufferGeometry();geometry.setAttribute('position',new T.BufferAttribute(pos,3).setUsage(T.DynamicDrawUsage));geometry.setAttribute('uv',new T.BufferAttribute(uv,2));geometry.setAttribute('gustAlpha',new T.BufferAttribute(opacity,1).setUsage(T.DynamicDrawUsage));geometry.setIndex(indices);
 const mat=new T.ShaderMaterial({uniforms:{tex:{value:tex},age:{value:0}},vertexShader:'attribute float gustAlpha;varying vec2 vUv;varying float vAlpha;void main(){vUv=uv;vAlpha=gustAlpha;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`
 uniform sampler2D tex;uniform float age;varying vec2 vUv;varying float vAlpha;
 void main(){float u=vUv.x,v=vUv.y;float edge=pow(max(0.,1.-abs(v*2.-1.)),1.7),ends=sin(u*3.14159265);
 vec2 q=vec2(fract(u*1.65-age*.24),v*.86+.07);float density=texture2D(tex,q).a;
 float detail=texture2D(tex,vec2(fract(u*.95+age*.11+.32),v)).a;
 float a=vAlpha*ends*edge*(.17+.55*density+.28*detail);gl_FragColor=vec4(.77,.69,1.,a);
 #include <colorspace_fragment>
 }`,transparent:true,depthWrite:false,side:T.DoubleSide,toneMapped:false});
 const mesh=new T.Mesh(geometry,mat);mesh.name='Drenagem · correntes difusas centrípetas';mesh.frustumCulled=false;mesh.visible=false;mesh.renderOrder=12;group.add(mesh);
 const towards=new T.Vector3(),side=new T.Vector3(),origin=new T.Vector3(),end=new T.Vector3(),p=new T.Vector3(),next=new T.Vector3(),tangent=new T.Vector3(),view=new T.Vector3(),normal=new T.Vector3();
 let audit={visible:false,streams:0,inward:0};
 function update(a,b,age,fade,lift,camera){
  if(!camera||fade<.005){mesh.visible=false;audit={visible:false,streams:0,inward:0};return;}
  const still=reduced();mesh.visible=true;mat.uniforms.age.value=still?0:age;
  towards.copy(b).sub(a).setY(0);if(towards.lengthSq()<.01)towards.set(0,0,1);towards.normalize();side.set(-towards.z,0,towards.x);
  let inward=0,drawn=0;
  for(let i=0;i<count;i++){
   // Paths on both flanks of the victim and from the nearby arena, all
   // converge independently to the levitating conjurer's lower torso.
   const victimSide=i<Math.ceil(count*.60),sign=i%2?-1:1,span=1.6+((i*7)%5)*.43;
   origin.copy(victimSide?b:a).addScaledVector(side,sign*span).addScaledVector(towards,victimSide?.45+(i%3)*.45:-(.75+(i%3)*.38));
   origin.y+=(i%3)*.36+.15;end.copy(a).addScaledVector(side,sign*.20).addScaledVector(towards,.12);end.y+=lift+.76;
   const phase=still?(.15+i*.173)%1:(age*.66+i*.173)%1,segmentLength=.48+(i%3)*.065;
   const start=Math.max(0,phase-segmentLength*.55),finish=Math.min(1,phase+segmentLength*.45),visibility=Math.sin(Math.PI*phase);
   const curve=(t,out)=>{out.copy(origin).lerp(end,t);out.addScaledVector(side,sign*Math.sin(Math.PI*t)*(.36+(i%2)*.15));out.y+=.12*Math.sin(Math.PI*t)+.13*Math.sin(t*5.5+i)*Math.sin(Math.PI*t);return out;};
   for(let k=0;k<segments;k++){
    const u=k/(segments-1),t=start+(finish-start)*u;curve(t,p);curve(Math.min(1,t+.012),next);
    tangent.copy(next).sub(p);if(tangent.lengthSq()<1e-7)tangent.copy(end).sub(origin);tangent.normalize();view.copy(camera.position).sub(p).normalize();normal.crossVectors(tangent,view).normalize();
    const width=(.14+(i%3)*.075)*Math.sin(Math.PI*u)*(1-.50*t);
    for(let z=0;z<2;z++){const n=(i*segments+k)*2+z,j=n*3,s=z?width:-width;pos[j]=p.x+normal.x*s;pos[j+1]=p.y+normal.y*s;pos[j+2]=p.z+normal.z*s;opacity[n]=fade*visibility*(still?.29:.75);}
   }
   if(finish>start){drawn++;inward+=origin.distanceTo(end)>0?1:0;}
  }
  geometry.attributes.position.needsUpdate=true;geometry.attributes.gustAlpha.needsUpdate=true;audit={visible:true,streams:drawn,inward,lift};
 }
 return {mesh,update,hide(){mesh.visible=false;audit={visible:false,streams:0,inward:0};},inspect:()=>audit,dispose(){geometry.dispose();mat.dispose();mesh.removeFromParent();}};
}
