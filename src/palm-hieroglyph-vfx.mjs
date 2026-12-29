// Authentic Unicode Egyptian signs. HA-DI is the documented spelling;
// all other signs are thematic game emblems, not claimed canonical spell texts.
const SIGNS={
 'ha-di':[0,0xffce68,'staff'],'a-max':[1,0xffa72a],'fire-prison':[1,0xffba58],'fire-comet':[1,0xffa72a],
 'amos-lightning':[2,0x8bdfff,'both'],'amos-storm':[9,0xb6dbff,'both'],
 'alyssa-earth':[3,0xffd482,'right'],'alyssa-quake':[3,0xffd482,'right'],
 'elemental-water-wave':[4,0xa4e7ff,'both'],'elemental-ice-trail':[4,0xbcf3ff,'right'],
 'basic-heal':[5,0xd6ffbb],ndah:[5,0xffd98c],tyet:[5,0xffd89f],'ha-tep':[6,0xffd98c],tas:[7,0xffd98c],
 'ha-wi':[8,0xffda83,'staff'],'horus-avatar':[10,0xffd170,'both'],khefa:[8,0xffd170,'both'],'hah-ri':[11,0xbcddff],
 'l-mun':[12,0xc6b8ff],'hi-nehm':[13,0xffd99a],'necromancy-skeletons':[12,0xc4a7ff],
 'necromancy-shadow-prison':[12,0xc4a7ff,'both'],'necromancy-shadow-clones':[12,0xc4a7ff,'both'],'necromancy-life-drain':[12,0xcfadff,'both'],
 'shabti-touch':[14,0xffd488],'wax-place':[14,0xffd488,'right'],'wax-craft':[14,0xffd488,'right']};
const smooth=x=>(x=Math.min(1,Math.max(0,x)),x*x*(3-2*x));
const valid=v=>v?.isVector3&&[v.x,v.y,v.z].every(Number.isFinite);
export const PALM_GLYPH_DEPTH=.32, SPELL_VISUAL_DEPTH=.43;
// World-space collinear arrangement. Visual muzzle is behind the glyph only
// from the target's perspective; neither projection nor camera moves it.
export function glyphCastAxis(T,anchor,target,fallback){if(!valid(anchor))return null;const axis=valid(target)?target.clone().sub(anchor):fallback?.clone?.();if(!valid(axis)||axis.lengthSq()<1e-6)return null;axis.normalize();const center=anchor.clone().addScaledVector(axis,PALM_GLYPH_DEPTH),muzzle=anchor.clone().addScaledVector(axis,SPELL_VISUAL_DEPTH);return {anchor:anchor.clone(),axis,center,muzzle};}

