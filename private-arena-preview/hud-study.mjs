import {createCasaDaVidaDuelUi} from '../src/casadavida-duel-ui.mjs?v=cdv-20261228-cinema-1';
import {profileFromCustomSave} from '../src/custom-player-save.mjs';
import {ELEMENTAL_SPELLS} from '../src/elemental-specials.mjs';
import {FIRE_SPECIALS} from '../src/fire-specials.mjs';
export function readVisualMatch(){
 let raw=null;try{raw=JSON.parse(sessionStorage.getItem('casadavida.private.visual-match.v1')||'null');}catch{}
 const cls=['combat','elemental','divine-words','necromancy'],els=['fire','earth','water','air'];
 const clean=(p,fallback)=>({name:String(p?.name||fallback).slice(0,24),classId:cls.includes(p?.classId)?p.classId:'combat',elementId:els.includes(p?.elementId)?p.elementId:'fire'});
 return {mode:raw?.mode==='2v2'?'2v2':'1v1',player:clean(raw?.player,'Seu mago'),ally:clean(raw?.ally,'Aliado'),rivals:[clean(raw?.rivals?.[0],'Rival'),clean(raw?.rivals?.[1],'Segundo rival')]};
}
export function mountHudStudy({match=readVisualMatch(),projectTarget=()=>null}={}){
 const profile=profileFromCustomSave({id:'mage-visual-study',...match.player,appearance:{bodyType:'male'}});
 const registered=[
 {id:'basic-heal',name:'CURA BÁSICA',desc:'Recuperar vida',theme:'ward'},
 {id:'necromancy-skeletons',name:'INVOCAR ESQUELETOS',desc:'Invoca esqueletos aliados',theme:'bone'},
 ...Object.values(ELEMENTAL_SPELLS).map(e=>({...e,desc:e.short,theme:e.id.startsWith('alyssa')?'gold':'ward'})),
 {...FIRE_SPECIALS['fire-prison'],desc:'Parede de fogo',theme:'fire'}
 ];
 const items=[{id:'staff',label:'Cajado',icon:'staff'},{id:'none',label:'Mãos livres',icon:'fist'}];
 if(profile.canKhopesh)items.push({id:'khopesh',label:'Khopesh',icon:'sword'});
 if(profile.waxGuardian)items.push({id:'wax_lump',label:'Cera',icon:'wax-guardian'});
 const actor=(id,p,health,energy)=>({id,name:p.name,health,maxHealth:100,energy,maxEnergy:100});
 const snap={active:true,enabled:true,mode:match.mode,allies:[actor('player',match.player,88,71)],rivals:[actor('rival1',match.rivals[0],79,65)],equipped:'staff',jumpRemaining:profile.maxJumps,lock:true,targetId:'rival1',targetScreen:null,spellDisabled:[]};
 if(match.mode==='2v2'){snap.allies.push(actor('ally',match.ally,91,76));snap.rivals.push(actor('rival2',match.rivals[1],84,62));}
 const controls=document.createElement('div');controls.className='cdv-study-tools';
 controls.innerHTML='<span>PRÉVIA VISUAL · BARRAS ILUSTRATIVAS · MODELOS PROVISÓRIOS</span><button class="cdv-demo-toggle" aria-expanded="false">Estados de UI ▾</button><div class="cdv-demo-panel" hidden><button data-result="victory">Vitória</button><button data-result="defeat">Derrota</button><button data-result="draw">Empate</button><a href="./selection.html">Etapas</a></div><span class="cdv-study-feedback" role="status" hidden></span>';
 document.body.append(controls);
 function feedback(txt){const f=controls.querySelector('.cdv-study-feedback');f.hidden=false;f.textContent=txt;}
 let ui;
 function onCommand(name,value){
   if(name==='move')return true; // UI emits genuine normalized vector; no simulated motion.
   if(name==='lock'){snap.lock=!snap.lock;ui.update(snap);feedback('Foco de demonstração '+(snap.lock?'ativado':'desativado')+'.');return true;}
   if(name==='equip'){snap.equipped=value==='none'?null:value;ui.update(snap);feedback('Equipamento demonstrativo: '+(items.find(i=>i.id===value)?.label??value));return true;}
   if(name==='retry'||name==='exit'){location.href='./selection.html';return true;}
   feedback('Comando '+(name==='cast'?value:{attack:'Atacar',jump:'Pular',object:'Objeto contextual',run:'Correr'}[name]??name)+' reconhecido · não executado sem autoridade de combate.');
   return true;
 }
 ui=createCasaDaVidaDuelUi({profile,registered,itemCatalog:items,demo:true,onCommand,onLoadout:ids=>{feedback('Quatro espaços configurados nesta prévia.');return true;},onModal:on=>{controls.hidden=on;}});
 controls.addEventListener('click',e=>{if(e.target.closest('.cdv-demo-toggle')){const panel=controls.querySelector('.cdv-demo-panel');panel.hidden=!panel.hidden;controls.querySelector('.cdv-demo-toggle').setAttribute('aria-expanded',String(!panel.hidden));return;}const outcome=e.target.closest('[data-result]')?.dataset.result;if(outcome)ui.showResult({outcome,detail:'Tela de demonstração · nenhum resultado de partida real.'});});
 const refresh=()=>{snap.targetScreen=projectTarget();ui.update(snap);};
 refresh();return {refresh,ui,snapshot:()=>structuredClone(snap)};
}
