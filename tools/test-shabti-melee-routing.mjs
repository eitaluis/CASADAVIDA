import assert from 'node:assert/strict';
import {createArenaShabtiState,SHABTI_RULES,SHABTI_HEIGHT} from '../src/arena-shabti-state.mjs';
function exercise(targetHeight){
 const owner={id:'owner',team:'ally',health:140,profile:{classId:'divine-words'},position:{x:1.45,y:0,z:0}};
 const t={id:'enemy',team:'rival',health:100,height:targetHeight,position:{x:4.0,y:0,z:0},chest:{x:4.0,y:targetHeight*.55,z:0},radius:.45};
 const hits=[],state=createArenaShabtiState({positions:[[0,0,0]],readActors:()=>[owner],readTargets:()=>[owner,t],lineClear:()=>true,canWalk:()=>true,damageActor:req=>{hits.push(req);return {kind:'impact',damage:req.damage}},sampleStrike:(_s,a)=>({x:t.position.x,y:a.style==='combo'?t.chest.y:.12,z:t.position.z})});
 const hand=state.contactPoint('shabti-1',owner);assert(state.awaken('shabti-1',owner,{hand}));let attack;
 for(let i=0;i<120;i++){state.update(.1);const s=state.snapshot()[0];if(s.attack&&!attack)attack=s.attack.style;}
 return {attack,hits};
}
for(const h of [.22,1.57]){const r=exercise(h);assert(r.attack?.startsWith('ground-'));assert(r.hits.some(x=>x.downward));}
for(const h of [SHABTI_HEIGHT,9]){const r=exercise(h);assert.equal(r.attack,'combo');assert(r.hits.length>=4);assert(r.hits.every(x=>x.kind==='shabti-combo'));}
console.log('Shabti routing: small targets alternate approved ground attacks; comparable/larger targets use four-contact original combo.');
