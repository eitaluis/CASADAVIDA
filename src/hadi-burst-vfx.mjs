// Reuse bundled CC0 Unity explosion atlas and Kenney textures. Bounded, pooled
// sprite bursts: gold center, expanding violet dust and electric sparks.
const ROOT=new URL('../assets/vfx/divine/',import.meta.url);
const sat=x=>Math.max(0,Math.min(1,x));
const seed=i=>((Math.sin(35.73+i*63.312)*43758.54)%1+1)%1;
export function createHaDiBurst({T,root,loader,mobile=false,textures,renderer,camera}){
 const layer=new T.Group();layer.name='HA-DI · explosão';root.add(layer);
 const atlas=loader.load(new URL('unity-explosion02-cc0.webp',ROOT).href);
 atlas.colorSpace=T.SRGBColorSpace;atlas.generateMipmaps=false;atlas.minFilter=T.LinearFilter;
 const slots=[],cap=mobile?3:5;
 function sprite(group,map,color,blend=T.NormalBlending){const s=new T.Sprite(new T.SpriteMaterial({map,color,transparent:true,opacity:0,depthWrite:false,toneMapped:false,blending:blend}));s.renderOrder=62;group.add(s);return s;}
 function make(){
  const group=new T.Group();group.visible=false;layer.add(group);
  const map=atlas.clone();map.repeat.set(.2,.2);map.offset.set(0,.8);
  const core=sprite(group,map,0xffffff),halo=sprite(group,textures.glow,0x9f49e6,T.NormalBlending);
  const mist=Array.from({length:mobile?4:7},(_,i)=>sprite(group,i%2?textures.glow:(textures.smoke??textures.glow),i%2?0xb362f7:0x7738be));
  const sparks=Array.from({length:mobile?8:14},(_,i)=>sprite(group,textures.spark,i%3===0?0xffd888:i%3===1?0xdea4ff:0xf4dcff,T.AdditiveBlending));
  const ring=new T.Mesh(new T.RingGeometry(.87,1,48),new T.MeshBasicMaterial({color:0xa54cff,transparent:true,opacity:0,depthWrite:false,toneMapped:false,side:T.DoubleSide,blending:T.NormalBlending}));ring.rotation.x=-Math.PI/2;ring.renderOrder=60;group.add(ring);
  return {group,map,core,halo,mist,sparks,ring,age:0,kind:'ground',point:new T.Vector3(),frame:-1};
 }
 for(let i=0;i<cap;i++)slots.push(make());
 function impact(point,kind='ground'){const r=slots.find(r=>!r.group.visible)??slots.reduce((a,b)=>a.age>b.age?a:b);r.age=0;r.frame=-1;r.kind=kind;r.point.copy(point);r.group.visible=true;r.group.position.copy(point);paint(r);return true;}
 function paint(r){const t=r.age,blocked=r.kind==='blocked',s=blocked?.40:1,u=sat(t/.86),rise=Math.sin(Math.PI*sat(t/.36)),fade=1-sat((t-.12)/.9);
  const frame=Math.min(24,Math.floor(t*25));if(frame!==r.frame){r.frame=frame;r.map.offset.set((frame%5)*.2,(4-Math.floor(frame/5))*.2);}
  r.core.position.set(0,blocked?0:1.15+u*.30,0);r.core.scale.setScalar(s*(2.1+1.8*sat(t/.24)+u*.6));r.core.material.opacity=fade*(blocked?.48:1);
  r.halo.position.set(0,blocked?0:.85,0);r.halo.renderOrder=61;r.halo.scale.setScalar(s*(2.8+3.7*sat(t/.23)));r.halo.material.opacity=.80*rise;
  r.ring.visible=!blocked;r.ring.position.set(0,.07,0);r.ring.scale.setScalar(.3+3.55*sat(t/.40));r.ring.material.opacity=.86*(1-sat(t/.52))**1.6;
  r.mist.forEach((a,i)=>{const k=i*2.39996,rad=s*(.3+2.1*sat(t/.64))*(.7+.3*seed(i));a.position.set(Math.cos(k)*rad,s*(.35+1.55*u+seed(i+4)*.35),Math.sin(k)*rad);a.scale.setScalar(s*(.7+2.0*u));a.material.opacity=.72*fade*sat(t/.10)*(blocked?.35:1);});
  r.sparks.forEach((a,i)=>{const k=i*2.39996,rad=s*(.15+3.15*u)*(.45+.55*seed(i+8));a.position.set(Math.cos(k)*rad,s*(.25+Math.sin(Math.PI*u)*(.75+2.0*seed(i))),Math.sin(k)*rad);a.material.rotation=k+t*.7;a.scale.set(s*(.12+.11*seed(i)),s*(.35+.45*seed(i+6))*(1-.35*u),1);a.material.opacity=fade*(.58+.42*seed(i));});
 }
 function update(dt,active=true){for(const r of slots)if(r.group.visible){r.age+=dt;if(!active||r.age>=1.04)r.group.visible=false;else paint(r);}}
 async function prepareGpu(){if(!renderer)return;await new Promise(resolve=>{if(atlas.image)resolve();else {const poll=setInterval(()=>{if(atlas.image){clearInterval(poll);resolve();}},20);setTimeout(()=>{clearInterval(poll);resolve();},2400);}});for(const r of slots){r.map.image=atlas.image;r.map.needsUpdate=true;renderer.initTexture?.(r.map);} }
 function dispose(){for(const r of slots){for(const m of r.group.children){m.material.dispose();if(m===r.ring)m.geometry.dispose();}r.map.dispose();}atlas.dispose();layer.removeFromParent();}
 return {impact,update,prepareGpu,dispose,status:()=>slots.filter(r=>r.group.visible).map(r=>({kind:r.kind,point:r.point.toArray(),age:r.age,frame:r.frame,coreOpacity:r.core.material.opacity,ringOpacity:r.ring.material.opacity,purple:r.halo.material.color.getHex()}))};
}
