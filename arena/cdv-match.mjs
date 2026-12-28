export const MATCH_KEY='casadavida.match.v1';
export const CLASS_LABELS=Object.freeze({'combat':'Mago de Combate','elemental':'Mago Elemental','divine-words':'Palavras Divinas','necromancy':'Necromancia'});
export const ELEMENT_LABELS=Object.freeze({fire:'Fogo',earth:'Terra',water:'Água',air:'Ar'});
export const actorClassLabel=p=>CLASS_LABELS[p.classId]+(p.classId==='elemental'?' · '+ELEMENT_LABELS[p.elementId]:'');
export function readVisualMatch(){
 let raw=null;try{raw=JSON.parse(sessionStorage.getItem(MATCH_KEY)||'null');}catch{}
 const clean=(p,fallback)=>({name:String(p?.name||fallback).slice(0,48),classId:Object.hasOwn(CLASS_LABELS,p?.classId)?p.classId:'combat',elementId:Object.hasOwn(ELEMENT_LABELS,p?.elementId)?p.elementId:'fire'});
 return {mode:raw?.mode==='2v2'?'2v2':'1v1',player:clean(raw?.player,'Seu mago'),ally:clean(raw?.ally,'Aliado'),rivals:[clean(raw?.rivals?.[0],'Rival'),clean(raw?.rivals?.[1],'Segundo rival')]};
}
export function participantsFor(match){
 const duo=match.mode==='2v2';
 return {player:[{id:'player',actor:match.player,role:'Seu mago'},...(duo?[{id:'ally',actor:match.ally,role:'Aliado NPC'}]:[])],rivals:[{id:'rival1',actor:match.rivals[0],role:'Rival NPC'},...(duo?[{id:'rival2',actor:match.rivals[1],role:'Rival NPC'}]:[])]};
}
