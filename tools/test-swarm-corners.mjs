import assert from 'node:assert/strict';import * as T from '../vendor/three.module.js';
import {createDragonflyFlock,dragonflyCorners,SWARM_MOBILE_COUNT,SWARM_DESKTOP_COUNT} from '../src/animal-swarm-instancing.mjs';
const bounds={min:{x:-48.05,z:-26},max:{x:-4.05,z:26}},ground=16.875,corners=dragonflyCorners(bounds,ground);
assert.equal(corners.length,4);assert(corners.every(c=>(c.x<bounds.min.x||c.x>bounds.max.x)&&(c.z<bounds.min.z||c.z>bounds.max.z)&&c.y>ground));
const geo=new T.BoxGeometry(.1,.1,.1),material=new T.MeshBasicMaterial(),baked={phases:Array.from({length:6},()=>[{geo,material}]),period:.08};
for(const mobile of [false,true]){const root=new T.Group(),camera=new T.PerspectiveCamera(90,1.6,.1,150);camera.position.set(-26.05,60,50);camera.lookAt(-26.05,ground,0);camera.updateMatrixWorld();const flock=createDragonflyFlock(T,baked,root,{mobile,camera,bounds,ground});const center=new T.Vector3(-26.05,ground+.85,0);
 flock.update({position:center,phase:'pursue',age:.40});const start=flock.inspect();assert(start.cornerCounts.every(c=>c>0));assert.equal(start.capacity,mobile?SWARM_MOBILE_COUNT:SWARM_DESKTOP_COUNT);assert.equal(start.active,Math.ceil(start.capacity*.67));assert(start.lastBounds.minX<bounds.min.x&&start.lastBounds.maxX>bounds.max.x);assert.equal(start.drawBatches,6);
 flock.update({position:center,phase:'orbit',age:2.4});const end=flock.inspect();assert.equal(end.ingress,0);assert(end.lastBounds.maxX-end.lastBounds.minX<5);assert(end.lastBounds.maxZ-end.lastBounds.minZ<5);assert.equal(end.visible+end.culled,end.active);flock.dispose();assert(!root.children.length);
}
geo.dispose();material.dispose();console.log('Four corner sources, 3x instance capacity, converge by 2.4s, fixed draw calls, frustum culling + release PASS');
