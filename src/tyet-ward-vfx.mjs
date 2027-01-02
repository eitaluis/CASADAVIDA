// Original OpenVFX shield.ward (Zlib) native recipe with the original TYET
// knot from Casa Brooklyn. Visuals use the exact radius owned by authority.
import {mountThree} from '../vendor/openvfx-hawi/hosts/three.js';
import {neon} from '../vendor/openvfx-hawi/themes/neon.js';
import ward from '../vendor/openvfx-hawi/effects/shield/ward.js?v=cdv-unified-20261231-90';
export const TYET_OLD_RADIUS=2.55;
export const TYET_RADIUS=TYET_OLD_RADIUS*Math.sqrt(5);
export const tyetContains=(p,center)=>Math.hypot(p.x-center.x,p.z-center.z)<=TYET_RADIUS;
const NATIVE_RADIUS=2.6,NATIVE_SCALE=TYET_RADIUS/NATIVE_RADIUS;
const sat=x=>Math.max(0,Math.min(1,x));
export function createTyetWardVfx(T,{root,camera,renderer,mobile=false,floor,enabled=true}){
 const no=()=>{};if(!enabled)return {start:no,hit:no,update:no,clear:no,dispose:no,prepareGpu:async()=>{},inspect:()=>[]};
 // The author renderer's original recipe includes the ward ring, glyphs,
 // sequential reveal/reverse extinguish, curtain, and rising motes.
 const group=new T.Group();group.name='TYET · OpenVFX Ward Circle';root.add(group);
 let host=null;const records=new Map();
 const cn=document.createElement('canvas');cn.width=cn.height=192;const c=cn.getContext('2d');
 c.translate(96,96);c.strokeStyle='white';c.lineWidth=5;c.shadowBlur=12;c.shadowColor='#e671cd';
 c.beginPath();c.moveTo(0,12);c.bezierCurveTo(-41,-20,-34,-61,0,-67);c.bezierCurveTo(34,-61,41,-20,0,12);c.bezierCurveTo(-58,27,-69,67,-78,53);c.moveTo(0,12);c.bezierCurveTo(58,27,69,67,78,53);c.moveTo(-12,22);c.bezierCurveTo(-31,89,31,89,12,22);c.stroke();
 const knotTexture=new T.CanvasTexture(cn);knotTexture.colorSpace=T.SRGBColorSpace;knotTexture.generateMipmaps=false;knotTexture.minFilter=T.LinearFilter;
 const knotGeometry=new T.PlaneGeometry(3.15*Math.sqrt(5),3.15*Math.sqrt(5));
 function setup(){if(!host)host=mountThree(T,{scene:group,camera,theme:neon,effects:[ward],quality:'mid',ground:'floor',groundPlane:{normal:[0,1,0],height:floor+.042},webgl:renderer,warm:!!renderer,lights:false,heatHaze:false,volumes:false,decals:false,contactShadows:false,renderOrder:64,budget:{effects:4,volumes:0}});return host;}
 function remove(id){const r=records.get(id);if(!r)return;r.handle.kill();r.knot.removeFromParent();r.knot.material.dispose();records.delete(id);}
 function start(id,center,until,clock){if(!center?.isVector3||until<=clock)return false;remove(id);setup();
  const p=center.clone().setY(floor+.055);
  const handle=host.vfx.play('shield.ward',{x:p.x,y:p.y,z:p.z,hold:Infinity,backdrop:'dark',scale:NATIVE_SCALE,params:{radius:NATIVE_RADIUS,glyphs:12,curtainHeight:.62,curtainGlow:1,motes:mobile?12:18,orbitGlyphs:mobile?8:12}});
  if(!handle?.alive)return false;
  const knot=new T.Mesh(knotGeometry,new T.MeshBasicMaterial({map:knotTexture,color:0xf292d8,transparent:true,opacity:0,depthWrite:false,blending:T.AdditiveBlending,toneMapped:false}));knot.rotation.x=-Math.PI/2;knot.position.copy(p).setY(floor+.063);group.add(knot);knot.renderOrder=65;
  records.set(id,{handle,knot,point:p,until,start:clock,closing:false,hit:0});return true;
 }
 function hit(id,point){const r=records.get(id);if(!r||r.closing)return;r.hit=1;r.handle.set('hit',1);if(point?.isVector3)r.handle.aim(point.x,point.y,point.z);}
 function update(dt,clock){if(!host||!records.size)return;
  for(const [id,r] of records){const left=r.until-clock;
   if(!r.closing&&left<=0){r.handle.stop();r.closing=true;}
   if(r.closing&&left<=-.70||!r.handle.alive){remove(id);continue;}
   r.hit=Math.max(0,r.hit-dt*2.5);r.handle.set('hit',r.hit);
   r.knot.material.opacity=.72*sat((clock-r.start)/.25)*sat((left+.54)/.54);
  }
  host.update(dt);
 }
 function clear(){for(const id of records.keys())remove(id);host?.vfx.clear();host?.sync();}
 async function prepareGpu(){const h=setup();await h.warmed;if(renderer){renderer.initTexture?.(knotTexture);const s=new T.Scene(),m=new T.Mesh(knotGeometry,new T.MeshBasicMaterial({map:knotTexture,transparent:true,depthWrite:false}));s.add(m);if(renderer.compileAsync)await renderer.compileAsync(s,camera);else renderer.compile(s,camera);m.material.dispose();s.clear();}}
 function dispose(){clear();host?.dispose();host=null;knotGeometry.dispose();knotTexture.dispose();group.removeFromParent();}
 return {start,hit,update,clear,prepareGpu,dispose,inspect:()=>[...records].map(([id,r])=>({id,source:'OpenVFX shield.ward / Zlib',radius:TYET_RADIUS,areaMultiplier:5,center:r.point.toArray(),until:r.until,closing:r.closing,alive:r.handle.alive,nativeScale:NATIVE_SCALE,nativeRadius:NATIVE_RADIUS,hit:r.hit}))};
}
