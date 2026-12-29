// Brief physical-film distortion using the actual rendered arena framebuffer.
// No fade, opaque overlay, image recording, extra scene render, or HUD effects.
export function createDuatFilm(T,renderer){
 const scene=new T.Scene(),camera=new T.OrthographicCamera(-1,1,1,-1,0,1),size=new T.Vector2(),origin=new T.Vector2(),u={source:{value:null},strength:{value:0},uTime:{value:0}};
 const m=new T.RawShaderMaterial({uniforms:u,depthWrite:false,depthTest:false,toneMapped:false,
 vertexShader:'precision mediump float;attribute vec3 position;attribute vec2 uv;varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}',
 fragmentShader:`precision mediump float;uniform sampler2D source;uniform float strength,uTime;varying vec2 vUv;
 void main(){vec2 p=vUv;vec2 q=p-.5;float r=length(q);float a=strength*.013;float w=sin(31.*r-26.*uTime)*exp(-r*1.2);vec2 ripple=q/max(.09,r)*w*a;vec2 drift=vec2(sin(p.y*19.+uTime*19.),sin(p.x*14.-uTime*15.))*a*.24;
 vec2 uv=clamp(p+ripple+drift,vec2(.001),vec2(.999));gl_FragColor=texture2D(source,uv);}`});
 const mesh=new T.Mesh(new T.PlaneGeometry(2,2),m);mesh.frustumCulled=false;scene.add(mesh);let tex=null,copies=0;
 function render(strength,t){
  if(strength<.001||matchMedia('(prefers-reduced-motion: reduce)').matches||typeof renderer.copyFramebufferToTexture!=='function'){if(tex){tex.dispose();tex=null;u.source.value=null;}return;}
  renderer.getDrawingBufferSize(size);const w=Math.floor(size.x),h=Math.floor(size.y);
  if(tex?.image.width!==w||tex?.image.height!==h){tex?.dispose();tex=new T.FramebufferTexture(w,h);tex.colorSpace=T.NoColorSpace;tex.generateMipmaps=false;tex.minFilter=tex.magFilter=T.LinearFilter;renderer.initTexture?.(tex);}
  renderer.copyFramebufferToTexture(tex,origin);copies++;u.source.value=tex;u.strength.value=strength;u.uTime.value=t;
  const auto=renderer.autoClear;try{renderer.autoClear=false;renderer.render(scene,camera);}finally{renderer.autoClear=auto;}
 }
 return {render,inspect:()=>({copies}),dispose(){tex?.dispose();mesh.geometry.dispose();m.dispose();}};
}
