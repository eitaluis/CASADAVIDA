import assert from 'node:assert/strict';
import {createArenaShabtiState,SHABTI_RULES,SHABTI_HEIGHT} from '../src/arena-shabti-state.mjs';
function exercise(targetHeight,altitude=0,{evade=false,blocked=false}={}){
 const owner={id:'owner',team:'ally',health:140,profile:{classId:'divine-words'},position:{x:1.45,y:0,z:0}};
 const t={id:'enemy',team:'rival',health:100,height:targetHeight,position:{x:4.0,y:altitude,z:0},chest:{x:4.0,y:altitude+targetHeight*.55,z:0},radius:.45};
 const hits=[],state=createArenaShabtiState({positions:[[0,0,0]],readActors:()=>[owner],readTargets:()=>[owner,t],lineClear:()=>true,canWalk:()=>true,damageActor:req=>{hits.push(req);return blocked?{kind:'blocked',blocked:true,damage:0}:{kind:'impact',damage:req.damage}},sampleStrike:(_s,a)=>({x:t.position.x,y:a.style==='high-strike'?altitude+1.0:a.style==='combo'?t.chest.y:.12,z:t.position.z})});
 const hand=state.contactPoint('shabti-1',owner);assert(state.awaken('shabti-1',owner,{hand}));let attack;
 for(let i=0;i<120;i++){state.update(.1);const s=state.snapshot()[0];if(s.attack&&!attack){attack=s.attack.style;if(evade)t.position.x+=3;}}
 return {attack,hits};
}
for(const h of [.22,1.57]){const r=exercise(h);assert(r.attack?.startsWith('ground-'));assert(r.hits.some(x=>x.downward));}
for(const h of [SHABTI_HEIGHT,9]){const r=exercise(h);assert.equal(r.attack,'combo');assert(r.hits.length>=4);assert(r.hits.every(x=>x.kind==='shabti-combo'));}
const air=exercise(1.57,SHABTI_HEIGHT-1.22);assert.equal(air.attack,'high-strike');assert(air.hits.length>=3);assert.equal(air.hits.slice(0,3).reduce((n,h)=>n+h.damage,0),32);assert.equal(new Set(air.hits.slice(0,3).map(x=>x.castId)).size,3);assert(air.hits.every(x=>x.kind==='shabti-high-strike'&&!x.downward));
const ward=exercise(1.57,SHABTI_HEIGHT-1.22,{blocked:true});assert(ward.hits.length>0);
const impossible=exercise(1.57,SHABTI_HEIGHT+1.0);assert.equal(impossible.attack,undefined);assert.equal(impossible.hits.length,0);
console.log('Shabti routing: small targets alternate approved ground attacks; comparable/larger targets use four-contact original combo.');
