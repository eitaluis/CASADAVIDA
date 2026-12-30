import {SHABTI_HEIGHT} from './arena-shabti-state.mjs?v=cdv-unified-20261230-62';
// Air elemental second-jump prototype. Time and presentation are independent.
export const AIR_HOVER_SECONDS=45, AIR_FLIGHT_SPEED=10.5, AIR_FLIGHT_HEIGHT=SHABTI_HEIGHT-1.22, LIFT=.72, LAND=1.28;
export const isAir=a=>a?.meta?.classId==='elemental'&&a.meta.elementId==='air';
export const hovering=a=>a?.jumpState?.hover?.phase==='hover';
export function beginAirHover(j){
 j.remaining=0;j.grounded=false;j.velocity=0;j.flipTime=0;j.flipDuration=0;j.flipPlan=null;
 j.hover={phase:'lift',age:0,elapsed:0,remaining:AIR_HOVER_SECONDS,origin:j.height,target:AIR_FLIGHT_HEIGHT};
}
export function advanceAirHover(j,dt){
 const h=j.hover;if(!h)return null;h.age+=dt;h.elapsed+=dt;
 if(h.phase==='lift'){
   const u=Math.min(1,h.age/LIFT);j.height=h.origin+(h.target-h.origin)*(1-(1-u)**3);
   if(u===1){h.phase='hover';h.age=0;return 'hover';}
 }else if(h.phase==='hover'){
   h.remaining=Math.max(0,h.remaining-dt);j.height=h.target+.06*Math.sin(h.age*3.1);
   if(h.remaining===0){h.phase='landing';h.age=0;h.origin=j.height;return 'landing';}
 }else {
   const u=Math.min(1,h.age/LAND);j.height=h.origin*(1-u*u*(3-2*u));
   if(u===1){j.hover=null;j.grounded=true;j.remaining=2;j.height=0;j.velocity=0;j.landingHold=.075;return 'landed';}
 }
 return h.phase;
}
export async function loadAirWind(T){
 // Existing Kenney CC0 smoke is sampled as density, not a fixed vector drawing.
 const tex=await new T.TextureLoader().loadAsync(new URL('../assets/vfx/divine/smoke.webp',import.meta.url).href);
 tex.colorSpace=T.SRGBColorSpace;tex.minFilter=tex.magFilter=T.LinearFilter;tex.generateMipmaps=false;return tex;
}
export function createAirWind(T,group,tex,{reduced=false,variant='D'}={}){
 const root=new T.Group();root.name='Air lift • organic separate gusts';root.visible=false;group.add(root);
 const streams=[],nStreams=variant==='E'?0:variant==='D'?(reduced?3:5):(reduced?2:3),segments=26;
 for(let i=0;i<nStreams;i++){
   const geo=new T.BufferGeometry(),p=new Float32Array(segments*2*3),uv=new Float32Array(segments*2*2),ind=[];
   for(let k=0;k<segments;k++){uv.set([k/(segments-1),0,k/(segments-1),1],k*4);if(k<segments-1)ind.push(k*2,k*2+1,k*2+2,k*2+1,k*2+3,k*2+2);}
   geo.setAttribute('position',new T.BufferAttribute(p,3).setUsage(T.DynamicDrawUsage));geo.setAttribute('uv',new T.BufferAttribute(uv,2));geo.setIndex(ind);
   const mat=new T.ShaderMaterial({uniforms:{tex:{value:tex},t:{value:0},opacity:{value:0},seed:{value:i*2.4}},vertexShader:'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`uniform sampler2D tex;uniform float t,opacity,seed;varying vec2 vUv;void main(){float env=sin(vUv.x*3.14159);float edge=pow(max(0.,1.-abs(vUv.y*2.-1.)),1.6);vec2 q=vec2(fract(vUv.x*1.3-t*.44+seed),vUv.y*.83+.085);float n=texture2D(tex,q).a;float a=env*edge*opacity*(.33+.67*n);gl_FragColor=vec4(.83,.95,1.,a);
#include <colorspace_fragment>
}`,transparent:true,depthWrite:false,side:T.DoubleSide});
   const mesh=new T.Mesh(geo,mat);mesh.frustumCulled=false;root.add(mesh);streams.push({p,geo,mat});
 }
 const count=variant==='D'?0:variant==='E'?(reduced?19:38):(reduced?11:22);
 let puffs,alpha;
 if(count){
   const geo=new T.PlaneGeometry(1,1);alpha=new T.InstancedBufferAttribute(new Float32Array(count),1).setUsage(T.DynamicDrawUsage);geo.setAttribute('gustAlpha',alpha);
   const mat=new T.ShaderMaterial({uniforms:{tex:{value:tex}},vertexShader:'attribute float gustAlpha;varying vec2 vUv;varying float vAlpha;void main(){vUv=uv;vAlpha=gustAlpha;gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);}',fragmentShader:`uniform sampler2D tex;varying vec2 vUv;varying float vAlpha;void main(){float a=texture2D(tex,vUv).a;gl_FragColor=vec4(.84,.95,1.,a*vAlpha);
#include <colorspace_fragment>
}`,transparent:true,depthWrite:false,side:T.DoubleSide});
   puffs=new T.InstancedMesh(geo,mat,count);puffs.frustumCulled=false;puffs.instanceMatrix.setUsage(T.DynamicDrawUsage);root.add(puffs);
 }
 const qCam=new T.Quaternion(),q=new T.Quaternion(),zAxis=new T.Vector3(0,0,1),o=new T.Object3D();
 return {step(h,visible,camera){root.visible=!!h&&visible;if(!root.visible)return;
   const t=h.elapsed,fade=h.phase==='landing'?Math.max(0,1-h.age/LAND):h.phase==='lift'?Math.min(1,h.age/LIFT*1.8):1,rate=reduced?.75:1;
   streams.forEach((r,j)=>{const q=(t*.70*rate+j*.29)%1,env=Math.sin(Math.PI*q),theta=t*3.1*rate+j*2.4,rad=.52+.47*q;
    for(let k=0;k<segments;k++){let u=k/(segments-1),ang=theta+(u-.5)*2.3,rr=rad+.13*Math.sin(u*Math.PI),y=.05+j*.31+q*.46+.16*Math.sin(ang*.8),w=(variant==='D'?.30:.23)*Math.sin(Math.PI*u);
     for(let z=0;z<2;z++){let b=(k*2+z)*3;r.p[b]=Math.sin(ang)*rr;r.p[b+1]=y+(z?w:-w);r.p[b+2]=Math.cos(ang)*rr;}}
    r.geo.attributes.position.needsUpdate=true;r.mat.uniforms.t.value=t;r.mat.uniforms.opacity.value=env*(variant==='D'?1:.83)*fade;
   });
   if(puffs&&camera){root.getWorldQuaternion(qCam).invert().multiply(camera.quaternion);
    for(let j=0;j<count;j++){const u=(t*.65*rate+j*.161)%1,theta=t*2.4*rate+j*2.1,env=Math.sin(Math.PI*u),radius=.5+.53*u;
     o.position.set(Math.sin(theta)*radius,-.12+(j%6)*.24+u*.58,Math.cos(theta)*radius);o.quaternion.copy(qCam).multiply(q.setFromAxisAngle(zAxis,-theta+.3));o.scale.set((.62+.60*u)*env,.22+.23*u,1);o.updateMatrix();puffs.setMatrixAt(j,o.matrix);alpha.setX(j,env*(variant==='E'?.62:.40)*fade);
    }puffs.instanceMatrix.needsUpdate=true;alpha.needsUpdate=true;
   }
 }};
}
