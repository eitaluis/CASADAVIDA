import assert from 'node:assert/strict';
import {mkdtemp,copyFile,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {pathToFileURL} from 'node:url';
import {createBattleIntroCamera,BATTLE_INTRO_SECONDS} from '../src/battle-intro-camera.mjs';
const dir=await mkdtemp(join(tmpdir(),'cdv-intro-'));
try{
 const file=join(dir,'three.mjs');await copyFile(new URL('../vendor/three.module.js',import.meta.url),file);const T=await import(pathToFileURL(file));
 const center=[-26.05,16.875,.10];
 for(const portrait of [false,true])for(const duo of [false,true]){
  const actor=new T.Vector3(duo?-27.4:-26.05,16.875,9.1),end=actor.clone().add(new T.Vector3(1.25,2,5.35)),look=actor.clone().add(new T.Vector3(0,1.17,-7));
  const intro=createBattleIntroCamera(T,{center});let before=intro.pose(end,look,{portrait}).position.clone(),prior=before.distanceTo(actor);
  assert.ok(prior>25);assert.ok(before.y>actor.y+20);
  let maxStep=0;
  for(let i=0;i<Math.ceil(BATTLE_INTRO_SECONDS*60);i++){
   intro.advance(1/60);const p=intro.pose(end,look,{portrait}),d=p.position.distanceTo(actor);
   assert.ok(d<=prior+.001);assert.ok(p.position.x>-45&&p.position.x<-7&&p.position.z<33&&p.position.y>actor.y+1.8);maxStep=Math.max(maxStep,p.position.distanceTo(before));before.copy(p.position);prior=d;
  }
  const last=intro.pose(end,look,{portrait});assert.equal(intro.active,false);assert.ok(last.position.distanceTo(end)<1e-10&&last.look.distanceTo(look)<1e-10);assert.ok(maxStep<.65);
 }
 const reduced=createBattleIntroCamera(T,{center,enabled:false});const target=new T.Vector3(1,2,3);assert.ok(!reduced.active&&reduced.pose(target,target).position.equals(target));
 const skip=createBattleIntroCamera(T,{center});skip.advance(.5);skip.finish();assert.ok(!skip.active&&skip.pose(target,target).position.equals(target));console.log('PASS: 1v1/2v2 portrait and landscape paths; exact endpoints; reduced/skip');
}finally{await rm(dir,{recursive:true,force:true});}
