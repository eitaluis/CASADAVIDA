import {profileAvailable,defaultClass,defaultElement,randomRoster} from './class-availability.mjs?v=cdv-unified-20261231-76';
export const MATCH_KEY='casadavida.match.v1';
export const CLASS_LABELS=Object.freeze({'combat':'Mago de Combate','elemental':'Mago Elemental','divine-words':'Palavras Divinas','necromancy':'Necromancia','amulet-maker':'Artífice de Amuletos','animal-charmer':'Encantador de Animais'});
export const ELEMENT_LABELS=Object.freeze({fire:'Fogo',earth:'Terra',water:'Água',air:'Ar'});
export const actorClassLabel=p=>CLASS_LABELS[p.classId]+(p.classId==='elemental'?' · '+ELEMENT_LABELS[p.elementId]:'');
export function normalizeVisualMatch(raw,random=Math.random){
 // Never silently change the selected/saved player's class. The caller sends
 // the player back to selection; localStorage remains entirely untouched.
 if(raw?.player&&!profileAvailable(raw.player))return null;
 const available=randomRoster(random);
 const player=raw?.player??{name:'Seu mago',classId:defaultClass(),elementId:defaultElement()};
 const clean=(p,fallback)=>({name:String(p?.name||fallback).slice(0,48),classId:p.classId,elementId:p.classId==='elemental'?p.elementId:defaultElement()});
 const npc=(p,i,fallback)=>clean(profileAvailable(p)?p:available[i%available.length],fallback);
 return {mode:raw?.mode==='2v2'?'2v2':'1v1',player:clean(player,'Seu mago'),ally:npc(raw?.ally,0,'Aliado'),rivals:[npc(raw?.rivals?.[0],1,'Rival'),npc(raw?.rivals?.[1],2,'Segundo rival')]};
}
export function readVisualMatch(){
 let raw=null;try{raw=JSON.parse(sessionStorage.getItem(MATCH_KEY)||'null');}catch{}
 return normalizeVisualMatch(raw);
}
export function participantsFor(match){
 const duo=match.mode==='2v2';
 return {player:[{id:'player',actor:match.player,role:'Seu mago'},...(duo?[{id:'ally',actor:match.ally,role:'Aliado NPC'}]:[])],rivals:[{id:'rival1',actor:match.rivals[0],role:'Rival NPC'},...(duo?[{id:'rival2',actor:match.rivals[1],role:'Rival NPC'}]:[])]};
}
