import {createAnimalAmuletClean} from './animal-amulet-clean.mjs?v=cdv-unified-20261231-76';
import {animalDrawWindow,animalThrowSide,fitAmuletDraw} from './animal-amulet-throw.mjs';
export function createAnimalAmuletVfx(T,{root,loader,mage,renderer,camera,textures,mobile,floor,enabled}){
 const no=()=>{};if(!enabled)return {prepare:async()=>true,attach:no,follow:no,launch:no,move:no,bounce:no,resolve:no,update:no,clear:no,dispose:no,inspect:()=>({})};
 const group=new T.Group();group.name='Animal Charmer · seven stone pendants';root.add(group);
 const magic=createAnimalAmuletClean(T,{group,camera});
 let template=null;const necklaces=new Map(),shots=new Map();
 let readyPromise;const up=new T.Vector3(0,1,0),ahead=new T.Vector3(0,0,1),xaxis=new T.Vector3(1,0,0);
 const chainMat=new T.MeshStandardMaterial({color:0xe4b34e,roughness:.33,metalness:.65,emissive:0x775115,emissiveIntensity:.35});
 const glowMat=new T.SpriteMaterial({map:textures.glow,color:0xffc551,opacity:.42,transparent:true,depthWrite:false,blending:T.AdditiveBlending,toneMapped:false});
 function gildTemplate(){template.traverse(n=>{if(!n.isMesh)return;const gild=m=>{const v=m.clone();v.color.set(0xe8b23d);v.metalness=.66;v.roughness=.24;v.emissive.set(0xffb82b);v.emissiveIntensity=.47;if(m.name==='PathRocks'||['Ruby','Emerald','Diamond'].includes(m.name))v.map=null;v.needsUpdate=true;return v;};n.material=Array.isArray(n.material)?n.material.map(gild):gild(n.material);});}
 function addGlow(o,amount=.42){const g=new T.Sprite(glowMat);g.scale.setScalar(amount);o.add(g);return g;}
 function charm(size=1,face=true){const o=new T.Group(),c=template.clone(true);o.add(c);if(face)c.rotation.x=Math.PI/2;o.scale.setScalar(size);return o;}
 function attach(a){if(necklaces.has(a.id)||!template)return;const collar=new T.Group();collar.name='Necklace · 7 engraved stone amulets';group.add(collar);
  const chainPoints=[];for(let i=0;i<=36;i++){const theta=i/36*Math.PI*2;const front=Math.max(0,Math.cos(theta));chainPoints.push(new T.Vector3(Math.sin(theta)*(.155+.041*front),-.025-.153*front,Math.cos(theta)*(.105+.027*front)));}const curve=new T.CatmullRomCurve3(chainPoints, true);const chain=new T.Mesh(new T.TubeGeometry(curve,54,.0048,5,true),chainMat);collar.add(chain);
  const charms=[];for(let i=0;i<7;i++){const u=(i-3)/3,theta=u*1.07,p=new T.Vector3(Math.sin(theta)*.194,-.08-.147*Math.cos(theta),.127*Math.cos(theta)+.023);const o=charm(1.04+.12*(1-Math.abs(u)));o.position.copy(p);o.rotation.z=u*.16;collar.add(o);const link=new T.Mesh(new T.TorusGeometry(.008,.0026,5,12),chainMat);link.position.copy(p).add(new T.Vector3(0,.045,0));collar.add(link);charms.push({o,p,link});}
  const held=charm(1.02);addGlow(held,.26);held.visible=false;group.add(held);necklaces.set(a.id,{collar,chain,charms,held,drawn:-1,age:0,grab:null,counts:[0,0,0]});
 }
 function anchor(a){const actor=a.actor,neck=mage.worldSocket(actor,'neck_01'),spine=mage.worldSocket(actor,'spine_03');if(!neck||!spine)return null;
  const u=neck.clone().sub(spine).normalize(),f=mage.forward(actor);f.addScaledVector(u,-f.dot(u)).normalize();if(f.lengthSq()<.01)f.copy(ahead).applyQuaternion(actor.group.quaternion);const side=new T.Vector3().crossVectors(u,f).normalize();f.crossVectors(side,u).normalize();return {point:neck.clone().addScaledVector(u,-.017),q:new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(side,u,f)),f};}
 function selectedIndex(i,staff){return staff?5-i:[4,2,5][i];}
 function follow(a,dt=0,visible=true){const n=necklaces.get(a.id);if(!n)return;const r=a.cast,active=r?.s?.id==='animal-basic'&&r.mode==='animal-amulet'&&r.next<3,index=active?r.next:0,side=active?animalThrowSide(index,r.staff):null,pose=anchor(a);if(!pose)return;
  n.collar.position.copy(pose.point);n.collar.quaternion.copy(pose.q);n.collar.visible=visible;n.collar.updateMatrixWorld(true);n.age+=dt;
  const slot=active?selectedIndex(index,r.staff):-1,window=active?animalDrawWindow(r.age,index):{weight:0,held:false};
  for(let j=0;j<7;j++){const {o,p,link}=n.charms[j];o.position.copy(p);o.rotation.x=.055*Math.sin(n.age*8+j*.65);o.rotation.z=(j-3)*.055+.045*Math.sin(n.age*11+j*.9);o.visible=!(active&&window.held&&j===slot);link.visible=o.visible;}
  if(active&&window.weight>.003){const target=n.collar.localToWorld(n.charms[slot].p.clone());fitAmuletDraw(T,{actor:a.actor,mage,side,target,weight:window.weight});n.grab=target.toArray();}
  const wrist=active?mage.socket(a.actor,side):null,hand=active?mage.worldSocket(a.actor,side,new T.Vector3(0,.04,0)):null;n.held.visible=!!(visible&&window.held&&hand&&wrist);
  if(n.held.visible){n.held.position.copy(hand);n.held.quaternion.copy(wrist.getWorldQuaternion(new T.Quaternion()));n.drawn=slot;n.held.updateMatrixWorld(true);}else n.drawn=-1;
 }
 function launch(id,p,dir){const o=charm(1.3);addGlow(o,.36);o.position.copy(p);group.add(o);shots.set(id,{o,p:p.clone(),age:0,bounced:false,trail:magic.launch(p)});}
 function move(id,p,dir,age){const r=shots.get(id);if(!r)return;r.o.position.copy(p);r.o.quaternion.setFromUnitVectors(ahead,dir.lengthSq()>.001?dir:ahead);r.o.rotateX(age*11);r.o.rotateY(age*8);r.age=age;r.p.copy(p);magic.move(r.trail,p,age);}
 function bounce(id,p){const r=shots.get(id);if(r)r.bounced=true;}
 function cleanShot(r){r.o.removeFromParent();magic.clean(r.trail);}
 function resolve(id,kind,p){const r=shots.get(id);if(r){cleanShot(r);shots.delete(id);magic.impact(p,kind);}}
 function update(dt){magic.update(dt);}
 async function prepare(){if(!readyPromise)readyPromise=(async()=>{const gltf=await loader.loadAsync(new URL('../assets/models/animal-charmer/stone-amulet.glb',import.meta.url).href);template=gltf.scene;gildTemplate();await magic.prepare();return true;})();return readyPromise;}
 function clear(){for(const r of shots.values())cleanShot(r);shots.clear();for(const r of necklaces.values())r.held.visible=false;magic.clear();}
 return {prepare,attach,follow,launch,move,bounce,resolve,update,clear,inspect:()=>({necklaces:[...necklaces].map(([id,r])=>({id,count:r.charms.length,visible:r.collar.visible,drawn:r.drawn,grab:r.grab,center:r.collar.position.toArray()})),shots:[...shots].map(([id,r])=>({id,position:r.p.toArray(),bounce:r.bounced})),bursts:magic.inspect().contacts.length,magic:magic.inspect()}),dispose(){clear();magic.dispose();for(const r of necklaces.values())r.chain.geometry.dispose();chainMat.dispose();glowMat.dispose();group.removeFromParent();}};
}
