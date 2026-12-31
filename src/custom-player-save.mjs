import {normalizeAppearance,toAraCreatorSource} from './custom-character-profile.mjs?v=approved-20261227-01';
export const CLASS_IDS=Object.freeze(['combat','elemental','divine-words','necromancy','amulet-maker','animal-charmer']);
export const ELEMENT_IDS=Object.freeze(['fire','water','earth','air']);
const KEY='brooklyn.custom-magicians.v1',ACTIVE='brooklyn.custom-magician.active.v1';
const ids=new Set(CLASS_IDS),elements=new Set(ELEMENT_IDS);
const cleanName=v=>Array.from(String(v??'').replace(/[\u0000-\u001f\u007f]/g,'').trim()).slice(0,24).join('');
export function normalizePlayerSave(v){
 if(!v||!ids.has(v.classId)||v.classId==='elemental'&&!elements.has(v.elementId)||typeof v.id!=='string'||!/^mage-[a-z0-9-]{8,60}$/.test(v.id))return null;
 const name=cleanName(v.name);if(name.length<2)return null;
 return Object.freeze({version:1,id:v.id,name,classId:v.classId,elementId:v.classId==='elemental'?v.elementId:null,appearance:normalizeAppearance(v.appearance)});
}
export function createPlayerSave(draft,{id='mage-'+(globalThis.crypto?.randomUUID?.()??Date.now().toString(36)+'-'+Math.random().toString(36).slice(2))}={}){
 return normalizePlayerSave({...draft,id});
}
export function listCustomPlayers(storage=globalThis.localStorage){
 try{const raw=JSON.parse(storage?.getItem(KEY)||'[]');return Array.isArray(raw)?raw.map(normalizePlayerSave).filter(Boolean):[];}catch{return [];}
}
export function readCustomPlayer(id,storage=globalThis.localStorage){return listCustomPlayers(storage).find(p=>p.id===id)??null;}
export function activeCustomPlayer(storage=globalThis.localStorage){try{return readCustomPlayer(storage?.getItem(ACTIVE),storage);}catch{return null;}}
export function storeCustomPlayer(save,storage=globalThis.localStorage){
 const profile=normalizePlayerSave(save);if(!profile||!storage)return false;
 try{
  const rows=listCustomPlayers(storage);const next=[...rows.filter(p=>p.id!==profile.id),profile];
  storage.setItem(KEY,JSON.stringify(next));storage.setItem(ACTIVE,profile.id);
  return readCustomPlayer(profile.id,storage)?.id===profile.id;
 }catch{return false;}
}
export function selectCustomPlayer(id,storage=globalThis.localStorage){const p=readCustomPlayer(id,storage);if(!p)return false;try{storage.setItem(ACTIVE,id);return true;}catch{return false;}}
export function profileFromCustomSave(save){
 const p=normalizePlayerSave(save);if(!p)return null;const combat=p.classId==='combat',divine=p.classId==='divine-words';
 const specialtySpells=p.classId==='amulet-maker'?['sau-containment','sau-reflection','sau-chains']:p.classId==='animal-charmer'?['animal-cobra','animal-scarab-swarm','animal-crocodile']:divine?['ha-di','hah-ri','tas','ha-tep','hi-nehm','tyet']:p.classId==='necromancy'?['necromancy-skeletons']:p.classId==='elemental'?(p.elementId==='fire'?['fire-prison','fire-comet']:p.elementId==='earth'?['alyssa-earth','alyssa-quake']:p.elementId==='water'?['elemental-water-wave','elemental-ice-trail','elemental-frost-field']:['air','lightning'].includes(p.elementId)?['lightning','storm','amos-lightning','amos-storm']:[]):[];
 // Existing animal forms retain the shared onboarding kit; HA-DI is Divine Words only.
 return Object.freeze({...p,custom:true,shortName:p.name.split(' ')[0],mageClass:p.classId==='divine-words'?'divine':p.classId,ready:true,
  source:toAraCreatorSource(p.appearance,{name:p.name}),sourceKind:'ara-source',attachCarterAccessories:false,sharedMotion:true,appearanceReady:true,
  characterDetail:'low',horusAvatar:combat,horusFists:combat,maxJumps:2,canKhopesh:combat,combatCombo:combat,staffEquipmentReady:true,
  birdForm:'falcon',birdReady:true,staffSummon:divine?'giant-kite':'leopard',staffSummonReady:true,staffSummonChoices:[{id:'leopard',label:'Felino',ready:true},{id:'giant-kite',label:'Milhafre',ready:true}],waxGuardian:true,
  specialtySpells:Object.freeze(specialtySpells)});
}
const elementalMap=Object.freeze({'a-max':['fire'],'fire-prison':['fire'],'fire-comet':['fire'],'earth-wave':['earth'],'earthquake':['earth'],'alyssa-earth':['earth'],'alyssa-quake':['earth'],'water-wave':['water'],'water-prison':['water'],'elemental-water-wave':['water'],'elemental-ice-trail':['water'],'elemental-frost-field':['water'],lightning:['air','lightning'],storm:['air','lightning'],'amos-lightning':['air','lightning'],'amos-storm':['air','lightning']});
const combatOnly=new Set(['horus-avatar','khefa','khopesh','melee-combo']);
const divineOnly=new Set(['ha-di','hah-ri','ha-tep','hi-nehm','tas','tyet']);
const necroOnly=new Set(['walt-skeletons','necromancy-skeletons']);
export function classAllowsSpell(profile,id){
 if(!profile||['water-prison','elemental-water-prison','water-whip','elemental-water-whip'].includes(id))return false;if(id==='ha-di')return profile.classId==='divine-words';if(!profile.custom)return true;
 if(id==='shabti')return profile.classId==='divine-words'||profile.classId==='elemental'&&profile.elementId==='earth';
 if(combatOnly.has(id))return profile.classId==='combat';
 if(divineOnly.has(id))return profile.classId==='divine-words';
 if(id.startsWith('sau-'))return profile.classId==='amulet-maker';
 if(id.startsWith('animal-'))return profile.classId==='animal-charmer';
 if(necroOnly.has(id))return profile.classId==='necromancy';
 if(Object.hasOwn(elementalMap,id))return profile.classId==='elemental'&&elementalMap[id].includes(profile.elementId);
 return true;
}
export function classAllowsEquipment(profile,id){return id!=='khopesh'||!profile.custom||profile.classId==='combat';}
