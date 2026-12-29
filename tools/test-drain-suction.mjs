import assert from 'node:assert/strict';
import * as T from '../vendor/three.module.js';
import {createDrainSuction} from '../src/drain-suction-vfx.mjs';
const a=new T.Vector3(0,0,0),b=new T.Vector3(3.2,0,0),camera=new T.PerspectiveCamera();
camera.position.set(-3,3,6);camera.lookAt(a);
for(const mobile of [true,false]){
 const group=new T.Group(),fx=createDrainSuction(T,group,new T.Texture(),{mobile});
 function midpoint(t){
  fx.update(a,b,t,1,1.21,camera);
  const arr=fx.mesh.geometry.attributes.position.array,n=10*2*3;
  return new T.Vector3((arr[n]+arr[n+3])/2,(arr[n+1]+arr[n+4])/2,(arr[n+2]+arr[n+5])/2);
 }
 const first=midpoint(.3),second=midpoint(.8),end=new T.Vector3(.12,1.97,.20);
 assert.ok(second.distanceTo(end)<first.distanceTo(end),'vapor travels inward');
 assert.equal(fx.inspect().streams,mobile?5:8);assert.equal(fx.inspect().inward,fx.inspect().streams);
 fx.update(a,b,1,0,1.21,camera);assert.equal(fx.mesh.visible,false);fx.dispose();
}
console.log('Drain suction: 5/8 vapor ribbons converge in world space toward lifted caster; no stale visibility.');
