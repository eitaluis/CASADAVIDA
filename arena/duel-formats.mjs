export const DUEL_FORMATS=Object.freeze({'1v1':['player','rival1'],'ffa3':['player','rival1','rival2'],'2v2':['player','rival1','ally','rival2']});
export const validMode=mode=>Object.hasOwn(DUEL_FORMATS,mode);
export const normalizeMode=mode=>validMode(mode)?mode:'1v1';
export const duelSlots=mode=>DUEL_FORMATS[normalizeMode(mode)];
export const duelTeam=(mode,id)=>mode==='ffa3'?id: id.startsWith('rival')?'rival':'ally';
export const duelLabel=mode=>mode==='ffa3'?'Todos contra todos · 3 jogadores':mode==='2v2'?'Duelo em equipe · 2 × 2':'Duelo individual · 1 × 1';
export function rosterFromProfiles(mode,p){return {mode,player:p[0],rivals:mode==='ffa3'?[p[1],p[2]]:mode==='2v2'?[p[1],p[3]]:[p[1]],ally:mode==='2v2'?p[2]:null};}
export function resultFor(teams,local,timeout=false){const total=new Map();for(const a of teams)total.set(a.team,(total.get(a.team)??0)+Math.max(0,a.health));const surviving=[...total].filter(x=>x[1]>0);if(!timeout&&surviving.length>1)return null;const top=surviving.sort((a,b)=>b[1]-a[1]);const winner=top.length&&top[0][1]!==top[1]?.[1]?top[0][0]:null;return {winner,outcome:winner===null?'draw':winner===local?'victory':'defeat'};}
