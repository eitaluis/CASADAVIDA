import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
// Original Vinish CC BY 4.0 asset; see licenses/khopesh-vinish.txt.
// Place the blade on the actual projected hand, never on the human actor's
// physics root. All axes derive from anatomical bones, independent of rig name.
export function createAvatarProjectedKhopesh(T,{pivot,resolveBone,material,gripProfile='humanoid',assetUrl=new URL('../assets/models/khopesh-vinish.glb',import.meta.url).href}){
 const socket=new T.Group();socket.name='Avatar · khopesh espiritual';socket.visible=false;pivot.add(socket);
 let loaded=false,loading=null,blade=null,tip=null;
 const world=new T.Vector3(),x=new T.Vector3(),y=new T.Vector3(),z=new T.Vector3(),m=new T.Matrix4();
 const boneLocal=name=>{const b=resolveBone(name);return b?pivot.worldToLocal(b.getWorldPosition(new T.Vector3())):null};
 async function ensureReady(){
  if(loaded)return true;if(loading)return loading;
  loading=new GLTFLoader().loadAsync(assetUrl).then(g=>{
   // The source mesh's +X is its blade axis; hilt is around local -0.02m.
   // Preserve original mesh, cancel authoring scene translation, center hilt.
   const source=g.scene.getObjectByName('Sword');
   if(!source)throw Error('Khopesh mesh missing');
   blade=source.clone();blade.position.set(.025,0,0);blade.rotation.set(0,0,0);blade.scale.setScalar(1.42);
   blade.traverse(n=>{if(!n.isMesh)return;n.material=Array.isArray(n.material)?n.material.map(()=>material):material;n.frustumCulled=false;n.renderOrder=7;});
   socket.add(blade);
   tip=new T.Object3D();tip.name='Avatar · ponta khopesh';tip.position.set(.51838,0,.10);blade.add(tip);
   loaded=true;return true;
  }).catch(e=>{console.warn('Projected khopesh:',e.message);return false}).finally(()=>loading=null);
  return loading;
 }
 function update(equipped){
  socket.visible=Boolean(equipped&&loaded);
  if(!socket.visible)return false;
  pivot.updateWorldMatrix(true,true);
  const wrist=boneLocal('RightHand'),index=boneLocal('RightHandIndex1'),middle=boneLocal('RightHandMiddle1'),pinky=boneLocal(gripProfile==='avian-claw'?'RightHandMiddle1':'RightHandPinky1');
  if(!wrist||!index||!pinky||!middle){socket.visible=false;return false;}
  // Hilt crosses the closing fingers, from little-finger side to thumb.
  x.copy(index).sub(pinky).normalize();
  if(gripProfile==='avian-claw'){
    // The actual three-digit palm determines hilt center. The retained
    // little-finger-side control (no skin on this joint) preserves the
    // authored blade roll, since a two-knuckle axis alone tilts the strike
    // above a smaller opponent. No nonexistent digit is rendered.
    const guide=boneLocal('RightHandPinky1');
    if(guide){const control=middle.clone().sub(guide).normalize();if(control.dot(x)>.05)x.lerp(control,.85).normalize();}
  }
  z.copy(gripProfile==='avian-claw'?index.clone().lerp(middle,.5):middle).sub(wrist);z.addScaledVector(x,-z.dot(x)).normalize();
  y.copy(z).cross(x).normalize();
  z.copy(x).cross(y).normalize();
  if(x.lengthSq()<.8||y.lengthSq()<.8||z.lengthSq()<.8){socket.visible=false;return false;}
  const knuckles=index.clone().lerp(pinky,.5);
  socket.position.copy(wrist).lerp(knuckles,gripProfile==='avian-claw'?.82:.68).addScaledVector(y,gripProfile==='avian-claw'?-.010:-.013);
  socket.quaternion.setFromRotationMatrix(m.makeBasis(x,y,z));
  socket.updateWorldMatrix(true,true);
  // Keep the projected blade from tunnelling through the floor in a low
  // ordinary swing. Rotate around its real hilt, not the wielder's hand.
  const hiltWorld=socket.getWorldPosition(new T.Vector3()),tipWorld=tip.getWorldPosition(new T.Vector3());
  const floor=(pivot.parent?.getWorldPosition(new T.Vector3()).y??0)+.055;
  if(tipWorld.y<floor&&hiltWorld.y>floor){
    const delta=tipWorld.clone().sub(hiltWorld),len=delta.length(),vertical=floor-hiltWorld.y;
    if(Math.abs(vertical)<len){
      const horiz=new T.Vector3(delta.x,0,delta.z);if(horiz.lengthSq()<.001)horiz.set(0,0,1);horiz.normalize().multiplyScalar(Math.sqrt(len*len-vertical*vertical));
      const desired=hiltWorld.clone().add(horiz).setY(floor);
      const localH=pivot.worldToLocal(hiltWorld.clone());
      const old=pivot.worldToLocal(tipWorld.clone()).sub(localH).normalize(),next=pivot.worldToLocal(desired).sub(localH).normalize();
      socket.quaternion.premultiply(new T.Quaternion().setFromUnitVectors(old,next));socket.updateWorldMatrix(true,true);
    }
  }
  return true;
 }
 return {ensureReady,update,get ready(){return loaded},get visible(){return socket.visible},getTip(out=new T.Vector3()){return socket.visible&&tip?tip.getWorldPosition(out):null},getHilt(out=new T.Vector3()){return socket.visible?socket.getWorldPosition(out):null},dispose(){pivot.remove(socket);blade?.traverse(n=>{if(n.isMesh)n.geometry?.dispose();});}};
}
