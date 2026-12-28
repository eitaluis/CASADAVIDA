// One ring mesh: a fine ivory core with a low-opacity soft shoulder.
// No permanent wall or extra plate. Protection remains in combat authority.
export function createCircleGlowLine(T,{radius,center}){
 const outer=radius+.14,geometry=new T.RingGeometry(radius-.14,outer,96);
 const uniforms={radiusRatio:{value:radius/outer},scale:{value:outer},amount:{value:.65},hit:{value:0}};
 const material=new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,toneMapped:false,uniforms,
 vertexShader:'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:`varying vec2 vUv;uniform float radiusRatio;uniform float scale;uniform float amount;uniform float hit;
 void main(){float d=abs(length((vUv-.5)*2.)-radiusRatio)*scale;float aa=clamp(fwidth(d),.003,.06);float core=1.-smoothstep(max(.008,.038-aa),.068+aa,d);float halo=(1.-smoothstep(.035,.14,d))*(.20+.36*hit);float alpha=clamp((core*.74+halo)*amount,0.,.91);vec3 ivory=mix(vec3(.97,.94,.80),vec3(.87,.98,1.),hit*.56);gl_FragColor=vec4(ivory,alpha);
 #include <colorspace_fragment>
 }`});
 const mesh=new T.Mesh(geometry,material);mesh.name='Círculo protetor · linha luminosa';mesh.rotation.x=-Math.PI/2;mesh.position.set(center.x,center.y+.035,center.z);
 return {mesh,present({hits=0,flash=0}={}){const f=Math.max(0,Math.min(1,flash));mesh.visible=hits>0||f>.025;uniforms.amount.value=hits>0?Math.min(1,.57+.09*hits+.27*f):.80*f;uniforms.hit.value=f;},
 inspect:()=>({visible:mesh.visible,amount:uniforms.amount.value,flash:uniforms.hit.value}),dispose(){mesh.removeFromParent();geometry.dispose();material.dispose();}};
}