export function createPalmHieroglyphs({T,root,camera,loader,renderer,ids,readPalm,readDirection}){
 let loaded=false,resolve,reject;const ready=new Promise((r,j)=>{resolve=r;reject=j;});
 const atlas=loader.load(new URL('../assets/vfx/divine/cdv-palm-hieroglyphs.webp',import.meta.url).href,()=>{loaded=true;resolve();},undefined,reject);
 atlas.colorSpace=T.NoColorSpace;atlas.generateMipmaps=false;atlas.minFilter=T.LinearFilter;atlas.magFilter=T.LinearFilter;
 const geometry=new T.PlaneGeometry(1,1),pool=new Map(),pos=new T.Vector3(),up=new T.Vector3(),right=new T.Vector3(),normal=new T.Vector3(),basis=new T.Matrix4();
 for(const id of ids){
 const material=new T.ShaderMaterial({uniforms:{atlas:{value:atlas},tile:{value:new T.Vector2()},tint:{value:new T.Color()},strength:{value:0}},
 vertexShader:`varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
 fragmentShader:`uniform sampler2D atlas;uniform vec2 tile;uniform vec3 tint;uniform float strength;varying vec2 vUv;void main(){vec3 g=texture2D(atlas,(tile+vUv*.984+.008)*.25).rgb;float a=max(max(g.r,g.g*.80),g.b*.64)*strength;if(a<.003)discard;vec3 halo=mix(tint,vec3(1.,.98,.84),.35);vec3 outline=tint*.15;vec3 c=mix(halo,outline,smoothstep(.10,.74,g.g));c=mix(c,mix(tint,vec3(1.,.98,.88),.27),smoothstep(.12,.85,g.r));gl_FragColor=vec4(c,a);
#include <colorspace_fragment>
}`,
 transparent:true,depthWrite:false,depthTest:true,side:T.DoubleSide,toneMapped:false});
 const mesh=new T.Mesh(geometry,material);mesh.name='Hieróglifo · preparação '+id;mesh.visible=false;mesh.renderOrder=9;root.add(mesh);pool.set(id,{mesh,material,spell:null,anchor:new T.Vector3(),opacity:0});
 }
 function clear(id){const e=pool.get(id);if(e){e.mesh.visible=false;e.material.uniforms.strength.value=0;e.spell=null;e.opacity=0;e.releasePose=null;}}
 function sync(id,spell,age,release){const e=pool.get(id),s=SIGNS[spell];if(!e||!s||!loaded||!Number.isFinite(age)||!Number.isFinite(release)||age<0||age>release+.13){clear(id);return;}
 const [tile,_color,side='left']=s,l=readPalm(id,'left'),r=readPalm(id,'right');let p=side==='staff'?readPalm(id,'staff'):side==='right'?r:l;if(side==='both'&&valid(l)&&valid(r))p=pos.copy(l).lerp(r,.5);if(!valid(p)){clear(id);return;}
 const a=smooth(age/Math.min(.14,Math.max(.04,release*.45)))*(1-smooth((age-release)/.13));if(a<.006){clear(id);return;}
 if(e.spell!==spell){if(e.releasePose?.spell!==spell)e.releasePose=null;e.material.uniforms.tile.value.set(tile%4,3-Math.floor(tile/4));e.material.uniforms.tint.value.setHex(0xffce53);}
 const direction=readDirection(id,spell,p),pose=(age>=release&&e.releasePose?.spell===spell)?e.releasePose:glyphCastAxis(T,p,direction?.target,direction?.forward);
 if(!pose){clear(id);return;}e.spell=spell;e.side=side;e.anchor.copy(pose.anchor);e.axis=pose.axis.clone();e.center=pose.center.clone();e.muzzle=pose.muzzle.clone();e.opacity=a;
 e.mesh.position.copy(pose.center);normal.copy(pose.axis).negate();up.set(0,1,0).addScaledVector(normal,-normal.y);
 if(up.lengthSq()<1e-5)up.set(0,0,1).addScaledVector(normal,-normal.z);up.normalize();right.crossVectors(up,normal).normalize();up.crossVectors(normal,right).normalize();
 e.mesh.quaternion.setFromRotationMatrix(basis.makeBasis(right,up,normal));
 const size=(side==='both'?.78:.72)*(.76+.24*smooth(age/.18))*(1+.018*Math.sin(age*25));e.mesh.scale.set(size,size,1);e.material.uniforms.strength.value=a*.95;e.mesh.visible=true;
 }
 async function prepareGpu(){await ready;renderer?.initTexture?.(atlas);if(renderer?.compile){const s=new T.Scene(),m=new T.Mesh(geometry,[...pool.values()][0].material);s.add(m);renderer.compile(s,camera);s.remove(m);}}
 function captureRelease(id,spell,pose){const e=pool.get(id);if(e&&pose)e.releasePose={spell,...pose};}
 function inspect(){return [...pool.entries()].filter(([,e])=>e.mesh.visible).map(([id,e])=>({id,spell:e.spell,side:e.side,anchor:e.anchor.toArray(),position:e.mesh.position.toArray(),axis:e.axis?.toArray(),muzzle:e.muzzle?.toArray(),normal:new T.Vector3(0,0,1).applyQuaternion(e.mesh.quaternion).toArray(),tint:e.material.uniforms.tint.value.getHexString(),opacity:e.opacity}));}
 function clearAll(){for(const id of pool.keys())clear(id);}
 function dispose(){for(const e of pool.values()){e.mesh.removeFromParent();e.material.dispose();}pool.clear();geometry.dispose();atlas.dispose();}
 return {sync,clear,clearAll,captureRelease,prepareGpu,inspect,dispose};
}
