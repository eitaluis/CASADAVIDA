import {profileAvailable,defaultClass,defaultElement,randomRoster} from './class-availability.mjs?v=cdv-unified-20261231-79';
import {normalizeMode,duelSlots,duelTeam} from './duel-formats.mjs?v=cdv-unified-20261231-89';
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
 const mode=normalizeMode(raw?.mode),mp=raw?.multiplayer,multi=mode!=='1v1',duo=mode==='2v2';
 if(mp&&(!duelSlots(mode).includes(mp.localId)||!/^([A-Z2-9]{8})$/.test(mp.room)||!profileAvailable(raw?.rivals?.[0])||multi&&!profileAvailable(raw?.rivals?.[1])||duo&&!profileAvailable(raw?.ally)))return null;
 return {mode,player:clean(player,'Seu mago'),ally:duo||!mp&&mode==='1v1'?npc(raw?.ally,0,'Aliado'):null,rivals:[npc(raw?.rivals?.[0],1,'Rival'),...(multi?[npc(raw?.rivals?.[1],2,'Segundo rival')]:[])],...(mp?{multiplayer:{localId:mp.localId,room:mp.room}}:{})};
}
export function readVisualMatch(){
 let raw=null;try{raw=JSON.parse(sessionStorage.getItem(MATCH_KEY)||'null');}catch{}
 return normalizeVisualMatch(raw);
}
export function participantsFor(match){const id=match.multiplayer?.localId??'player',profiles={player:match.player,ally:match.ally,rival1:match.rivals[0],rival2:match.rivals[1]},parts={player:[],rivals:[]};for(const slot of duelSlots(match.mode)){const ally=duelTeam(match.mode,slot)===duelTeam(match.mode,id);parts[ally?'player':'rivals'].push({id:slot,actor:profiles[slot],role:slot===id?'Seu mago':ally?(match.multiplayer?'Aliado':'Aliado NPC'):match.multiplayer?'Rival humano':'Rival NPC'});}parts.player.sort((a,b)=>Number(b.id===id)-Number(a.id===id));return parts;}
