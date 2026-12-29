import assert from 'node:assert/strict';
import * as T from '../vendor/three.module.js';
import {wardIncomingSurface} from '../src/ward-any-direction.mjs';
const position=new T.Vector3(0,0,0),center=new T.Vector3(0,1.12,0),directions=[[0,0,1],[0,0,-1],[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[.4,.8,.7],[-.5,.5,-.5]];
for(const raw of directions){const dir=new T.Vector3(...raw).normalize(),origin=center.clone().addScaledVector(dir,5),s=wardIncomingSurface(T,{position,origin,impact:center});assert(s);assert(s.normal.dot(dir)>.99);const m=s.point.clone().sub(center).divide(s.radii);assert(Math.abs(m.length()-1)<1e-8);assert(s.point.distanceTo(center)<1.03);}
const inside=center.clone().add(new T.Vector3(.2,0,0));assert(wardIncomingSurface(T,{position,origin:inside,impact:center}).normal.x>.99);
const giant=wardIncomingSurface(T,{position,origin:new T.Vector3(10,4.68,0),impact:new T.Vector3(0,4.68,0),avatarHeight:9,avatarWidth:4.32});assert(giant.normal.x>.99&&giant.point.x>2.30&&giant.scale>1);
console.log('10 ward geometry cases pass, including top, rear, flanks, inside-shell melee and giant.');
