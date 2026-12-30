import assert from 'node:assert/strict';
import {mkdtemp,copyFile,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {pathToFileURL} from 'node:url';
import {createImpactParticles,impactParticleSpec} from '../src/impact-particles.mjs';
const dir=await mkdtemp(join(tmpdir(),'cdv-impact-'));
try{
 const file=join(dir,'three.mjs');await copyFile(new URL('../vendor/three.module.js',import.meta.url),file);
 const T=await import(pathToFileURL(file)),root=new T.Group();
 const textureLoader={load(_url,done){const t=new T.Texture();done(t);return t;}};
 let reduced=false;
 const fx=createImpactParticles({T,root,mobile:true,loader:textureLoader,reducedMotion:()=>reduced});
 await fx.ready();
 const point=new T.Vector3(0,1.2,0),origin=new T.Vector3(0,1.2,4),normal=new T.Vector3(0,0,1);
 const call=(spell,kind='hit',extra={})=>fx.burst({spell,kind,point,origin,normal,floor:0,...extra});
 const ids=['fire-basic','a-max','fire-comet','fire-prison','necro-basic','necromancy-shadow-clones','necromancy-life-drain','necromancy-shadow-prison','necromancy-skeletons','earth-basic','alyssa-earth','alyssa-quake','air-basic','amos-lightning','amos-storm','water-basic','elemental-water-wave','elemental-ice-trail','elemental-frost-field','ha-wi','ha-di','melee','ground-melee','khopesh','khefa','avatar-ground-slam','avatar-punch','avatar-khopesh','staff-leopard','staff-kite','wax-guardian','animate-shabti','hah-ri','tas','ha-tep','tyet'];
 for(const id of ids){fx.clear();assert.ok(impactParticleSpec(id));assert.ok(call(id));fx.update(1/60);assert.ok(fx.inspect().active>0);assert.equal(fx.inspect().events.at(-1).style,'cinematic');fx.clear();assert.ok(call(id,'blocked'));fx.update(1/60);assert.ok(fx.inspect().particles.every(p=>['spark','glint'].includes(p.type)),id);}
 fx.clear();assert.equal(call('a-max','miss'),false);assert.equal(fx.inspect().active,0);
 assert.ok(call('a-max'));assert.equal(fx.inspect().active,31);
 let lowest=Infinity,highest=-Infinity;
 for(let i=0;i<75;i++){fx.update(1/60);const y=fx.inspect().particles.map(p=>p.point[1]);if(y.length){lowest=Math.min(lowest,...y);highest=Math.max(highest,...y);}}
 assert.ok(highest>1.3&&lowest<=.04);assert.ok(fx.inspect().landed>0);
 for(let i=0;i<60;i++)fx.update(1/60);
 assert.equal(fx.inspect().active,0);
 for(let i=0;i<30;i++)call('fire-comet');fx.update(1/60);assert.equal(fx.inspect().active,144);assert.equal(fx.inspect().draws,2);assert.ok(fx.inspect().dropped>0);
 fx.clear();reduced=true;assert.ok(call('a-max'));assert.equal(fx.inspect().active,14);
 assert.equal(fx.inspect().events.at(-1).quiet,true);fx.clear();assert.ok(call('air-basic'));assert.ok(fx.inspect().particles.every(p=>p.type==='dust'));
 fx.clear();assert.ok(call('amos-lightning','hit',{channelTick:true,strike:2}));assert.ok(fx.inspect().active<=3);
 fx.dispose();assert.equal(root.children.length,0);
 console.log('PASS:',ids.length,'contact families and shield-only sparks, gravity/fade, miss, bounded pool and reduced motion');
}finally{await rm(dir,{recursive:true,force:true});}
