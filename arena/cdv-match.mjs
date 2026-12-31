import {profileAvailable,defaultClass,defaultElement,randomRoster} from './class-availability.mjs?v=cdv-unified-20261231-79';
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
 const mode=raw?.mode==='2v2'?'2v2':'1v1';const mp=raw?.multiplayer;if(mp){if(!['player','rival1',...(mode==='2v2'?['ally','rival2']:[])].includes(mp.localId)||!/^([A-Z2-9]{8})$/.test(mp.room)||!profileAvailable(raw?.rivals?.[0])||mode==='2v2'&&(!profileAvailable(raw?.ally)||!profileAvailable(raw?.rivals?.[1])))return null;return {mode,player:clean(player,'Seu mago'),ally:mode==='2v2'?clean(raw.ally,'Aliado'):null,rivals:[clean(raw.rivals[0],'Rival'),...(mode==='2v2'?[clean(raw.rivals[1],'Rival')]:[])],multiplayer:{localId:mp.localId,room:mp.room}};}return {mode,player:clean(player,'Seu mago'),ally:npc(raw?.ally,0,'Aliado'),rivals:[npc(raw?.rivals?.[0],1,'Rival'),npc(raw?.rivals?.[1],2,'Segundo rival')]};
}
export function readVisualMatch(){
 let raw=null;try{raw=JSON.parse(sessionStorage.getItem(MATCH_KEY)||'null');}catch{}
 return normalizeVisualMatch(raw);
}
export function participantsFor(match){
 const duo=match.mode==='2v2';
 const parts={player:[{id:'player',actor:match.player,role:'Seu mago'},...(duo?[{id:'ally',actor:match.ally,role:'Aliado NPC'}]:[])],rivals:[{id:'rival1',actor:match.rivals[0],role:'Rival NPC'},...(duo?[{id:'rival2',actor:match.rivals[1],role:'Rival NPC'}]:[])]};
 if(match.multiplayer){const id=match.multiplayer.localId;if(id.startsWith('rival'))[parts.player,parts.rivals]=[parts.rivals,parts.player];parts.player.sort((a,b)=>Number(b.id===id)-Number(a.id===id));for(const p of parts.player)p.role=p.id===id?'Seu mago':'Aliado';for(const p of parts.rivals)p.role='Rival humano';}return parts;
}
